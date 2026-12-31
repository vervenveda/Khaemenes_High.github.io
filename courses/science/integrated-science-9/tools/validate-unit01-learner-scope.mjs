import fs from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";
const base=new URL("../units/unit-01/",import.meta.url),read=x=>fs.readFileSync(new URL(x,base),"utf8");
const shared=read("../../../../shared/course-entry-contract.js");
const A="Synthetic_A",B="synthetic_a",active="khaemenes_active_learner_v1",registry="khaemenes_family_registry_v1",original="khaemenes_science_u01_v1";
const key=id=>"kh_sci9_u01_learner_v2:"+encodeURIComponent(id)+":"+original;
const old=id=>"kh_sci9_u01_learner_v1:"+encodeURIComponent(id)+":"+original;
const root=id=>"kh_sci9_learner_v1:"+id+":khaemenes_science_integrated9_v1";
const diagnostic=id=>"khaemenes_naib_readiness_science9_v1:learner:"+encodeURIComponent(id);
const ready=JSON.stringify([{route:"advance",course_id:"integrated-science-9",overall_percent:90,strand_scores:{"Scientific practices":90,"Measurement":90,"Data and evidence":90}}]);
const historical=JSON.stringify({completedPages:["day09"],reflection:{text:"synthetic historical evidence"}});
const memory=new Map([[active,JSON.stringify(A)],[registry,JSON.stringify({learners:{[A]:{learnerId:A},[B]:{learnerId:B}}})],[diagnostic(A),ready],[original,historical],[old(A),historical],["kh_sci9_u01_unselected_v1",historical],["khaemenes_naib_readiness_science9_v1",ready],[root(A),JSON.stringify({completedUnits:["u00","u01","u03"],notes:{untouched:true}})]]);
const writes=[];
const localStorage={getItem:k=>memory.get(k)??null,setItem:(k,v)=>{writes.push(k);memory.set(k,String(v))}};
function open(){
 const events={};
 const document={readyState:"loading",documentElement:{dataset:{khaeCourseEntryMode:"identity-only"}},querySelector:s=>s.startsWith("script[")?{}:null,querySelectorAll:()=>[],addEventListener(){}};
 const window={localStorage,location:new URL("https://example.test/courses/science/integrated-science-9/units/unit-01/"),addEventListener:(n,f)=>events[n]=f,alert(){}};
 const ctx=vm.createContext({window,document,localStorage,sessionStorage:{getItem:()=>B},location:window.location,URL});
 for(const source of [shared,read("unit01-entry-gate.js"),read("unit01.js")])vm.runInContext(source,ctx);
 return {api:window.KhaemenesUnit01,scope:window.KhaemenesScienceU01Scope,gate:window.KhaemenesScience9Unit01Entry,events};
}
const sessionRaw=JSON.stringify({version:1,attempts:[{id:"synthetic",score:12,total:15}]});
memory.set(old(A)+"::mc::quiz",sessionRaw);
const a=open(),stale=open();
assert.equal(a.scope.key(),key(A));assert.equal(a.api.loadState().completedPages.length,0);assert.equal(a.gate.allowed(),true);
assert.equal(writes.length,0,"opening must not migrate records");
for(const [kind,id] of [["shared",""],["named",A],["unselected",""]]){
 const candidate=a.scope.recoveryCandidate(kind,id);assert.ok(candidate);assert.equal(a.scope.recoveryPackage(candidate,false),null);
 const pkg=a.scope.recoveryPackage(candidate,true);assert.equal(pkg.authority,"unsigned-review-only");assert.equal(pkg.originalRecordRaw,historical);
 if(kind==="named")assert.equal(pkg.originalAssessmentSessions[0].raw,sessionRaw);
}
const withSession=a.scope.recoveryCandidate("named",A);
memory.set(old(A)+"::mc::quiz","{}");assert.equal(a.scope.recoveryPackage(withSession,true),null);
memory.set(old(A)+"::mc::quiz",sessionRaw);
assert.equal(writes.length,0,"review export never writes");
const candidate=a.scope.recoveryCandidate("shared","");
memory.set(original,"{}");assert.equal(a.scope.recoveryPackage(candidate,true),null);memory.set(original,historical);
assert.equal(a.api.saveState({completedPages:["day01"]}),true);
let r=JSON.parse(memory.get(root(A)));assert.deepEqual(r.completedUnits,["u00","u03"]);assert.equal(r.unit01HistoricalReview.hadCompletionMarker,true);assert.equal(r.notes.untouched,true);
const snapshot=memory.get(key(A)),count=writes.length;
assert.equal(stale.api.saveState({completedPages:["day02"]}),false);assert.equal(memory.get(key(A)),snapshot);assert.equal(writes.length,count);
memory.set(active,JSON.stringify(B));const b=open();assert.notEqual(b.scope.key(),key(A));assert.equal(b.gate.allowed(),false,"shared diagnostic cannot admit B");
assert.equal(a.api.saveState({completedPages:["day03"]}),false);assert.equal(a.api.loadState().completedPages.length,0);assert.equal(a.scope.recoveryPackage(candidate,true),null);
assert.equal(b.api.saveState({completedPages:["day04"]}),false);assert.equal(memory.has(key(B)),false);
memory.set(active,JSON.stringify(A));assert.equal(a.api.identityStable(),false,"stale controller must stay locked after switch back");
const fresh=open();const copy=fresh.api.loadState();copy.completedPages.push("day10");assert.equal(fresh.api.loadState().completedPages.join(),"day01");
const score=fresh.api.nextAssessmentEvidence({}, "quiz",12,15);assert.equal(score.passed,true);assert.equal(fresh.api.nextAssessmentEvidence({}, "quiz",11,15).passed,false);
assert.equal(fresh.api.saveState({quiz:{...score,score:12,total:15,attempts:1}}),true);
assert.equal(JSON.parse(memory.get(key(A))).quiz.passed,true);
assert.equal(memory.get(original),historical);assert.equal(memory.get(old(A)),historical);assert.equal(memory.get("kh_sci9_u01_unselected_v1"),historical);
// Exercise the real Unit 02 controller while Unit 01 historical review is pending.
function open02(){
 const document={readyState:"loading",documentElement:{dataset:{khaeCourseEntryMode:"identity-only"}},querySelector:s=>s.startsWith("script[")?{}:null,querySelectorAll:()=>[],addEventListener(){}};
 const window={localStorage,location:new URL("https://example.test/courses/science/integrated-science-9/units/unit-02/"),addEventListener(){},alert(){}};
 const ctx=vm.createContext({window,document,localStorage,location:window.location,URL});
 vm.runInContext(shared,ctx);vm.runInContext(read("../unit-02/unit02.js"),ctx);return window.KhaemenesUnit02;
}
let u02=open02();assert.equal(u02.prerequisiteStatus(),"historical-review");
const beforeRoot=memory.get(root(A));assert.equal(u02.saveState({completedPages:["day01"]}),true);
assert.equal(u02.masteryVerified(),false);assert.equal(memory.get(root(A)),beforeRoot,"provisional save cannot grant or erase course mastery");
const full={completedPages:Array.from({length:10},(_,i)=>"day"+String(i+1).padStart(2,"0")),helicopter:{complete:true},dataset:{complete:true},design:{submitted:true},quiz:{passed:true,score:12,total:15},assessment:{passed:true,score:20,total:25},verification:{complete:true,designScore:32,cr1Score:16,cr2Score:16},reflection:{complete:true,text:"synthetic reflection"}};
assert.equal(fresh.api.saveState(full),true);assert.equal(fresh.api.unitComplete(),true);
assert.equal(u02.prerequisiteStatus(),"verified");assert.equal(u02.prerequisiteVerified(),true);
assert.equal(u02.loadState().completedPages.join(),"day01","historical continuation work survives verification");
memory.set(active,JSON.stringify(B));assert.equal(open02().prerequisiteStatus(),"locked","another learner's historical status cannot admit B");
memory.set("khaemenes_science_integrated9_v1",JSON.stringify({completedUnits:["u01"]}));assert.equal(open02().prerequisiteStatus(),"locked","shared root cannot admit B");
memory.delete(active);const none=open();assert.equal(none.scope.key(),null);assert.equal(none.gate.allowed(),false);assert.equal(none.api.saveState({completedPages:["day01"]}),false);
for(const name of ["quiz-app.js","assessment-app.js"]){const source=read(name);new vm.Script(source);assert.match(source,/KhaemenesUnit01\.saveState/);assert.doesNotMatch(source,/localStorage\.setItem\(KEY/);assert.match(source,/canAccess/)}
console.log("PASS Unit 01: exact Academy identity, scoped readiness, historical read-only exports, stale tab rejection, root reconciliation, mastery threshold and assessment writer contract.");
