// src/hooks/useTheme.js
import { useState, useEffect, useCallback } from "react";

const STORAGE_KEY = "rubrica_notas_theme";
const DARK_CLASS = "dark";

/**
 * Hook para gestionar el modo oscuro/claro.
 * Persiste la preferencia en localStorage y aplica la clase `dark` en <html>.
 */
export function useTheme() {
  const [theme, setTheme] = useState(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === "dark" || stored === "light") return stored;

    // Si no hay preferencia guardada, usar la del sistema
    return window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add(DARK_CLASS);
    } else {
      root.classList.remove(DARK_CLASS);
    }
    localStorage.setItem(STORAGE_KEY, theme);
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  }, []);

  return { theme, toggleTheme, isDark: theme === "dark" };
}
