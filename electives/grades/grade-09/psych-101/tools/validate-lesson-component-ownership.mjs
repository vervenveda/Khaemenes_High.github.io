import fs from 'node:fs';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
const root=new URL('../',import.meta.url);
let count=0;
for(let w=1;w<=13;w++)for(let d=1;d<=5;d++){
  const pad=n=>String(n).padStart(2,'0');
  const rel=`lessons/week-${pad(w)}/day-${pad(d)}.html`;
  const s=fs.readFileSync(fileURLToPath(new URL(rel,root)),'utf8');
  for(const k of ['data-notebook','data-journal','data-daily-review','data-mark-reviewed','data-challenge-unlock']){
    assert.equal(s.split(k).length-1,1,rel+' single '+k);
  }
  for(let n=13;n<=17;n++)assert.equal((s.match(new RegExp('>'+n+' · ','g'))||[]).length,1,rel+' single rubric '+n);
  assert.equal((s.match(/data-answer="q\d+"/g)||[]).length,5,rel+' five scored items');
  assert(!s.includes('id="reviewForm"')&&!s.includes("getElementById('reviewForm')"),rel+' no legacy scorer');
  count++;
}
console.log('PASS: '+count+' lessons have single notebook, journal, review, completion and challenge owners.');
