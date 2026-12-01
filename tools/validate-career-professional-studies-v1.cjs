#!/usr/bin/env node
"use strict";
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const root=path.resolve(__dirname,".."),exists=p=>fs.existsSync(path.join(root,p)),read=p=>fs.readFileSync(path.join(root,p),"utf8");
const base="courses/electives/career-professional-studies";
const map=JSON.parse(read(base+"/course-map.json"));
assert.equal(map.status,"student-production-complete-runtime-certification-pending");
assert.equal(map.productionEvidence.lessonSurfaces,65);
let lessons=0;
for(let w=1;w<=13;w++)for(let d=1;d<=5;d++){const p=base+`/lessons/week-${String(w).padStart(2,"0")}/day-${String(d).padStart(2,"0")}.html`;assert(exists(p),"Missing "+p);const html=read(p);for(const token of ["Core Lesson","Vocabulary","Worked Model","Guided Practice","Independent Application","Test & Revise","Reflection & Transfer"])assert(html.includes(token),p+" missing "+token);lessons++}
assert.equal(lessons,65);
// Guard hardened instructional arcs; extend as each week is revised.
const hardenedWeeks=[1,2,3,4,5,6,7,8,9,10,11,12,13];
for(const w of hardenedWeeks){
 const pages=Array.from({length:5},(_,i)=>read(base+"/lessons/week-"+String(w).padStart(2,"0")+"/day-"+String(i+1).padStart(2,"0")+".html"));
 for(const n of [1,2,3,4,5,6,7,8]){
  const blocks=pages.map(html=>html.match(new RegExp('<div class="kicker">'+n+' · [^<]+</div>([\\s\\S]*?)</section>'))?.[1]);
  assert(blocks.every(Boolean),"Missing rubric section "+n);
  assert.equal(new Set(blocks).size,5,"Repeated instructional section "+n+" in hardened week "+w);
 }
 const titles=pages.map(html=>html.match(/<h1>([^<]+)<\/h1>/)?.[1]);assert.equal(new Set(titles).size,5);
 assert(pages[4].includes("assessments/week-"+String(w).padStart(2,"0")+".html"),"Missing weekly mastery route");
 if(w%4===0)assert(pages[4].includes("assessments/cumulative-"+String(w/4).padStart(2,"0")+".html"),"Missing cumulative checkpoint route");
 if(w===13)assert(pages.slice(3).every(page=>page.includes('href="../../portfolio/index.html">Professional portfolio workspace')),"Missing culminating portfolio workspace route");
}

for(let w=1;w<=13;w++)assert(exists(base+`/assessments/week-${String(w).padStart(2,"0")}.html`),"Missing weekly assessment "+w);
for(let i=1;i<=3;i++)assert(exists(base+`/assessments/cumulative-0${i}.html`),"Missing cumulative "+i);
for(const p of ["index.html","lessons/index.html","portfolio/index.html","assets/career.css","assets/career.js","assets/assessment.js","manifest.webmanifest","offline.html","service-worker.js","register-sw.js"])assert(exists(base+"/"+p),"Missing "+p);
const runtime=read(base+"/assets/career.js");for(const t of ["khaemenes_active_learner_v1","verified:false","data-career-draft"])assert(runtime.includes(t),"Career runtime missing "+t);
const assess=read(base+"/assets/assessment.js");for(const t of ["pct>=80","verified:false","parallel-form retake"])assert(assess.includes(t),"Assessment runtime missing "+t);
const ids=[...Array.from({length:13},(_,i)=>"week-"+String(i+1).padStart(2,"0")),...Array.from({length:3},(_,i)=>"cumulative-0"+(i+1))];
let bankTotal=0;const weeklyPrompts=new Set();
for(const id of ids){
 const html=read(base+"/assessments/"+id+".html"),m=html.match(/window\.CAREER_ASSESSMENT=(\{[\s\S]*?\});<\/script>/);
 assert(m,id+" missing bank");
 const cfg=JSON.parse(m[1]),count=id.startsWith("week")?10:20;
 assert.equal(cfg.id,id);assert.equal(cfg.count,count);
 assert(cfg.questions.length>=Math.ceil(count*4/3),id+" insufficient alternatives");
 assert.equal(new Set(cfg.questions.map(q=>q[0].trim().toLowerCase())).size,cfg.questions.length,id+" duplicate prompts");
 for(const q of cfg.questions){assert(typeof q[0]==="string"&&q[0].trim());assert.equal(q[1].length,4);assert.equal(new Set(q[1]).size,4);assert(Number.isInteger(q[2])&&q[2]>=0&&q[2]<4);assert(typeof q[3]==="string"&&q[3].trim());}
 if(id.startsWith("week"))for(const q of cfg.questions)weeklyPrompts.add(q[0].trim().toLowerCase());
 else for(const q of cfg.questions.slice(count))assert(!weeklyPrompts.has(q[0].trim().toLowerCase()),id+" transfer prompt copied from weekly bank");
 bankTotal+=cfg.questions.length;
}
assert(bankTotal>=266,"Bank inventory below baseline");
new (require("node:vm").Script)(assess);
console.log("PASS Career assessment banks: "+bankTotal+" items across 16 surfaces; unique prompts, valid keys and added cumulative transfer scenarios.");
const sw=read(base+"/service-worker.js");
const vm=require("node:vm");
const scope="https://example.test/"+base+"/";
const sandbox={URL,self:{registration:{scope},addEventListener(){}}};
vm.runInNewContext(sw+"\n;globalThis.manifest=[...allowed];",sandbox);
const expected=[...Array.from({length:13},(_,i)=>Array.from({length:5},(_,j)=>"lessons/week-"+String(i+1).padStart(2,"0")+"/day-"+String(j+1).padStart(2,"0")+".html")).flat(),...ids.map(id=>"assessments/"+id+".html"),"index.html","offline.html","register-sw.js","assets/career.css","assets/career.js","assets/assessment.js","lessons/index.html","portfolio/index.html","course-map.json"];
assert.equal(new Set(sandbox.manifest).size,93,"Unexpected offline manifest size");
for(const p of expected)assert(sandbox.manifest.includes(scope+p),"Offline manifest missing "+p);
for(const href of sandbox.manifest)assert(exists(decodeURIComponent(new URL(href).pathname.slice(1))),"Missing offline asset "+href);
const directory=read(base+"/lessons/index.html");
for(const p of [...ids.map(id=>"assessments/"+id+".html"),"portfolio/index.html"])assert(directory.includes('href="../'+p+'"'),"Missing directory route "+p);
new vm.Script(read(base+"/register-sw.js"));
assert(sw.includes("cache.match(key)")&&!sw.includes("caches.match("),"Cache ownership regression");
console.log("PASS Career offline manifest: 93 existing resources and direct routes to all assessments and portfolio.");
console.log("PASS Career & Professional Studies source production: 65 lessons · 13 weekly checks · 3 cumulative checkpoints · portfolio defense · learner-safe local drafts · offline package. Runtime/device certification remains pending.");
