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
import { calcularEstadisticas, normalizarPuntaje } from "./utils/calculations";
import Home from "./components/layout/Home";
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

  const [mobileOpen, setMobileOpen] = useState(false);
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
    async (nombre, criterios) => {
      try {
        const id = await crearEvaluacion(nombre, criterios);
        if (id) {
          seleccionarEval(id);
          setMobileOpen(false);
        }
      } catch {
        toast.error("No se pudo crear la evaluación.");
      }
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
      updateEvalData((prev) => {
        const criterio=prev.criterios.find(c=>c.id===criterioId);
        if(!criterio)return prev;
        const puntaje=normalizarPuntaje(valor,criterio.puntajeMax);
        return {...prev, alumnos:prev.alumnos.map(a=>a.id===alumnoId
          ? {...a,puntajes:{...a.puntajes,[criterioId]:puntaje}}:a)};
      });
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
    <div className="app-shell min-h-screen text-gray-900 dark:text-gray-100 bg-gray-50 dark:bg-gray-950 flex flex-col">
      {/* Fila principal: sidebar + contenido */}
      <div className="flex flex-1 min-h-0">
        {/* Sidebar */}
        <Sidebar
          isOpen={sidebarOpen}
          mobileOpen={mobileOpen}
          onClose={() => setMobileOpen(false)}
          onHome={() => seleccionarEval(null)}
          evaluaciones={evaluaciones}
          evalActivaId={evalActivaId}
          onSelect={(id) => {
            seleccionarEval(id);
            setMobileOpen(false);
          }}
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
            onHome={() => seleccionarEval(null)}
            sidebarOpen={sidebarOpen}
            onToggleSidebar={() => window.matchMedia("(min-width: 1024px)").matches
              ? setSidebarOpen(prev => !prev)
              : setMobileOpen(true)}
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
          <main className="flex-1 px-4 py-5 sm:p-7 xl:p-10">
            {!evalActivaId ? (
              <Home onCreate={handleCreateEval} recent={evaluaciones[0]} onSelect={seleccionarEval} />
            ) : (
              <EvaluationForm
                key={evalActivaId}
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
