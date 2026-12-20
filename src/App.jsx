// src/App.jsx
import { useState, useCallback } from "react";
import toast from "react-hot-toast";
import { useAuth } from "./hooks/useAuth";
import { useEvaluations } from "./hooks/useEvaluations";
import { useLocalStorage } from "./hooks/useLocalStorage";
import { useConsent } from "./hooks/useConsent";
import { useTheme } from "./hooks/useTheme";
import ConsentBanner from "./components/privacy/ConsentBanner";
import DataManagement from "./components/privacy/DataManagement";
import Header from "./components/layout/Header";
import Sidebar from "./components/layout/Sidebar";
import EvaluationForm from "./components/evaluation/EvaluationForm";
import {
  ImportAlumnosModal,
  ImportRubricaModal,
} from "./components/import/ImportModals";
import { localId } from "./utils/constants";
import { calcularEstadisticas } from "./utils/calculations";
import {
  PencilSquareIcon,
  UserGroupIcon,
  AcademicCapIcon,
  CalculatorIcon,
  DocumentPlusIcon,
  ClipboardDocumentListIcon,
} from "@heroicons/react/24/outline";

import "./App.css";



export default function App() {
  const auth = useAuth();
  return <Workspace key={auth.user.uid} {...auth} />;
}

function Workspace({ user, loginLoading, handleLogin, handleLogout }) {
  const { hasConsent, acceptAll, acceptNecessary } = useConsent();
  const { theme, toggleTheme } = useTheme();

  const {
    evaluaciones,
    evalActivaId,
    evalData,
    saving,
    saveErrors,
    retrySave,
    seleccionarEval,
    updateEvalData,
    undoEvalData,
    redoEvalData,
    canUndo,
    canRedo,
    crearEvaluacion,
    eliminarEvaluacion,
    clonarEvaluacion,
  } = useEvaluations(user);

  const [sidebarOpen, setSidebarOpen] = useLocalStorage(
    "rubrica_sidebar_open",
    true,
  );
  const [modalImportAlumnos, setModalImportAlumnos] = useState(false);
  const [modalImportRubrica, setModalImportRubrica] = useState(false);
  const [showDataManagement, setShowDataManagement] = useState(false);

  const { escala, criterios, alumnos } = evalData;
  const stats = calcularEstadisticas(alumnos, criterios, escala);

  const handleCreateEval = useCallback(
    async (nombre) => {
      const id = await crearEvaluacion(nombre);
      if (id) seleccionarEval(id);
    },
    [crearEvaluacion, seleccionarEval],
  );

  const handleDeleteEval = useCallback(
    async (id) => {
      try {
        await eliminarEvaluacion(id);
        toast.success("Evaluación eliminada");
      } catch (err) {
        console.error(err);
        toast.error("Error al eliminar evaluación");
      }
    },
    [eliminarEvaluacion],
  );

  const handleAddAlumno = useCallback(
    (nombre) => {
      updateEvalData((prev) => ({
        ...prev,
        alumnos: [...prev.alumnos, { id: localId("a"), nombre, puntajes: {} }],
      }));
    },
    [updateEvalData],
  );

  const handleDeleteAlumno = useCallback(
    (alumnoId) => {
      updateEvalData((prev) => ({
        ...prev,
        alumnos: prev.alumnos.filter((a) => a.id !== alumnoId),
      }));
    },
    [updateEvalData],
  );

  const handleUpdatePuntaje = useCallback(
    (alumnoId, criterioId, valor) => {
      updateEvalData((prev) => ({
        ...prev,
        alumnos: prev.alumnos.map((a) =>
          a.id === alumnoId
            ? { ...a, puntajes: { ...a.puntajes, [criterioId]: valor } }
            : a,
        ),
      }));
    },
    [updateEvalData],
  );

  const handleAddCriterio = useCallback(() => {
    if (!user.isAnonymous && criterios.length >= 50) {
      return toast.error("La nube admite hasta 50 criterios por evaluación.");
    }
    updateEvalData((prev) => ({
      ...prev,
      criterios: [
        ...prev.criterios,
        {
          id: localId("c"),
          nombre: `Criterio ${prev.criterios.length + 1}`,
          puntajeMax: 10,
        },
      ],
    }));
  }, [updateEvalData, user.isAnonymous, criterios.length]);

  const handleUpdateCriterio = useCallback(
    (criterioId, campo, valor) => {
      updateEvalData((prev) => ({
        ...prev,
        criterios: prev.criterios.map((c) =>
          c.id === criterioId
            ? { ...c, [campo]: campo === "puntajeMax" ? Number(valor) : valor }
            : c,
        ),
      }));
    },
    [updateEvalData],
  );

  const handleDeleteCriterio = useCallback(
    (criterioId) => {
      updateEvalData((prev) => ({
        ...prev,
        criterios: prev.criterios.filter((c) => c.id !== criterioId),
        alumnos: prev.alumnos.map((a) => {
          // eslint-disable-next-line no-unused-vars
          const { [criterioId]: _, ...rest } = a.puntajes ?? {};
          return { ...a, puntajes: rest };
        }),
      }));
    },
    [updateEvalData],
  );

  const handleImportAlumnos = useCallback(
    (newAlumnos, mode) => {
      updateEvalData((prev) => ({
        ...prev,
        alumnos:
          mode === "replace" ? newAlumnos : [...prev.alumnos, ...newAlumnos],
      }));
    },
    [updateEvalData],
  );

  const handleImportRubrica = useCallback(
    (newCriterios, mode) => {
      const total = newCriterios.length + (mode === "replace" ? 0 : criterios.length);
      if (!user.isAnonymous && total > 50) {
        toast.error("La nube admite hasta 50 criterios por evaluación.");
        return false;
      }
      updateEvalData((prev) => ({
        ...prev,
        criterios:
          mode === "replace"
            ? newCriterios
            : [...prev.criterios, ...newCriterios],
        alumnos:
          mode === "replace"
            ? prev.alumnos.map((a) => ({ ...a, puntajes: {} }))
            : prev.alumnos,
      }));
    },
    [updateEvalData, user.isAnonymous, criterios.length],
  );

  const changeSession = (action) => () => {
    if ((saving || saveErrors.length) && !window.confirm(
      "Quedan cambios sin guardar. Si cambias de sesión ahora, podrías perderlos. ¿Continuar?"
    )) return;
    return action();
  };

  const handleDataDeleted = useCallback(() => {
    // Resetear estado y cerrar sesión para limpiar todo
    handleLogout();
    toast.success("Todos tus datos han sido eliminados");
  }, [handleLogout]);

  const handleEvalNombreChange = useCallback(
    (nombre) => {
      updateEvalData((prev) => ({ ...prev, nombre }));
    },
    [updateEvalData],
  );

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex flex-col">
      {/* Fila principal: sidebar + contenido */}
      <div className="flex flex-1 min-h-0">
        {/* Sidebar */}
        <Sidebar
          isOpen={sidebarOpen}
          evaluaciones={evaluaciones}
          evalActivaId={evalActivaId}
          onSelect={seleccionarEval}
          onDelete={handleDeleteEval}
          onCreate={handleCreateEval}
          onClone={async (id, nombre) => {
            try {
              const newId = await clonarEvaluacion(id, nombre);
              if (newId) {
                seleccionarEval(newId);
                toast.success("Evaluación duplicada");
                return newId;
              }
              toast.error("No se pudo duplicar");
              return null;
            } catch (err) {
              console.error(err);
              toast.error("Error al duplicar");
              return null;
            }
          }}
          user={user}
        />

        {/* Contenido principal */}
        <div className="flex-1 min-w-0 flex flex-col">
          {/* Header */}
          <Header
            user={user}
            saving={saving}
            saveFailed={saveErrors.length > 0}
            theme={theme}
            onToggleTheme={toggleTheme}
            onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
            canUndo={canUndo}
            canRedo={canRedo}
            onUndo={undoEvalData}
            onRedo={redoEvalData}
            onImportAlumnos={() => setModalImportAlumnos(true)}
            onImportRubrica={() => setModalImportRubrica(true)}
            onExportExcel={() =>
              import("./utils/exportExcel").then((m) =>
                m
                  .exportEvaluationToExcel(evalData, stats.stats)
                  .then(() => toast.success("Exportado a Excel"))
                  .catch((err) => {
                    console.error(err);
                    toast.error("Error exportando a Excel");
                  }),
              )
            }
            onLogin={changeSession(handleLogin)}
            onLogout={changeSession(handleLogout)}
            loginLoading={loginLoading}
            onOpenDataManagement={() => setShowDataManagement(true)}
            evalNombre={evalData.nombre}
            onEvalNombreChange={handleEvalNombreChange}
            hasActiveEval={!!evalActivaId}
            onCreateEval={() => handleCreateEval()}
            onExportPdf={() =>
              import("./utils/exportPdf")
                .then((m) => m.exportEvaluationToPdf(evalData, stats.stats))
                .then(() => toast.success("Exportado a PDF"))
                .catch((err) => {
                  console.error(err);
                  toast.error("Error exportando a PDF");
                })
            }
          />

          {saveErrors.map(({ id, nombre }) => (
            <div key={id} role="alert" className="bg-red-100 text-red-900 px-4 py-2 text-sm">
              No se guardaron los cambios de «{nombre || "Sin título"}». Mantén abierta esta pestaña.
              <button className="ml-2 underline font-semibold" onClick={() => retrySave(id)}>
                Reintentar
              </button>
            </div>
          ))}

          {/* Área de contenido */}
          <main className="flex-1 p-6 overflow-auto">
            {!evalActivaId ? (
              <div className="flex flex-col items-center justify-center h-full text-center space-y-4 min-h-[60vh]">
                <div className="flex flex-col items-center text-center space-y-4">
                  <div className="p-4 rounded-2xl bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400">
                    <ClipboardDocumentListIcon className="size-10" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-gray-800 dark:text-gray-200 font-semibold text-lg">
                      Selecciona o crea una evaluación
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400 max-w-md">
                      Cada evaluación tiene su propia rúbrica, lista de alumnos
                      y configuración de escala personalizada.
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => handleCreateEval()}
                  className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-5 py-2.5
                    rounded-xl transition-colors cursor-pointer shadow-sm hover:shadow-md flex items-center gap-2"
                >
                  <DocumentPlusIcon className="size-5 mx-1" />
                  Crear mi primera evaluación
                </button>

                <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-lg">
                  {[
                    {
                      icon: <AcademicCapIcon className="size-5" />,
                      text: "Define criterios con puntajes máximos",
                    },
                    {
                      icon: <UserGroupIcon className="size-5" />,
                      text: "Agrega alumnos manualmente o por archivo",
                    },
                    {
                      icon: <CalculatorIcon className="size-5" />,
                      text: "Calcula notas con escala chilena",
                    },
                    {
                      icon: <PencilSquareIcon className="size-5" />,
                      text: "Guarda en la nube o localmente",
                    },
                  ].map((tip, i) => (
                    <div
                      key={i}
                      className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-3 flex items-center gap-2"
                    >
                      <span className="text-lg">{tip.icon}</span>
                      <p className="text-xs text-gray-600 dark:text-gray-400 text-left">
                        {tip.text}
                      </p>
                    </div>
                  ))}
                </div>
               
              </div>
            ) : (
              <EvaluationForm
                evalData={evalData}
                saving={saving}
                stats={stats}
                onUpdateEvalData={updateEvalData}
                onAddAlumno={handleAddAlumno}
                onDeleteAlumno={handleDeleteAlumno}
                onUpdatePuntaje={handleUpdatePuntaje}
                onAddCriterio={handleAddCriterio}
                onUpdateCriterio={handleUpdateCriterio}
                onDeleteCriterio={handleDeleteCriterio}
                onEditAlumno={(alumnoId, nombre) =>
                  updateEvalData((prev) => ({
                    ...prev,
                    alumnos: prev.alumnos.map((a) =>
                      a.id === alumnoId ? { ...a, nombre } : a,
                    ),
                  }))
                }
              />
            )}
          </main>
          {/* Footer */}
          <footer className="w-full text-center text-xs text-gray-400 dark:text-gray-500 py-2 bg-gray-50 dark:bg-gray-950 shrink-0">
            {"hecho con ♥ por "}
            <a
              href="https://jrtdev.cl"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-500 hover:text-blue-600 hover:underline transition-colors"
            >
              JRTDEV
            </a>
          </footer>
        </div>
        {/* fin contenido principal */}
      </div>
      {/* fin fila principal */}

      {/* Banner de consentimiento (Ley 21.719) */}
      <ConsentBanner
        hasConsent={hasConsent}
        onAcceptAll={acceptAll}
        onAcceptNecessary={acceptNecessary}
      />

      {/* Modales */}
      {modalImportAlumnos && (
        <ImportAlumnosModal
          onClose={() => setModalImportAlumnos(false)}
          onImport={handleImportAlumnos}
        />
      )}
      {modalImportRubrica && (
        <ImportRubricaModal
          onClose={() => setModalImportRubrica(false)}
          onImport={handleImportRubrica}
        />
      )}

      {/* Gestión de datos personales (ARCOP) */}
      {showDataManagement && (
        <DataManagement
          user={user}
          onClose={() => setShowDataManagement(false)}
          onDataDeleted={handleDataDeleted}
        />
      )}
    </div>
  );
}
