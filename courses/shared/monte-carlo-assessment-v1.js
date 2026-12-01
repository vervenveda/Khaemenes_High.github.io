/* Khaemenes Academy Monte Carlo Assessment Engine v1.0
   Sovereign vanilla JS. No external libraries. Public/formative engine only.
   Persists randomized form and option order so refresh/resume cannot reshuffle an active attempt.
*/
(function(global){
"use strict";
if(global.KhaeMonteCarloAssessment)return;
function randomInt(max){if(max<=1)return 0;try{if(global.crypto&&global.crypto.getRandomValues){const limit=Math.floor(0x100000000/max)*max,a=new Uint32Array(1);let x;do{global.crypto.getRandomValues(a);x=a[0]}while(x>=limit);return x%max}}catch{}return Math.floor(Math.random()*max)}
function shuffle(items){const a=[...items];for(let i=a.length-1;i>0;i--){const j=randomInt(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
function read(key,fallback){try{const raw=localStorage.getItem(key);return raw?JSON.parse(raw):fallback}catch{return fallback}}
function write(key,value){try{const raw=JSON.stringify(value);localStorage.setItem(key,raw);return localStorage.getItem(key)===raw}catch{return false}}
function safeId(){const a=new Uint32Array(2);let filled=false;try{if(typeof global.crypto?.getRandomValues==="function"){global.crypto.getRandomValues(a);filled=true}}catch{}if(!filled){a[0]=randomInt(0x100000000);a[1]=randomInt(0x100000000)}return "mc-"+Date.now().toString(36)+"-"+Array.from(a).map(x=>x.toString(36)).join("-")}
function norm(q,i){return{id:String(q.id??("q"+i)),prompt:String(q.prompt??q.stem??""),options:Array.isArray(q.options)?q.options.map(String):[],answer:Number(q.answer),explanation:String(q.explanation??q.why??""),domain:String(q.domain??q.topic??"General"),source:String(q.source??"core"),type:String(q.type??q.reasoning??"concept"),difficulty:String(q.difficulty??"core"),week:Number.isFinite(Number(q.week))?Number(q.week):null,unit:q.unit==null?null:String(q.unit)}}
function diverse(pool,count,used){const rows=shuffle(pool.filter(q=>!used.has(q.id))),groups=new Map();for(const q of rows){const k=q.domain||"General";if(!groups.has(k))groups.set(k,[]);groups.get(k).push(q)}const keys=shuffle([...groups.keys()]),out=[];while(out.length<count&&keys.some(k=>groups.get(k).length)){for(const k of keys){if(out.length>=count)break;const g=groups.get(k);if(g.length){const q=g.shift();out.push(q);used.add(q.id)}}}return out}
function choose(bank,count,seenIds,sourceQuotas,strataQuotas,lastIds){const qs=bank.map(norm).filter(q=>q.prompt&&q.options.length>=2&&Number.isInteger(q.answer)&&q.answer>=0&&q.answer<q.options.length),target=Math.min(Math.max(1,Number(count)||qs.length),qs.length),seen=new Set(Array.isArray(seenIds)?seenIds:[]),out=[],used=new Set(),last=new Set(Array.isArray(lastIds)?lastIds:[]);function take(pool,n){n=Math.min(n,target-out.length);if(n<=0)return;let remaining=n;for(const eligible of [q=>!last.has(q.id)&&!seen.has(q.id),q=>!last.has(q.id),()=>true]){const part=diverse(pool.filter(q=>eligible(q)&&!used.has(q.id)),remaining,used);out.push(...part);remaining-=part.length;if(!remaining)break}}if(strataQuotas&&typeof strataQuotas==="object"){for(const [stratum,n] of Object.entries(strataQuotas)){const cut=stratum.lastIndexOf("|"),source=cut>=0?stratum.slice(0,cut):stratum,type=cut>=0?stratum.slice(cut+1):"";take(qs.filter(q=>q.source===source&&q.type===type),Number(n)||0)}}else if(sourceQuotas&&typeof sourceQuotas==="object"){for(const [source,n] of Object.entries(sourceQuotas))take(qs.filter(q=>q.source===source),Number(n)||0)}take(qs,target-out.length);return shuffle(out).slice(0,target)}
function balancedOptionOrders(chosen){const optionOrders={},groups=new Map();for(const q of chosen){const n=q.options.length;if(!groups.has(n))groups.set(n,[]);groups.get(n).push(q)}for(const [n,qs] of groups){const targets=[];for(let i=0;i<qs.length;i++)targets.push(i%n);const balancedTargets=shuffle(targets);qs.forEach((q,qi)=>{const correct=q.answer,distractors=shuffle(q.options.map((_,i)=>i).filter(i=>i!==correct)),target=balancedTargets[qi],order=[];let di=0;for(let pos=0;pos<n;pos++)order.push(pos===target?correct:distractors[di++]);optionOrders[q.id]=order})}return optionOrders}
function createSession(bank,opts,record){const lastIds=record.attempts?.at(-1)?.questionIds||[],chosen=choose(bank,opts.count,record.seenIds,opts.sourceQuotas,opts.strataQuotas,lastIds),optionOrders=balancedOptionOrders(chosen);return{id:safeId(),kind:String(opts.kind||"assessment"),createdAt:new Date().toISOString(),submitted:false,questionIds:chosen.map(q=>q.id),optionOrders,responses:{},bankSize:bank.length,requestedCount:opts.count,retakeOverlap:chosen.filter(q=>lastIds.includes(q.id)).length,sourceQuotas:opts.sourceQuotas||null,strataQuotas:opts.strataQuotas||null}}
function createFixedSession(bank,opts,record){const qs=bank.map(norm),target=Math.min(qs.length,Math.max(1,Number(opts?.count)||qs.length)),chosen=qs.slice(0,target),optionOrders={};for(const q of chosen)optionOrders[q.id]=q.options.map((_,i)=>i);return{id:safeId(),kind:String(opts?.kind||"assessment"),createdAt:new Date().toISOString(),submitted:false,questionIds:chosen.map(q=>q.id),optionOrders,responses:{},bankSize:bank.length,requestedCount:target,sourceQuotas:null,strataQuotas:null,fixedOrder:true}}
function openSession(storageKey,bank,opts){const record=read(storageKey,{version:1,seenIds:[],attempts:[],active:null}),ids=new Set(bank.map((q,i)=>norm(q,i).id));if(record.active&&!record.active.submitted&&record.active.questionIds?.every(id=>ids.has(id)))return record.active;record.active=createSession(bank,opts||{},record);record.version=1;write(storageKey,record);return record.active}
function openFixedSession(storageKey,bank,opts){const record=read(storageKey,{version:1,seenIds:[],attempts:[],active:null}),ids=new Set(bank.map((q,i)=>norm(q,i).id));if(record.active&&!record.active.submitted&&record.active.fixedOrder===true&&record.active.questionIds?.every(id=>ids.has(id)))return record.active;record.active=createFixedSession(bank,opts||{},record);record.version=1;write(storageKey,record);return record.active}
function materialize(bank,session){const byId=new Map(bank.map((q,i)=>{const n=norm(q,i);return[n.id,n]}));return(session.questionIds||[]).map(id=>{const q=byId.get(id);if(!q)return null;const order=session.optionOrders?.[id]||q.options.map((_,i)=>i),options=order.map(i=>q.options[i]),answer=order.indexOf(q.answer);return{...q,options,answer,originalAnswer:q.answer,optionOrder:[...order]}}).filter(Boolean)}
function isActive(storageKey,sessionId){const active=read(storageKey,null)?.active;return!!active&&!active.submitted&&(!sessionId||active.id===String(sessionId))}
function saveResponse(storageKey,questionId,value,sessionId){
const record=read(storageKey,null);
if(!record?.active||record.active.submitted)return false;
if(sessionId&&record.active.id!==String(sessionId))return false;
const id=String(questionId);
if(!record.active.questionIds?.includes(id))return false;
if(value===null||value===undefined||value==="")return false;
const numeric=Number(value);
if(!Number.isInteger(numeric)||numeric<0)return false;
const order=record.active.optionOrders?.[id];
if(Array.isArray(order)&&numeric>=order.length)return false;
record.active.responses=record.active.responses||{};
record.active.responses[id]=numeric;
record.active.updatedAt=new Date().toISOString();
return write(storageKey,record)}
function getResponses(storageKey,sessionId){
const active=read(storageKey,null)?.active;
if(!active||(sessionId&&active.id!==String(sessionId)))return{};
const stored=active.responses||{},valid={};
for(const id of (active.questionIds||[])){
const raw=stored[id];
if(raw===null||raw===undefined||raw==="")continue;
const value=Number(raw),order=active.optionOrders?.[id];
if(!Number.isInteger(value)||value<0||(Array.isArray(order)&&value>=order.length))continue;
valid[id]=value;
}
return valid}
function complete(storageKey,summary,sessionId){const record=read(storageKey,{version:1,seenIds:[],attempts:[],active:null});if(!record.active||record.active.submitted)return{...record,conflict:true};if(sessionId&&record.active.id!==String(sessionId))return{...record,conflict:true};const active=record.active;active.submitted=true;active.completedAt=new Date().toISOString();active.summary=summary||{};const prior=Array.isArray(record.seenIds)?record.seenIds:[],merged=[...prior.filter(id=>!active.questionIds.includes(id)),...active.questionIds];record.seenIds=merged.slice(-1000);record.attempts=Array.isArray(record.attempts)?record.attempts:[];record.attempts.push({id:active.id,kind:active.kind,createdAt:active.createdAt,completedAt:active.completedAt,questionIds:[...active.questionIds],summary:active.summary});record.attempts=record.attempts.slice(-50);record.active=null;const persisted=write(storageKey,record);return{...record,persisted,conflict:!persisted}}
function newAttempt(storageKey,sessionId){const record=read(storageKey,{version:1,seenIds:[],attempts:[],active:null});if(record.active&&sessionId&&record.active.id!==String(sessionId))return false;record.active=null;return write(storageKey,record)}
function audit(bank){const qs=bank.map(norm),ids=new Set(),prompts=new Map(),findings=[];for(const q of qs){if(ids.has(q.id))findings.push({type:"duplicate_id",id:q.id});ids.add(q.id);const p=q.prompt.toLowerCase().replace(/[^\p{L}\p{N}]+/gu," ").trim();if(prompts.has(p))findings.push({type:"duplicate_prompt",ids:[prompts.get(p),q.id]});else prompts.set(p,q.id);if(q.options.length<2||!Number.isInteger(q.answer)||q.answer<0||q.answer>=q.options.length)findings.push({type:"malformed",id:q.id})}return{count:qs.length,domains:[...new Set(qs.map(q=>q.domain))],sources:[...new Set(qs.map(q=>q.source))],types:[...new Set(qs.map(q=>q.type))],findingCount:findings.length,findings}}
global.KhaeMonteCarloAssessment=Object.freeze({version:"1.3.1",shuffle,openSession,openFixedSession,materialize,isActive,saveResponse,getResponses,complete,newAttempt,audit});
})(window);
