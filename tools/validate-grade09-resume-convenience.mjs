import fs from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";

const registrySource=fs.readFileSync("grades/grade-09/student-profile/student-course-registry.js","utf8");
const dashboard=fs.readFileSync("grades/grade-09/student-profile/index.html","utf8");
const daily=fs.readFileSync("grades/grade-09/student-profile/daily-lessons/index.html","utf8");

class MemoryStorage{
  constructor(seed={}){this.m=new Map(Object.entries(seed).map(([k,v])=>[k,typeof v==="string"?v:JSON.stringify(v)]))}
  getItem(k){return this.m.has(k)?this.m.get(k):null}
  setItem(k,v){this.m.set(k,String(v))}
  removeItem(k){this.m.delete(k)}
}

const storage=new MemoryStorage({
  "khaemenes-high-pinned-courses-v2":["pre-algebra","english-9","integrated-science-9"],
  "khaemenes-high-math-pathway-v1":"pre-algebra",
  "khaemenes-grade09-course-launches-v1":{
    "english-9":{url:"/Khaemenes_High.github.io/courses/language-arts/english-9/",title:"English 9",at:"2026-10-15T12:00:00.000Z"},
    "integrated-science-9":{url:"/Khaemenes_High.github.io/courses/science/integrated-science-9/",title:"Integrated Science 9",at:"2026-10-15T13:00:00.000Z"}
  }
});
const box={
  window:{},
  location:{pathname:"/Khaemenes_High.github.io/grades/grade-09/student-profile/",origin:"https://vervenveda.com"},
  localStorage:storage,
  URLSearchParams,
  Date,
  fetch:async()=>({ok:false,json:async()=>({})})
};
box.window=box.window;
vm.createContext(box);
vm.runInContext(registrySource,box);
const registry=box.window.KhaemenesGrade09Courses;
assert.ok(registry,"course registry must initialize");
assert.equal(registry.resumePriorityCourse().id,"integrated-science-9","most recently launched pinned class should be the primary resume course");
storage.removeItem("khaemenes-grade09-course-launches-v1");
assert.equal(registry.resumePriorityCourse().id,"pre-algebra","active pinned math pathway should remain the fallback when no recent launch exists");
assert.ok(dashboard.includes("resumePriorityCourse"),"Student Dashboard must use the intelligent resume priority");
assert.ok(dashboard.includes("const current=await registry.resolveContinueFor(course.id)"),"other pinned subjects must open their resolved next step rather than only the course home");
assert.ok(daily.includes("resumePriorityCourse"),"Daily Lessons primary action must use the same resume priority");
// Verify the unchanged real registry honors learner-scoped launch history.
let currentLearner="synthetic-a";
const scopedStorage=new MemoryStorage({
  "khaemenes-high-pinned-courses-v2:learner:synthetic-a":["pre-algebra","english-9"],
  "khaemenes-grade09-course-launches-v1:learner:synthetic-a":{"english-9":{at:"2026-10-15T13:00:00.000Z"}},
  "khaemenes-high-pinned-courses-v2:learner:synthetic-b":["pre-algebra","integrated-science-9"],
  "khaemenes-grade09-course-launches-v1:learner:synthetic-b":{"integrated-science-9":{at:"2026-10-15T14:00:00.000Z"}},
  "khaemenes-high-pinned-courses-v2":["global-studies-9"]
});
const scopedBox={...box,window:{KhaemenesCourseEntryContract:{
 readAcademyProfile:()=>({learnerId:currentLearner}),
 scopedKey:(base,profile)=>base+":learner:"+profile.learnerId
}},localStorage:scopedStorage};
vm.runInNewContext(registrySource,scopedBox);
const scopedRegistry=scopedBox.window.KhaemenesGrade09Courses;
assert.equal(scopedRegistry.resumePriorityCourse().id,"english-9","first learner uses own launch history");
currentLearner="synthetic-b";
assert.equal(scopedRegistry.resumePriorityCourse().id,"integrated-science-9","second learner uses own launch history");
currentLearner="synthetic-c";
assert.equal(scopedRegistry.resumePriorityCourse(),null,"new learner does not inherit unscoped legacy pins");
console.log("Grade 09 registry intelligent resume flow: PASS");

 // Exercise the actual Daily Lessons inline controller. Keep this deterministic:
 // synthetic courses, a minimal DOM and controlled asynchronous resolutions.
