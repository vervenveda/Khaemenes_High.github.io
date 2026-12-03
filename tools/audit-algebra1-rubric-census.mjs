import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const root='courses/mathematics/algebra-1';
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const json=p=>JSON.parse(read(p));
const data=p=>JSON.parse(read(p).replace(/^\s*window\.\w+\s*=\s*/,'').trim().replace(/;$/,''));
const map=json('course-map-v2.json'),original=json('course-map.json');
const shared=data('course-data.js');
const ctx={window:{}};vm.runInNewContext(fs.readFileSync('courses/mathematics/assets/math-rubric-contract-v1.js','utf8'),ctx);
const contract=ctx.window.KhaemenesMathRubric.inspect('algebra-1',[]).sections.map(s=>s.id);
assert.equal(contract.length,17);
const adapter=read('assets/algebra1-math-lesson-v2-adapter.js');
const version=adapter.match(/const VERSION="([^"]+)"/)[1];
const adapterKeys=[...adapter.match(/const ITEMS=\[[\s\S]*?\n \];/)[0].matchAll(/\["([a-z-]+)",/g)].map(m=>m[1]);
assert.deepEqual(adapterKeys,Array.from(contract));
const renderer=read('units/unit-01/assets/unit01.js');
const lessonRenderer=renderer.slice(renderer.indexOf('function lesson(n)'),renderer.indexOf('function unit()'));
const stageKeys=[...lessonRenderer.matchAll(/(?:stage|writing|supplemental)\("([a-z-]+)"|data-checklist-section="(lesson-practice)"/g)].map(m=>m[1]||m[2]);
assert.deepEqual([...stageKeys].sort(),Array.from(contract).sort(),'Unit 01 renderer must expose each key exactly once');
const supplements=['learning-goals-warmup','discover','interactive-lab','defend','quick-check','pathway-support','vocabulary-bridge','guided-notes','reflection'];
const required=['objectives','concepts','reading_sections','examples','guided_practice','transfer_task','transfer_solution','transfer_criteria'];
const nonempty=v=>typeof v==='string'?v.trim().length>0:Array.isArray(v)?v.length>0:v!=null;
const rows=[];
assert.equal(map.units.length,13);
for(const u of map.units){
 const id=String(u.number).padStart(2,'0'),dir='units/unit-'+id;
 const unitMap=json(dir+'/unit-map.json');
 const native=u.number<=9?data(dir+'/assets/unit'+id+'-data.js').lessons:shared.lessons.filter(l=>l.unit===u.number);
 const files=fs.readdirSync(path.join(root,dir,'lessons')).filter(f=>/^lesson-\d{2}-.+\.html$/i.test(f)).map(f=>dir+'/lessons/'+f).sort();
 assert.deepEqual(files,u.lessons.map(l=>l.source_path).sort(),dir+' file inventory');
 assert.equal(native.length,u.lessons.length);assert.equal(unitMap.lessons.length,u.lessons.length);
 assert.equal(original.units.find(x=>x.number===u.number).lesson_count,u.lessons.length);
 for(const entry of u.lessons){
  const n=Number(entry.id.match(/-l(\d+)$/)[1]),l=native.find(x=>x.number===n);
  assert.ok(l,entry.id+' data missing');
  assert.equal(unitMap.lessons.find(x=>x.number===n).file,entry.source_path.split('/').slice(-2).join('/'));
  if(u.number<=9)assert.equal(l.file,path.basename(entry.source_path));
  const missingData=required.filter(k=>!nonempty(l[k]));
  assert.deepEqual(missingData,[],entry.id+' core instructional fields');
  const html=read(entry.source_path);
  const refs=[...html.matchAll(/<script\b[^>]*\bsrc=["']([^"']*algebra1-math-lesson-v2-adapter\.js[^"']*)["']/gi)].map(x=>x[1]);
  assert.equal(refs.length,1,entry.id+' adapter count');
  const current=refs[0].endsWith('?v='+version);
  const supplied=Object.keys(l.rubric||{}).filter(k=>nonempty(l.rubric[k]?.title)&&nonempty(l.rubric[k]?.body));
  if(u.number===1){
   assert.ok(current,entry.id+' stale adapter');
   assert.deepEqual([...supplied].sort(),[...supplements].sort(),entry.id+' supplemental rubric');
   assert.equal((l.rubric['quick-check'].body.match(/<h3>Check \d+<\/h3>/g)||[]).length,4);
   assert.ok((l.rubric['vocabulary-bridge'].body.match(/<dt>/g)||[]).length>=8);
   assert.equal((l.rubric['vocabulary-bridge'].body.match(/<dt>/g)||[]).length,(l.rubric['vocabulary-bridge'].body.match(/<dd>/g)||[]).length);
   for(const key of ['discover','interactive-lab','defend','guided-notes','reflection'])assert.match(l.rubric[key].body,/<textarea\b/);
   for(const label of ['Foundation','Core','Extended'])assert.ok(l.rubric['pathway-support'].body.includes(label+':'));
  }
  rows.push({id:entry.id,path:entry.source_path,family:u.number===1?'canonical-unit01':u.number<=9?'dedicated':'shared',coreFields:required.length,authoredRubricKeys:supplied,adapterCurrent:current,sourceRubricKeys:u.number===1?stageKeys:null,renderedCoverage:'not-evaluated',mathematicalAccuracy:'not-certified'});
 }
}
assert.equal(rows.length,87);assert.equal(new Set(rows.map(r=>r.id)).size,87);
const report={scope:'static source census; no learner storage or grading',version,expectedRubricKeys:contract,lessons:rows.length,unit01SourcePositions:rows.filter(r=>r.family==='canonical-unit01').reduce((n,r)=>n+r.sourceRubricKeys.length,0),staleReferences:rows.filter(r=>!r.adapterCurrent).map(r=>r.id),rows};
fs.mkdirSync('reports',{recursive:true});fs.writeFileSync('reports/algebra1-rubric-census.json',JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({lessons:report.lessons,unit01SourcePositions:report.unit01SourcePositions,staleReferences:report.staleReferences,renderedCoverage:'pending'},null,2));
