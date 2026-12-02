import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const root=new URL('../courses/mathematics/pre-algebra/',import.meta.url);
const read=p=>readFileSync(new URL(p,root),'utf8');
function load(p){const m={exports:{}};new Function('module',read(p))(m);return m.exports;}
const c=load('assets/prealgebra-form-contract-v1.js'),tx=load('assets/prealgebra-evidence-transaction-v1.js');
function data(s){const m=/window\.LESSON_DATA\s*=\s*/.exec(s);let start=m.index+m[0].length,d=0,q=false,e=false;for(let i=start;i<s.length;i++){const x=s[i];if(q){if(e)e=false;else if(x==="\\")e=true;else if(x==='"')q=false;}else if(x==='"')q=true;else if(x==="{")d++;else if(x==="}"&&!--d)return JSON.parse(s.slice(start,i+1));}throw Error('missing lesson data');}
const clone=x=>JSON.parse(JSON.stringify(x));
let tested=0;
for(const unit of [1,2]){
 const p='units/unit-0'+unit+'/',map=JSON.parse(read(p+'unit-map.json')),cand=JSON.parse(read(p+'assets/monte-carlo-candidates-v1.json'));
 for(const l of map.lessons){
  let learner='synthetic-A',mode='normal',writes=0,tail=Promise.resolve();
  let record={lessonScores:{[l.id]:95},lessonBestScores:{[l.id]:95},lessonAttempts:{[l.id]:[{percent:95,at:'2026-11-01'}]},completedLessons:[l.id],sectionChecks:{[l.id]:{reading:true}},unrelated:{keep:true}};
  const port={owner:()=>learner,read:()=>clone(record),exclusive:fn=>{const run=tail.then(fn);tail=run.catch(()=>{});return run;},compareAndWrite:(before,next)=>{
   if(JSON.stringify(before)!==JSON.stringify(record)||mode==='reject')return false;
   if(mode==='false-success')return true;
   record=clone(next);writes++;
   if(mode==='throw-after')throw Error('interrupted');
   return true;
  }};
  const b=c.bank({learner,unit,lesson:l.id},data(read(p+l.file)).questions,cand.lessons[l.id].practice);
  const t=tx.create({contract:c,bank:b,port,clock:()=> '2026-12-02T04:00:00Z'});
  const draft=unit===1?{0:2}:{schema:2,learner,unit,lesson:l.id,answers:[2,...Array(19).fill(null)]};
  let s=await t.open(draft);
  assert.equal(s.form.answers[0],2);
  await assert.rejects(t.submit(s.token));
  const old=s.token;s=await t.answer(s.token,0,0);
  await assert.rejects(t.answer(old,1,0));
  const qs=c.restore(b,s.form);
  for(let i=0;i<20;i++)s=await t.answer(s.token,i,i<15?qs[i].answer:(qs[i].answer+1)%4);
  const before=clone(record);
  for(const fault of ['reject','false-success']){
   mode=fault;await assert.rejects(t.submit(s.token));assert.deepEqual(record,before);
  }
  mode='throw-after';const g=await t.submit(s.token);
  assert.equal(g.receipt.percent,75);assert.equal(record.lessonBestScores[l.id],95);
  assert.equal(record.lessonLatestScores[l.id],75);assert.equal(record.lessonScores[l.id],unit===1?95:75);
  const w=writes;
  const repeats=await Promise.all([t.submit(s.token),t.submit(s.token)]);
  assert.equal(writes,w);assert.ok(repeats.every(x=>x.receipt.attemptId===g.receipt.attemptId));
  assert.equal(record.lessonAttempts[l.id].length,2);
  mode='normal';
  const restored=await t.open();assert.equal(restored.receipt.attemptId,g.receipt.attemptId);
  const fresh=await t.fresh(g.token);assert.ok(fresh.form.ids.every(x=>!g.form.ids.includes(x)));
  await assert.rejects(t.submit(s.token));
  const concurrent=await Promise.allSettled([t.answer(fresh.token,0,1),t.answer(fresh.token,1,2)]);
  assert.equal(concurrent.filter(x=>x.status==='fulfilled').length,1);
  assert.equal(concurrent.filter(x=>x.status==='rejected').length,1);
  learner='synthetic-B';await assert.rejects(t.open());learner='synthetic-A';
  assert.ok(record.sectionChecks[l.id].reading&&record.unrelated.keep);
  // Restore must reject a corrupt receipt and never silently re-grade it.
  const saved=clone(record);record=clone(before);
  record[tx.FIELD][l.id].form.graded=true;
  await assert.rejects(t.open());
  record=saved;
  // New learner record: 75% does not add mastery; 80% does.
  record={};let n=await t.open();let items=c.restore(b,n.form);
  for(let i=0;i<20;i++)n=await t.answer(n.token,i,i<15?items[i].answer:(items[i].answer+1)%4);
  n=await t.submit(n.token);assert.equal(n.receipt.percent,75);assert.ok(!record.completedLessons.includes(l.id));
  n=await t.fresh(n.token);items=c.restore(b,n.form);
  for(let i=0;i<20;i++)n=await t.answer(n.token,i,i<16?items[i].answer:(items[i].answer+1)%4);
  n=await t.submit(n.token);assert.equal(n.receipt.percent,80);assert.ok(record.completedLessons.includes(l.id));
  tested++;
 }
}
assert.equal(tested,14);
console.log('14 lesson banks: transaction, interrupted write, duplicate, stale revision, learner scope and mastery boundaries verified.');
