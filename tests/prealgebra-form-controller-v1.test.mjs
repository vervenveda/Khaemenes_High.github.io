import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const root=new URL('../courses/mathematics/pre-algebra/',import.meta.url);
const read=p=>readFileSync(new URL(p,root),'utf8');
function load(p){const m={exports:{}};new Function('module',read(p))(m);return m.exports;}
const c=load('assets/prealgebra-form-contract-v1.js'),tx=load('assets/prealgebra-evidence-transaction-v1.js'),controller=load('assets/prealgebra-form-controller-v1.js');
function data(s){const m=/window\.LESSON_DATA\s*=\s*/.exec(s);let start=m.index+m[0].length,d=0,q=false,e=false;for(let i=start;i<s.length;i++){const x=s[i];if(q){if(e)e=false;else if(x==="\\")e=true;else if(x==='"')q=false;}else if(x==='"')q=true;else if(x==="{")d++;else if(x==="}"&&!--d)return JSON.parse(s.slice(start,i+1));}throw Error('missing lesson data');}
const clone=x=>JSON.parse(JSON.stringify(x));
for(const unit of [1,2]){
 const p='units/unit-0'+unit+'/',map=JSON.parse(read(p+'unit-map.json')),cand=JSON.parse(read(p+'assets/monte-carlo-candidates-v1.json'));
 for(const l of map.lessons){
  let record={lessonScores:{[l.id]:95},lessonBestScores:{[l.id]:95}},owner='A',failure=false;
  const port={owner:()=>owner,key:map.unit.progress_key,read:()=>clone(record),exclusive:async f=>f(),compareAndWrite:(old,next)=>{if(failure||JSON.stringify(old)!==JSON.stringify(record))return false;record=clone(next);return true},patch:async()=>record};
  const b=c.bank({learner:owner,unit,lesson:l.id},data(read(p+l.file)).questions,cand.lessons[l.id].practice),t=tx.create({contract:c,bank:b,port});
  const bridge=load('assets/prealgebra-writer-bridge-v1.js');bridge.install({port,transaction:t,unit,learner:owner,lesson:l.id});
  let shown,actions,locked,msg,refresh=0,failed=0;
  const view={render:(items,state,receipt)=>shown={items,state,receipt},busy:x=>locked=x,message:x=>msg=x,bind:x=>{actions=x;return()=>{actions=null}}};
  const draft=unit===1?{0:2}:{schema:2,learner:owner,unit,lesson:l.id,answers:[2,...Array(19).fill(null)]};
  const ctrl=controller.create({bridge,contract:c,bank:b,view,onRecord:()=>refresh++,onFailure:()=>failed++});
  assert.ok(await ctrl.start(draft));assert.equal(shown.state.answers[0],2);assert.ok(actions&&!locked);
  assert.equal(await actions.submit(),false);assert.ok(msg.includes('every'));
  for(let i=0;i<20;i++)assert.ok(await actions.answer(i,i<15?shown.items[i].answer:(shown.items[i].answer+1)%4));
  assert.ok(await actions.submit());assert.equal(shown.receipt.percent,75);assert.equal(record.lessonBestScores[l.id],95);
  const ids=shown.state.ids.slice();assert.equal(await actions.submit(),false);assert.equal(record.lessonAttempts[l.id].length,1);
  assert.ok(await actions.reset());assert.ok(shown.state.ids.every(id=>!ids.includes(id)));assert.ok(shown.state.answers.every(v=>v===null));
  assert.ok(await actions.answer(0,1));assert.ok(await actions.reset());assert.ok(shown.state.answers.every(v=>v===null));
  failure=true;assert.equal(await actions.answer(1,2),false);assert.ok(ctrl.blocked()&&locked);assert.equal(failed,1);assert.equal(await actions.reset(),false);
  ctrl.dispose();assert.equal(actions,null);assert.equal(refresh,4);
 }
}
const scope={course:'pre-algebra',profile:()=>({learnerId:'A'}),scopedKey:key=>key+':learner:A'};
const answers=[2,...Array(19).fill(null)],courseKey='KHAE_OPEN_PREALGEBRA_FORGE_V2',draftKey='khaemenes-prealgebra-lesson-draft-v2:old-course-id:u02:l01';
const records=new Map([[courseKey,JSON.stringify({students:[{id:'old-course-id'}],activeId:'old-course-id'})],[draftKey,JSON.stringify({schema:2,learner:'old-course-id',unit:2,lesson:'l01',answers})]]);
const storage={getItem:key=>records.get(key)??null};
assert.deepEqual(controller.legacyDraft({unit:1,learner:'A',lesson:'l01',record:{practiceDrafts:{l01:{0:2}}},scope}),{0:2});
assert.equal(controller.legacyDraft({unit:2,learner:'A',lesson:'l01',storage,scope}).learner,'A');
assert.throws(()=>controller.legacyDraft({unit:2,learner:'B',lesson:'l01',storage,scope}));
assert.throws(()=>controller.legacyDraft({unit:2,learner:'A',lesson:'l01',storage,scope:{...scope,scopedKey:()=>null}}));
assert.equal(records.size,2);
for(const p of ['units/unit-01/assets/lesson-engine-core.js','assets/prealgebra-lesson-engine-core-v2.js']){new Function(read(p));assert.ok(read(p).includes('KhaemenesPreAlgebraControlledRecord'));}
console.log('Fourteen controller lifecycles, scoped legacy drafts, failed-write blocking and core refresh hooks verified.');
