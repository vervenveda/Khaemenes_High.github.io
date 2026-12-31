// Source-backed learner-journey regression suite. Read-only: never touches real student records.
// Run: node courses/science/integrated-science-9/tools/test-science9-learner-journey.mjs
import fs from "node:fs";
import assert from "node:assert/strict";
import vm from "node:vm";
const root=new URL("../",import.meta.url);
const read=p=>fs.readFileSync(new URL(p,root),"utf8");
const commonKey="kh_sci9_u04_active_learner_v1";
let tests=0;
function check(value,message){assert.ok(value,message);tests++}
function extractNamedFunction(src,name){
  const start=src.indexOf("function "+name+"(){");
  if(start<0)return "";
  const open=src.indexOf("{",start);
  if(open<0)return "";
  let depth=0;
  for(let i=open;i<src.length;i++){
    const ch=src[i];
    if(ch==="{")depth++;
    else if(ch==="}"){
      depth--;
      if(depth===0)return src.slice(start,i+1);
    }
  }
  return "";
}
function activeFromSource(src,unit,common,previous,academy){
  const selector=extractNamedFunction(src,"active");
  check(Boolean(selector),"Unit "+unit+" active learner implementation exists");
  const memory=new Map();
  if(common!==null)memory.set(commonKey,common);
  if(previous!==null)memory.set("kh_sci9_u"+String(unit).padStart(2,"0")+"_active_learner_v1",previous);
  if(unit<5&&common!==null)memory.set("kh_sci9_u04_active_learner_v1",common);
  const safeId=v=>typeof v==="string"&&/^[a-z0-9_-]{3,32}$/i.test(v)?v.toLowerCase():null;
  const scope={
    ACTIVE:unit<5?commonKey:"kh_sci9_u"+String(unit).padStart(2,"0")+"_active_learner_v1",
    safeId,
    academyProfile:()=>academy===null?null:{learnerId:academy},
    legacyActive:()=>safeId(memory.get(commonKey)??null),
    sessionStorage:{getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,v)},
    window:{KhaemenesCourseEntryContract:academy===null?undefined:{readAcademyProfile:()=>({learnerId:academy})}}
  };
  const selected=vm.runInNewContext("("+selector+")()",scope);
  return {selected,stored:memory.get(commonKey)??null};
}
for(let i=1;i<=12;i++){
 const unit=String(i).padStart(2,"0"),src=read("units/unit-"+unit+"/unit"+unit+".js");
 const common="learner_a",other="learner_b";
 check(activeFromSource(src,i,common,null,common).selected===common,"Unit "+unit+" accepts matching Academy learner");
 if(i>=1&&i<=4)check(activeFromSource(src,i,common,null,other).selected===other,"Unit "+unit+" gives the Academy learner authority over a legacy selection");
 else check(activeFromSource(src,i,common,null,other).selected===null,"Unit "+unit+" rejects conflicting Academy learner");
 check(activeFromSource(src,i,null,null,null).selected===null,"Unit "+unit+" blocks an absent learner");
 if(i===2||i===3||i===4){
   check(activeFromSource(src,i,null,null,other).selected===other,"Unit "+unit+" accepts the Academy learner without a legacy selection");
   check(activeFromSource(src,i,common,null,null).selected===null,"Unit "+unit+" does not accept a legacy selection without an Academy learner");
 }
 if(i>=5){
   const recovered=activeFromSource(src,i,null,other,null);
   check(recovered.selected===other&&recovered.stored===other,"Unit "+unit+" safely bridges legacy selection");
   // The variable-form assessment engine validates score/denominator pairs
   // rather than a single legacy verifiedScore helper.
   const start=src.indexOf("function validPair(score,total,field)");
   const end=src.indexOf("function done(id)",start);
   check(start>=0&&end>start,"Unit "+unit+" provides score verification");
   const verify=vm.runInNewContext(src.slice(start,end)+";({assessmentEvidencePassed,labPassed})");
   for(const [item,field,want,label] of [
     [{passed:true,score:16,total:20},"quiz",true,"80 percent pass"],
     [{passed:true,score:15,total:20},"quiz",false,"75 percent fail"],
     [{passed:true,score:0,total:20},"quiz",false,"zero fail"],
     [{passed:false,score:20,total:20},"quiz",false,"unverified pass"],
     [{passed:true,score:21,total:20},"quiz",false,"impossible score"],
     [{passed:true,score:"invalid",total:20},"quiz",false,"invalid score"],
     [{passed:true,score:12,total:15},"quiz",true,"variable quiz form"],
     [{passed:true,score:20,total:25},"assessment",true,"variable assessment form"],
     [{passed:true,score:8,total:10},"quiz",false,"unsupported denominator"],
     [{passed:true,score:9,total:15,bestScore:16,bestTotal:20},"quiz",true,"valid preserved best pair"],
     [{passed:true,score:9,total:15,bestScore:16,lastFormId:"synthetic"},"quiz",false,"unpaired variable-form best score rejected"]
   ])check(verify.assessmentEvidencePassed(item,field)===want,"Unit "+unit+" "+label);
   check(verify.labPassed({passed:true,score:7,total:8})===true&&verify.labPassed({passed:true,score:6,total:8})===false,"Unit "+unit+" verifies lab evidence threshold");
   check(src.includes("return assessmentEvidencePassed(state[id],id)")&&src.includes("return labPassed(state[id])"),"Unit "+unit+" scored requirements use verification");
   check(src.includes("if(!window.KhaemenesScienceU"+unit+"Scope.active())"),"Unit "+unit+" learner-bound sync and save");
   check(src.includes('else set.delete("u'+unit+'")'),"Unit "+unit+" reverses incomplete dashboard mastery");
   check(src.includes("scienceConflict"),"Unit "+unit+" guards concurrent writes");
 }
}
// Execute the actual Unit 02 controller and shared Academy identity contract
// against synthetic in-memory records. No browser storage or real learner data.
function exerciseAcademyUnit(unit){
  const src=read("units/unit-"+unit+"/unit"+unit+".js");
  const entry=read("../../shared/course-entry-contract.js");
  const A="Synthetic_A", B="Synthetic_B";
  const activeKey="khaemenes_active_learner_v1";
  const registryKey="khaemenes_family_registry_v1";
  const original="khaemenes_science_u"+unit+"_v1";
  const unitKey=id=>"kh_sci9_u"+unit+"_learner_v"+(unit==="04"?2:1)+":"+encodeURIComponent(id)+":"+original;
  const rootKey=id=>"kh_sci9_learner_v1:"+id+":khaemenes_science_integrated9_v1";
  const memory=new Map([
    [registryKey,JSON.stringify({learners:{[A]:{learnerId:A},[B]:{learnerId:B}}})],
    [activeKey,JSON.stringify(A)],
    [unitKey(A),JSON.stringify({completedPages:["day01"]})],
    [unitKey(B),JSON.stringify({completedPages:["day02"]})],
    [rootKey(A),JSON.stringify({completedUnits:["u"+String(Number(unit)-1).padStart(2,"0")]})],
    [rootKey(B),JSON.stringify({completedUnits:["u"+String(Number(unit)-1).padStart(2,"0")]})],
    [original,JSON.stringify({completedPages:["day04"]})]
  ]);
  const writes=[], alerts=[];
  const localStorage={
    getItem:key=>memory.get(key)??null,
    setItem:(key,value)=>{writes.push(key);memory.set(key,String(value))},
    removeItem:key=>{writes.push(key);memory.delete(key)}
  };
  const sessionStorage={getItem:key=>key===commonKey?"legacy_learner":null};
  function openUnit(){
    const document={
      documentElement:{dataset:{khaeCourseEntryMode:"identity-only"}},
      querySelector:selector=>selector.startsWith("script[")?{}:null,
      querySelectorAll:()=>[],
      addEventListener(){}
    };
    const events={};
    const window={localStorage,sessionStorage,location:{pathname:"/courses/science/integrated-science-9/units/unit-"+unit+"/",href:"https://example.test/courses/science/integrated-science-9/units/unit-"+unit+"/"},
      addEventListener:(name,listener)=>{events[name]=listener},alert:message=>alerts.push(message)};
    const ctx=vm.createContext({window,document,localStorage,sessionStorage,location:window.location,URL});
    vm.runInContext(entry,ctx);
    vm.runInContext(src,ctx);
    return {scope:window["KhaemenesScienceU"+unit+"Scope"],unit:window["KhaemenesUnit"+unit],events};
  }
  const a=openUnit();
  const bBefore=memory.get(unitKey(B)), legacyBefore=memory.get(original);
  check(a.scope.active()===A&&a.scope.key()===unitKey(A)&&a.unit.identityStable(),"Unit "+unit+" actual controller binds the exact Academy identity");
  check(a.unit.loadState().completedPages.join()==="day01","Unit "+unit+" reads only the selected learner record");
  check(a.unit.saveState({completedPages:["day01","day03"]})===true,"Unit "+unit+" accepts a valid save for the bound learner");
  check(memory.get(unitKey(B))===bBefore&&memory.get(original)===legacyBefore,"Unit "+unit+" valid save leaves the other learner and legacy record unchanged");
  const aAfter=memory.get(unitKey(A)),aRootAfter=memory.get(rootKey(A)),bRootBefore=memory.get(rootKey(B));
  // Change the active Academy identity while A's original page is still open.
  memory.set(activeKey,JSON.stringify(B));
  const count=writes.length;
  check(!a.unit.identityStable(),"Unit "+unit+" old page detects a changed Academy learner");
  check(a.unit.loadState().completedPages.length===0,"Unit "+unit+" old page no longer returns its bound record after a learner switch");
  check(a.unit.saveState({completedPages:["day05"]})!==true,"Unit "+unit+" stale page rejects writes");
  check(writes.length===count&&memory.get(unitKey(A))===aAfter&&memory.get(unitKey(B))===bBefore&&memory.get(rootKey(A))===aRootAfter&&memory.get(rootKey(B))===bRootBefore,"Unit "+unit+" rejected save writes neither learner's evidence nor course progress");
  const b=openUnit();
  check(b.scope.active()===B&&b.unit.identityStable()&&b.unit.loadState().completedPages.join()==="day02","Unit "+unit+" freshly opened page resumes the newly selected learner");
  const pending=b.scope.recoveryCandidate("shared","");
  check(!!pending&&b.scope.recoveryPackage(pending,false)===null,"Unit "+unit+" legacy recovery requires explicit ownership attestation");
  const beforeExport=writes.length;
  const review=b.scope.recoveryPackage(pending,true);
  check(review?.authority==="unsigned-review-only"&&review.proposedLearnerId===B&&writes.length===beforeExport&&memory.get(original)===legacyBefore,"Unit "+unit+" recovery export does not assign or mutate academic records");
  // A second tab has saved a newer record under B while this tab is open.
  const newer=JSON.stringify({completedPages:["day02","day07"]});
  memory.set(unitKey(B),newer);
  const beforeStale=writes.length;
  check(b.unit.saveState({completedPages:["day08"]})!==true,"Unit "+unit+" rejects a stale same-learner tab");
  check(writes.length===beforeStale&&memory.get(unitKey(B))===newer,"Unit "+unit+" preserves newer same-learner work");
  // A selected identity which is absent from the Academy registry is not valid.
  memory.set(activeKey,JSON.stringify("Synthetic_Unknown"));
  const unknown=openUnit();
  const beforeUnknown=writes.length;
  check(unknown.scope.active()===null&&!unknown.unit.identityStable(),"Unit "+unit+" refuses an unregistered Academy learner");
  check(unknown.unit.saveState({completedPages:["day06"]})!==true&&writes.length===beforeUnknown,"Unit "+unit+" unregistered learner cannot write evidence");
  memory.delete(activeKey);
  const guest=openUnit();
  check(guest.scope.active()===null&&!guest.unit.identityStable(),"Unit "+unit+" guest cannot select the legacy ID as an Academy learner");
  const beforeGuest=writes.length;
  check(guest.unit.saveState({completedPages:["day06"]})!==true&&writes.length===beforeGuest,"Unit "+unit+" guest cannot write academic evidence");
}
exerciseAcademyUnit("02");
exerciseAcademyUnit("03");
exerciseAcademyUnit("04");
console.log("PASS: "+tests+" source-backed learner isolation and mastery scenarios.");
