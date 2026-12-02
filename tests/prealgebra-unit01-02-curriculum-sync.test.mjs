import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const root=new URL('../courses/mathematics/pre-algebra/units/',import.meta.url);
function read(path){return readFileSync(new URL(path,root),'utf8');}
function data(s,name){
 const m=new RegExp('window\\.'+name+'\\s*=\\s*').exec(s);
 assert.ok(m,name);
 const start=m.index+m[0].length;
 let depth=0,quoted=false,escaped=false;
 for(let i=start;i<s.length;i++){
  const c=s[i];
  if(quoted){if(escaped)escaped=false;else if(c==='\\')escaped=true;else if(c==='"')quoted=false;}
  else if(c==='"')quoted=true;
  else if(c==='{')depth++;
  else if(c==='}'&&!--depth)return JSON.parse(s.slice(start,i+1));
 }
 throw Error('Unterminated '+name);
}
let count=0,questions=0;
for(const u of ['01','02']){
 const path='unit-'+u+'/',map=JSON.parse(read(path+'unit-map.json')),vocab=JSON.parse(read(path+'vocabulary.json'));
 assert.equal(map.lessons.length,u==='01'?6:8);
 const assessment=data(read(path+'assessment/mastery-check.html'),'ASSESSMENT_CONFIG');
 assert.equal(assessment.questions.length,25);
 assert.equal(assessment.threshold,80);
 assert.equal(map.assessment.questions,25);
 assert.equal(map.assessment.threshold,80);
 assert.equal(map.assessment.pass_count,20);
 for(const l of map.lessons){
  const s=read(path+l.file),d=data(s,'LESSON_DATA');
  assert.deepEqual(d.objectives,l.objectives,l.id);
  assert.deepEqual(d.vocab_ids,l.vocab_ids,l.id);
  assert.deepEqual(data(s,'UNIT_MAP_FALLBACK'),map,l.id);
  assert.deepEqual(data(s,'VOCAB_FALLBACK'),vocab,l.id);
  assert.equal(new Set(d.vocab_ids).size,d.vocab_ids.length);
  for(const id of d.vocab_ids)assert.ok(vocab.terms.some(t=>t.id===id),id);
  assert.equal(d.questions.length,20);
  assert.equal(d.mastery_threshold,80);
  assert.ok(s.includes('adapter.js?v=2.3.0'));
  count++;questions+=d.questions.length;
 }
}
assert.equal(count,14);assert.equal(questions,280);
console.log('14 synchronized lesson maps and dictionaries; 280 lesson questions; two 25-question mastery contracts.');
