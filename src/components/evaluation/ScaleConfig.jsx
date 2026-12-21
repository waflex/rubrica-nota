import { AdjustmentsHorizontalIcon, ChevronDownIcon } from "@heroicons/react/24/outline";
// src/components/evaluation/ScaleConfig.jsx
import { SCALE_FIELDS } from "../../utils/constants";

/**
 * Componente para configurar la escala de evaluación
 * @param {Object} scale - Configuración actual de la escala
 * @param {Function} onChange - Callback cuando cambia un campo
 */
export default function ScaleConfig({ scale, onChange }) {
  return (
    <details className="group rounded-2xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
      <summary className="flex items-center gap-3 p-4 text-sm">
        <AdjustmentsHorizontalIcon className="size-5 text-blue-600 dark:text-blue-400 shrink-0" />
        <span className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <strong>Escala de notas</strong>
          <span className="text-gray-500 dark:text-gray-300 text-xs sm:text-sm">
            {scale.nMin} a {scale.nMax} · Aprobación {scale.nApr} · Exigencia {scale.exigencia}%
          </span>
        </span>
        <ChevronDownIcon className="size-4 ml-auto shrink-0 group-open:rotate-180" />
      </summary>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 px-4 pb-4">
        {SCALE_FIELDS.map(({ label, key, step, min, max }) => (
          <div key={key}>
            <label 
              htmlFor={`scale-${key}`}
              className="block text-xs text-gray-500 dark:text-gray-400 mb-1.5 font-medium"
            >
              {label}
            </label>
            <div className="relative">
              <input
                id={`scale-${key}`}
                type="number"
                step={step}
                min={min}
                max={max}
                value={scale[key]}
                onChange={(e) => onChange(key, e.target.value)}
                className="w-full border border-gray-200 dark:border-gray-600 rounded-lg px-3 py-2 text-sm text-gray-800 dark:text-gray-200 bg-white dark:bg-gray-700 
                  focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
                  transition-all hover:border-gray-300 dark:hover:border-gray-500"
              />
              {key === "exigencia" && (
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400 dark:text-gray-500 pointer-events-none">
                  %
                </span>
              )}
            </div>
          </div>
        ))}
      </div>

    </details>
  );
}
