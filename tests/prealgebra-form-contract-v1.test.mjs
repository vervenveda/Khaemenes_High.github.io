import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const root=new URL('../courses/mathematics/pre-algebra/',import.meta.url);
const read=p=>readFileSync(new URL(p,root),'utf8');
const module={exports:{}};
new Function('module',read('assets/prealgebra-form-contract-v1.js'))(module);
const api=module.exports;
function data(s){
 const m=/window\.LESSON_DATA\s*=\s*/.exec(s);
 let start=m.index+m[0].length,d=0,q=false,e=false;
 for(let i=start;i<s.length;i++){
 const c=s[i];if(q){if(e)e=false;else if(c==="\\")e=true;else if(c==='"')q=false;}
 else if(c==='"')q=true;else if(c==="{")d++;else if(c==="}"&&!--d)return JSON.parse(s.slice(start,i+1));
 }
 throw Error("Missing lesson data");
}
let transitions=0,lessons=0;
for(const unit of [1,2]){
 const p='units/unit-0'+unit+'/',map=JSON.parse(read(p+'unit-map.json')),candidates=JSON.parse(read(p+'assets/monte-carlo-candidates-v1.json'));
 for(const l of map.lessons){
  const d=data(read(p+l.file)),ctx={learner:'synthetic-A',unit,lesson:l.id},b=api.bank(ctx,d.questions,candidates.lessons[l.id].practice);
  const draft=unit===1?{0:2,19:3}:{schema:2,learner:ctx.learner,unit,lesson:l.id,answers:Array.from({length:20},(_,i)=>i===0?2:i===19?3:null)};
  let s=api.open(b,null,draft);
  assert.equal(s.answers[0],2);assert.equal(s.answers[19],3);assert.equal(s.answers[1],null);
  assert.deepEqual(api.restore(b,s).map(q=>q.prompt),d.questions.map(q=>q.prompt));
  assert.throws(()=>api.grade(b,s));assert.throws(()=>api.fresh(b,s));
  assert.equal(api.restore(b,{...s,learner:'synthetic-B'}),null);
  assert.equal(api.restore(b,{...s,ids:Array(20).fill(s.ids[0])}),null);
  assert.equal(api.restore(b,{...s,signatures:s.signatures.map((x,i)=>i?x:'altered')}),null);
  assert.throws(()=>api.open(b,{...s,version:'other'},draft));
  assert.throws(()=>api.answer(b,s,20,0));
  assert.throws(()=>api.answer(b,s,0,4));
  assert.ok(api.clear(b,s).answers.every(x=>x===null));
  if(unit===2)assert.throws(()=>api.open(b,null,{...draft,learner:'synthetic-B'}));
  else assert.throws(()=>api.open(b,null,{'01':2}));
  let items=api.restore(b,s);
  for(let i=0;i<20;i++)s=api.answer(b,s,i,i<16?items[i].answer:(items[i].answer+1)%4);
  const g=api.grade(b,s);
  assert.equal(g.evidence.percent,80);assert.equal(g.evidence.correct,16);
  assert.throws(()=>api.grade(b,g.state));assert.throws(()=>api.clear(b,g.state));
  for(let i=0;i<100;i++){
   let f=api.fresh(b,g.state),fq=api.restore(b,JSON.parse(JSON.stringify(f)));
   assert.equal(fq.length,20);assert.ok(f.ids.every(id=>!g.state.ids.includes(id)));assert.ok(f.answers.every(x=>x===null));
   assert.equal(new Set(fq.map(q=>q.skill)).size,b.groups.size);
   for(let j=0;j<20;j++)f=api.answer(b,f,j,j<15?fq[j].answer:(fq[j].answer+1)%4);
   const fg=api.grade(b,f);assert.equal(fg.evidence.percent,75);
   const back=api.fresh(b,fg.state);assert.ok(back.ids.every(id=>!f.ids.includes(id)));assert.ok(api.restore(b,back));
   transitions+=2;
  }
  lessons++;
 }
}
assert.equal(lessons,14);assert.equal(transitions,2800);
console.log('14 lessons: 2800 nonoverlapping transitions; migration, identity, grading and coverage checks.');
