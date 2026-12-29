import {
  CircleStackIcon,
  CloudIcon,
  DocumentDuplicateIcon,
  DocumentPlusIcon,
  XMarkIcon,
  HomeIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";
import { useState } from "react";
import KoFiButton from "../ui/KoFiButton";

/**
 * Sidebar de navegación con lista de evaluaciones
 * @param {boolean} isOpen - Si el sidebar está abierto
 * @param {Array} evaluaciones - Lista de evaluaciones
 * @param {string} evalActivaId - ID de la evaluación activa
 * @param {Function} onSelect - Seleccionar evaluación
 * @param {Function} onDelete - Eliminar evaluación
 * @param {Function} onCreate - Crear nueva evaluación
 * @param {Function} onClone - Duplicar evaluación (id, nombre?) => Promise<newId|null>
 * @param {Object} user - Usuario actual
 */
export default function Sidebar({
  isOpen,
  mobileOpen,
  onClose,
  onHome,
  evaluaciones,
  evalActivaId,
  onSelect,
  onDelete,
  onCreate,
  onClone,
  user,
}) {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newEvalName, setNewEvalName] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  // Estado para el modal de duplicar
  const [showCloneModal, setShowCloneModal] = useState(false);
  const [cloneTarget, setCloneTarget] = useState(null); // { id, nombre }
  const [cloneName, setCloneName] = useState("");
  const [cloning, setCloning] = useState(false);

  const handleOpenClone = (eva) => {
    setCloneTarget({ id: eva.id, nombre: eva.nombre || "Evaluación" });
    setCloneName(`${eva.nombre || "Evaluación"} - Copia`);
    setShowCloneModal(true);
  };

  const handleCloneConfirm = async () => {
    if (!cloneTarget || cloning) return;
    setCloning(true);
    try {
      const newId = await onClone?.(cloneTarget.id, cloneName.trim());
      if (newId) {
        onSelect(newId);
        setShowCloneModal(false);
        setCloneTarget(null);
        setCloneName("");
      }
    } catch (err) {
      console.error("Error duplicando evaluación", err);
    } finally {
      setCloning(false);
    }
  };

  const handleCreate = () => {
    onCreate(newEvalName);
    setNewEvalName("");
    setShowCreateModal(false);
  };

  const handleDelete = async (id, nombre) => {
    if (deletingId === id) return; // Evitar doble clic

    if (!confirm(`¿Eliminar "${nombre}"?\n\nEsta acción no se puede deshacer.`))
      return;

    setDeletingId(id);
    try {
      await onDelete(id);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <>
      {mobileOpen && <button aria-label="Cerrar panel" onClick={onClose}
        className="fixed inset-0 z-40 bg-slate-950/45 lg:hidden" />}
      <aside
        onKeyDown={event => { if (event.key === "Escape") onClose(); }}
        className={`sidebar ${isOpen ? "lg:flex" : "lg:hidden"} ${mobileOpen ? "flex" : "hidden"}
          fixed lg:sticky top-0 left-0 z-50 lg:z-auto h-dvh w-[min(85vw,268px)]
          bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 flex-col shrink-0`}
      >
      <div className="px-5 pt-5 pb-3">
        <div className="flex items-center justify-between mb-7">
          <button className="brand" onClick={() => { onHome(); onClose(); }}>
            <img src="/favicon.svg" alt="" width="36" height="36" />MiRubrica
          </button>
          <button className="lg:hidden p-2" onClick={onClose} aria-label="Cerrar menú"><XMarkIcon className="size-5" /></button>
        </div>
        <button className="primary w-full" onClick={() => setShowCreateModal(true)}>
          <DocumentPlusIcon className="size-5" /> Nueva evaluación
        </button>
        <button className="home-link" aria-current={!evalActivaId ? "page" : undefined}
          onClick={() => { onHome(); onClose(); }}>
          <HomeIcon className="size-5" /> Inicio
        </button>
      </div>

      {/* Lista de evaluaciones */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-3">
          <p className="sidebar-section-label text-[11px] font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-widest px-1 mb-2">
            Mis evaluaciones
            {evaluaciones.length > 0 && (
              <span className="ml-1 text-gray-500 dark:text-gray-400">
                ({evaluaciones.length})
              </span>
            )}
          </p>

          <div className="space-y-1">
            {evaluaciones.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-300 mb-1">Sin evaluaciones</p>
                <p className="text-xs text-gray-400 dark:text-gray-500">
                  Crea una para comenzar
                </p>
              </div>
            ) : (
              evaluaciones.map((eva) => (
                <div
                  key={eva.id}
                  onClick={() => onSelect(eva.id)}
                  className={`
                    evaluation-link group flex items-center justify-between rounded-lg px-3 py-2 cursor-pointer
                    transition-all duration-150
                    ${
                      evalActivaId === eva.id
                        ? "bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 shadow-sm"
                        : "hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300"
                    }
                    ${deletingId === eva.id ? "opacity-50 pointer-events-none" : ""}
                  `}
                  role="button"
                  aria-current={evalActivaId===eva.id?"page":undefined}
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.target !== e.currentTarget) return;
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onSelect(eva.id);
                    }
                  }}
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-sm truncate font-medium">
                      {eva.nombre || "Sin nombre"}
                    </p>
                    <p className="text-xs text-gray-400 dark:text-gray-500 truncate mt-0.5">
                      {eva.alumnos?.length || 0} alumnos ·{" "}
                      {eva.criterios?.length || 0} criterios
                    </p>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(eva.id, eva.nombre);
                    }}
                    disabled={deletingId === eva.id}
                    className={`
                      lg:opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 text-gray-500 dark:text-gray-400 hover:text-red-400 dark:hover:text-red-400
                      text-xs ml-2 transition-all p-1 rounded hover:bg-red-50 dark:hover:bg-red-900/30
                      ${evalActivaId === eva.id ? "opacity-100" : ""}
                      ${deletingId === eva.id ? "animate-pulse" : ""}
                    `}
                    aria-label={`Eliminar ${eva.nombre}`}
                    title="Eliminar evaluación"
                  >
                    {deletingId === eva.id ? (
                      <div className="w-4 h-4 border-2 border-gray-300 border-t-red-500 rounded-full animate-spin" />
                    ) : (
                      <TrashIcon className="size-4" />
                    )}
                  </button>
                  {/* Duplicar */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleOpenClone(eva);
                    }}
                    className={`lg:opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 text-gray-500 dark:text-gray-400 hover:text-blue-500 dark:hover:text-blue-400 text-xs ml-1 transition-all p-1.5 rounded hover:bg-blue-50 dark:hover:bg-blue-900/30`}
                    title="Duplicar evaluación"
                    aria-label={`Duplicar ${eva.nombre}`}
                  >
                    <DocumentDuplicateIcon className="size-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Footer del sidebar */}
      <div className="p-5 border-t border-gray-100 dark:border-gray-800">
        <div className="text-xs text-gray-400 dark:text-gray-500 text-center">
          {user?.isAnonymous ? (
            <p className="flex items-center gap-1.5">
              <CircleStackIcon className="size-4 text-gray-500" />
              Guardado en este dispositivo
            </p>
          ) : (
            <p className="flex items-center gap-1.5">
              <CloudIcon className="size-4 text-blue-500" />
              Datos sincronizados en la nube
            </p>
          )}
          {/* Créditos */}
          
            {/* Ko-fi button (minimal) */}
            <KoFiButton />
        </div>
      </div>

      {/* Modal para crear evaluación (inline en sidebar) */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl w-full max-w-sm mx-4 overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-700">
              <h3 className="text-base font-semibold text-gray-800 dark:text-gray-200">
                Nueva evaluación
              </h3>
            </div>

            <div className="px-6 py-5 space-y-4">
              <div>
                <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1 font-medium">
                  Nombre de la evaluación
                </label>
                <input
                  autoFocus
                  value={newEvalName}
                  onChange={(e) => setNewEvalName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.target !== e.currentTarget) return;
                    if (e.key === "Enter") handleCreate();
                    if (e.key === "Escape") setShowCreateModal(false);
                  }}
                  placeholder="Ej: Prueba 1, Proyecto Final…"
                  className="w-full border border-gray-200 dark:border-gray-600 rounded-lg px-3 py-2 text-sm text-gray-800 dark:text-gray-200 bg-white dark:bg-gray-700
                    focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>

            <div className="px-6 py-4 bg-gray-50 dark:bg-gray-700 flex gap-2">
              <button
                onClick={() => setShowCreateModal(false)}
                className="flex-1 bg-white dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 text-sm font-medium py-2 
                  rounded-lg border border-gray-200 dark:border-gray-600 transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <button
                onClick={handleCreate}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium py-2 
                  rounded-lg transition-colors cursor-pointer"
              >
                Crear
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal para duplicar evaluación */}
      {showCloneModal && cloneTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl w-full max-w-sm mx-4 overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-700">
              <h3 className="text-base font-semibold text-gray-800 dark:text-gray-200 flex items-center gap-2">
                <DocumentDuplicateIcon className="size-5 text-blue-500" />
                Duplicar evaluación
              </h3>
            </div>

            <div className="px-6 py-5 space-y-4">
              <div>
                <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1 font-medium">
                  Nombre de la copia
                </label>
                <input
                  autoFocus
                  value={cloneName}
                  onChange={(e) => setCloneName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.target !== e.currentTarget) return;
                    if (e.key === "Enter") handleCloneConfirm();
                    if (e.key === "Escape") {
                      setShowCloneModal(false);
                      setCloneTarget(null);
                    }
                  }}
                  placeholder="Nombre de la copia…"
                  className="w-full border border-gray-200 dark:border-gray-600 rounded-lg px-3 py-2 text-sm text-gray-800 dark:text-gray-200 bg-white dark:bg-gray-700
                    focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">
                  Se duplicarán los criterios, la escala, los alumnos y sus
                  puntajes.
                </p>
              </div>
            </div>

            <div className="px-6 py-4 bg-gray-50 dark:bg-gray-700 flex gap-2">
              <button
                onClick={() => {
                  setShowCloneModal(false);
                  setCloneTarget(null);
                  setCloneName("");
                }}
                disabled={cloning}
                className="flex-1 bg-white dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 text-sm font-medium py-2 
                  rounded-lg border border-gray-200 dark:border-gray-600 transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancelar
              </button>
              <button
                onClick={handleCloneConfirm}
                disabled={cloning || !cloneName.trim()}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium py-2 
                  rounded-lg transition-colors cursor-pointer disabled:opacity-50 flex items-center justify-center gap-1.5"
              >
                {cloning ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Duplicando…
                  </>
                ) : (
                  <>
                    <DocumentDuplicateIcon className="size-4" />
                    Duplicar
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
      </aside>
    </>
  );
}
