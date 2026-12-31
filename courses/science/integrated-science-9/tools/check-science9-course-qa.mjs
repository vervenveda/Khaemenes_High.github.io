import fs from "node:fs";import vm from "node:vm";import assert from "node:assert/strict";
const base=new URL("../",import.meta.url);
const read=p=>fs.readFileSync(new URL(p,base),"utf8");
const readiness=read("diagnostic/readiness-app.js");
const routing=read("diagnostic/readiness-routing.js");
new vm.Script(readiness);new vm.Script(routing);
// The Academy gate moved into Unit 00 and its guarded readiness-routing writer.
assert(readiness.includes("const profile=contract?.readAcademyProfile?.()"),"Readiness must bind the Academy profile");
assert(readiness.includes("if(!profile||!api?.identityStable()||!answers.every("),"Submission requires active learner and complete responses");
assert(readiness.includes("if(!saveResult(result))")&&readiness.indexOf("if(!saveResult(result))")<readiness.indexOf('document.dispatchEvent(new CustomEvent("science9-readiness-saved"'),"Routing must follow verified save");
assert(!/localStorage\.setItem\(/.test(readiness),"Readiness app must not bypass Unit 00");
const saveSource=readiness.match(/function saveResult\(result\)\{[^}]*\{diagnostic:result\}[^}]*\}/)?.[0];
assert(saveSource,"readiness save function is required");
let saved=0,stable=false,accept=true;
const saveTest=vm.runInNewContext(saveSource+";saveResult",{api:{identityStable:()=>stable,saveState:()=>{saved++;return accept;}}});
assert.equal(saveTest({score:20}),false,"stale identity rejected");assert.equal(saved,0);
stable=true;accept=false;assert.equal(saveTest({score:20}),false,"failed Unit 00 write rejected");
accept=true;assert.equal(saveTest({score:20}),true,"verified save allowed");
const begin=routing.indexOf("const writeJSON ="),end=routing.indexOf("const percent =",begin);
assert(begin>=0&&end>begin,"readiness routing write guard required");
const profile={learnerId:"Synthetic_A"};let writes=0,active='"Synthetic_A"';
function writer(bound,selected){return vm.runInNewContext(routing.slice(begin,end)+";writeJSON",{profile:bound,api:{identityStable:()=>selected},contract:{identityRaw:()=>active},localStorage:{setItem:()=>writes++}});}
assert.throws(()=>writer(null,true)("synthetic",[]),"guest prevented");
assert.throws(()=>writer(profile,false)("synthetic",[]),"stale page prevented");
active='"Synthetic_B"';assert.throws(()=>writer(profile,true)("synthetic",[]),"changed Academy ID prevented");
assert.equal(writes,0,"no invalid routing writes");
active='"Synthetic_A"';writer(profile,true)("synthetic",[]);assert.equal(writes,1,"matching synthetic learner can write routing history");
assert(routing.includes("api.validDiagnostic(result)")&&routing.includes("JSON.stringify(current)!==JSON.stringify(result)"),"Routing verifies matching saved diagnostic");
const capstone=read("units/unit-12/unit12.js");
const page=read("units/unit-12/sustainable-engineering-capstone.html");
new vm.Script(capstone);
if(!page.includes('id="capstoneRevisionHistory"')||!capstone.includes("renderCapstoneRevisions()")||!capstone.includes("Load into editor"))throw Error("Capstone revision restore controls missing");
if(!page.includes('id="capstoneEvidence"')||!capstone.includes('$("#capstoneEvidence")')||!capstone.includes("revisions:[...history"))throw Error("Capstone evidence/revision persistence missing");
for(let i=1;i<=12;i++){
 const n=String(i).padStart(2,"0");const src=read("units/unit-"+n+"/unit"+n+".js");new vm.Script(src);
 if(!src.includes("kh_sci9_learner_v1:")||!src.includes("recoverLegacy"))throw Error("Learner scope/recovery missing Unit "+n);
}
for(const id of ["saveCapstoneDraft","exportCapstoneRecord","capstoneRevisionList","capstoneSaveStatus"]){if(!page.includes(`id="${id}"`))throw Error("Missing student portfolio control "+id);if(id!=="capstoneSaveStatus"&&!capstone.includes(id))throw Error("Control not wired "+id);}
console.log("PASS Science 9 readiness script syntax, twelve learner controllers and capstone evidence contract.");
