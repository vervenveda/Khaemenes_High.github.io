import fs from "node:fs";
import vm from "node:vm";
import path from "node:path";
import assert from "node:assert/strict";
import {fileURLToPath} from "node:url";
const here=path.dirname(fileURLToPath(import.meta.url));
const code=fs.readFileSync(path.join(here,"../units/unit-04/learner-scope.js"),"utf8");
function store(initial={}){
 const m=new Map(Object.entries(initial));
 return {getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)};
}
function setup(answer="student_a",accept=false){
 const local=store({"khaemenes_science_u04_v1":JSON.stringify({quiz:{score:16,passed:true}})});
 const session=store();let reloads=0,downloads=0;
 const document={addEventListener(){},getElementById(){return null},createElement(tag){
  return {style:{},append(){},addEventListener(){},click(){if(tag==="a")downloads++},setAttribute(){},textContent:""};
 }};
 const URL={createObjectURL(){return "blob:test"},revokeObjectURL(){}};
 const window={prompt(){return answer},confirm(){return accept},alert(){},location:{reload(){reloads++}}};
 const context={window,document,localStorage:local,sessionStorage:session,URL,Blob,
   setTimeout(){},console};
 vm.runInNewContext(code,context,{filename:"learner-scope.js",timeout:2000});
 return {api:window.KhaemenesScienceU04Scope,local,session,get reloads(){return reloads},get downloads(){return downloads}};
}
const a=setup("student_a",true),b=setup("student_b",false);
assert.equal(a.api.active(),null);
assert.equal(a.api.key(),null);
assert.equal(a.api.choose(),true);
assert.equal(b.api.choose(),true);
assert.notEqual(a.api.key(),b.api.key());
assert.equal(a.api.active(),"student_a");
assert.equal(a.api.recoverLegacy(),true);
assert.equal(a.local.getItem(a.api.key()),a.local.getItem(a.api.legacyKey));
assert.equal(a.api.recoverLegacy(),false,"existing scoped record must not be overwritten");
assert.equal(a.downloads,1,"backup requested once");
assert.equal(b.api.recoverLegacy(),false,"cancel must not migrate");
assert.equal(b.local.getItem(b.api.key()),null);
assert.ok(a.local.getItem(a.api.legacyKey),"legacy record must be preserved");
const invalid=setup("bad id!",true);
assert.equal(invalid.api.choose(),false);
assert.equal(invalid.api.active(),null);
// Run the production Unit 04 controller in an isolated browser-like context.
// The existing scoped record tests above remain unchanged.
const controller=fs.readFileSync(path.join(here,"../units/unit-04/unit04.js"),"utf8");
const location=new URL("https://example.test/courses/science/integrated-science-9/units/unit-04/");
const local=store(),session=store({"kh_sci9_u04_active_learner_v1":"student_a"});
const window={location,addEventListener(){},alert(){}};
const document={querySelector(){return null},querySelectorAll(){return []},getElementById(){return null},addEventListener(){},createElement(){return {dataset:{}}},head:{append(){}},currentScript:{src:new URL("unit04.js",location).href}};
vm.runInNewContext(controller,{window,document,location,localStorage:local,sessionStorage:session,URL,Blob,setTimeout(){},console},{filename:"unit04.js",timeout:2000});
const evidence=window.KhaemenesUnit04.nextAssessmentEvidence;
assert.equal(typeof evidence,"function","real controller must export the scoring authority");
let evidenceChecks=0;
function check(actual,expected,message){assert.equal(actual,expected,message);evidenceChecks++}
for(const [field,total,historicalTotal] of [["quiz",15,20],["assessment",25,30]]){
 const pass=Math.ceil(total*.80);
 for(let score=0;score<=total;score++){
  const e=evidence({},field,score,total);
  check(e.passed,score>=pass,field+" boundary at "+score);
  check(e.bestScore,score,field+" score at "+score);
  check(e.bestTotal,total,field+" denominator at "+score);
 }
 const mastered=evidence({},field,pass,total);
 const retry=evidence(mastered,field,pass-1,total);
 check(retry.passed,true,field+" lower retake preserves mastery");
 check(retry.bestScore,pass,field+" lower retake preserves best score");
 check(retry.bestTotal,total,field+" lower retake preserves denominator");
 const historicScore=Math.ceil(historicalTotal*.8);
 const historic={score:historicScore,total:historicalTotal,passed:true};
 const retained=evidence(historic,field,pass-1,total);
 check(retained.passed,true,field+" historical mastery retained");
 check(retained.bestTotal,historicalTotal,field+" historical denominator retained");
 check(evidence({...historic,passed:false},field,pass-1,total).passed,false,field+" unconfirmed historical score cannot grant mastery");
 for(const [score,denominator] of [[-1,total],[total+1,total],[1.5,total],[pass,0],[pass,total+1],["12",total]]){
  check(evidence({},field,score,denominator),null,field+" invalid evidence rejected");
 }
}
console.log("PASS: "+evidenceChecks+" Unit 04 production scoring authority checks.");

