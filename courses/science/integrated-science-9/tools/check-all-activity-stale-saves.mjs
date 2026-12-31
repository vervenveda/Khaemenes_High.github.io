import fs from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";
const base=new URL("../units/",import.meta.url);
const targets={
  "01":["quiz-app.js","assessment-app.js"],
  "02":["quiz-app.js","assessment-app.js","microscopy-app.js"],
  "03":["quiz-app.js","assessment-app.js","lessons/assessment-app.js"],
  "04":["quiz-app.js","assessment-app.js"]
};
for(const [unit,files] of Object.entries(targets)){
 for(const file of files){
  const code=fs.readFileSync(new URL("unit-"+unit+"/"+file,base),"utf8"),label=unit+"/"+file;
  new vm.Script(code,{filename:file});
  const submitAt=code.indexOf("function submit(){");assert(submitAt>=0,label+" must have submission handler");
  const submit=code.slice(submitAt,code.indexOf("function ",submitAt+15)>0?code.indexOf("function ",submitAt+15):undefined);
  const formal=!file.includes("/")&&file!=="microscopy-app.js";
  const key=formal?"KEY":"scienceActivityKey",snapshot=formal?(unit==="04"?"snap":"activitySnapshot"):"scienceActivitySnapshot";
  // The exact snapshot must be created and refreshed after a save, not
  // compared to another record or merely mentioned in the source.
  const reads=[...code.matchAll(new RegExp("\\b"+snapshot+"\\s*=\\s*localStorage\\.getItem\\("+key+"\\)","g"))];
  assert(reads.length>=2,label+" must snapshot on entry and refresh after successful save");
  assert(submit.includes("localStorage.getItem("+key+")!=="+snapshot),label+" must reject newer same-learner record");
  assert(/if\(localStorage\.getItem\([^)]*\)!==[^{}]+\)\{[^{}]*return[;}]?/.test(submit),label+" stale branch must return before scoring");
  if(formal){
   assert(submit.startsWith("function submit(){if(!allowed())return;"),label+" must check active learner before stale guard");
   assert(submit.includes("!MC.isActive(MC_KEY,SESSION.id)"),label+" must reject stale or completed form");
   assert(submit.includes("if(!saveResult(score,domains))return;MC.complete("),label+" must only finalize when save succeeds");
   assert(code.includes("SCOPE?.key?.()===KEY"),label+" must bind current key");
   if(unit==="01")assert(code.includes("canAccess?.()"),label+" must require Academy identity and placement");
   if(unit==="02"||unit==="03")assert(code.includes("identityStable?.()===true"),label+" must bind Academy identity");
   // Unit 04's older selector is deliberately not certified as Academy authority; #486 owns that change.
   if(unit==="04")assert(code.includes("!!KEY&&SCOPE?.key?.()===KEY"),label+" must at least bind the legacy learner key");
  }else{
   assert(submit.includes("if(!allowed()")||submit.includes("identityStable?.()"),label+" must check identity before submission");
   assert(code.includes("prerequisiteMet?.()"),label+" must preserve prerequisite");
  }
  console.log("PASS "+label+": learner, record snapshot and submission guards");
 }
}