const script=[...daily.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)]
  .map(m=>m[1]).find(s=>s.includes("const registry=window.KhaemenesGrade09Courses;")&&s.includes("pinnedDailyGrid"));
assert.ok(script,"Daily Lessons controller found in the real page");
let checks=0;
function check(actual,expected,label){assert.equal(actual,expected,label);checks++}
const origin="https://vervenveda.com";
const location=new URL(origin+"/Khaemenes_High.github.io/grades/grade-09/student-profile/daily-lessons/");
const courses=["pre-algebra","english-9","integrated-science-9"].map((id,i)=>({id,title:id,short:id,subject:"Subject",className:"ela",home:"/course/"+id+"/",next:"/course/"+id+"/lesson-"+(i+1)}));
function boot({pins=courses.map(c=>c.id),priority="integrated-science-9",resolver}={}){
 let selected=[...pins],preferred=priority,owner="synthetic-a",calls=[],events=new Map();
 const storage=new MemoryStorage();
 const nodes=new Map();
 function node(id){
   if(!nodes.has(id)){
     const listeners=new Map();let href="";
     nodes.set(id,{id,innerHTML:"",textContent:"",value:"",dataset:{},checked:false,hidden:false,
       get href(){return new URL(href||"#",location).href},set href(v){href=String(v)},
       addEventListener(name,fn){const list=listeners.get(name)||[];list.push(fn);listeners.set(name,list)},
       fire(name){const e={prevented:false,preventDefault(){this.prevented=true}};for(const fn of listeners.get(name)||[])fn(e);return e},
       listenerCount(name){return listeners.get(name)?.length||0},querySelectorAll(){return []}
     });
   }
   return nodes.get(id);
 }
 const primary=node("dailyPrimaryStart");primary.href="#dailyScheduleTitle";primary.textContent="Classes";
 node("dailyClassesJump").hidden=true;
 const document={getElementById:id=>id==="grade09TodayChecks"?null:node(id),querySelectorAll(){return []},querySelector:s=>node(s)};
 const getCourse=id=>courses.find(c=>c.id===id)||null;
 const defaultResolver=id=>{const c=getCourse(id);return Promise.resolve({url:c.next,actionLabel:"Continue "+id,detail:"Next instructional step"})};
 let resolve=resolver||defaultResolver;
 const registry={
   courses,getCourse,pinnedCourses:()=>selected.map(getCourse).filter(Boolean),
   resumePriorityCourse:()=>selected.includes(preferred)?getCourse(preferred):getCourse(selected[0]),
   isPinned:id=>selected.includes(id),isMathCourse:id=>id==="pre-algebra",mathPathway:()=>"pre-algebra",
   resolveContinueFor:id=>resolve(id),mentorFor:id=>"/mentor/"+id,recordLaunch:(...args)=>{calls.push(args);return true},
   togglePinned(){},shouldRefreshForStorageKey:key=>key==="refresh"
 };
 const window={KhaemenesGrade09Courses:registry,KhaemenesCourseEntryContract:{readAcademyProfile:()=>({learnerId:owner}),scopedKey:(base,p)=>base+":learner:"+p.learnerId},
   addEventListener(name,fn){const list=events.get(name)||[];list.push(fn);events.set(name,list)}};
 const ctx={window,document,location,localStorage:storage,Date,console};
 vm.runInNewContext(script,ctx,{filename:"daily-lessons inline controller"});
 return {primary,classes:node("dailyClassesJump"),node,calls,storage,
   refresh(name="khaemenes-course-pins-changed",event={}){for(const fn of events.get(name)||[])fn(event)},
   pins(ids,id){selected=[...ids];preferred=id;this.refresh()},
   resolver(fn){resolve=fn},owner(id){owner=id},
   get expected(){return getCourse(preferred)?.next}
 };
}
const flush=()=>new Promise(resolve=>setImmediate(resolve));
const route=(b,id)=>{check(b.primary.dataset.launchCourse,id,"primary priority");check(b.primary.href,origin+courses.find(c=>c.id===id).next,"primary uses resolved exact route");check(b.classes.hidden,false,"Classes jump retained")};
let dailyBoot=boot();
await flush();route(dailyBoot,"integrated-science-9");
check(dailyBoot.primary.listenerCount("click"),1,"hero click bound once");
dailyBoot.primary.fire("click");
check(dailyBoot.calls.length,1,"hero launch recorded once");
check(dailyBoot.calls[0][0],"integrated-science-9","recorded selected course");
check(dailyBoot.node('[data-check="open-first"]').checked,true,"daily checklist updates on launch");
dailyBoot.refresh("pageshow");dailyBoot.refresh();await flush();route(dailyBoot,"integrated-science-9");
dailyBoot.primary.fire("click");check(dailyBoot.calls.length,2,"refresh does not duplicate launch handlers");
dailyBoot.pins(["pre-algebra","english-9"],"pre-algebra");await flush();route(dailyBoot,"pre-algebra");
dailyBoot.pins([],"");await flush();
check(dailyBoot.primary.href,location.href+"#dailyScheduleTitle","no pins use schedule anchor");
check(dailyBoot.primary.textContent,"Classes","no pins use Classes label");
check(dailyBoot.primary.dataset.launchCourse,undefined,"no pins no launch metadata");
check(dailyBoot.classes.hidden,true,"no duplicate Classes link");
dailyBoot.primary.fire("click");check(dailyBoot.calls.length,2,"schedule jump is not a course launch");

