import { act } from "react";
import { createRoot } from "react-dom/client";
import { it, expect, vi } from "vitest";
import Home from "../components/layout/Home";

it.each(["Disertación", "Informe escrito", "Trabajo en equipo"])(
  "permite revisar %s antes de crear una rúbrica de 100 puntos",
  async (name) => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    const container = document.createElement("div");
    const root = createRoot(container);
    const create = vi.fn();
    const button = label => [...container.querySelectorAll("button"), ...document.body.querySelectorAll("[role=dialog] button")]
      .find(el => el.textContent.includes(label));
    try {
      act(() => root.render(<Home onCreate={create} />));
      act(() => button(name).click());
      expect(create).not.toHaveBeenCalled();
      await act(async () => button("Usar plantilla").click());
      expect(create).toHaveBeenCalledTimes(1);
      const [title, criteria] = create.mock.calls[0];
      expect(title).toBe(name);
      expect(new Set(criteria.map(c => c.id)).size).toBe(criteria.length);
      expect(criteria.reduce((sum, c) => sum + c.puntajeMax, 0)).toBe(100);
    } finally {
      act(() => root.unmount());
      delete globalThis.IS_REACT_ACT_ENVIRONMENT;
    }
  },
);
