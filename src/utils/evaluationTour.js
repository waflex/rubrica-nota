import { driver } from "driver.js";
import "driver.js/dist/driver.css";

const selector=name=>`[data-tour="${name}"]`;
const describe=(name,title,description,side="bottom")=>({
  element:selector(name),waitForElement:1500,disableActiveInteraction:true,
  popover:{title,description,side,align:"center"}
});
const clickStep=(name,title,description,instruction,side="bottom")=>({
  element:selector(name),waitForElement:1500,disableActiveInteraction:false,
  advanceOn:{event:"click",strict:true},advanceDelay:100,
  popover:{title,description,instruction,side,align:"center"}
});
export function evaluationTourSteps(hasCriteria=true,firstEditing=false){
 const steps=[
  {popover:{title:"Conoce tu cuaderno de evaluación",description:"Te acompañaremos por la planilla, la edición de criterios y las opciones de importar y exportar. Puedes salir cuando quieras. No se eliminarán ni importarán datos durante el recorrido."}},
  describe("student-name","1. Nombre del alumno","Escribe el nombre del estudiante que quieres agregar a la evaluación."),
  describe("add-student","2. Agregar alumno","Este botón añade al estudiante a la lista inferior. También puedes presionar Enter después de escribir su nombre."),
  describe("add-criterion","3. Agregar criterio","Crea una columna nueva para evaluar otro aspecto del trabajo. Después podrás cambiar su nombre y puntaje máximo.")
 ];
 if(hasCriteria){
   if(!firstEditing)steps.push(clickStep("criterion-title","4. Editar un criterio","Haz clic sobre el título del primer criterio para abrir su edición.","Haz clic en el nombre del criterio."));
   steps.push(
    describe("criterion-name","Nombre del criterio","Aquí puedes cambiar el título, por ejemplo «Dominio del tema». En el recorrido no necesitas modificarlo."),
    describe("criterion-max","Puntaje máximo","Define cuántos puntos vale el criterio. El puntaje de un alumno nunca puede superar ese máximo."),
    clickStep("criterion-save","Confirmar edición","El check cierra la edición del criterio.","Presiona el check para terminar."),
    describe("criterion-delete","Eliminar un criterio","Esta X elimina el criterio y sus puntajes de todos los alumnos. No la presiones durante el tutorial."),
    describe("grade-column","5. Nota final","El puntaje total y la nota se calculan automáticamente según la escala y el porcentaje de exigencia. Puedes ordenar las notas desde aquí.")
   );
 }else{
   steps.push({popover:{title:"4. Aún no hay criterios",description:"Agrega al menos un criterio para ver las columnas de puntajes y la nota final. Puedes repetir esta guía cuando tengas criterios."}});
 }
 steps.push(
   clickStep("import-toggle","6. Importar archivos","Si ya tienes una lista o rúbrica preparada, puedes cargarla en lugar de escribir todo a mano.","Abre el menú Importar."),
   clickStep("import-students","Importar alumnos","Abre el asistente para cargar los nombres del curso.","Selecciona Importar alumnos."),
   describe("import-dropzone","Cargar lista de alumnos","Arrastra un archivo Excel (.xlsx) o CSV, o haz clic para elegirlo. Antes de confirmar, podrás revisar los nombres detectados."),
   clickStep("format-toggle","Ver el formato de ejemplo","El archivo debe incluir nombres y, si corresponde, apellidos. Hay un ejemplo de cómo organizar las columnas.","Despliega Formato esperado."),
   describe("format-example","Ejemplo de alumnos","Revisa el encabezado y las filas de ejemplo. Usa un archivo con una fila por estudiante. Si reemplazas la lista, perderás los puntajes asociados a los alumnos anteriores."),
   clickStep("modal-close","Volver a la evaluación","Cierra el importador sin cargar archivos durante el tutorial.","Presiona Cerrar modal."),
   clickStep("import-toggle","7. Importar una rúbrica","Puedes reutilizar criterios de una rúbrica que ya tienes preparada.","Abre nuevamente Importar."),
   clickStep("import-rubric","Importar rúbrica","Abre el asistente de criterios y puntajes máximos.","Selecciona Importar rúbrica."),
   describe("import-dropzone","Cargar tu rúbrica","Arrastra un Excel o CSV de criterios. Antes de confirmar podrás revisar el listado y el total de puntos."),
   clickStep("format-toggle","Revisar el formato","El archivo debe tener una columna de criterio y otra de puntaje máximo.","Despliega Formato esperado."),
   describe("format-example","Ejemplo de criterios","Cada fila representa un criterio y el puntaje que vale. Si reemplazas la rúbrica, se limpiarán los puntajes ingresados."),
   clickStep("modal-close","Cerrar importador","Vuelve a la planilla sin modificar tu evaluación.","Presiona Cerrar modal."),
   clickStep("export-toggle","8. Exportar resultados","Cuando termines, descarga los resultados en el formato que necesites.","Abre Exportar."),
   describe("export-excel","Exportar a Excel","Descarga la planilla para compartirla o seguir trabajando en Excel."),
   describe("export-pdf","Exportar a PDF","Genera una versión lista para compartir o imprimir. No descargaremos nada durante el tutorial."),
   {popover:{title:"¡Todo listo!",description:"Ya conoces las herramientas principales de MiRúbrica. Puedes repetir esta guía desde la lupa cuando lo necesites. Gracias por usar MiRúbrica."}}
 );
 return steps;
}

export function startEvaluationTour({hasCriteria=true,onEnd}={}){
 const firstEditing=Boolean(document.querySelector(selector("criterion-name")));
 const steps=evaluationTourSteps(hasCriteria,firstEditing);
 const instance=driver({
  steps,showProgress:true,progressText:"{{current}} de {{total}}",
  nextBtnText:"Siguiente",prevBtnText:"Anterior",doneBtnText:"Terminar",
  closeBtnLabel:"Cerrar tutorial",
  allowClose:true,overlayClickBehavior:"none",
  animate:!matchMedia("(prefers-reduced-motion: reduce)").matches,
  overlayOpacity:.62,stagePadding:6,stageRadius:8,
  popoverClass:"rubric-tour",disableActiveInteraction:true,
  // Dynamic steps open/close application UI; going backwards could target a closed modal.
  showButtons:["next","close"],
  onDestroyed:()=>{onEnd?.();}
 });
 instance.drive();
 return instance;
}
