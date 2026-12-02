import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const root=new URL('../courses/mathematics/pre-algebra/units/',import.meta.url);
const read=p=>readFileSync(new URL(p,root),'utf8');
let total=0;
for(const u of ['01','02']){
 const p='unit-'+u+'/',doc=JSON.parse(read(p+'assets/monte-carlo-candidates-v1.json')),map=JSON.parse(read(p+'unit-map.json'));
 assert.equal(doc.status,'candidate-only');const ids=new Set(),prompts=new Set();
 for(const l of map.lessons){
  const html=read(p+l.file),items=doc.lessons[l.id].practice;
  assert.equal(items.length,u==='01'&&l.id==='l03'?28:20);
  const skills=new Map();
  for(const q of items){assert.ok(!ids.has(q.id));ids.add(q.id);assert.ok(!prompts.has(q.prompt));prompts.add(q.prompt);assert.equal(new Set(q.options).size,4);assert.ok(Number.isInteger(q.answer)&&q.answer>=0&&q.answer<4);assert.ok(!html.includes(JSON.stringify(q.prompt)));assert.ok(q.explanation);skills.set(q.skill,(skills.get(q.skill)||0)+1);}
  assert.equal(skills.size,u==='01'&&l.id==='l03'?7:5);
  for(const n of skills.values())assert.equal(n,4);
  if(u==='01'&&l.id==='l03')for(const q of items.filter(q=>/^divisibility-[25]$/.test(q.skill))){const divisor=Number(q.skill.at(-1));assert.equal(q.options.filter(x=>Number(x)%divisor===0).length,1);assert.equal(Number(q.options[q.answer])%divisor,0);}
 }
 total+=ids.size;
}
assert.equal(total,288);
console.log('288 candidate practice items; unique identities, prompts, options and skill counts verified.');
