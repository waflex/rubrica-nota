import {
  DocumentPlusIcon,
  UserGroupIcon,
  ChartBarIcon,
  CheckCircleIcon,
} from "@heroicons/react/24/outline";

function StatCard({ label, value, icon, color = "blue" }) {
  const colorClasses = {
    blue: "bg-blue-50 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300",
    green: "bg-green-50 text-green-700 dark:bg-teal-400/15 dark:text-teal-300",
    yellow: "bg-yellow-50 text-yellow-700 dark:bg-amber-400/15 dark:text-amber-300",
    purple: "bg-purple-50 text-purple-700 dark:bg-purple-400/15 dark:text-purple-300",
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-4 hover:shadow-sm transition-shadow">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs text-gray-400 dark:text-gray-500 mb-1 font-medium">{label}</p>
          <p className="text-xl sm:text-2xl font-semibold text-gray-800 dark:text-gray-200 tabular-nums">
            {value}
          </p>
        </div>
        {icon && (
          <span className={`text-lg ${colorClasses[color]} p-1.5 rounded-lg`}>
            {icon}
          </span>
        )}
      </div>
    </div>
  );
}

/**
 * Componente que muestra estadísticas de la evaluación
 * @param {Object} stats - Datos estadísticos
 */
export default function StatsCards({
  pMaxTotal,
  totalAlumnos,
  promedio,
  aprobados,
  escala,
}) {
  const porcentajeAprobacion =
    totalAlumnos > 0 ? ((aprobados / totalAlumnos) * 100).toFixed(0) : 0;

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      <StatCard
        label="Puntaje total"
        value={`${pMaxTotal} pts`}
        icon={<DocumentPlusIcon className="size-5" />}
        color="blue"
      />

      <StatCard
        label="Alumnos"
        value={totalAlumnos}
        icon={<UserGroupIcon className="size-5" />}
        color="purple"
      />

      <StatCard
        label="Promedio del curso"
        value={promedio}
        icon={<ChartBarIcon className="size-5" />}
        color={Number(promedio) >= escala.nApr ? "green" : "yellow"}
      />

      <StatCard
        label="Aprobados"
        value={`${aprobados} / ${totalAlumnos}`}
        icon={<CheckCircleIcon className="size-5" />}
        color={porcentajeAprobacion >= 60 ? "green" : "yellow"}
      />
    </div>
  );
}
