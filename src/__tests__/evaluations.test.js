import { act, createElement, StrictMode, useLayoutEffect } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { useEvaluations } from "../hooks/useEvaluations";
import { LocalStorage } from "../services/storage";

vi.mock("../services/firebase", () => ({ db: null }));

const user = { uid: "local", isAnonymous: true };
let api, root, a, b;
const store = new LocalStorage();

function Harness() {
  const value = useEvaluations(user);
  useLayoutEffect(() => { api = value; }, [value]);
  return null;
}

const select = id => act(() => api.seleccionarEval(id));
const rename = nombre => act(() => api.updateEvalData(prev => ({ ...prev, nombre })));
const waitForSave = () => act(async () => { await vi.advanceTimersByTimeAsync(1500); });

beforeEach(async () => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  vi.useFakeTimers();
  root = createRoot(document.createElement("div"));
  act(() => root.render(createElement(StrictMode, null, createElement(Harness))));
  await act(async () => {
    a = await api.crearEvaluacion("A");
    b = await api.crearEvaluacion("B");
  });
  select(a);
});

afterEach(() => {
  act(() => root.unmount());
  localStorage.clear();
  vi.restoreAllMocks();
  vi.useRealTimers();
  delete globalThis.IS_REACT_ACT_ENVIRONMENT;
});

it("guarda cada edición en su propia evaluación al cambiar rápidamente", async () => {
  rename("A editada");
  select(b);
  rename("B editada");
  await waitForSave();
  expect((await store.get(a)).nombre).toBe("A editada");
  expect((await store.get(b)).nombre).toBe("B editada");
  expect(api.saving).toBe(false);
});

it("permite deshacer y rehacer en modo local sin mezclar historiales", async () => {
  rename("Primero");
  rename("Segundo");
  act(() => api.undoEvalData());
  expect(api.evalData.nombre).toBe("A");
  act(() => api.redoEvalData());
  await waitForSave();
  expect((await store.get(a)).nombre).toBe("Segundo");
  select(b);
  expect(api.canUndo).toBe(false);
});

it("conserva el borrador tras un error y permite reintentar", async () => {
  vi.spyOn(LocalStorage.prototype, "update").mockRejectedValueOnce(new Error("Sin espacio"));
  rename("Pendiente");
  await waitForSave();
  expect(api.saveErrors).toEqual([{ id: a, nombre: "Pendiente" }]);
  select(b);
  select(a);
  expect(api.evalData.nombre).toBe("Pendiente");
  await act(async () => api.retrySave(a));
  expect(api.saveErrors).toEqual([]);
  expect((await store.get(a)).nombre).toBe("Pendiente");
});

it("duplica los puntajes incluso antes de que termine el autoguardado", async () => {
  const alumnos = [{ id: "1", nombre: "Ejemplo", puntajes: { c1: 18 } }];
  act(() => api.updateEvalData(prev => ({ ...prev, alumnos })));
  await act(async () => {
    const id = await api.clonarEvaluacion(a);
    expect((await store.get(id)).alumnos).toEqual(alumnos);
  });
  await waitForSave();
});

it("descarta los guardados pendientes al eliminar una evaluación", async () => {
  rename("Eliminar");
  await act(async () => api.eliminarEvaluacion(a));
  await waitForSave();
  expect(await store.get(a)).toBeNull();
  expect(api.evalActivaId).toBeNull();
  expect(api.saveErrors).toEqual([]);
});

it("conserva la rúbrica personalizada al volver al inicio y retomar", async () => {
  const criterios = [{ id: "c1", nombre: "Exposición", puntajeMax: 100 }];
  let id;
  await act(async () => { id = await api.crearEvaluacion("Ejemplo", criterios); });
  select(id);
  rename("Disertación individual");
  select(null);
  expect(api.evalActivaId).toBeNull();
  expect(api.canUndo).toBe(false);
  await waitForSave();
  select(id);
  expect(api.evalData.nombre).toBe("Disertación individual");
  expect(api.evalData.criterios).toEqual(criterios);
});
