/* PA-FA02B.3C.1: formal lesson evidence transaction, opt-in only.
 * Port must supply learner-scoped read(), exclusive(run), and atomic compareAndWrite(old,new).
 * All writers of the same progress record must participate. No localStorage fallback.
 * A verified single-record commit is the only success boundary.
 */
(function(root){"use strict";
const copy=x=>JSON.parse(JSON.stringify(x));
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const object=x=>x!==null&&typeof x==="object"&&!Array.isArray(x);
const validPercent=x=>typeof x==="number"&&Number.isFinite(x)&&x>=0&&x<=100;
const fail=code=>{throw new Error(code)};
const FIELD="formalAssessmentV1";
function create({contract,bank,port,clock=()=>new Date().toISOString()}){
 if(!contract||!bank?.context||!port||!["owner","read","exclusive","compareAndWrite"].every(k=>typeof port[k]==="function"))fail("transaction-port-required");
 const {learner,unit,lesson}=bank.context;
 const verifyOwner=()=>{if(port.owner()!==learner)fail("learner-changed")};
 function read(){
  verifyOwner();const value=port.read();
  if(!object(value))fail("progress-record-unavailable");
  if(value[FIELD]!==undefined&&!object(value[FIELD]))fail("invalid-form-ledger");
  return copy(value);
 }
 function slot(record){
  const s=record[FIELD]?.[lesson];
  if(s===undefined)return null;
  if(!object(s)||s.schema!==1||s.learner!==learner||s.unit!==unit||s.lesson!==lesson||!Number.isSafeInteger(s.attempt)||s.attempt<1||!Number.isSafeInteger(s.revision)||s.revision<0||!contract.restore(bank,s.form))fail("invalid-form-state");
  if(s.form.graded){
   const attemptId=identity(s),matches=record.lessonAttempts?.[lesson];
   if(!Array.isArray(matches)||matches.filter(a=>a?.attemptId===attemptId).length!==1)fail("missing-or-duplicate-receipt");
   const receipt=matches.find(a=>a?.attemptId===attemptId);
   const calculated=contract.grade(bank,{...s.form,graded:false}).evidence;
   if(!same(receipt.questionIds,calculated.questionIds)||receipt.percent!==calculated.percent||receipt.correct!==calculated.correct||receipt.total!==calculated.total||receipt.bankVersion!==calculated.bankVersion||receipt.pool!==calculated.pool||receipt.learner!==learner||receipt.unit!==unit||receipt.lesson!==lesson)fail("invalid-score-receipt");
  }
  return s;
 }
 function identity(s){return JSON.stringify([learner,unit,lesson,s.attempt]);}
 function token(s){return {attempt:s.attempt,revision:s.revision};}
 function current(s,t){
  if(!s||!object(t)||s.attempt!==t.attempt||s.revision!==t.revision)fail("stale-form");
 }
 function put(record,s){record[FIELD]={...(record[FIELD]||{}),[lesson]:s};}
 function result(s,receipt=null){return {token:token(s),form:copy(s.form),receipt:receipt?copy(receipt):null};}
 async function transact(operation){
  // exclusive() must cover the whole unit progress record, not just one lesson.
  return port.exclusive(()=>{
   const before=read(),next=copy(before),out=operation(next,slot(before));
   if(same(before,next))return out;
   verifyOwner();
   let accepted=false;
   try{accepted=port.compareAndWrite(copy(before),copy(next))===true;}catch{}
   // Read-back is mandatory, even when the writer claims success. If it threw
   // after committing, exact read-back resolves the interruption idempotently.
   verifyOwner();
   const persisted=read();
   if(!same(persisted,next))fail(accepted?"write-not-verified":"write-rejected-or-conflicted");
   return out;
  });
 }
 function map(record,key){
  if(record[key]===undefined)record[key]={};
  if(!object(record[key]))fail("invalid-progress-"+key);
  return record[key];
 }
 function recordScore(record,s,evidence){
  const scores=map(record,"lessonScores"),best=map(record,"lessonBestScores"),latest=map(record,"lessonLatestScores"),attempts=map(record,"lessonAttempts");
  if(attempts[lesson]===undefined)attempts[lesson]=[];
  if(!Array.isArray(attempts[lesson]))fail("invalid-attempt-history");
  const attemptId=identity(s);
  if(attempts[lesson].some(a=>a?.attemptId===attemptId))fail("duplicate-attempt");
  const prior=[scores[lesson],best[lesson],latest[lesson],...attempts[lesson].map(a=>a?.percent)].filter(validPercent);
  const high=Math.max(evidence.percent,...prior);
  const receipt={...copy(evidence),attemptId,learner,unit,lesson,at:clock()};
  if(typeof receipt.at!=="string"||!Number.isFinite(Date.parse(receipt.at)))fail("invalid-clock");
  attempts[lesson].push(receipt);
  best[lesson]=high;latest[lesson]=evidence.percent;
  // Unit 01's historical normalizer stores best in lessonScores; Unit 02
  // stores latest. Preserve that distinction without changing either gate.
  scores[lesson]=unit===1?high:evidence.percent;
  if(record.completedLessons===undefined)record.completedLessons=[];
  if(!Array.isArray(record.completedLessons))fail("invalid-completed-lessons");
  if(high>=80&&!record.completedLessons.includes(lesson))record.completedLessons.push(lesson);
  return receipt;
 }
 return Object.freeze({
  open(legacyDraft=null){return transact((r,s)=>{
   if(s)return result(s,s.form.graded?r.lessonAttempts[lesson].find(a=>a.attemptId===identity(s)):null);
   const form=contract.open(bank,null,legacyDraft);
   s={schema:1,learner,unit,lesson,attempt:1,revision:0,form};put(r,s);return result(s);
  });},
  answer(t,index,value){return transact((r,s)=>{
   current(s,t);s={...s,revision:s.revision+1,form:contract.answer(bank,s.form,index,value)};put(r,s);return result(s);
  });},
  clear(t){return transact((r,s)=>{
   current(s,t);s={...s,revision:s.revision+1,form:contract.clear(bank,s.form)};put(r,s);return result(s);
  });},
  submit(t){return transact((r,s)=>{
   // Same submission retried after a lost acknowledgement: return the
   // original receipt without writing or granting a second attempt.
   if(s?.form.graded&&t?.attempt===s.attempt&&t.revision===s.revision-1)return result(s,r.lessonAttempts[lesson].find(a=>a.attemptId===identity(s)));
   current(s,t);
   const graded=contract.grade(bank,s.form);
   s={...s,revision:s.revision+1,form:graded.state};
   const receipt=recordScore(r,s,graded.evidence);put(r,s);return result(s,receipt);
  });},
  fresh(t,random){return transact((r,s)=>{
   current(s,t);if(!Number.isSafeInteger(s.attempt+1))fail("attempt-overflow");
   s={...s,attempt:s.attempt+1,revision:0,form:contract.fresh(bank,s.form,random)};put(r,s);return result(s);
  });}
 });
}
const api=Object.freeze({create,FIELD});
if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.KhaemenesPreAlgebraEvidenceTransaction=api;
})(typeof globalThis!=="undefined"?globalThis:this);