for(const [file,contract] of [
 ["quiz-app.js",{formCount:15}],
 ["assessment-app.js",{formCount:25}],
 ["cell-cycle-app.js",{literalThreshold:7}],
 ["meiosis-app.js",{literalThreshold:7}]
]){
 const src=fs.readFileSync(path.join(here,"../units/unit-04",file),"utf8");
 new vm.Script(src,{filename:file});
 assert.ok(src.includes("KhaemenesScienceU04Scope"),file+" missing scope");
 if(contract.formCount){
   assert.ok(src.includes("FORM_COUNT="+contract.formCount),file+" form count changed; review mastery threshold");
   assert.ok(src.includes("PASSING=Math.ceil(FORM_COUNT*.80)"),file+" should derive pass threshold from 80% mastery");
   assert.ok(src.includes("window.KhaemenesUnit04.nextAssessmentEvidence(prior,FIELD,score,FORM_COUNT)"),file+" must delegate to the denominator-aware scoring authority");
   assert.ok(src.includes("const passed=evidence.passed")&&src.includes("...prior,...evidence"),file+" must preserve the scoring authority's returned evidence");
   assert.equal(Math.ceil(contract.formCount*.80),contract.formCount===15?12:20,file+" expected 80% threshold");
 }else{
   assert.ok(src.includes("passed:bestScore>="+contract.literalThreshold),file+" missing best-score threshold");
 }
 assert.ok(src.includes("lastScore:score"),file+" missing latest-attempt record");
}
for(let unit=1;unit<=12;unit++){
 const up=String(unit).padStart(2,"0");
 const quiz=fs.readFileSync(path.join(here,"../units/unit-"+up+"/quiz-app.js"),"utf8");
 const page=fs.readFileSync(path.join(here,"../units/unit-"+up+"/unit-assessment.html"),"utf8");
 new vm.Script(quiz,{filename:"unit-"+up+"/quiz-app.js"});
 assert.ok(quiz.includes('setAttribute("aria-label","Question navigation")'),"Unit "+up+" question navigation needs an accessible landmark name");
 assert.ok(quiz.includes('aria-current="${i==='),"Unit "+up+" should mark the current question");
 assert.ok(quiz.includes('setAttribute("role","radiogroup")'),"Unit "+up+" answers need a radio-group role");
 assert.ok(quiz.includes('setAttribute("aria-labelledby","questionPrompt")'),"Unit "+up+" answer group needs a prompt label");
 assert.ok(page.includes('id="questionPrompt"')&&page.includes('id="options"')&&page.includes('id="questionDots"'),"Unit "+up+" assessment markup must expose prompt, options, and question navigation IDs");
}
for(let unit=1;unit<=12;unit++){
 const up=String(unit).padStart(2,"0");
 const app=fs.readFileSync(path.join(here,"../units/unit-"+up+"/assessment-app.js"),"utf8");
 const page=fs.readFileSync(path.join(here,"../units/unit-"+up+"/unit-assessment.html"),"utf8");
 assert.ok(app.includes("FORM_COUNT=25"),"Unit "+up+" assessment form must have 25 questions");
 assert.ok(app.includes("PASSING=Math.ceil(FORM_COUNT*.80)"),"Unit "+up+" must calculate the mastery gate as 80%");
 assert.ok(/25 Objective Questions|25 objective questions/.test(page),"Unit "+up+" public assessment page must state the 25-question form");
 assert.ok(/20\/25|20 of 25/.test(page),"Unit "+up+" public assessment page must state its 20/25 mastery threshold");
 assert.ok(!/30 Objective Questions|30 objective questions|24\/30|24 of 30 objective items|20\/24/.test(page),"Unit "+up+" page must not carry stale objective counts/thresholds");
}
console.log("PASS: Grade 9 Units 01–12 question navigator and radio-group accessibility; Unit 04 two-learner keys, recovery confirmation, overwrite protection, backup request, invalid ID, and scored activity contracts.");
