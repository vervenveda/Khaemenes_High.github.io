import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const root=new URL('../courses/mathematics/pre-algebra/',import.meta.url);
const read=p=>readFileSync(new URL(p,root),'utf8');
function load(p){const m={exports:{}};new Function('module',read(p))(m);return m.exports;}
const api=load('assets/prealgebra-scoped-storage-v1.js'),c=load('assets/prealgebra-form-contract-v1.js'),tx=load('assets/prealgebra-evidence-transaction-v1.js');
function data(s){const m=/window\.LESSON_DATA\s*=\s*/.exec(s);let start=m.index+m[0].length,d=0,q=false,e=false;for(let i=start;i<s.length;i++){const x=s[i];if(q){if(e)e=false;else if(x==="\\")e=true;else if(x==='"')q=false;}else if(x==='"')q=true;else if(x==="{")d++;else if(x==="}"&&!--d)return JSON.parse(s.slice(start,i+1));}throw Error('missing data');}
for(const unit of [1,2]){
 let active='synthetic-A',pageOwner=active,mode='normal',writes=0;
 const records=new Map(),tails=new Map();
 const storage={getItem:k=>records.get(k)??null,setItem:(k,v)=>{if(mode==='quota')throw Error('quota');if(mode==='false-success')return;records.set(k,v);writes++;if(mode==='throw-after')throw Error('interrupted');}};
 const locks={request:(name,opts,fn)=>{assert.equal(opts.mode,'exclusive');const run=(tails.get(name)||Promise.resolve()).then(fn);tails.set(name,run.catch(()=>{}));return run;}};
 const scope={course:'pre-algebra',scopedKey:key=>active===pageOwner?key+':learner:'+encodeURIComponent(active):null},entry={readAcademyProfile:()=>({learnerId:active})};
 const opts={unit,learner:active,scope,entry,storage,locks,release:{unit,allWritersCooperate:true}};
 assert.throws(()=>api.create({...opts,release:null}));assert.throws(()=>api.create({...opts,locks:null}));assert.throws(()=>api.create({...opts,unit:3}));assert.throws(()=>api.create({...opts,scope:{...scope,course:'algebra-1'}}));
 const port=api.create(opts),other=api.create(opts);
 assert.throws(()=>port.read());assert.throws(()=>port.compareAndWrite({},{}));assert.equal(port.lockName,other.lockName);
 const path='units/unit-0'+unit+'/',map=JSON.parse(read(path+'unit-map.json')),cand=JSON.parse(read(path+'assets/monte-carlo-candidates-v1.json'));
 for(const l of map.lessons){
  const b=c.bank({learner:active,unit,lesson:l.id},data(read(path+l.file)).questions,cand.lessons[l.id].practice);
  const t=tx.create({contract:c,bank:b,port}),t2=tx.create({contract:c,bank:b,port:other});
  records.set(port.physical,JSON.stringify({lessonScores:{[l.id]:95},lessonBestScores:{[l.id]:95},sectionChecks:{[l.id]:{reading:true}}}));
  let s=await t.open();const items=c.restore(b,s.form);
  for(let i=0;i<20;i++)s=await t.answer(s.token,i,i<15?items[i].answer:(items[i].answer+1)%4);
  let before=records.get(port.physical);
  for(const fault of ['quota','false-success']){mode=fault;await assert.rejects(t.submit(s.token));assert.equal(records.get(port.physical),before);}
  mode='throw-after';const g=await t.submit(s.token);assert.equal(g.receipt.percent,75);
  mode='normal';const n=writes;
  const both=await Promise.all([t.submit(s.token),t2.submit(s.token)]);
  assert.equal(writes,n);assert.equal(both[0].receipt.attemptId,both[1].receipt.attemptId);
  await Promise.all([port.patch('sectionChecks',l.id,{practice:true}),other.patch('sectionChecks',l.id,{notes:true}),port.patch('lessonNotes',l.id,'keep')]);
  let r=JSON.parse(records.get(port.physical));
  assert.ok(r.sectionChecks[l.id].reading&&r.sectionChecks[l.id].practice&&r.sectionChecks[l.id].notes);assert.equal(r.lessonNotes[l.id],'keep');assert.equal(r.lessonBestScores[l.id],95);assert.equal(r.lessonAttempts[l.id].length,1);
  assert.throws(()=>port.patch('lessonScores',l.id,100));
  active='synthetic-B';await assert.rejects(t.open());assert.equal(records.size,1);
  active='synthetic-A';before=records.get(port.physical);records.set(port.physical,'{bad');await assert.rejects(t.open());assert.equal(records.get(port.physical),'{bad');records.set(port.physical,before);
 }
}
console.log('Scoped storage integration: fourteen lesson banks, two unit locks, concurrent patches and persistence failures verified.');
