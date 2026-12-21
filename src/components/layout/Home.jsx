import { useState } from "react";
import {
  ArrowUpRightIcon, PlusIcon, MicrophoneIcon, DocumentTextIcon,
  UserGroupIcon, ArrowRightIcon,
} from "@heroicons/react/24/outline";
import Modal from "../ui/Modal";

const templates = [
  {
    name: "Disertación",
    icon: MicrophoneIcon,
    color: "bg-violet-100 text-violet-700 dark:bg-violet-400/20 dark:text-violet-300",
    scores: { "Dominio del tema": 40, "Claridad": 30, "Apoyo visual": 20, "Uso del tiempo": 10 },
  },
  {
    name: "Informe escrito",
    icon: DocumentTextIcon,
    color: "bg-teal-100 text-teal-800 dark:bg-teal-400/20 dark:text-teal-300",
    scores: { Contenido: 35, Estructura: 20, Argumentación: 25, Redacción: 10, Fuentes: 10 },
  },
  {
    name: "Trabajo en equipo",
    icon: UserGroupIcon,
    color: "bg-orange-100 text-orange-800 dark:bg-orange-400/20 dark:text-orange-300",
    scores: { Participación: 30, Colaboración: 30, Responsabilidad: 20, Resultado: 20 },
  },
];

export default function Home({ onCreate, onSelect, recent }) {
  const [selected, setSelected] = useState(null);
  const [busy, setBusy] = useState(false);

  async function create(template) {
    if (busy) return;
    setBusy(true);
    try {
      const criteria = template && Object.entries(template.scores).map(([nombre, puntajeMax], i) =>
        ({ id: "c" + (i + 1), nombre, puntajeMax }));
      await onCreate(template?.name, criteria);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="home mx-auto max-w-5xl animate-in">
      <section className="welcome">
        <div>
          <h1>De la rúbrica<br />a la <span>nota final.</span></h1>
          <p>Define tus criterios, agrega alumnos y calcula las notas con la escala chilena.</p>
          <button className="primary" disabled={busy} onClick={() => create()}>
            <PlusIcon className="size-5" /> Crear evaluación
          </button>
        </div>
        <img src="/cuaderno.svg" alt="" />
      </section>
      {recent && (
        <button className="recent" onClick={() => onSelect(recent.id)}>
          <span>Continuar con</span>
          <strong className="truncate">{recent.nombre || "Sin nombre"}</strong>
          <ArrowRightIcon className="size-5 ml-auto shrink-0" />
        </button>
      )}
      <h2 className="text-xl font-bold tracking-tight mt-9 mb-1">Plantillas rápidas</h2>
      <p className="text-sm text-gray-500 dark:text-gray-400 mb-5">Elige una rúbrica y adapta los criterios a tu clase.</p>
      <div className="grid sm:grid-cols-3 gap-3 lg:gap-5">
        {templates.map(item => (
          <button className="template" key={item.name} onClick={() => setSelected(item)}>
            <span className={"p-3 rounded-2xl " + item.color}><item.icon className="size-6" /></span>
            <ArrowUpRightIcon className="size-5 text-gray-400 justify-self-end" />
            <strong>{item.name}</strong>
            <small>{Object.keys(item.scores).length} criterios · 100 puntos</small>
          </button>
        ))}
      </div>
      {selected && (
        <Modal title={selected.name} size="sm" onClose={() => setSelected(null)}>
          <p className="text-sm mb-4">Puedes editar los criterios y puntajes después de crear la evaluación.</p>
          {Object.entries(selected.scores).map(([key, value]) => (
            <div className="flex justify-between py-2 border-b border-gray-200 dark:border-gray-700 text-sm" key={key}>
              {key}<strong>{value} pts</strong>
            </div>
          ))}
          <button className="primary w-full mt-6" disabled={busy} onClick={() => create(selected)}>Usar plantilla</button>
        </Modal>
      )}
    </div>
  );
}
