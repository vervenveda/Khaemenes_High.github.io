import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const root=new URL('../courses/',import.meta.url);
const source=readFileSync(new URL('shared/monte-carlo-assessment-v1.js',root),'utf8');
for(const name of ['units-01-04','midterm-practice','units-05-07','units-08-09','units-10-12','final-exam']){
 test(name+' actual bank: 100 consecutive forms',()=>{
  const base=new URL('science/integrated-science-9/assessments/'+name+'/',root);
  const html=readFileSync(new URL('index.html',base),'utf8');
  const bankSrc=readFileSync(new URL(name==='final-exam'?'final-question-bank.js':'question-bank.js',base),'utf8');
  const bank=JSON.parse(bankSrc.slice(bankSrc.indexOf('=[')+1).trim().replace(/;$/,''));
  const strataQuotas=JSON.parse(html.match(/strataQuotas:(\{[^}]+\})/)[1]);
  const count=Object.values(strataQuotas).reduce((a,b)=>a+b,0);
  const store=new Map(),window={},localStorage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)};
  vm.runInNewContext(source,{window,localStorage});
  const mc=window.KhaeMonteCarloAssessment,byId=new Map(bank.map(q=>[q.id,q]));
  let prior=[];
  for(let i=0;i<100;i++){
   const f=mc.openSession('k',bank,{count,strataQuotas}),items=mc.materialize(bank,f);
   assert.equal(items.length,count);
   assert.equal(new Set(f.questionIds).size,count);
   assert.equal(f.questionIds.filter(id=>prior.includes(id)).length,0);
   for(const [key,n] of Object.entries(strataQuotas))assert.equal(items.filter(q=>q.source+'|'+q.type===key).length,n);
   for(const q of items){const orig=byId.get(q.id);assert.equal(q.options[q.answer],orig.options[orig.answer]);}
   assert.equal(mc.openSession('k',bank,{count,strataQuotas}).id,f.id);
   assert.equal(mc.saveResponse('k',f.questionIds[0],items[0].answer,f.id),true);
   assert.equal(mc.getResponses('k',f.id)[f.questionIds[0]],items[0].answer);
   assert.equal(mc.complete('k',{score:count},f.id).persisted,true);
   assert.equal(mc.complete('k',{},f.id).conflict,true);
   prior=[...f.questionIds];
  }
 });
}
