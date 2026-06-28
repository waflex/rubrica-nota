// src/components/privacy/DataManagement.jsx
import { useState, useMemo } from "react";
import toast from "react-hot-toast";
import Modal from "../ui/Modal";
import { getStorageService } from "../../services/storage";
import {
  ArrowDownTrayIcon,
  TrashIcon,
  ShieldCheckIcon,
  ExclamationTriangleIcon,
} from "@heroicons/react/24/outline";

const CONFIRM_TEXT = "ELIMINAR";

/**
 * Modal de gestión de datos personales (ARCOP)
 *
 * Permite al usuario:
 * - Exportar todos sus datos (Portabilidad)
 * - Eliminar todos sus datos (Cancelación/Supresión)
 *
 * @param {Object} user - Usuario actual
 * @param {Function} onClose - Cerrar modal
 * @param {Function} onDataDeleted - Callback cuando se eliminan los datos
 */
export default function DataManagement({
  user,
  onClose,
  onDataDeleted,
}) {
  const storageRef = useMemo(() => getStorageService(user), [user]);
  const [exporting, setExporting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState("");
  const [step, setStep] = useState("menu"); // menu | confirm-export | confirm-delete

  /**
   * Exportar todos los datos (Portabilidad ARCOP)
   */
  const handleExport = async () => {
    if (!storageRef) return;
    setExporting(true);
    try {
      const data = await storageRef.exportAll(user);

      const blob = new Blob([JSON.stringify(data, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `rubrica-notas-datos-${new Date().toISOString().split("T")[0]}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);

      toast.success("Datos exportados correctamente");
      setStep("menu");
    } catch (err) {
      console.error("Error al exportar datos:", err);
      toast.error("Error al exportar los datos");
    } finally {
      setExporting(false);
    }
  };

  /**
   * Eliminar todos los datos (Cancelación ARCOP)
   */
  const handleDeleteAll = async () => {
    if (!storageRef || confirmDelete !== CONFIRM_TEXT) return;
    setDeleting(true);
    try {
      await storageRef.deleteAll();
      toast.success("Todos tus datos han sido eliminados");
      onDataDeleted?.();
      onClose();
    } catch (err) {
      console.error("Error al eliminar datos:", err);
      toast.error("Error al eliminar los datos");
    } finally {
      setDeleting(false);
    }
  };

  /**
   * Descargar un resumen en pantalla
   */
  const downloadSample = () => {
    const sample = {
      perfil: {
        nombre: user?.displayName || "Usuario",
        email: user?.email || "local",
        tipo: user?.isAnonymous ? "anónimo" : "google",
      },
      evaluaciones: [
        {
          id: "ejemplo-1",
          nombre: "Prueba 1 - Matemáticas",
          criterios: [
            { id: "c1", nombre: "Contenido", puntajeMax: 40 },
            { id: "c2", nombre: "Presentación", puntajeMax: 30 },
          ],
          alumnos: [
            { id: "a1", nombre: "Ejemplo", puntajes: { c1: 35, c2: 25 } },
          ],
        },
      ],
      metadata: {
        exportadoEn: new Date().toISOString(),
        versionApp: "1.0",
        formato: "json-arcop-v1",
      },
    };

    const blob = new Blob([JSON.stringify(sample, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "rubrica-notas-ejemplo-export.json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const isAnonymous = user?.isAnonymous;

  return (
    <Modal title="Mis Datos Personales" onClose={onClose} size="lg">
      <div className="space-y-5">
        {/* Encabezado informativo */}
        <div className="flex items-start gap-3 p-4 bg-blue-50 dark:bg-blue-900/30 rounded-xl border border-blue-100 dark:border-blue-800">
          <ShieldCheckIcon className="size-6 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-blue-800 dark:text-blue-200">
              Derechos ARCOP — Ley 21.719
            </p>
            <p className="text-xs text-blue-600 dark:text-blue-400 mt-1">
              De acuerdo a la Ley de Protección de Datos Personales de Chile,
              puedes solicitar la portabilidad o eliminación de tus datos en
              cualquier momento.
            </p>
          </div>
        </div>

        {/* Información del perfil */}
        <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 space-y-1">
          <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
            Tu perfil
          </p>
          <p className="text-sm text-gray-800 dark:text-gray-200">
            {user?.displayName || "Usuario anónimo"}
          </p>
          <p className="text-xs text-gray-400 dark:text-gray-500">
            {isAnonymous
              ? "Modo local — datos guardados solo en este navegador"
              : `Sincronizado con Google — ${user?.email || ""}`}
          </p>
        </div>

        {/* Botones de acciones */}
        {step === "menu" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Exportar */}
            <button
              onClick={handleExport}
              disabled={exporting}
              className="flex flex-col items-center gap-2 p-6 bg-white dark:bg-gray-800 border-2 border-blue-100 dark:border-blue-900 
                hover:border-blue-300 dark:hover:border-blue-700 rounded-xl transition-all cursor-pointer disabled:opacity-50
                hover:shadow-sm group"
            >
              <ArrowDownTrayIcon className="size-8 text-blue-500 group-hover:scale-110 transition-transform" />
              <div className="text-center">
                <p className="text-sm font-semibold text-gray-800 dark:text-gray-200">
                  Exportar mis datos
                </p>
                <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
                  Descarga un archivo JSON con todas tus evaluaciones
                </p>
              </div>
              {exporting && (
                <div className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
              )}
            </button>

            {/* Eliminar */}
            <button
              onClick={() => setStep("confirm-delete")}
              className="flex flex-col items-center gap-2 p-6 bg-white dark:bg-gray-800 border-2 border-red-100 dark:border-red-900 
                hover:border-red-300 dark:hover:border-red-700 rounded-xl transition-all cursor-pointer hover:shadow-sm group"
            >
              <TrashIcon className="size-8 text-red-400 group-hover:scale-110 transition-transform" />
              <div className="text-center">
                <p className="text-sm font-semibold text-gray-800 dark:text-gray-200">
                  Eliminar todos mis datos
                </p>
                <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
                  Borra permanentemente todas tus evaluaciones
                </p>
              </div>
            </button>
          </div>
        )}

        {/* Paso de confirmación de eliminación */}
        {step === "confirm-delete" && (
          <div className="space-y-4">
            <div className="flex items-start gap-3 p-4 bg-red-50 dark:bg-red-900/30 rounded-xl border border-red-200 dark:border-red-800">
              <ExclamationTriangleIcon className="size-6 text-red-500 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-red-800 dark:text-red-200">
                  ¿Estás seguro?
                </p>
                <p className="text-xs text-red-600 dark:text-red-400 mt-1">
                  Esta acción eliminará{" "}
                  <strong>todas tus evaluaciones, criterios y notas</strong>{" "}
                  almacenadas.
                  {!isAnonymous &&
                    " También se eliminarán los datos sincronizados en la nube."}
                  <br />
                  <strong className="text-red-700">
                    Esta acción no se puede deshacer.
                  </strong>
                </p>
              </div>
            </div>

            <div>
              <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1.5 font-medium">
                Escribe <span className="font-bold text-red-600 dark:text-red-400">ELIMINAR</span>{" "}
                para confirmar:
              </label>
              <input
                value={confirmDelete}
                onChange={(e) => setConfirmDelete(e.target.value)}
                placeholder="ELIMINAR"
                autoFocus
                className="w-full border border-gray-200 dark:border-gray-600 rounded-lg px-3 py-2 text-sm text-gray-800 dark:text-gray-200 bg-white dark:bg-gray-800
                  focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
              />
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => {
                  setStep("menu");
                  setConfirmDelete("");
                }}
                disabled={deleting}
                className="flex-1 bg-white dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 text-sm font-medium py-2.5 
                  rounded-lg border border-gray-200 dark:border-gray-600 transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancelar
              </button>
              <button
                onClick={handleDeleteAll}
                disabled={confirmDelete !== CONFIRM_TEXT || deleting}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white text-sm font-medium py-2.5 
                  rounded-lg transition-colors cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {deleting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Eliminando…
                  </>
                ) : (
                  <>
                    <TrashIcon className="size-4" />
                    Eliminar todo
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* Información adicional */}
        <div className="pt-3 border-t border-gray-100 dark:border-gray-700">
          <details className="group">
            <summary className="text-xs text-gray-400 dark:text-gray-500 cursor-pointer hover:text-gray-600 dark:hover:text-gray-300 transition-colors select-none">
              ¿Qué contiene el archivo de exportación?
            </summary>
            <div className="mt-2 text-xs text-gray-500 dark:text-gray-400 space-y-1">
              <p>El archivo JSON incluye:</p>
              <ul className="list-disc list-inside ml-2 space-y-0.5">
                <li>Tus datos de perfil (nombre, email)</li>
                <li>Todas tus evaluaciones con criterios, alumnos y notas</li>
                <li>Metadatos de la exportación (fecha, versión)</li>
              </ul>
              <button
                onClick={downloadSample}
                className="text-blue-500 hover:text-blue-600 underline underline-offset-2 mt-1 cursor-pointer"
              >
                Descargar ejemplo del formato
              </button>
            </div>
          </details>
        </div>
      </div>
    </Modal>
  );
}
