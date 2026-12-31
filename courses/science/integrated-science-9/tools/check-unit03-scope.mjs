import fs from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";

const dir=new URL("../units/unit-03/",import.meta.url);
for(const file of ["unit03.js","quiz-app.js","assessment-app.js","circulation-app.js","feedback-app.js","lessons/assessment-app.js"]){
  const source=fs.readFileSync(new URL(file,dir),"utf8");
  new vm.Script(source,{filename:file});
  assert.ok(source.includes("KhaemenesScienceU03Scope"),file+" must use the shared Unit 03 scope contract");
  const hasScopedKey=source.includes("KhaemenesScienceU03Scope.key()") || source.includes("KEY=scope.key()") || /KEY\s*=\s*scope\.key\(\)/.test(source) ||
    /SCOPE\?\.key\?\.\(\)/.test(source) ||
    /scienceActivityKey=window\.KhaemenesScienceU03Scope\.key\(\)/.test(source);
  assert.ok(hasScopedKey,file+" must obtain its storage key from the Unit 03 scope helper");
  if(/quiz-app\.js|assessment-app\.js|circulation-app\.js|feedback-app\.js|lessons\/assessment-app\.js/.test(file)){
    assert.ok(source.includes("identityStable"),file+" must reject writes outside the bound Academy learner");
    if(/quiz-app\.js|^assessment-app\.js/.test(file))assert.ok(source.includes("if(!allowed())return"),file+" must reject an unselected assessment");
  }
}
const quiz=fs.readFileSync(new URL("quiz-app.js",dir),"utf8");
const assessment=fs.readFileSync(new URL("assessment-app.js",dir),"utf8");
for(const [name,source] of [["quiz-app.js",quiz],["assessment-app.js",assessment]]){
  assert.ok(source.includes("activitySnapshot"),name+" must snapshot the learner record");
  assert.ok(source.includes("MC.isActive(MC_KEY,SESSION.id)"),name+" must reject stale/completed assessment sessions");
  assert.ok(source.includes("MC.saveResponse(MC_KEY,q.id,answers[current],SESSION.id)"),name+" must persist answers through the session-aware API");
  assert.ok(source.includes("MC.complete(MC_KEY,"),name+" must close the active attempt through the shared engine");
}
const controller=fs.readFileSync(new URL("unit03.js",dir),"utf8");
assert.ok(controller.includes("recoverLegacy"),"recovery path should remain available");
assert.ok(controller.includes("kh_sci9_learner_v1:"),"root course record namespace is required");
for(const file of ["index.html","circulation-pathway.html","exercise-response-lab.html","feedback-laboratory.html","homeostasis-simulator.html","mastery-quiz.html","student-record.html","systems-case-study.html","unit-assessment.html",...Array.from({length:15},(_,i)=>"lessons/day-"+String(i+1).padStart(2,"0")+".html")]){
 const html=fs.readFileSync(new URL(file,dir),"utf8");
 const scripts=[...html.matchAll(/<script\b[^>]*\bsrc=["']([^"']+)["'][^>]*>/gi)].map(m=>m[1]);
 const contract=scripts.findIndex(x=>x.split("?")[0].endsWith("/shared/course-entry-contract.js"));
 const unit=scripts.findIndex(x=>x.endsWith("unit03.js"));
 assert.ok(contract>=0&&unit>contract,file+" must load Academy identity before Unit 03");
 assert.equal(scripts.filter(x=>x.split("?")[0].endsWith("/shared/course-entry-contract.js")).length,1,file+" must load identity once");
 assert.ok(fs.existsSync(new URL(scripts[contract],new URL(file,dir))),file+" identity reference must resolve");
}
assert.ok(controller.includes("unsigned-review-only"),"Historical recovery remains a review export");
assert.ok(controller.includes("function identityStable()"),"Unit 03 must bind its learner before reading or writing");
console.log("PASS: Unit 03 syntax, Academy identity load order (24 pages), scoped activities, session guards and non-destructive recovery.");
