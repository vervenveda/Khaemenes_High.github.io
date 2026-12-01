import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const source=readFileSync(new URL('../courses/shared/monte-carlo-assessment-v1.js',import.meta.url),'utf8');
function harness(){
 const store=new Map();let fail=false;
 const localStorage={getItem:k=>store.get(k)??null,setItem:(k,v)=>{if(!fail)store.set(k,v)}};
 const window={};vm.runInNewContext(source,{window,localStorage});
 return {mc:window.KhaeMonteCarloAssessment,store,fail:v=>fail=v};
}
const bank=Array.from({length:40},(_,i)=>({id:'q'+i,prompt:'Question '+i,options:['A','B','C','D'],answer:i%4,source:i<20?'quiz':'assessment',domain:'d'+i%5}));
test('consecutive retakes remain fresh after historical bank exhaustion',()=>{
 const {mc}=harness();let prior=[];
 for(let i=0;i<100;i++){
  const s=mc.openSession('k',bank,{count:20,sourceQuotas:{quiz:10,assessment:10}});
  assert.equal(s.questionIds.length,20);assert.equal(new Set(s.questionIds).size,20);
  assert.equal(s.questionIds.filter(x=>prior.includes(x)).length,0);
  assert.equal(s.retakeOverlap,0);
  const q=mc.materialize(bank,s);assert.equal(q.filter(x=>x.source==='quiz').length,10);
  for(const item of q)assert.equal(item.options[item.answer],bank.find(x=>x.id===item.id).options[bank.find(x=>x.id===item.id).answer]);
  const positions=Array.from({length:4},(_,j)=>q.filter(x=>x.answer===j).length);assert.deepEqual(positions,[5,5,5,5]);
  assert.equal(mc.complete('k',{score:20},s.id).persisted,true);prior=[...s.questionIds];
 }
});
test('resume, stale and duplicate completion, verified writes',()=>{
 const {mc,fail,store}=harness();const s=mc.openSession('k',bank,{count:20});
 assert.equal(mc.saveResponse('k',s.questionIds[0],2,s.id),true);
 assert.equal(mc.openSession('k',bank,{count:20}).id,s.id);
 assert.equal(mc.getResponses('k',s.id)[s.questionIds[0]],2);
 assert.equal(mc.complete('k',{},'stale').conflict,true);
 fail(true);assert.equal(mc.saveResponse('k',s.questionIds[0],3,s.id),false);
 assert.equal(mc.newAttempt('k',s.id),false);assert.equal(mc.complete('k',{},s.id).persisted,false);
 assert.equal(mc.isActive('k',s.id),true);fail(false);
 assert.equal(mc.complete('k',{},s.id).persisted,true);
 assert.equal(mc.complete('k',{},s.id).conflict,true);
 assert.equal(JSON.parse(store.get('k')).attempts.length,1);
});
test('quota shortage reports actual unavoidable overlap',()=>{
 const {mc}=harness();const opts={count:30,sourceQuotas:{quiz:15,assessment:15}};
 const first=mc.openSession('k',bank,opts);mc.complete('k',{},first.id);
 const next=mc.openSession('k',bank,opts);assert.equal(next.retakeOverlap,20);
 assert.equal(next.questionIds.filter(x=>first.questionIds.includes(x)).length,20);
});
test('fixed order compatibility',()=>{
 const {mc}=harness();const s=mc.openFixedSession('k',bank,{count:10});
 assert.equal(s.fixedOrder,true);assert.equal(s.questionIds.join(','),bank.slice(0,10).map(x=>x.id).join(','));
 assert.equal(mc.materialize(bank,s)[0].options.join(','),'A,B,C,D');
});
