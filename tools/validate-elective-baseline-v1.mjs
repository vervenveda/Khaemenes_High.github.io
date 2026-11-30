import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
const root='courses/electives';
const read=p=>fs.readFileSync(p,'utf8');
const hall=read(root+'/index.html');
const expected={'art-101':'live-source','art-201':'planned','music-music-theory':'planned','computing-digital-technology':'planned','world-languages-linguistics':'federated','personal-finance':'extended','career-professional-studies':'runtime-pending','health-wellness-human-development':'planned','physical-education':'required','psychology-101':'required'};
const cards=[...hall.matchAll(/data-course-id="([^"]+)"\s+data-course-status="([^"]+)"/g)];
assert.equal(cards.length,Object.keys(expected).length,'Catalog inventory changed: review classification and baseline');
assert.deepEqual(Object.fromEntries(cards.map(m=>[m[1],m[2]])),expected);
assert.equal(new Set(cards.map(m=>m[1])).size,cards.length,'Duplicate catalog ID');
const pad=n=>String(n).padStart(2,'0');
const exists=p=>assert(fs.statSync(p).isFile(),p+' must be a file');
for(const course of [root+'/career-professional-studies','electives/grades/grade-09/psych-101']){
  for(let w=1;w<=13;w++){
    for(let d=1;d<=5;d++)exists(path.join(course,'lessons','week-'+pad(w),'day-'+pad(d)+'.html'));
    exists(path.join(course,'assessments','week-'+pad(w)+'.html'));
  }
  for(let i=1;i<=3;i++)exists(path.join(course,'assessments','cumulative-'+pad(i)+'.html'));
  exists(path.join(course,'course-map.json'));
}
for(const id of Object.keys(expected).filter(x=>!['personal-finance','physical-education'].includes(x)))exists(root+'/'+id+'/index.html');
exists('courses/social-studies/grade-11/personal-finance/index.html');
exists('courses/physical-education/index.html');
console.log('PASS: ten unique catalog classifications, local entrances, 130 lesson paths and 32 assessment paths. Runtime certification is not implied.');
