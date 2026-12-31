import fs from "node:fs";
import vm from "node:vm";
import path from "node:path";
import assert from "node:assert/strict";
import {fileURLToPath} from "node:url";
const here=path.dirname(fileURLToPath(import.meta.url));
const root=path.resolve(here,"../units/unit-04"),controller=fs.readFileSync(path.join(root,"unit04.js"),"utf8");
const entry=fs.readFileSync(path.resolve(here,"../../../shared/course-entry-contract.js"),"utf8");
const A="Synthetic_A",B="synthetic_a",C="Synthetic_B",activeKey="khaemenes_active_learner_v1",registryKey="khaemenes_family_registry_v1";
const original="khaemenes_science_u04_v1",legacy="kh_sci9_u04_learner_v1:synthetic_a:"+original;
const key=id=>"kh_sci9_u04_learner_v2:"+encodeURIComponent(id)+":"+original;
const rootKey=id=>"kh_sci9_learner_v1:"+id+":khaemenes_science_integrated9_v1";
const initial=new Map([[activeKey,JSON.stringify(A)],[registryKey,JSON.stringify({learners:Object.fromEntries([A,B,C].map(id=>[id,{learnerId:id}]))})],[legacy,JSON.stringify({completedPages:["day15"]})],[original,JSON.stringify({completedPages:["day14"]})],[key(A),JSON.stringify({completedPages:["day01"]})],[key(B),JSON.stringify({completedPages:["day02"]})],[rootKey(A),JSON.stringify({completedUnits:["u03"],notes:{u03:"preserve"}})]]);
function setup(memory=new Map(initial),selection=null,{denyWrite=false}={}){
 const writes=[],events={},alerts=[],nodes=new Map();
 const el=()=>({style:{},dataset:{},append(){},addEventListener(){},setAttribute(){},remove(){},textContent:""});
 const localStorage={get length(){return memory.size},key:i=>[...memory.keys()][i]??null,getItem:k=>memory.get(k)??null,setItem:(k,v)=>{writes.push(k);if(denyWrite)return;memory.set(k,String(v))},removeItem:k=>{writes.push(k);memory.delete(k)}};
 const sessionStorage={getItem:k=>k==="kh_sci9_u04_active_learner_v1"?selection:null};
 const window={location:new URL("https://example.test/courses/science/integrated-science-9/units/unit-04/"),localStorage,sessionStorage,addEventListener:(n,fn)=>events[n]=fn,alert:x=>alerts.push(x)};
 const document={documentElement:{dataset:{khaeCourseEntryMode:"identity-only"}},querySelector:s=>s.startsWith("script[")?{}:null,querySelectorAll:()=>[],getElementById:id=>nodes.get(id)||null,createElement:el,body:{append(){}},addEventListener(){}};
 const ctx=vm.createContext({window,document,location:window.location,localStorage,sessionStorage,URL,console});
 vm.runInContext(entry,ctx);vm.runInContext(controller,ctx);
 return {window,scope:window.KhaemenesScienceU04Scope,unit:window.KhaemenesUnit04,memory,writes,events,alerts};
}
let identityChecks=0;
const checkId=(actual,expected,message)=>{assert.deepEqual(actual,expected,message);identityChecks++};
const a=setup();
checkId(a.scope.active(),A,"Academy profile recognized with no manual selection");
checkId(a.scope.key(),key(A),"exact case preserved");
checkId(a.unit.loadState().completedPages.join(),"day01","reads only owned new record");
checkId(a.writes.length,0,"load is nonmutating");
const bMem=new Map(initial);bMem.set(activeKey,JSON.stringify(B));const b=setup(bMem,"synthetic_a");
checkId(b.scope.key(),key(B),"case-distinct IDs produce distinct keys");
checkId(b.unit.loadState().completedPages.join(),"day02","case-distinct learner sees own record");
const unknownMem=new Map(initial);unknownMem.set(activeKey,JSON.stringify("not_registered"));const unknown=setup(unknownMem,"synthetic_a");
checkId(unknown.scope.active(),null,"unregistered Academy ID rejected");
checkId(unknown.unit.saveState({completedPages:["day03"]}),false,"unknown cannot save");
const guestMem=new Map(initial);guestMem.delete(activeKey);const guest=setup(guestMem,"synthetic_a");
checkId(guest.scope.active(),null,"manual selector alone rejected");
checkId(guest.unit.saveState({completedPages:["day03"]}),false,"guest cannot save");
checkId(guest.writes.length,0,"guest cannot write an unselected record");
const freshMem=new Map(initial);freshMem.set(activeKey,JSON.stringify(B));freshMem.delete(key(B));
const fresh=setup(freshMem,"synthetic_a");
checkId(fresh.unit.loadState().completedPages.length,0,"ambiguous legacy record not assigned to lower-case Academy ID");
checkId(fresh.writes.length,0,"legacy records not changed on launch");
const pending=fresh.scope.recoveryCandidate("named","synthetic_a");
checkId(!!pending,true,"old named record eligible for explicit review");
checkId(fresh.scope.recoveryPackage(pending,false),null,"requires ownership attestation");
checkId(fresh.scope.recoveryPackage(pending,true).authority,"unsigned-review-only","only review package, no migration");
checkId(fresh.writes.length,0,"review package never writes academic records");
checkId(fresh.memory.get(legacy),initial.get(legacy),"legacy bytes preserved");
checkId(a.unit.saveState({completedPages:["day01","day03"]}),true,"valid save");
checkId(JSON.parse(a.memory.get(key(A))).completedPages.join(),"day01,day03","new evidence saved exactly");
checkId(JSON.parse(a.memory.get(rootKey(A))).notes.u03,"preserve","other unit summary retained");
checkId(a.memory.get(key(B)),initial.get(key(B)),"other learner unchanged");
checkId(a.memory.get(legacy),initial.get(legacy),"legacy named bytes unchanged");
checkId(a.memory.get(original),initial.get(original),"legacy shared bytes unchanged");
const prior=a.memory.get(key(A)),before=a.writes.length;
a.memory.set(activeKey,JSON.stringify(C));
checkId(a.unit.identityStable(),false,"identity mismatch");
checkId(a.unit.loadState().completedPages.length,0,"stale page does not return prior data");
checkId(a.unit.saveState({completedPages:["day06"]}),false,"stale learner cannot save");
a.memory.set(activeKey,JSON.stringify(A));
checkId(a.unit.saveState({completedPages:["day07"]}),false,"switch-away and back does not revive stale page");
checkId(a.writes.length,before,"identity switch writes neither record nor root");
checkId(a.memory.get(key(A)),prior,"old record unchanged");
const concurrent=setup();const newer=JSON.stringify({completedPages:["day08"]});concurrent.memory.set(key(A),newer);
checkId(concurrent.unit.saveState({completedPages:["day09"]}),false,"newer same-learner write protected");
checkId(concurrent.memory.get(key(A)),newer,"newer record is preserved");
const denied=setup(new Map(initial),null,{denyWrite:true});
checkId(denied.unit.saveState({completedPages:["day10"]}),false,"unverified storage write not credited");
checkId(denied.memory.get(key(A)),initial.get(key(A)),"denied storage does not change evidence");
const badMem=new Map(initial);badMem.set(key(A),"{bad json");const bad=setup(badMem);
checkId(bad.unit.saveState({completedPages:["day11"]}),false,"malformed current record not overwritten");
checkId(badMem.get(key(A)),"{bad json","malformed bytes retained for review");
const dayPages=fs.readdirSync(path.join(root,"lessons")).filter(n=>/^day-\d{2}\.html$/.test(n)).map(n=>path.join(root,"lessons",n));
const unitPages=fs.readdirSync(root).filter(n=>n.endsWith(".html")).map(n=>path.join(root,n));
checkId(dayPages.length,15,"all 15 lessons");
checkId(unitPages.length,9,"all 9 unit surfaces");
for(const file of [...dayPages,...unitPages]){
 const html=fs.readFileSync(file,"utf8"),entryTag=[...html.matchAll(/<script\b[^>]*src=["']([^"']*course-entry-contract\.js)["'][^>]*>/g)],controllerTag=[...html.matchAll(/<script\b[^>]*src=["']([^"']*unit04\.js)["'][^>]*>/g)];
 checkId(entryTag.length,1,file+" exactly one identity contract");
 checkId(controllerTag.length,1,file+" exactly one controller");
 checkId(entryTag[0].index<controllerTag[0].index,true,file+" identity contract precedes controller");
 checkId(path.resolve(path.dirname(file),entryTag[0][1]),path.resolve(here,"../../../shared/course-entry-contract.js"),file+" correct contract route");
 checkId(/\bdefer\b/.test(entryTag[0][0])&&/\bdefer\b/.test(controllerTag[0][0]),true,file+" deferred execution order");
}
for(const file of ["quiz-app.js","assessment-app.js","cell-cycle-app.js","meiosis-app.js"]){
 const src=fs.readFileSync(path.join(root,file),"utf8");
 checkId(src.includes("identityStable?.()===true"),true,file+" bound identity guard");
 checkId(src.includes("KhaemenesUnit04.saveState(S)!==true"),true,file+" centralized save");
 checkId(src.includes("localStorage.setItem(KEY"),false,file+" no bypass writer");
}
const switched=setup();
switched.events.storage({key:activeKey,newValue:JSON.stringify(C)});
checkId(switched.unit.identityStable(),false,"storage event detects intervening switch even if active ID is back");
const dashboard=fs.readFileSync(path.resolve(here,"../science9-dashboard-app-v1.js"),"utf8");
const reader=dashboard.slice(dashboard.indexOf("function detailedUnitRecord("),dashboard.indexOf("function detailedDayId("));
let current=A;
const dashCtx=vm.createContext({ENTRY_PROFILE:{learnerId:A},ENTRY:{readAcademyProfile:()=>({learnerId:current})},localStorage:{getItem:k=>initial.get(k)??null}});
vm.runInContext(reader,dashCtx);
checkId(vm.runInContext("detailedUnitRecord(4).completedPages.join()",dashCtx),"day01","dashboard reads canonical exact ID");
current=B;
checkId(vm.runInContext("detailedUnitRecord(4)",dashCtx),null,"stale dashboard does not display earlier learner evidence");
const legacyDash=vm.createContext({ENTRY_PROFILE:{learnerId:B},ENTRY:{readAcademyProfile:()=>({learnerId:B})},localStorage:{getItem:k=>k===legacy?initial.get(k):null}});
vm.runInContext(reader,legacyDash);
checkId(vm.runInContext("detailedUnitRecord(4)",legacyDash),null,"dashboard never claims ambiguous historical record");
checkId(vm.runInContext("unit04ReviewPending()",legacyDash),true,"dashboard prompts for possible historical evidence without assigning it");
const formative=fs.readFileSync(path.resolve(here,"../science-formative-evidence.js"),"utf8");
checkId(formative.includes("kh_sci9_formative_u04_academy_v2:"+ '"'+ "+encodeURIComponent(id)"),true,"formative exact ID namespace");
checkId(formative.includes("KhaemenesUnit04?.identityStable?.()===true"),true,"formative uses bound identity guard");
const noteKey="kh_sci9_formative_v1:synthetic_a:units/unit-04/cell-cycle-laboratory.html";
const noteRaw=JSON.stringify({schema:"khaemenes-science-formative-v1",learner:"synthetic_a",activity:"units/unit-04/cell-cycle-laboratory.html",notes:"Synthetic investigation"});
const reviewKey=id=>"kh_sci9_u04_review_v1:"+encodeURIComponent(id);
const historic=new Map(initial);historic.delete(key(A));historic.set(noteKey,noteRaw);historic.set(rootKey(A),JSON.stringify({completedUnits:["u03","u04"],notes:{u03:"preserve"}}));
const rev=setup(historic);
const candidate=rev.scope.recoveryCandidate("named","synthetic_a");
checkId(candidate.notes.length,1,"matching historical formative note included");
checkId(rev.scope.recoveryPackage(candidate,true).originalFormativeNotes[0].record.notes,"Synthetic investigation","notes exported for review only");
checkId(rev.scope.recordReview(candidate,false),false,"unattested review rejected");
checkId(rev.writes.length,0,"unattested receipt nonmutating");
historic.set(noteKey,noteRaw+" ");
checkId(rev.scope.recordReview(candidate,true),false,"changed note invalidates preview");
historic.set(noteKey,noteRaw);
checkId(rev.scope.recordReview(candidate,true),true,"attested review request saved");
checkId(rev.scope.reviewStatus().receipts[0].status,"pending-review","not a grade or identity certificate");
checkId(rev.writes.join(),reviewKey(A),"review receipt only, no academic writes");
checkId(rev.scope.recordReview(candidate,true),true,"duplicate receipt is idempotent");
checkId(rev.writes.length,1,"duplicate does not rewrite receipt");
checkId(historic.get(noteKey),noteRaw,"original notes bytes preserved");
checkId(historic.has(key(A)),false,"review receipt does not create canonical grades");
checkId(historic.has(reviewKey(B)),false,"case-distinct learner has no receipt");
checkId(rev.unit.saveState({completedPages:["day01"]}),true,"new canonical work can coexist with historical review");
const restoredRoot=JSON.parse(historic.get(rootKey(A)));
checkId(restoredRoot.completedUnits.includes("u04"),false,"old completion not promoted to mastery");
checkId(restoredRoot.unit04HistoricalReview.previousCompletionMarker,true,"old root marker explicitly archived");
checkId(restoredRoot.notes.u03,"preserve","other root evidence preserved");
const reviewDash=vm.createContext({ENTRY_PROFILE:{learnerId:A},ENTRY:{readAcademyProfile:()=>({learnerId:A})},localStorage:{getItem:k=>historic.get(k)??null}});
vm.runInContext(reader,reviewDash);
checkId(vm.runInContext("unit04ReviewPending()",reviewDash),true,"dashboard shows unresolved review status");
historic.set(activeKey,JSON.stringify(B));
checkId(rev.scope.reviewStatus(),null,"stale learner cannot read review receipt");
checkId(rev.scope.recordReview(candidate,true),false,"stale learner cannot register a review");
const notesOnly=new Map(initial);notesOnly.delete(legacy);notesOnly.set(noteKey,noteRaw);
const only=setup(notesOnly);
const noteCandidate=only.scope.recoveryCandidate("named","synthetic_a");
checkId(noteCandidate.lessonCount,0,"notes-only history can be reviewed");
checkId(only.scope.recoveryPackage(noteCandidate,true).originalRecord,null,"notes-only package does not invent unit record");
const deniedReview=setup(new Map(initial),null,{denyWrite:true});
checkId(deniedReview.scope.recordReview(deniedReview.scope.recoveryCandidate("named","synthetic_a"),true),false,"unverified receipt not claimed saved");
console.log("PASS: "+identityChecks+" Unit 04 Academy identity, protected legacy, route, and state checks.");
const window=a.window;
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
console.log("PASS: Grade 9 Units 01–12 question navigator and radio-group accessibility; Unit 04 exact Academy keys, unsigned recovery, overwrite protection, invalid ID, and scored activity contracts.");
