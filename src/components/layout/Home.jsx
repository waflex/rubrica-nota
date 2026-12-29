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
      <div className="home-kicker"><span><span className="index-mark">01</span> CUADERNO DOCENTE</span><span>ESCALA CHILENA · 1,0—7,0</span></div>
      <section className="welcome">
        <div className="welcome-copy">
          <h1>De la rúbrica<br />a la <span>nota final.</span></h1>
          <p>Define criterios, registra puntajes y obtén las notas finales de tu curso. Más tiempo para enseñar.</p>
          <button className="primary" disabled={busy} onClick={() => create()}>
            <PlusIcon className="size-5" /> Crear evaluación
          </button>
        </div>
        <div className="welcome-art"><img src="/cuaderno.svg" alt="" /><span className="art-caption"><span>01 / CRITERIOS</span><span>02 / PUNTAJES</span><span>03 / NOTAS</span></span></div>
      </section>
      {recent && (
        <button className="recent" onClick={() => onSelect(recent.id)}>
          <span>Continuar con</span>
          <strong className="truncate">{recent.nombre || "Sin nombre"}</strong>
          <ArrowRightIcon className="size-5 ml-auto shrink-0" />
        </button>
      )}
      <div className="section-heading"><div><p className="small-kicker">EMPIEZA CON UNA BASE</p><h2>Plantillas rápidas</h2><p>Elige una rúbrica y adapta los criterios a tu clase.</p></div><span className="section-count">03 · PLANTILLAS</span></div>
      <div className="grid sm:grid-cols-3 gap-3 lg:gap-5">
        {templates.map((item,index) => (
          <button className={"template template-"+index} key={item.name} onClick={() => setSelected(item)}>
            <span className={"template-icon " + item.color}><item.icon className="size-6" /></span>
            <ArrowUpRightIcon className="size-5 text-gray-400 justify-self-end" />
            <strong>{item.name}</strong>
            <small>{Object.keys(item.scores).length} criterios · 100 puntos</small>
          </button>
        ))}
      </div>
      <div className="work-flow" aria-label="Flujo de evaluación"><span><b>01.</b> Configura criterios</span><span><b>02.</b> Registra los puntajes</span><span><b>03.</b> Exporta los resultados</span></div>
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
