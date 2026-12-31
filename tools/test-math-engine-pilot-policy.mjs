import fs from "node:fs";
import assert from "node:assert/strict";
import vm from "node:vm";
import {ALGEBRA2_PILOT,validateAlgebra2Lesson,validateAlgebra2Runtime} from "./math-engine-adapter-policy.mjs";
const root="courses/mathematics/algebra-2/";
const read=rel=>fs.readFileSync(root+rel,"utf8");
const legacy="units/unit-01/lessons/u01-l02.html";
const pilotHtml=read(ALGEBRA2_PILOT),legacyHtml=read(legacy),v="2.3.0";
const loader=read("assets/lesson-tools.js"),worker=read("service-worker.js");
const engineScript='<script src="../../../assets/algebra2-math-lesson-v2-adapter.js?v=2.3.0"></script>';
assert.deepEqual(validateAlgebra2Lesson(ALGEBRA2_PILOT,pilotHtml,v),[]);
assert.deepEqual(validateAlgebra2Lesson(legacy,legacyHtml,v),[]);
assert.ok(validateAlgebra2Lesson(legacy,legacyHtml+engineScript,v).length);
assert.ok(validateAlgebra2Lesson(legacy,legacyHtml.replace("<body","<body data-clean-math-shell=\"true\""),v).length);
assert.ok(validateAlgebra2Lesson(ALGEBRA2_PILOT,pilotHtml+engineScript,v).length);
assert.ok(validateAlgebra2Lesson(ALGEBRA2_PILOT,pilotHtml.replace("adapter.js?v=2.3.0","adapter.js?v=old"),v).length);
assert.ok(validateAlgebra2Lesson(ALGEBRA2_PILOT,pilotHtml.replace("data-clean-math-shell=\"true\"",""),v).length);
assert.ok(validateAlgebra2Lesson(legacy,legacyHtml.replace("lesson-tools.js","missing.js"),v).length);
assert.ok(validateAlgebra2Lesson(legacy,legacyHtml.replace("course-entry-contract.js","missing.js"),v).length);
assert.deepEqual(validateAlgebra2Runtime(loader,worker,v),[]);
assert.ok(validateAlgebra2Runtime(loader.replace("adapter.js?v=2.3.0","adapter.js?v=old"),worker,v).length);
assert.ok(validateAlgebra2Runtime(loader,worker.replace("adapter.js?v=2.3.0","adapter.js?v=old"),v).length);
console.log("PASS existing pilot contract, legacy layout and negative policy cases");

const marker="/* Khaemenes Math Lesson Engine v2 · Existing Algebra II legacy lesson loader. */";
assert.ok(loader.includes(marker));
const code=loader.slice(loader.indexOf(marker));
const prefix="/Khaemenes_High.github.io/courses/mathematics/algebra-2/";
function simulate(pathname,lessonId,{clean=false,existing=false,loading=false}={}){
 const appended=[],callbacks=[];
 const document={body:{dataset:{lessonId,cleanMathShell:String(clean)}},readyState:loading?"loading":"complete",
  currentScript:{src:"https://academy-test.local"+prefix+"assets/lesson-tools.js"},
  getElementById:id=>appended.find(el=>el.id===id),createElement:()=>({dataset:{}}),
  head:{appendChild(el){appended.push(el)}},addEventListener(event,cb){assert.equal(event,"DOMContentLoaded");callbacks.push(cb)}};
 const ctx={document,location:{pathname},window:existing?{KhaemenesAlgebra2LessonV2:{}}:{},URL,console};
 vm.runInNewContext(code,ctx);
 if(loading){document.currentScript=null;callbacks.forEach(cb=>cb())}
 vm.runInNewContext(code,ctx); // a second invocation cannot append a duplicate
 return appended.map(el=>el.src);
}
const valid=prefix+"units/unit-01/lessons/u01-l02.html";
const expected="https://academy-test.local"+prefix+"assets/algebra2-math-lesson-v2-adapter.js?v="+v;
assert.deepEqual(simulate(valid,"u01-l02"),[expected]);
assert.deepEqual(simulate(valid,"u01-l02",{loading:true}),[expected]);
assert.deepEqual(simulate(valid,"u01-l02",{clean:true}),[]);
assert.deepEqual(simulate(valid,"u01-l02",{existing:true}),[]);
assert.deepEqual(simulate(valid,"u01-l03"),[]);
assert.deepEqual(simulate(prefix+"units/unit-02/lessons/u01-l02.html","u01-l02"),[]);
for(const route of ["assessments/u01-l02.html","diagnostic/u01-l02.html","units/unit-01/assessments/u01-l02.html","midterm.html","final.html","index.html"]){
 assert.deepEqual(simulate(prefix+route,"u01-l02"),[],route);
}
console.log("PASS actual native loader: exact version, one injection, clean pilot exclusion, protected routes and route/identity mismatch");
