import {expect,it} from "vitest";
import {evaluationTourSteps} from "../utils/evaluationTour";
it("walks through editing and both import examples, never clicks destructive controls",()=>{
  const steps=evaluationTourSteps(true);
  const actionSteps=steps.filter(s=>s.advanceOn).map(s=>s.element);
  expect(actionSteps).toContain('[data-tour="criterion-title"]');
  expect(actionSteps).toContain('[data-tour="criterion-save"]');
  expect(actionSteps.filter(s=>s==='[data-tour="format-toggle"]')).toHaveLength(2);
  for(const name of ["criterion-delete","add-student","add-criterion","import-dropzone","export-excel","export-pdf"]){
    expect(steps.filter(s=>s.element===`[data-tour="${name}"]`).every(s=>s.disableActiveInteraction===true)).toBe(true);
  }
});
it("omits inaccessible criteria when they do not exist",()=>{
 const steps=evaluationTourSteps(false);
 expect(steps.some(s=>s.element?.includes("criterion-title"))).toBe(false);
 expect(steps.some(s=>s.element?.includes("import-toggle"))).toBe(true);
});
