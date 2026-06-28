// src/hooks/useConsent.js
import { useState, useEffect, useCallback } from "react";

const STORAGE_KEY = "rubrica_consent";
const CONSENT_VERSION = "1.0";

/**
 * Estado inicial de consentimiento (todo denegado)
 */
const DENIED_CONSENT = {
  analytics: false,
  necessary: true, // siempre true, no se puede denegar
  version: CONSENT_VERSION,
  updatedAt: null,
};

/**
 * Carga el consentimiento guardado en localStorage
 */
function loadConsent() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      // Si la versión cambió, reiniciar consentimiento
      if (parsed.version !== CONSENT_VERSION) return DENIED_CONSENT;
      return {
        analytics: parsed.analytics ?? false,
        necessary: true,
        version: CONSENT_VERSION,
        updatedAt: parsed.updatedAt ?? null,
      };
    }
  } catch (e) {
    console.warn("Error al cargar consentimiento:", e);
  }
  return null; // sin consentimiento guardado
}

/**
 * Guarda el consentimiento en localStorage y actualiza gtag
 */
function saveConsent(consent) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(consent));
  } catch (e) {
    console.warn("Error al guardar consentimiento:", e);
  }

  // Actualizar gtag si está disponible
  if (typeof gtag !== "undefined") {
    gtag("consent", "update", {
      analytics_storage: consent.analytics ? "granted" : "denied",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
    });

    // Si se acaba de aceptar analytics, enviar pageview
    if (consent.analytics) {
      gtag("event", "page_view", {
        page_title: document.title,
        page_location: window.location.href,
        page_path: window.location.pathname,
      });
    }
  }
}

/**
 * Hook para gestionar el consentimiento según Ley 21.719
 *
 * @returns {Object} { consent, isLoaded, acceptAll, acceptNecessary, openSettings }
 */
export function useConsent() {
  const [consent, setConsent] = useState(() => {
    // Cargar al inicio (sincrónico para evitar parpadeo)
    const saved = loadConsent();
    return saved ?? DENIED_CONSENT;
  });
  const [isLoaded, setIsLoaded] = useState(false);

  // Marcar como cargado después del primer render
  useEffect(() => {
    setIsLoaded(true);
  }, []);

  // Aplicar configuración de gtag al cargar
  useEffect(() => {
    if (typeof gtag !== "undefined") {
      gtag("consent", "update", {
        analytics_storage: consent.analytics ? "granted" : "denied",
        ad_storage: "denied",
        ad_user_data: "denied",
        ad_personalization: "denied",
      });
    }
  }, []); // solo al montar

  /**
   * Aceptar todas las cookies (analytics + necesario)
   */
  const acceptAll = useCallback(() => {
    const newConsent = {
      ...DENIED_CONSENT,
      analytics: true,
      updatedAt: new Date().toISOString(),
    };
    setConsent(newConsent);
    saveConsent(newConsent);
  }, []);

  /**
   * Aceptar solo lo necesario (denegar analytics)
   */
  const acceptNecessary = useCallback(() => {
    const newConsent = {
      ...DENIED_CONSENT,
      analytics: false,
      updatedAt: new Date().toISOString(),
    };
    setConsent(newConsent);
    saveConsent(newConsent);
  }, []);

  /**
   * Verificar si el usuario ya ha dado consentimiento
   */
  const hasConsent = consent?.updatedAt != null;

  return {
    consent,
    isLoaded,
    hasConsent,
    acceptAll,
    acceptNecessary,
  };
}

export default useConsent;
