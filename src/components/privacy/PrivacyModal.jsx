// src/components/privacy/PrivacyModal.jsx
import Modal from "../ui/Modal";

/**
 * Modal con la Política de Privacidad completa según Ley 21.719
 * Incluye: responsables, datos recopilados, finalidad, base legal,
 * derechos ARCOP, contacto y actualizaciones.
 */
export default function PrivacyModal({ onClose }) {
  const currentYear = new Date().getFullYear();

  return (
    <Modal title="Política de Privacidad" onClose={onClose} size="xl">
      <div className="space-y-6 text-sm text-gray-600 dark:text-gray-400 dark:text-gray-500 leading-relaxed">
        {/* Introducción */}
        <section>
          <h3 className="text-base font-semibold text-gray-800 dark:text-gray-200 mb-2">
            1. Identificación del Responsable
          </h3>
          <p>
            Esta aplicación es operada por{" "}
            <span className="font-medium text-gray-800 dark:text-gray-200">JRTDEV</span>, en
            adelante "el Responsable". Para ejercer tus derechos ARCOP puedes
            contactarnos a través del correo que figura en el sitio o mediante
            los mecanismos descritos en la sección 7 de esta política.
          </p>
        </section>

        {/* Datos recopilados */}
        <section>
          <h3 className="text-base font-semibold text-gray-800 dark:text-gray-200 mb-2">
            2. Datos Personales Recopilados
          </h3>
          <div className="space-y-3">
            <div>
              <p className="font-medium text-gray-700 dark:text-gray-300">
                a) Datos del docente (cuenta)
              </p>
              <ul className="list-disc list-inside ml-2 mt-1 space-y-1 text-gray-500 dark:text-gray-400">
                <li>Nombre y apellido (a través de Google)</li>
                <li>Correo electrónico (a través de Google)</li>
                <li>Foto de perfil (a través de Google, opcional)</li>
              </ul>
            </div>
            <div>
              <p className="font-medium text-gray-700 dark:text-gray-300">
                b) Datos de alumnos (ingresados por el docente)
              </p>
              <ul className="list-disc list-inside ml-2 mt-1 space-y-1 text-gray-500 dark:text-gray-400">
                <li>Nombre del alumno</li>
                <li>Notas y puntajes de evaluaciones</li>
              </ul>
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                Estos datos son proporcionados directamente por el docente y
                almacenados bajo su responsabilidad.
              </p>
            </div>
            <div>
              <p className="font-medium text-gray-700 dark:text-gray-300">
                c) Datos de navegación (analytics)
              </p>
              <ul className="list-disc list-inside ml-2 mt-1 space-y-1 text-gray-500 dark:text-gray-400">
                <li>Páginas visitadas y tiempo de navegación</li>
                <li>Tipo de dispositivo y navegador</li>
                <li>Ubicación geográfica aproximada (país/ciudad)</li>
              </ul>
            </div>
          </div>
        </section>

        {/* Finalidad */}
        <section>
          <h3 className="text-base font-semibold text-gray-800 dark:text-gray-200 mb-2">
            3. Finalidad del Tratamiento
          </h3>
          <ul className="list-disc list-inside space-y-1 text-gray-500 dark:text-gray-400">
            <li>
              <span className="font-medium text-gray-700 dark:text-gray-300">
                Funcionamiento:
              </span>{" "}
              Proveer el servicio de cálculo de notas y gestión de rúbricas.
            </li>
            <li>
              <span className="font-medium text-gray-700 dark:text-gray-300">
                Autenticación:
              </span>{" "}
              Identificar al usuario y sincronizar sus datos entre dispositivos
              (solo con cuenta Google).
            </li>
            <li>
              <span className="font-medium text-gray-700 dark:text-gray-300">Mejora:</span>{" "}
              Analizar el uso de la aplicación para corregir errores y mejorar
              la experiencia (solo con consentimiento de analytics).
            </li>
          </ul>
        </section>

        {/* Base legal */}
        <section>
          <h3 className="text-base font-semibold text-gray-800 dark:text-gray-200 mb-2">
            4. Base Legal
          </h3>
          <p>
            El tratamiento de datos personales se realiza conforme a la{" "}
            <span className="font-medium text-gray-800 dark:text-gray-200">
              Ley 21.719
            </span>{" "}
            sobre Protección de Datos Personales de la República de Chile, en
            particular:
          </p>
          <ul className="list-disc list-inside mt-2 space-y-1 text-gray-500 dark:text-gray-400">
            <li>
              <span className="font-medium text-gray-700 dark:text-gray-300">
                Consentimiento:
              </span>{" "}
              Para el tratamiento de datos analíticos y de autenticación
              mediante Google.
            </li>
            <li>
              <span className="font-medium text-gray-700 dark:text-gray-300">
                Interés legítimo:
              </span>{" "}
              Para el funcionamiento esencial del servicio y la gestión de
              evaluaciones ingresadas por el docente.
            </li>
          </ul>
        </section>

        {/* Derechos ARCOP */}
        <section className="bg-blue-50 dark:bg-blue-900/30 rounded-xl p-4 border border-blue-100 dark:border-blue-800">
          <h3 className="text-base font-semibold text-gray-800 dark:text-gray-200 mb-3">
            5. Derechos ARCOP
          </h3>
          <p className="mb-3">
            La Ley 21.719 te otorga los siguientes derechos sobre tus datos
            personales. Puedes ejercerlos en cualquier momento de forma gratuita:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              {
                letter: "A",
                title: "Acceso",
                desc: "Solicitar una copia de todos tus datos almacenados.",
              },
              {
                letter: "R",
                title: "Rectificación",
                desc: "Corregir datos inexactos o incompletos.",
              },
              {
                letter: "C",
                title: "Cancelación",
                desc: "Solicitar la eliminación de tus datos (derecho al olvido).",
              },
              {
                letter: "O",
                title: "Oposición",
                desc: "Negarte al tratamiento de tus datos para ciertos fines.",
              },
              {
                letter: "P",
                title: "Portabilidad",
                desc: "Recibir tus datos en un formato estructurado y transferirlos.",
              },
            ].map(({ letter, title, desc }) => (
              <div key={letter} className="flex items-start gap-2">
                <span className="shrink-0 w-6 h-6 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center">
                  {letter}
                </span>
                <div>
                  <p className="text-sm font-medium text-gray-800 dark:text-gray-200">{title}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{desc}</p>
                </div>
              </div>
            ))}
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-3">
            Para ejercer tus derechos, envía un correo electrónico indicando tu
            solicitud. Incluye tu nombre y el derecho que deseas ejercer.
            Responderemos a la brevedad.
          </p>
        </section>

        {/* Seguridad */}
        <section>
          <h3 className="text-base font-semibold text-gray-800 dark:text-gray-200 mb-2">
            6. Medidas de Seguridad
          </h3>
          <p>
            Implementamos medidas técnicas y organizativas para proteger tus
            datos personales:
          </p>
          <ul className="list-disc list-inside mt-2 space-y-1 text-gray-500 dark:text-gray-400">
            <li>
              Cifrado en tránsito (HTTPS) y en reposo (Firebase encryption).
            </li>
            <li>
              Autenticación segura mediante Google OAuth 2.0.
            </li>
            <li>
              Reglas de seguridad en Firestore que restringen el acceso solo al
              propietario de los datos.
            </li>
            <li>
              Separación completa entre datos de distintos usuarios.
            </li>
          </ul>
        </section>

        {/* Contacto */}
        <section>
          <h3 className="text-base font-semibold text-gray-800 dark:text-gray-200 mb-2">
            7. Ejercicio de Derechos y Contacto
          </h3>
          <p>
            Para ejercer tus derechos ARCOP, realizar consultas sobre esta
            política o reportar una posible vulneración de datos, puedes
            contactarnos a través de:
          </p>
          <div className="mt-3 bg-gray-50 dark:bg-gray-800 rounded-lg p-4 space-y-2">
            <div className="flex items-center gap-2 text-sm">
              <span className="font-medium text-gray-700 dark:text-gray-300">Correo:</span>
              <a
                href="https://github.com/waflex"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:text-blue-700 underline underline-offset-2"
              >
                GitHub: waflex
              </a>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <span className="font-medium text-gray-700 dark:text-gray-300">Sitio web:</span>
              <a
                href="https://jrtdev.cl"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:text-blue-700 underline underline-offset-2"
              >
                jrtdev.cl
              </a>
            </div>
          </div>
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">
            Responderemos a tu solicitud en un plazo máximo de 10 días hábiles,
            conforme a lo establecido en la Ley 21.719.
          </p>
        </section>

        {/* Retención */}
        <section>
          <h3 className="text-base font-semibold text-gray-800 dark:text-gray-200 mb-2">
            8. Plazo de Conservación
          </h3>
          <p>
            Los datos se conservarán mientras mantengas una cuenta activa en la
            aplicación. Si eliminas tu cuenta o solicitas la cancelación de tus
            datos, estos serán eliminados en su totalidad en un plazo máximo de
            30 días.
          </p>
        </section>

        {/* Actualizaciones */}
        <section>
          <h3 className="text-base font-semibold text-gray-800 dark:text-gray-200 mb-2">
            9. Actualizaciones de esta Política
          </h3>
          <p>
            Esta política puede ser actualizada periódicamente para reflejar
            cambios en la legislación o en nuestras prácticas. Te notificaremos
            sobre cambios significativos a través de la aplicación. La fecha de
            la última actualización se indica al inicio de este documento.
          </p>
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">
            Última actualización:{" "}
            <span className="font-medium">
              Noviembre de {currentYear}
            </span>
            . Vigente a partir del 1 de diciembre de 2026 conforme a la Ley
            21.719.
          </p>
        </section>
      </div>
    </Modal>
  );
}
