// src/hooks/useEvaluations.js
import { useState, useEffect, useCallback, useRef } from "react";
import { getStorageService } from "../services/storage";
import { EMPTY_EVAL } from "../utils/constants";

export function useEvaluations(user) {
  const [evaluaciones, setEvaluaciones] = useState([]);
  const [active, setActive] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saveErrors, setSaveErrors] = useState([]);
  const storageRef = useRef(null);
  const list = useRef([]);
  const current = useRef(null);
  const pending = useRef(new Map());
  const history = useRef({ past: [], future: [] });
  const evalActivaId = active?.id ?? null;
  const evalData = active?.data ?? EMPTY_EVAL;
  const canUndo = !!active?.canUndo;
  const canRedo = !!active?.canRedo;

  const showCurrent = useCallback(() => {
    setActive(current.current && {
      ...current.current,
      canUndo: history.current.past.length > 0,
      canRedo: history.current.future.length > 0,
    });
  }, []);

  const showStatus = useCallback(() => {
    const jobs = [...pending.current.values()];
    setSaving(jobs.some(job => !job.failed));
    setSaveErrors(jobs.filter(job => job.failed).map(({ id, data }) => ({
      id, nombre: data.nombre,
    })));
  }, []);

  // Cada escritura conserva su documento y su propia versión de los datos.
  const flush = useCallback(async (id) => {
    const job = pending.current.get(id);
    if (!job || job.running) return;
    clearTimeout(job.timer);
    job.running = true;
    job.failed = false;
    showStatus();
    try {
      await job.storage.update(id, job.data);
      if (pending.current.get(id) === job) pending.current.delete(id);
    } catch {
      job.failed = true;
    } finally {
      job.running = false;
      if (storageRef.current === job.storage) showStatus();
    }
  }, [showStatus]);

  useEffect(() => {
    if (!user) return;
    const storage = getStorageService(user);
    storageRef.current = storage;
    const jobs = pending.current;
    const unsubscribe = storage.subscribe((items) => {
      list.current = items;
      setEvaluaciones(items);
      const ids = new Set(items.map(item => item.id));
      for (const [id, job] of jobs) {
        if (!ids.has(id)) {
          clearTimeout(job.timer);
          jobs.delete(id);
          showStatus();
        }
      }
      if (current.current && !ids.has(current.current.id)) {
        current.current = null;
        showCurrent();
      }
    });

    const flushAll = () => {
      for (const id of jobs.keys()) flush(id);
    };
    const beforeUnload = (event) => {
      if (!jobs.size) return;
      flushAll();
      if (!user.isAnonymous || [...jobs.values()].some(job => job.failed)) {
        event.preventDefault();
        event.returnValue = true;
      }
    };
    const onVisibility = () => {
      if (document.hidden) flushAll();
    };
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("beforeunload", beforeUnload);
    return () => {
      unsubscribe?.();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("beforeunload", beforeUnload);
      flushAll();
      jobs.clear();
      storageRef.current = null;
    };
  }, [user, flush, showCurrent, showStatus]);

  const seleccionarEval = useCallback((id) => {
    const previous = current.current?.id;
    if (id === previous) return;
    const item = pending.current.get(id)?.data ?? list.current.find(e => e.id === id);
    if (id !== null && !item) return;
    if (previous && !pending.current.get(previous)?.failed) flush(previous);
    if (id === null) {
      current.current = null;
      showCurrent();
      return;
    }
    const { nombre = "", escala = EMPTY_EVAL.escala,
      criterios = EMPTY_EVAL.criterios, alumnos = [] } = item;
    current.current = { id, data: { nombre, escala, criterios, alumnos } };
    history.current = { past: [], future: [] };
    showCurrent();
  }, [flush, showCurrent]);

  const apply = useCallback((data) => {
    const { id } = current.current;
    current.current = { id, data };
    showCurrent();
    clearTimeout(pending.current.get(id)?.timer);
    pending.current.set(id, {
      id, data, storage: storageRef.current,
      timer: setTimeout(() => flush(id), 1500),
    });
    showStatus();
  }, [flush, showCurrent, showStatus]);

  const updateEvalData = useCallback((updater) => {
    if (!current.current) return;
    const { data } = current.current;
    const next = typeof updater === "function" ? updater(data) : updater;
    if (next === data) return;
    const h = history.current;
    const now = Date.now();
    if (!h.lastEdit || now - h.lastEdit >= 1500) {
      h.past = [...h.past.slice(-49), data];
    }
    h.lastEdit = now;
    h.future = [];
    apply(next);
  }, [apply]);

  const restore = useCallback((from, to) => {
    const h = history.current;
    if (!current.current || !h[from].length) return;
    h.lastEdit = null;
    h[to].push(current.current.data);
    apply(h[from].pop());
  }, [apply]);

  const undoEvalData = useCallback(() => restore("past", "future"), [restore]);
  const redoEvalData = useCallback(() => restore("future", "past"), [restore]);

  const crearEvaluacion = useCallback(async (nombre, criterios = EMPTY_EVAL.criterios) => {
    if (!storageRef.current) return null;

    const evalName = nombre?.trim() || "Nueva evaluación";
    const id = await storageRef.current.create({
      nombre: evalName,
      escala: EMPTY_EVAL.escala,
      criterios,
      alumnos: [],
    });

    return id;
  }, []);

  const clonarEvaluacion = useCallback(async (id, nombre) => {
    if (!storageRef.current || !id) return null;
    const storage = storageRef.current;
    const existing = pending.current.get(id)?.data ?? await storage.get(id);
    if (!existing || storage !== storageRef.current) return null;

    const cloneName =
      nombre?.trim() ||
      `${existing.nombre || "Evaluación"} - Copia`;

    const newId = await storageRef.current.create({
      nombre: cloneName,
      escala: existing.escala ?? EMPTY_EVAL.escala,
      criterios: structuredClone(existing.criterios) ?? EMPTY_EVAL.criterios,
      alumnos: structuredClone(existing.alumnos) ?? [],
    });

    return newId;
  }, []);

  const eliminarEvaluacion = useCallback(async (id) => {
    if (!storageRef.current) return;
    await storageRef.current.delete(id);
  }, []);

  return {
    evaluaciones,
    evalActivaId,
    evalData,
    saving,
    saveErrors,
    retrySave: flush,
    seleccionarEval,
    updateEvalData,
    undoEvalData,
    redoEvalData,
    canUndo,
    canRedo,
    crearEvaluacion,
    eliminarEvaluacion,
    clonarEvaluacion,
  };
}
