// src/components/evaluation/EvaluationForm.jsx
import { useEffect, useRef, useState } from "react";
import { MagnifyingGlassCircleIcon } from "@heroicons/react/24/outline";

import ScaleConfig from "./ScaleConfig";
import StatsCards from "./StatsCards";
import EvaluationTable from "./EvaluationTable";
import { getFormulaText } from "../../utils/calculations";

/**
 * Componente principal del formulario de evaluación
 * Agrupa todos los subcomponentes de evaluación
 */
export default function EvaluationForm({
  evalData,
  stats,
  onUpdateEvalData,
  onAddAlumno,
  onDeleteAlumno,
  onEditAlumno,
  onUpdatePuntaje,
  onAddCriterio,
  onUpdateCriterio,
  onDeleteCriterio,
}) {
  const { escala, criterios, alumnos } = evalData;
  const [nuevoAlumno, setNuevoAlumno] = useState("");
  const inputRef = useRef(null);
  const tourRef=useRef(null);
  const helpRef=useRef(null);
  useEffect(()=>()=>tourRef.current?.destroy(),[]);
  const [tourLoading,setTourLoading]=useState(false);
  async function openTutorial(){
    if(tourLoading||tourRef.current?.isActive())return;
    setTourLoading(true);
    try {
      const {startEvaluationTour}=await import("../../utils/evaluationTour");
      if(!helpRef.current?.isConnected)return;
      tourRef.current=startEvaluationTour({hasCriteria:criterios.length>0,onEnd:()=>{tourRef.current=null;helpRef.current?.focus()}});
    }finally{setTourLoading(false)}
  }

  const { pMaxTotal } = stats;

  const handleAddAlumno = () => {
    const nombre = nuevoAlumno.trim();
    if (!nombre) return;

    onAddAlumno(nombre);
    setNuevoAlumno("");
    inputRef.current?.focus();
  };

  return (
    <div className="evaluation-workspace max-w-6xl mx-auto space-y-5 animate-in fade-in duration-300">
      
      <div className="evaluation-intro"><div><p className="small-kicker">CUADERNO DOCENTE / CORRECCIÓN</p><div className="evaluation-title"><h1>Registro de evaluación</h1><button ref={helpRef} type="button" onClick={openTutorial} disabled={tourLoading} className="tutorial-trigger" aria-label="Abrir tutorial de evaluación" title="Tutorial paso a paso"><MagnifyingGlassCircleIcon className="size-8"/></button></div><p>Registra los puntajes por criterio. La nota se calcula automáticamente.</p></div><span className="evaluation-meta">{criterios.length} {criterios.length===1?"criterio":"criterios"} · {alumnos.length} {alumnos.length===1?"alumno":"alumnos"}</span></div>
      {/* Configuración de escala */}
      <ScaleConfig
        scale={escala}
        onChange={(key, value) =>
          onUpdateEvalData((prev) => ({
            ...prev,
            escala: { ...prev.escala, [key]: parseFloat(value) || 0 },
          }))
        }
      />

      {/* Estadísticas */}
      <StatsCards
        pMaxTotal={pMaxTotal}
        totalAlumnos={alumnos.length}
        promedio={stats.promedio}
        aprobados={stats.aprobados}
        escala={escala}
      />

      <div className="grade-heading"><div><p className="small-kicker">PLANILLA DE CORRECCIÓN</p><h2>Puntajes por alumno</h2></div><small>Máximo: {pMaxTotal} puntos</small></div>
      {/* Acciones */}
      <div className="grade-actions flex flex-wrap gap-3 items-center">
        {/* Input para nuevo alumno */}
        <div className="flex-1 min-w-0 basis-64 flex gap-2">
          <input
            ref={inputRef}
            value={nuevoAlumno}
            onChange={(e) => setNuevoAlumno(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAddAlumno()}
            data-tour="student-name" aria-label="Nombre del alumno"
            placeholder="Nombre del alumno"
            className="flex-1 min-w-0 border border-gray-200 dark:border-gray-600 rounded-lg px-4 py-2 text-sm text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800
              focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
              placeholder:text-gray-400 dark:placeholder:text-gray-500"
          />
          <button
            onClick={handleAddAlumno} data-tour="add-student"
            className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 
              rounded-lg transition-colors cursor-pointer shrink-0"
          >
            + Agregar alumno
          </button>
        </div>

        {/* Botón agregar criterio */}
        <button
          onClick={onAddCriterio} data-tour="add-criterion"
          className="bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 text-sm font-medium px-4 py-2 
            rounded-lg border border-gray-200 dark:border-gray-600 transition-colors cursor-pointer"
        >
          + Agregar criterio
        </button>
      </div>

      <EvaluationTable
        alumnos={stats.stats}
        onEditAlumno={onEditAlumno}
        criterios={criterios}
        scale={escala}
        pMaxTotal={pMaxTotal}
        onUpdatePuntaje={onUpdatePuntaje}
        onDeleteAlumno={onDeleteAlumno}
        onEditCriterio={onUpdateCriterio}
        onDeleteCriterio={onDeleteCriterio}
      />

      {/* Fórmula aplicada */}
      <details className="formula-note text-sm py-3">
        <summary className="cursor-pointer">¿Cómo se calcula la nota?</summary>
        <p className="text-xs text-gray-400 dark:text-gray-500 leading-relaxed">
          <span className="font-semibold text-gray-500 dark:text-gray-400">Fórmula aplicada: </span>
          {getFormulaText(escala)}
        </p>
      </details>
    </div>
  );
}
