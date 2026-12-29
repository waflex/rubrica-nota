import { UserPlusIcon } from "@heroicons/react/24/outline";
// src/components/evaluation/EvaluationTable.jsx
import { useState } from "react";
import { normalizarPuntaje } from "../../utils/calculations";

function ScoreInput({ alumno, criterio, onUpdatePuntaje }) {
  const [draft,setDraft]=useState(null);
  const saved=normalizarPuntaje(alumno.puntajes?.[criterio.id],criterio.puntajeMax);
  const shown=draft??saved;
  const exceeds=draft!==null&&draft!==""&&Number(draft)!==normalizarPuntaje(draft,criterio.puntajeMax);
  return <input type="number" min={0} max={criterio.puntajeMax||0} step="0.5" aria-label={`${alumno.nombre}, ${criterio.nombre}`} title={`Puntaje entre 0 y ${criterio.puntajeMax||0}`} aria-invalid={exceeds||undefined} value={shown} placeholder="—" onFocus={()=>setDraft(String(saved))} onChange={e=>{setDraft(e.target.value);onUpdatePuntaje?.(alumno.id,criterio.id,normalizarPuntaje(e.target.value,criterio.puntajeMax))}} onBlur={()=>setDraft(null)} onKeyDown={e=>{if(e.key==="Enter")e.currentTarget.blur()}} className="w-20 border border-gray-200 dark:border-gray-600 rounded-lg px-2 py-1.5 text-center text-sm text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent hover:border-gray-300 dark:hover:border-gray-500 transition-colors"/>;
}


/**
 * Componente de tabla de evaluación con alumnos y puntajes
 */
