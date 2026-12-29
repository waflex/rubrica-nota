// src/components/layout/Header.jsx
import { useState, useEffect, useCallback } from "react";
import {
  ArrowRightOnRectangleIcon,
  UserGroupIcon, ClipboardDocumentListIcon, TableCellsIcon, DocumentTextIcon,
  Bars3Icon, ArrowUpTrayIcon, ArrowDownTrayIcon, ChevronDownIcon,
  UserIcon,
  CloudArrowUpIcon,
  LockClosedIcon,
  ShieldCheckIcon,
  SunIcon,
  MoonIcon,
  ArrowUturnLeftIcon,
  ArrowUturnRightIcon,
} from "@heroicons/react/24/outline";

export default function Header({
  user,
  saving,
  saveFailed,
  theme,
  onToggleTheme,
  onToggleSidebar,
  sidebarOpen,
  onHome,
  onImportAlumnos,
  onImportRubrica,
  onExportExcel,
  onExportPdf,
  onLogin,
  onLogout,
  loginLoading,
  evalNombre,
  onEvalNombreChange,
  hasActiveEval,
  onOpenDataManagement,
  // Undo/redo
  canUndo,
  canRedo,
  onUndo,
  onRedo,
}) {
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showImportMenu, setShowImportMenu] = useState(false);
  const [showExportMenu, setShowExportMenu] = useState(false);

  const handleBlur = useCallback((setter) => {
    setTimeout(() => {if(!document.body.classList.contains("driver-active"))setter(false)}, 200);
  }, []);

  // Keyboard shortcuts: Ctrl+Z / Ctrl+Shift+Z
  useEffect(() => {
    const handleKeyboard = (e) => {
      if (!hasActiveEval) return;
      // Ignorar si el foco está en un input
      if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;

      if ((e.ctrlKey || e.metaKey) && e.key === "z" && !e.shiftKey) {
        e.preventDefault();
        onUndo?.();
      }
      if ((e.ctrlKey || e.metaKey) && (e.key === "y" || (e.key === "z" && e.shiftKey))) {
        e.preventDefault();
        onRedo?.();
      }
    };

    window.addEventListener("keydown", handleKeyboard);
    return () => window.removeEventListener("keydown", handleKeyboard);
  }, [hasActiveEval, onUndo, onRedo]);

  return (
    <header className={"toolbar " + (hasActiveEval ? "editing " : "") + "bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 px-4 sm:px-6 py-3"}>
      <div className="flex items-center gap-3">
        {/* Botón menú sidebar */}
        <button
          onClick={onToggleSidebar}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 text-xl leading-none p-1 rounded-lg 
              hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors cursor-pointer shrink-0"
          aria-label="Mostrar/ocultar menú lateral"
          title="Menú lateral"
        >
          <Bars3Icon className="size-5" />
        </button>

        {/* Título / Nombre de evaluación */}
        <div className="flex-1 min-w-0">
          <button onClick={onHome} className={"brand flex " + (sidebarOpen ? "lg:hidden" : "")}>
            <img src="/favicon.svg" alt="" width="30" height="30" />MiRubrica
          </button>
          {hasActiveEval ? (
            <input
              value={evalNombre}
              onChange={(e) => onEvalNombreChange(e.target.value)}
              className="font-semibold text-gray-800 dark:text-gray-200 text-base bg-transparent border-none outline-none 
                focus:bg-gray-50 dark:focus:bg-gray-800 rounded-lg px-3 py-1.5 w-full transition-colors
                placeholder:text-gray-400 dark:placeholder:text-gray-500"
              placeholder="Nombre de la evaluación"
              aria-label="Nombre de la evaluación"
            />
          ) : (
            <span className={"font-semibold hidden " + (sidebarOpen ? "lg:block" : "")}>
              Inicio
            </span>
          )}
        </div>

          {/* Acciones */}
          <div className="tools flex items-center gap-2 shrink-0">
          {/* Botón modo oscuro */}
          <button
            onClick={onToggleTheme}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 p-1.5 rounded-lg 
              hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors cursor-pointer shrink-0"
            aria-label={theme === "dark" ? "Modo claro" : "Modo oscuro"}
            title={theme === "dark" ? "Modo claro" : "Modo oscuro"}
          >
            {theme === "dark" ? (
              <SunIcon className="size-4" />
            ) : (
              <MoonIcon className="size-4" />
            )}
          </button>

          {/* Indicador de guardado */}
          {hasActiveEval && (
            <div className="hidden sm:block">
              {saveFailed ? (
                <span className="text-xs text-red-600 dark:text-red-400">Sin guardar</span>
              ) : saving ? (
                <span className="text-xs text-gray-400 dark:text-gray-500 animate-pulse flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-yellow-400 rounded-full animate-pulse"></span>
                  Guardando…
                </span>
              ) : (
                <span className="text-xs text-green-500 dark:text-green-400 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-green-400 rounded-full"></span>
                  {user?.isAnonymous ? "Local" : "Guardado"}
                </span>
              )}
            </div>
          )}

          {/* Botones Undo/Redo */}
          {hasActiveEval && (
            <div className="flex items-center gap-0.5 mr-1 border-r border-gray-200 dark:border-gray-700 pr-2">
              <button
                onClick={onUndo}
                disabled={!canUndo}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 disabled:opacity-30 
                  disabled:cursor-not-allowed p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 
                  transition-colors cursor-pointer shrink-0"
                aria-label="Deshacer (Ctrl+Z)"
                title="Deshacer (Ctrl+Z)"
              >
                <ArrowUturnLeftIcon className="size-4" />
              </button>
              <button
                onClick={onRedo}
                disabled={!canRedo}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 disabled:opacity-30 
                  disabled:cursor-not-allowed p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 
                  transition-colors cursor-pointer shrink-0"
                aria-label="Rehacer (Ctrl+Shift+Z)"
                title="Rehacer (Ctrl+Shift+Z)"
              >
                <ArrowUturnRightIcon className="size-4" />
              </button>
            </div>
          )}

          {/* Botones de importación */}
          {hasActiveEval && (
            <div className="relative">
              <button
                data-tour="import-toggle" onClick={() => setShowImportMenu(!showImportMenu)}
                onBlur={() => handleBlur(setShowImportMenu)}
                className="flex items-center gap-1.5 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 text-xs font-medium 
                  px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700 transition-colors cursor-pointer"
                aria-haspopup="true"
                aria-expanded={showImportMenu}
              >
                <ArrowUpTrayIcon className="size-4" /> Importar
                <ChevronDownIcon className="size-3" />
              </button>

              {showImportMenu && (
                <div
                className="absolute right-0 top-full mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg 
                  shadow-lg py-1 z-50 min-w-45"
                >
                  <button
                    data-tour="import-students" onClick={() => {
                      onImportAlumnos();
                      setShowImportMenu(false);
                    }}
                    className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 
                      transition-colors cursor-pointer flex items-center gap-2"
                  >
                    <UserGroupIcon className="size-4" />
                    Importar alumnos
                  </button>
                  <button
                    data-tour="import-rubric" onClick={() => {
                      onImportRubrica();
                      setShowImportMenu(false);
                    }}
                    className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 
                      transition-colors cursor-pointer flex items-center gap-2"
                  >
                    <ClipboardDocumentListIcon className="size-4" />
                    Importar rúbrica
                  </button>
                </div>
              )}
            </div>
          )}

            {/* Botón Exportar (dropdown) */}
            {hasActiveEval && (
              <div className="relative">
                <button
                  data-tour="export-toggle" onClick={() => setShowExportMenu((s) => !s)}
                  onBlur={() => handleBlur(setShowExportMenu)}
                  className="flex items-center gap-1.5 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 text-xs font-medium 
                  px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700 transition-colors cursor-pointer"
                  aria-haspopup="true"
                  aria-expanded={showExportMenu}
                >
                  <ArrowDownTrayIcon className="size-4" /> Exportar
                  <ChevronDownIcon className="size-3" />
              </button>

              {showExportMenu && (
                <div
                className="absolute right-0 top-full mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg 
                  shadow-lg py-1 z-50 min-w-40"
                >
                  <button
                    data-tour="export-excel" onClick={() => {
                      onExportExcel && onExportExcel();
                      setShowExportMenu(false);
                    }}
                    className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 
                      transition-colors cursor-pointer flex items-center gap-2"
                  >
                    <TableCellsIcon className="size-4" />
                    Exportar a Excel
                  </button>
                  <button
                    data-tour="export-pdf" onClick={() => {
                      onExportPdf && onExportPdf();
                      setShowExportMenu(false);
                    }}
                    className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 
                      transition-colors cursor-pointer flex items-center gap-2"
                  >
                    <DocumentTextIcon className="size-4" />
                    Exportar a PDF
                  </button>
                </div>
              )}
            </div>
          )}

          {/* ✅ Botón de Login / Usuario */}
          {user?.isAnonymous ? (
            <button
                onClick={onLogin}
                disabled={loginLoading}
                aria-label="Iniciar sesión"
                className="inline-flex items-center gap-1.5 bg-gray-900 dark:bg-gray-700 hover:bg-gray-800 dark:hover:bg-gray-600 text-white text-sm font-medium px-4 py-1.5
      rounded-lg transition-colors cursor-pointer"
              >
                {loginLoading ? (
                  <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                ) : (
                  <LockClosedIcon className="size-3.5" />
                )}
                <span className="hidden sm:inline">Iniciar sesión</span>
              </button>
            ) : (
              <div className="relative">
                <button
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  onBlur={() => handleBlur(setShowUserMenu)}
                  className="flex items-center gap-2 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-lg p-1 transition-colors cursor-pointer"
                aria-label="Menú de usuario"
                aria-haspopup="true"
                aria-expanded={showUserMenu}
              >
                {user?.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={user.displayName || "Usuario"}
                    className="w-7 h-7 rounded-full border border-gray-200"
                  />
                ) : (
                  <div className="w-7 h-7 rounded-full bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                    <UserIcon className="size-4" />
                  </div>
                )}
              </button>

              {showUserMenu && (
                <div
                className="absolute right-0 top-full mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg 
                  shadow-lg py-1 z-50 min-w-50"
                >
                  <div className="px-4 py-2 border-b border-gray-100 dark:border-gray-700">
                    <p className="text-sm font-medium text-gray-800 dark:text-gray-200 truncate">
                      {user.displayName || "Usuario"}
                    </p>
                    <p className="text-xs text-gray-400 dark:text-gray-500 truncate flex items-center gap-1">
                      <CloudArrowUpIcon className="size-3" />
                      {user.email || "Sincronizado en la nube"}
                    </p>
                  </div>

                  <button
                    onClick={() => {
                      setShowUserMenu(false);
                      onOpenDataManagement?.();
                    }}
                    className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-blue-50 dark:hover:bg-blue-900/30 
                      hover:text-blue-600 dark:hover:text-blue-400 transition-colors cursor-pointer flex items-center gap-2"
                  >
                    <ShieldCheckIcon className="size-4" />
                    Privacidad y datos
                  </button>

                  <div className="border-t border-gray-100 dark:border-gray-700 my-1" />

                  <button
                    onClick={() => {
                      setShowUserMenu(false);
                      onLogout();
                    }}
                    className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-red-50 dark:hover:bg-red-900/30 
                      hover:text-red-600 dark:hover:text-red-400 transition-colors cursor-pointer flex items-center gap-2"
                  >
                    <ArrowRightOnRectangleIcon className="size-4" />
                    Cerrar sesión
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
