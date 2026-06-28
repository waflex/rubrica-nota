// src/hooks/useEvaluations.js
import { useState, useEffect, useCallback, useRef } from "react";
import { getStorageService } from "../services/storage";
import { EMPTY_EVAL } from "../utils/constants";

export function useEvaluations(user) {
  const [evaluaciones, setEvaluaciones] = useState([]);
  const [evalActivaId, setEvalActivaId] = useState(null);
  const [evalData, setEvalData] = useState(EMPTY_EVAL);
  const [saving, setSaving] = useState(false);

  // Historial para undo/redo
  const pastStatesRef = useRef([]);
  const futureStatesRef = useRef([]);
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);
  const pendingSnapshotRef = useRef(null);
  const historyTimerRef = useRef(null);

  const storageRef = useRef(null);
  const saveTimer = useRef(null);
  const evalDataRef = useRef(evalData);
  const userRef = useRef(user);

  useEffect(() => {
    evalDataRef.current = evalData;
  }, [evalData]);

  useEffect(() => {
    userRef.current = user;
  }, [user]);

  useEffect(() => {
    if (!user) return;

    storageRef.current = getStorageService(user);

    const unsubscribe = storageRef.current.subscribe((newEvaluaciones) => {
      setEvaluaciones(newEvaluaciones);

      setEvalActivaId((prevId) => {
        if (prevId && !newEvaluaciones.find((e) => e.id === prevId)) {
          setTimeout(() => setEvalData(EMPTY_EVAL), 0);
          return null;
        }
        return prevId;
      });
    });

    return () => {
      if (unsubscribe) unsubscribe();
      storageRef.current = null;
      clearTimeout(saveTimer.current);
    };
  }, [user]);

  const seleccionarEval = useCallback((id) => {
    setEvalActivaId(id);

    // Limpiar historial al cambiar de evaluación
    clearTimeout(historyTimerRef.current);
    pendingSnapshotRef.current = null;
    pastStatesRef.current = [];
    futureStatesRef.current = [];
    setCanUndo(false);
    setCanRedo(false);

    setEvaluaciones((prev) => {
      const evaluacion = prev.find((e) => e.id === id);

      if (evaluacion) {
        setEvalData({
          nombre: evaluacion.nombre ?? "",
          escala: evaluacion.escala ?? EMPTY_EVAL.escala,
          criterios: evaluacion.criterios ?? EMPTY_EVAL.criterios,
          alumnos: evaluacion.alumnos ?? [],
        });
      } else {
        setEvalData(EMPTY_EVAL);
      }

      return prev;
    });
  }, []);

  const saveEval = useCallback(async (id, data) => {
    if (!userRef.current || !id || !storageRef.current) return;

    setSaving(true);
    try {
      await storageRef.current.update(id, {
        nombre: data.nombre,
        escala: data.escala,
        criterios: data.criterios,
        alumnos: data.alumnos,
      });
    } catch (error) {
      console.error("Error al guardar:", error);
    } finally {
      setSaving(false);
    }
  }, []);

  const updateEvalData = useCallback(
    (updater) => {
      setEvalData((prev) => {
        const next = typeof updater === "function" ? updater(prev) : updater;

        if (prev !== next) {
          // Guardar el primer estado como snapshot pendiente (debounced)
          if (pendingSnapshotRef.current === null) {
            pendingSnapshotRef.current = prev;
          }

          futureStatesRef.current = [];
          setCanRedo(false);

          // Debounce: push al historial tras 1.5s de inactividad
          clearTimeout(historyTimerRef.current);
          historyTimerRef.current = setTimeout(() => {
            if (pendingSnapshotRef.current !== null) {
              pastStatesRef.current = [
                ...pastStatesRef.current.slice(-49),
                pendingSnapshotRef.current,
              ];
              pendingSnapshotRef.current = null;
              setCanUndo(pastStatesRef.current.length > 0);
            }
          }, 1500);
        }

        clearTimeout(saveTimer.current);
        saveTimer.current = setTimeout(() => {
          if (evalActivaId && storageRef.current) {
            saveEval(evalActivaId, evalDataRef.current);
          }
        }, 1500);

        return next;
      });
    },
    [evalActivaId, saveEval]
  );

  // Undo: restaurar el estado anterior
  const undoEvalData = useCallback(() => {
    clearTimeout(historyTimerRef.current);

    // Si hay snapshot pendiente, restaurarlo directamente
    if (pendingSnapshotRef.current !== null) {
      const targetState = pendingSnapshotRef.current;
      pendingSnapshotRef.current = null;

      setEvalData((current) => {
        futureStatesRef.current = [current, ...futureStatesRef.current];
        return targetState;
      });

      setCanRedo(futureStatesRef.current.length > 0);
      // canUndo no cambia — no se agregó nada a past

      clearTimeout(saveTimer.current);
      saveTimer.current = setTimeout(() => {
        if (evalActivaId && storageRef.current) {
          saveEval(evalActivaId, targetState);
        }
      }, 1500);
      return;
    }

    const past = pastStatesRef.current;
    if (past.length === 0) {
      setCanUndo(false);
      return;
    }

    const newPast = [...past];
    const previous = newPast.pop();

    setEvalData((current) => {
      futureStatesRef.current = [current, ...futureStatesRef.current];
      return previous;
    });

    pastStatesRef.current = newPast;
    setCanUndo(pastStatesRef.current.length > 0);
    setCanRedo(futureStatesRef.current.length > 0);

    // Guardar el estado restaurado
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      if (evalActivaId && storageRef.current) {
        saveEval(evalActivaId, previous);
      }
    }, 1500);
  }, [evalActivaId, saveEval]);

  // Redo: restaurar el siguiente estado
  const redoEvalData = useCallback(() => {
    // Al hacer redo, cancelar cualquier snapshot pendiente
    clearTimeout(historyTimerRef.current);
    pendingSnapshotRef.current = null;

    const future = futureStatesRef.current;
    if (future.length === 0) return;

    const newFuture = [...future];
    const next = newFuture.shift();

    setEvalData((current) => {
      pastStatesRef.current = [...pastStatesRef.current, current];
      return next;
    });

    futureStatesRef.current = newFuture;
    setCanUndo(pastStatesRef.current.length > 0);
    setCanRedo(futureStatesRef.current.length > 0);

    // Guardar el estado restaurado
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      if (evalActivaId && storageRef.current) {
        saveEval(evalActivaId, next);
      }
    }, 1500);
  }, [evalActivaId, saveEval]);

  const crearEvaluacion = useCallback(async (nombre) => {
    if (!userRef.current || !storageRef.current) return null;

    const evalName = nombre?.trim() || "Nueva evaluación";
    const id = await storageRef.current.create({
      nombre: evalName,
      escala: EMPTY_EVAL.escala,
      criterios: EMPTY_EVAL.criterios,
      alumnos: [],
    });

    return id;
  }, []);

  const clonarEvaluacion = useCallback(async (id, nombre) => {
    if (!storageRef.current || !id) return null;
    const existing = await storageRef.current.get(id);
    if (!existing) return null;

    const cloneName =
      nombre?.trim() ||
      `${existing.nombre || "Evaluación"} - Copia`;

    const newId = await storageRef.current.create({
      nombre: cloneName,
      escala: existing.escala ?? EMPTY_EVAL.escala,
      criterios: structuredClone(existing.criterios) ?? EMPTY_EVAL.criterios,
      alumnos: [], // por diseño: la copia no trae alumnos ni puntajes
    });

    return newId;
  }, []);

  const eliminarEvaluacion = useCallback(async (id) => {
    if (!storageRef.current) return;
    await storageRef.current.delete(id);
  }, []);

  // ✅ Reset de evaluaciones
  const resetEvaluations = useCallback(() => {
    setEvaluaciones([]);
    setEvalActivaId(null);
    setEvalData(EMPTY_EVAL);
    storageRef.current = null;
    clearTimeout(saveTimer.current);
    clearTimeout(historyTimerRef.current);
    pendingSnapshotRef.current = null;
  }, []);

  useEffect(() => {
    return () => {
      clearTimeout(saveTimer.current);
      clearTimeout(historyTimerRef.current);
    };
  }, []);

  return {
    evaluaciones,
    evalActivaId,
    evalData,
    saving,
    seleccionarEval,
    updateEvalData,
    undoEvalData,
    redoEvalData,
    canUndo,
    canRedo,
    crearEvaluacion,
    eliminarEvaluacion,
    clonarEvaluacion,
    resetEvaluations, // ✅ Exportado
  };
}
