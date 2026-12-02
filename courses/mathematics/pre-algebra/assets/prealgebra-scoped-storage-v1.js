/* Controlled Pre-Algebra storage port, Units 01–02 only.
 * Uses the existing scoped progress key, no shadow database.
 * Web Locks serialize participating writers. An explicit release certificate
 * is required; old pages/writers that ignore the lock remain an activation blocker.
 * Not auto-installed or automatically enabled.
 */
(function(root){"use strict";
const fail=code=>{throw Error(code)},object=x=>x!==null&&typeof x==="object"&&!Array.isArray(x);
const clone=x=>JSON.parse(JSON.stringify(x)),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const FIELDS=Object.freeze(["sectionChecks","quickChecks","lessonNotes","reflections","reviewedLessons","pathway"]);
function create({unit,learner,scope,entry,storage,locks,release}){
 if(![1,2].includes(unit)||typeof learner!=="string"||!learner||learner==="unassigned")fail("invalid-storage-context");
 if(scope?.course!=="pre-algebra"||typeof scope.scopedKey!=="function"||typeof entry?.readAcademyProfile!=="function")fail("learner-scope-required");
 if(typeof storage?.getItem!=="function"||typeof storage?.setItem!=="function"||typeof locks?.request!=="function")fail("exclusive-storage-unavailable");
 // Caller must explicitly attest that every writer has migrated. Do not infer
 // readiness from presence of the API or allow localStorage-only fallback.
 if(release?.unit!==unit||release?.allWritersCooperate!==true)fail("release-withheld");
 const key="khaemenes-prealgebra-unit"+String(unit).padStart(2,"0")+"-progress-v1";
 const physical=key+":learner:"+encodeURIComponent(learner);
 const lockName="khaemenes:progress:"+physical;
 let held=false;
 function owner(){
  if(entry.readAcademyProfile()?.learnerId!==learner)return null;
  return scope.scopedKey(key)===physical?learner:null;
 }
 function verify(){if(owner()!==learner)fail("learner-changed-or-unscoped")}
 function assertHeld(){if(!held)fail("exclusive-lock-required");verify()}
 function read(){
  assertHeld();
  const raw=storage.getItem(physical);
  if(raw===null)return {};
  let value;try{value=JSON.parse(raw)}catch{fail("corrupt-progress-record")}
  if(!object(value))fail("invalid-progress-record");
  return value;
 }
 function compareAndWrite(before,next){
  assertHeld();
  if(!object(before)||!object(next)||!same(read(),before))return false;
  const raw=JSON.stringify(next);
  verify();
  storage.setItem(physical,raw);
  verify();
  return storage.getItem(physical)===raw;
 }
 function exclusive(fn){
  if(typeof fn!=="function")fail("invalid-transaction");
  verify();
  return locks.request(lockName,{mode:"exclusive"},()=>{
   verify();
   if(held)fail("nested-lock");
   held=true;
   try{
    const result=fn();
    if(result&&typeof result.then==="function")fail("async-critical-section-not-supported");
    return result;
   }finally{held=false}
  });
 }
 // All non-score writers must patch only their own field from the latest
 // record under the same lock, never replace a stale full-record snapshot.
 function patch(field,lesson,value){
  if(!FIELDS.includes(field))fail("non-formative-field-forbidden");
  return exclusive(()=>{
   const before=read(),next=clone(before);
   if(field==="pathway"){
    if(lesson!==null||!["Foundation","Core","Extended"].includes(value))fail("invalid-pathway");
    next.pathway=value;
   }else{
    if(typeof lesson!=="string"||!/^l0[1-8]$/.test(lesson)||(unit===1&&Number(lesson.slice(1))>6))fail("invalid-lesson");
    if(field==="reviewedLessons"){
     if(typeof value!=="boolean")fail("invalid-review");
     if(next[field]!==undefined&&!Array.isArray(next[field]))fail("invalid-review-record");
     const reviews=new Set(next[field]||[]);value?reviews.add(lesson):reviews.delete(lesson);next[field]=[...reviews];
    }else{
     if(next[field]!==undefined&&!object(next[field]))fail("invalid-formative-record");
     const map=next[field]||{};
     if(field==="sectionChecks"||field==="quickChecks"){
      if(!object(value)||Object.keys(value).length!==1)fail("one-evidence-key-required");
      const [id,checked]=Object.entries(value)[0];
      if(!/^[a-zA-Z0-9_-]+$/.test(id)||typeof checked!=="boolean")fail("invalid-check");
      if(map[lesson]!==undefined&&!object(map[lesson]))fail("invalid-check-record");
      next[field]={...map,[lesson]:{...(map[lesson]||{}),[id]:checked}};
     }else{
      if(typeof value!=="string")fail("invalid-note");
      next[field]={...map,[lesson]:value};
     }
    }
   }
   let written=false;try{written=compareAndWrite(before,next)}catch{}
   if(!written&&!same(read(),next))fail("formative-write-not-verified");
   return clone(next);
  });
 }
 return Object.freeze({owner,read,exclusive,compareAndWrite,patch,lockName,key,physical});
}
const api=Object.freeze({create,FIELDS});
if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.KhaemenesPreAlgebraScopedStorage=api;
})(typeof globalThis!=="undefined"?globalThis:this);
