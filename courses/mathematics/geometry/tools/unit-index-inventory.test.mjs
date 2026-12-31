import assert from 'node:assert/strict';
import test from 'node:test';
import {PREPARATION_INDEX,validateUnitInventory} from './unit-index-inventory.mjs';

const indexes=Array.from({length:13},(_,i)=>`units/unit-${String(i+1).padStart(2,"0")}/index.html`);
const paths=[PREPARATION_INDEX,...indexes,"units/unit-01/lessons/u01-l01.html"];
const data={units:Array.from({length:13},(_,i)=>({number:i+1,lessons:Array(i===12?6:7).fill({})}))};
const audit=(p=paths,d=data,m=data)=>validateUnitInventory(p,d,m);
test('accepts 13 official indexes plus advisory Unit 00; excludes lesson paths',()=>assert.deepEqual(audit(),[]));
test('requires readiness index separately',()=>assert.ok(audit(indexes).some(e=>e.includes('missing advisory readiness'))));
test('rejects missing official unit even with an extra index replacing it',()=>{
 const result=audit([...paths.filter(p=>p!==indexes[7]),'units/unit-14/index.html']);
 assert.ok(result.some(e=>e.includes('missing official unit index: '+indexes[7])));
 assert.ok(result.some(e=>e.includes('unexpected unit index: units/unit-14/index.html')));
});
test('rejects additional, malformed and duplicate numbered indexes',()=>{
 for(const extra of ['units/unit-14/index.html','units/unit-014/index.html','units/unit-x/index.html',indexes[0]])assert.notEqual(audit([...paths,extra]).length,0);
});
test('rejects Unit 00 in either official curriculum source even if count stays 13',()=>{
 const bad={units:data.units.map((u,i)=>i===0?{...u,number:0}:u)};
 assert.ok(audit(paths,bad,data).some(e=>e.startsWith('course-data:')));
 assert.ok(audit(paths,data,bad).some(e=>e.startsWith('course-map:')));
});
test('rejects duplicate mapped unit and changed official lesson count',()=>{
 const duplicated={units:data.units.map((u,i)=>i===1?{...u,number:1}:u)};
 const under={units:data.units.map((u,i)=>i===0?{...u,lessons:[]}:u)};
 assert.ok(audit(paths,duplicated).some(e=>e.includes('expected exactly official units')));
 assert.ok(audit(paths,under).some(e=>e.includes('expected 90 official lessons')));
});
