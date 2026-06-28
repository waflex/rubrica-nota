// src/components/privacy/ConsentBanner.jsx
import { useState } from "react";
import { ShieldCheckIcon } from "@heroicons/react/24/outline";
import PrivacyModal from "./PrivacyModal";

/**
 * Banner de consentimiento de datos según Ley 21.719 (Chile)
 *
 * Se muestra al usuario en su primera visita hasta que acepte
 * o rechace las cookies de analytics.
 *
 * @param {Object} consent - Estado actual de consentimiento
 * @param {Function} onAcceptAll - Aceptar analytics + necesario
 * @param {Function} onAcceptNecessary - Solo necesario (denegar analytics)
 */
export default function ConsentBanner({
  hasConsent,
  onAcceptAll,
  onAcceptNecessary,
}) {
  const [showPrivacy, setShowPrivacy] = useState(false);

  // No mostrar si ya consintió
  if (hasConsent) return null;

  return (
    <>
      <div
        className="fixed bottom-0 left-0 right-0 z-40 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800 shadow-[0_-4px_20px_rgba(0,0,0,0.08)] animate-in slide-in-from-bottom"
        role="dialog"
        aria-label="Aviso de privacidad"
      >
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 sm:py-5">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            {/* Icono */}
            <div className="hidden sm:flex shrink-0 p-2 rounded-lg bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400">
              <ShieldCheckIcon className="size-6" />
            </div>

            {/* Texto */}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-gray-800 dark:text-gray-200">
                Protección de datos personales
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 leading-relaxed">
                Este sitio utiliza cookies necesarias para su funcionamiento y
                cookies analíticas para mejorar tu experiencia. Al hacer clic en
                "Aceptar todas", aceptas el uso de cookies según nuestra{" "}
                <button
                  onClick={() => setShowPrivacy(true)}
                  className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 underline underline-offset-2 transition-colors cursor-pointer"
                >
                  Política de Privacidad
                </button>
                , conforme a la{" "}
                <span className="font-medium text-gray-600 dark:text-gray-400">
                  Ley 21.719
                </span>{" "}
                de Protección de Datos Personales de Chile.
              </p>
            </div>

            {/* Botones */}
            <div className="flex flex-col sm:flex-row gap-2 shrink-0 w-full sm:w-auto">
              <button
                onClick={onAcceptNecessary}
                className="w-full sm:w-auto px-4 py-2 text-xs font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 
                  hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition-colors cursor-pointer"
              >
                Solo necesario
              </button>
              <button
                onClick={onAcceptAll}
                className="w-full sm:w-auto px-5 py-2 text-xs font-medium text-white bg-blue-600 
                  hover:bg-blue-700 rounded-lg transition-colors cursor-pointer shadow-sm"
              >
                Aceptar todas
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Modal de privacidad */}
      {showPrivacy && <PrivacyModal onClose={() => setShowPrivacy(false)} />}
    </>
  );
}