export default function EvaluationTable({
  alumnos = [],
  criterios = [],
  scale = { nMin: 1, nMax: 7, nApr: 4, exigencia: 60 },
  pMaxTotal = 0,
  onUpdatePuntaje,
  onDeleteAlumno,
  onEditCriterio,
  onDeleteCriterio,
  onEditAlumno,
}) {
  const [editandoCriterio, setEditandoCriterio] = useState(null);
  const [editAlumnoId, setEditAlumnoId] = useState(null);
  const [editAlumnoNombre, setEditAlumnoNombre] = useState("");
  const [sortOrder, setSortOrder] = useState("none"); // none | asc | desc

  const displayedAlumnos = [...alumnos];
  if (sortOrder === "asc") {
    displayedAlumnos.sort((a, b) => a.nota - b.nota);
  } else if (sortOrder === "desc") {
    displayedAlumnos.sort((a, b) => b.nota - a.nota);
  }

  // Si no hay criterios, mostrar mensaje
  if (!criterios || criterios.length === 0) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-8 text-center">
        <div className="text-4xl mb-3">📊</div>
        <p className="text-gray-600 dark:text-gray-400 font-medium mb-1">No hay criterios definidos</p>
        <p className="text-sm text-gray-400 dark:text-gray-500">
          Agrega criterios de evaluación para ver la tabla de puntajes
        </p>
      </div>
    );
  }

  return (
    <div className="evaluation-table bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 overflow-hidden">
      <div className="table-scroll overflow-x-auto" tabIndex={0} aria-label="Planilla de puntajes, desplazamiento horizontal">
        <table className="w-full text-sm border-collapse score-table">
          <thead>
            <tr className="border-b border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-900/50">
              {/* Columna Alumno - Sticky */}
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider 
                min-w-[200px] sticky left-0 bg-gray-50/50 dark:bg-gray-900/50 backdrop-blur-sm z-10">
                Alumno
              </th>

              {/* Columnas de Criterios */}
              {criterios.map((criterio,index) => (
                <th
                  key={criterio.id}
                  className="px-3 py-3 text-center text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider min-w-[120px]"
                >
                  {editandoCriterio === criterio.id ? (
                    <div className="flex flex-col gap-1.5">
                      <input
                        data-tour={index===0?"criterion-name":undefined}
                        value={criterio.nombre || ""}
                        onChange={(e) => onEditCriterio?.(criterio.id, "nombre", e.target.value)}
                        className="border border-gray-200 dark:border-gray-600 rounded-md px-2 py-1 text-xs text-center text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800
                          focus:outline-none focus:ring-1 focus:ring-blue-400"
                        placeholder="Nombre"
                      />
                      <div className="flex items-center justify-center gap-1">
                        <input
                          type="number"
                          data-tour={index===0?"criterion-max":undefined}
                          value={criterio.puntajeMax || 0}
                          min={1}
                          onChange={(e) => onEditCriterio?.(criterio.id, "puntajeMax", e.target.value)}
                          className="w-16 border border-gray-200 dark:border-gray-600 rounded-md px-1 py-1 text-xs text-center text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800
                            focus:outline-none focus:ring-1 focus:ring-blue-400"
                        />
                        <span className="text-xs text-gray-400 dark:text-gray-500">pts</span>
                        <button
                          data-tour={index===0?"criterion-save":undefined} aria-label="Confirmar edición del criterio"
                          onClick={() => setEditandoCriterio(null)}
                          className="bg-green-100 dark:bg-green-900/50 text-green-700 dark:text-green-400 text-xs px-2 py-1 rounded-md 
                            hover:bg-green-200 dark:hover:bg-green-800 transition-colors cursor-pointer"
                          type="button"
                        >
                          ✓
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          className="cursor-pointer hover:text-blue-500 dark:hover:text-blue-400 transition-colors normal-case font-medium text-gray-600 dark:text-gray-400"
                          data-tour={index===0?"criterion-title":undefined}
                          onClick={() => setEditandoCriterio(criterio.id)}
                          title="Clic para editar"
                        >
                          {criterio.nombre || "Sin nombre"}
                        </button>
                        <button
                          data-tour={index===0?"criterion-delete":undefined}
                          onClick={() => onDeleteCriterio?.(criterio.id)}
                          className="text-gray-500 dark:text-gray-400 hover:text-red-500 dark:hover:text-red-400 transition-colors text-xs leading-none cursor-pointer"
                          aria-label={`Eliminar criterio ${criterio.nombre || "sin nombre"}`} title="Eliminar criterio"
                          type="button"
                        >
                          ✕
                        </button>
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400 font-normal normal-case mt-0.5">
                        máx {criterio.puntajeMax || 0}
                      </div>
                    </div>
                  )}
                </th>
              ))}

              {/* Columna Total */}
              <th className="px-3 py-3 text-center text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider min-w-[80px]">
                Total
              </th>

              {/* Columna Nota */}
               <th data-tour="grade-column" className="px-5 py-3 text-center text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider min-w-[100px]">
                  <div className="flex items-center justify-center gap-2">
                    <span>Nota</span>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => setSortOrder((s) => (s === 'none' ? 'desc' : s === 'desc' ? 'asc' : 'none'))}
                        className="text-xs text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 px-2 py-0.5 rounded cursor-pointer"
                       title="Ordenar por nota"
                     >
                       {sortOrder === 'none' ? '⇅' : sortOrder === 'desc' ? '↓' : '↑'}
                     </button>
                   </div>
                 </div>
               </th>

              {/* Columna Acciones */}
              <th className="w-10"></th>
            </tr>
          </thead>

          <tbody>
            {displayedAlumnos.map((alumno, idx) => (
                <tr
                  key={alumno.id}
                   className={`border-b border-gray-50 dark:border-gray-700/50 transition-colors
                    ${idx % 2 === 1 ? "bg-gray-50/50 dark:bg-gray-900/30" : ""} 
                    hover:bg-blue-50/30 dark:hover:bg-blue-900/10`}
                >
                  {/* Nombre alumno - Sticky */}
                    <td className={`px-5 py-2.5 font-medium text-gray-700 dark:text-gray-300 sticky left-0 z-[5]
                      ${idx % 2 === 1 ? "bg-gray-50 dark:bg-gray-900" : "bg-white dark:bg-gray-800"}`}>
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400 text-xs 
                        flex items-center justify-center font-medium shrink-0">
                        {idx + 1}
                      </span>
                      {editAlumnoId === alumno.id ? (
                        <input
                          autoFocus
                          value={editAlumnoNombre}
                          onChange={(e) => setEditAlumnoNombre(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.currentTarget.blur();
                            }
                            if (e.key === "Escape") {
                              setEditAlumnoNombre(alumno.nombre);
                              setEditAlumnoId(null);
                            }
                          }}
                          onBlur={() => {
                            if (editAlumnoNombre.trim()) onEditAlumno?.(alumno.id, editAlumnoNombre.trim());
                            setEditAlumnoId(null);
                          }}
                          className="w-full border border-gray-200 dark:border-gray-600 rounded px-2 py-1 text-sm bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200"
                        />
                      ) : (
                        <button
                          className="truncate text-left"
                          onClick={() => {
                            setEditAlumnoId(alumno.id);
                            setEditAlumnoNombre(alumno.nombre || "");
                          }}
                          title="Editar nombre"
                        >
                          {alumno.nombre || "Sin nombre"}
                        </button>
                      )}
                    </div>
                    <div className="sm:hidden mt-1 text-xs font-semibold tabular-nums text-gray-600 dark:text-gray-300">
                      Nota {alumno.nota.toFixed(1)}
                    </div>
                  </td>

                  {/* Inputs de puntajes */}
                  {criterios.map((criterio) => (
                    <td key={criterio.id} className="px-3 py-2 text-center">
                      <ScoreInput alumno={alumno} criterio={criterio} onUpdatePuntaje={onUpdatePuntaje}/>
                    </td>
                  ))}

                  {/* Puntaje total */}
                  <td className="px-3 py-2 text-center text-sm text-gray-500 dark:text-gray-400 tabular-nums">
                    <span className="bg-gray-100 dark:bg-gray-700 px-2 py-0.5 rounded-full text-xs">
                      {alumno.puntajeTotal || 0} / {pMaxTotal || 0}
                    </span>
                  </td>

                  {/* Nota */}
                   <td className="px-5 py-2 text-center">
                    <span
                      className={`inline-block px-3 py-1 rounded-lg font-semibold text-base min-w-[3rem] tabular-nums
                        ${alumno.nota >= (scale.nApr || 4)
                          ? "bg-green-100 dark:bg-green-900/50 text-green-700 dark:text-green-400"
                          : "bg-red-100 dark:bg-red-900/50 text-red-600 dark:text-red-400"
                        }`}
                    >
                      {alumno.nota?.toFixed(1) ?? "—"}
                    </span>
                  </td>

                  {/* Botón eliminar */}
                  <td className="pr-3 py-2 text-center">
                    <button
                      onClick={() => onDeleteAlumno?.(alumno.id)}
                      className="text-gray-500 dark:text-gray-400 hover:text-red-500 dark:hover:text-red-400 transition-colors p-1 cursor-pointer"
                      title="Eliminar alumno"
                      aria-label={`Eliminar a ${alumno.nombre || "alumno"}`}
                      type="button"
                    >
                      ✕
                    </button>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
      <p className="table-mobile-hint">Desliza para ver todos los criterios y la nota →</p>
      {!displayedAlumnos.length && (
        <div className="text-center py-9 px-5">
          <UserPlusIcon className="size-8 mx-auto mb-3 text-blue-600 dark:text-blue-400" />
          <p className="font-semibold text-sm">Agrega tu primer alumno</p>
          <p className="text-sm mt-1 text-gray-500 dark:text-gray-400">Escribe un nombre arriba o importa la lista del curso.</p>
        </div>
      )}
    </div>
  );
}