// A slow old resolution must not overwrite a newer pin choice.
let release;const pending=new Promise(resolve=>release=resolve);
dailyBoot=boot({pins:["integrated-science-9"],resolver:id=>id==="integrated-science-9"?pending:Promise.resolve({url:courses.find(c=>c.id===id).next})});
check(dailyBoot.primary.textContent,"Classes","pending lookup leaves usable schedule");
dailyBoot.resolver(id=>Promise.resolve({url:courses.find(c=>c.id===id).next}));
dailyBoot.pins(["english-9"],"english-9");await flush();route(dailyBoot,"english-9");
release({url:courses[2].next});await flush();route(dailyBoot,"english-9");
dailyBoot.resolver(id=>Promise.reject(Error("Synthetic unavailable resolver")));
dailyBoot.refresh();await flush();
check(dailyBoot.primary.dataset.launchCourse,undefined,"unavailable route uses schedule fallback");
check(dailyBoot.primary.textContent,"Classes","unavailable route remains usable");
check(dailyBoot.node("pinnedDailyGrid").innerHTML.includes("english-9"),true,"pinned class remains accessible");

// A profile change invalidates old route metadata before launch.
dailyBoot=boot();await flush();route(dailyBoot,"integrated-science-9");
dailyBoot.owner("synthetic-b");
check(dailyBoot.primary.fire("click").prevented,true,"old learner's launch blocked");
check(dailyBoot.calls.length,0,"no launch recorded for changed learner");
check(dailyBoot.primary.dataset.launchCourse,undefined,"stale primary cleared");
check(dailyBoot.node("pinnedDailyGrid").innerHTML.includes("Reload Daily Lessons"),true,"learner-change reload notice");
console.log("PASS "+checks+" Daily Lessons routing, async refresh, launch tracking and learner-switch checks.");

