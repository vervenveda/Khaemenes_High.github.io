/* Pre-Algebra formal assessment forms: pure, opt-in contract for Units 01–02.
   Not a scoring authority. No DOM, network, storage, or automatic activation. */
(function(root){
"use strict";
const VERSION="pa-form-v1",SIZE=20;
const fail=m=>{throw Error(m)};
const isObject=x=>x!==null&&typeof x==="object"&&!Array.isArray(x);
function context({learner,unit,lesson}){
 if(typeof learner!=="string"||!learner.trim()||learner==="unassigned"||![1,2].includes(unit)||typeof lesson!=="string"||!/^l0[1-8]$/.test(lesson)||(unit===1&&Number(lesson.slice(1))>6))fail("Invalid learner or lesson context");
 return {learner,unit,lesson};
}
function validateQuestion(q){
 if(!isObject(q)||typeof q.prompt!=="string"||!q.prompt.trim()||!Array.isArray(q.options)||q.options.length!==4||q.options.some(x=>typeof x!=="string"||!x.trim())||new Set(q.options).size!==4||!Number.isInteger(q.answer)||q.answer<0||q.answer>=4)fail("Invalid question");
 return q;
}
// Bind the exact authored prompt, options and key rather than trusting a positional ID alone.
const signature=q=>JSON.stringify([q.prompt,q.options,q.answer]);
function bank(ctx,original,candidates){
 const c=context(ctx);
 if(!Array.isArray(original)||original.length!==SIZE||!Array.isArray(candidates)||candidates.length<SIZE)fail("Invalid bank size");
 const prefix="pa-u"+String(c.unit).padStart(2,"0")+"-"+c.lesson+"-";
 const legacy=original.map((q,i)=>({...validateQuestion(q),id:prefix+"legacy-"+(i+1),pool:"legacy"}));
 const supplemental=candidates.map(q=>{
  validateQuestion(q);
  if(typeof q.id!=="string"||!q.id.startsWith(prefix+"p-")||typeof q.skill!=="string"||!q.skill.trim())fail("Invalid supplemental identity");
  return {...q,pool:"supplemental"};
 });
 const all=legacy.concat(supplemental),ids=new Set(),prompts=new Set();
 for(const q of all){if(ids.has(q.id)||prompts.has(q.prompt))fail("Duplicate bank item");ids.add(q.id);prompts.add(q.prompt);}
 const groups=new Map();for(const q of supplemental){if(!groups.has(q.skill))groups.set(q.skill,[]);groups.get(q.skill).push(q);}
 if(groups.size<1||groups.size>SIZE||[...groups.values()].some(g=>g.length<Math.ceil(SIZE/groups.size)))fail("Insufficient balanced supplemental coverage");
 return {context:c,legacy,supplemental,all,groups};
}
function shuffle(xs,random=Math.random){const a=xs.slice();for(let i=a.length-1;i>0;i--){const r=random();if(!Number.isFinite(r)||r<0||r>=1)fail("Invalid randomness");const j=Math.floor(r*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function supplementalForm(b,random=Math.random){
 const groups=shuffle([...b.groups.values()],random),base=Math.floor(SIZE/groups.length),extra=SIZE%groups.length;
 return shuffle(groups.flatMap((g,i)=>shuffle(g,random).slice(0,base+(i<extra?1:0))),random);
}
function makeState(b,items,answers=Array(SIZE).fill(null),graded=false){
 return {schema:1,version:VERSION,...b.context,pool:items[0].pool,ids:items.map(q=>q.id),signatures:items.map(signature),answers:answers.slice(),graded};
}
function validAnswer(v,q){return v===null||(Number.isInteger(v)&&v>=0&&v<q.options.length);}
function restore(b,state){
 if(!isObject(state)||state.schema!==1||state.version!==VERSION||state.learner!==b.context.learner||state.unit!==b.context.unit||state.lesson!==b.context.lesson||!["legacy","supplemental"].includes(state.pool)||typeof state.graded!=="boolean"||!Array.isArray(state.ids)||!Array.isArray(state.signatures)||!Array.isArray(state.answers)||state.ids.length!==SIZE||state.signatures.length!==SIZE||state.answers.length!==SIZE||new Set(state.ids).size!==SIZE)return null;
 const index=new Map(b.all.map(q=>[q.id,q])),items=state.ids.map(id=>index.get(id));
 if(items.some((q,i)=>!q||q.pool!==state.pool||signature(q)!==state.signatures[i]||!validAnswer(state.answers[i],q)))return null;
 if(state.graded&&state.answers.some(v=>v===null))return null;
 if(state.pool==="supplemental"){
  const count=new Map();for(const q of items)count.set(q.skill,(count.get(q.skill)||0)+1);
  const lo=Math.floor(SIZE/b.groups.size),hi=Math.ceil(SIZE/b.groups.size);
  if(count.size!==b.groups.size||[...count.values()].some(n=>n<lo||n>hi))return null;
 }
 return items;
}
function migrateLegacy(b,draft){
 // Unit 01 positional object; Unit 02 schema-2 learner-scoped record.
 const answers=Array(SIZE).fill(null);
 if(draft===null||draft===undefined)return makeState(b,b.legacy,answers);
 if(!isObject(draft))fail("Invalid legacy draft");
 if(Object.hasOwn(draft,"schema")){
  if(b.context.unit!==2||draft.schema!==2||draft.learner!==b.context.learner||draft.unit!==b.context.unit||draft.lesson!==b.context.lesson||!Array.isArray(draft.answers)||draft.answers.length!==SIZE)fail("Legacy draft identity mismatch");
  for(let i=0;i<SIZE;i++){if(!validAnswer(draft.answers[i],b.legacy[i]))fail("Invalid legacy answer");answers[i]=draft.answers[i];}
 }else{
  if(b.context.unit!==1)fail("Legacy draft format mismatch");
  for(const [k,v] of Object.entries(draft)){if(!/^(0|[1-9][0-9]*)$/.test(k)||Number(k)>=SIZE||v===null||!validAnswer(v,b.legacy[Number(k)]))fail("Invalid legacy answer");answers[Number(k)]=v;}
 }
 return makeState(b,b.legacy,answers);
}
function open(b,saved,legacyDraft){
 if(saved!==null&&saved!==undefined){if(!restore(b,saved))fail("Stored form cannot be verified");return saved;}
 return migrateLegacy(b,legacyDraft);
}
function answer(b,state,index,value){
 const items=restore(b,state);if(!items||state.graded||!Number.isInteger(index)||index<0||index>=SIZE||!validAnswer(value,items[index]))fail("Invalid answer update");
 const answers=state.answers.slice();answers[index]=value;return {...state,answers};
}
function clear(b,state){if(!restore(b,state)||state.graded)fail("Cannot clear graded or invalid form");return {...state,answers:Array(SIZE).fill(null)};}
function grade(b,state){
 const items=restore(b,state);if(!items||state.graded||state.answers.some(v=>v===null))fail("Incomplete, graded, or invalid form");
 const correct=items.reduce((n,q,i)=>n+Number(q.answer===state.answers[i]),0),percent=correct*5;
 return {state:{...state,graded:true},evidence:{bankVersion:VERSION,pool:state.pool,questionIds:state.ids.slice(),correct,total:SIZE,percent}};
}
function fresh(b,state,random=Math.random){
 if(!restore(b,state)||!state.graded)fail("A fresh attempt requires a graded form");
 const items=state.pool==="legacy"?supplementalForm(b,random):shuffle(b.legacy,random);
 if(items.some(q=>state.ids.includes(q.id)))fail("Repeated question identity");
 return makeState(b,items);
}
const api=Object.freeze({VERSION,SIZE,bank,restore,open,answer,clear,grade,fresh});
if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.KhaemenesPreAlgebraFormContract=api;
})(typeof globalThis!=="undefined"?globalThis:this);
