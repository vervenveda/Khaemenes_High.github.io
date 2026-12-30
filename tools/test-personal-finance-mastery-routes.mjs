import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import {fileURLToPath} from "node:url";
import path from "node:path";

const base=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"../courses/social-studies/grade-11/personal-finance");
const source=fs.readFileSync(path.join(base,"app.js"),"utf8");
const data=fs.readFileSync(path.join(base,"course-data.js"),"utf8");
const dataBox={window:{}};
vm.runInNewContext(data,dataBox);
const COURSE=dataBox.window.KHAEMENES_SOCIAL_STUDIES_DATA;
const OWNER="synthetic-academy-a";
const KEY=COURSE.metadata.storageKey+":academy:"+encodeURIComponent(OWNER);
let checks=0;
const check=(actual,expected,description)=>{assert.equal(actual,expected,description);checks++};
function student(id,mastered=0,midterm=0){
 const s={id,name:id,completedLessons:{},assignments:{},quizzes:{},exams:{midterm:{bestPercent:midterm}},journal:{},attendance:{}};
 for(const w of COURSE.weeks.slice(0,mastered)){
   s.completedLessons[w.week]=[true,true,true,true,true];
   for(const a of w.assignments)s.assignments[`${w.week}-${a.number}`]={submitted:true,text:"Synthetic evidence"};
   s.quizzes[w.week]={completed:true,bestPercent:80,shortResponse:"Synthetic constructed response"};
 }
 return s;
}
function boot(query,students=[],activeId=students[0]?.id??null,owner=OWNER){
 const initial={version:1,academyLearnerId:OWNER,activeId,students,settings:{theme:"dark",fontScale:100}};
 const bytes=JSON.stringify(initial),m=new Map([[KEY,bytes]]);
 const storage={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v))};
 let activeOwner=owner,location=new URL("https://example.test/course/"+query),writes=0;
 const nodes=new Map(),alerts=[],draws=[];
 function element(key){if(!nodes.has(key))nodes.set(key,{innerHTML:"",dataset:{},value:"",checked:false,classList:{toggle(){}},addEventListener(name,fn){this["on"+name]=fn},closest(){return null}});return nodes.get(key)}
 const lesson=element("lesson");lesson.dataset.index="0";
 const save=element("save"),submit=element("submit");
 const weekLink=element("weekLink");
 const doc={
   querySelector(sel){
     if(sel==="#submitQuiz"||sel==="#saveQuiz"||sel==="#quizShort")return element("#content").innerHTML.includes('id="weeklyQuiz"')?element(sel):null;
     if(sel.startsWith("input[name="))return {value:"0"};
     return element(sel);
   },
   querySelectorAll(sel){
     if(sel===".lessonCheck"&&element("#content").innerHTML.includes('class="lessonCheck"'))return [lesson];
     if(sel===".saveAssignment"&&element("#content").innerHTML.includes('class="saveAssignment"'))return [save];
     if(sel===".submitAssignment"&&element("#content").innerHTML.includes('submitAssignment'))return [submit];
     if(sel==="[data-week]")return [weekLink];
     return [];
   },
   documentElement:{style:{setProperty(){}},classList:{toggle(){}}},
   addEventListener(){},title:"Personal Finance"
 };
 const mc={getResponses(){return {}},saveResponse(){}};
 const adapter={open({storageKey,bank}){draws.push(storageKey);return {sessionId:"synthetic-session",questionIds:bank.map((q,i)=>String(i)),questions:bank.map((q,i)=>({...q,id:String(i)}))}},complete(){}};
 const window={KHAEMENES_SOCIAL_STUDIES_DATA:COURSE,KhaemenesCourseEntryContract:{readAcademyProfile:()=>activeOwner?{learnerId:activeOwner}:null},KhaemenesHighAssessmentAdapter:adapter,KhaeMonteCarloAssessment:mc};
 const localStorage={getItem:storage.getItem,setItem(k,v){writes++;storage.setItem(k,v)}};
 const ctx={window,document:doc,localStorage,URL,URLSearchParams,get location(){return location},history:{replaceState(_a,_b,href){location=new URL(href,location)}},alert:x=>alerts.push(x),confirm:()=>true,scrollTo(){},console:{error(){}}};
 vm.runInNewContext(source,ctx,{filename:"app.js"});
 return {get week(){return Number(location.searchParams.get("week"))},get url(){return location},get html(){return element("#content").innerHTML},get sidebar(){return element("#weekList").innerHTML},get writes(){return writes},get bytes(){return storage.getItem(KEY)},initial:bytes,element,alerts,draws,storage,
   switchStudent(id){const n=element("#studentSelect");n.value=id;n.onchange({target:n})},
   switchOwner(id){activeOwner=id},
   openWeek(n){weekLink.dataset.week=String(n);weekLink.onclick()},
   lesson,save,submit
 };
}
function assertWeek(b,n,label){
 check(b.week,n,label+" canonical URL");
 check(b.html.includes('<span class="pill">Week '+n+'</span>'),true,label+" rendered week");
 check(b.draws.every(k=>!k.endsWith(":weekly:"+ (n+1))),true,label+" no next-week assessment session");
}
let b=boot("?view=week&week=18&keep=yes#anchor",[student("new")]);
assertWeek(b,1,"direct future route");check(b.url.searchParams.get("keep"),"yes","retain other route parameters");check(b.url.hash,"#anchor","retain hash");check(b.writes,0,"opening does not write gradebook");check(b.bytes,b.initial,"gradebook bytes preserved");check(b.sidebar.includes('data-week="2" disabled'),true,"later week disabled");
for(const [route,n] of [["?view=week&week=NaN",1],["?view=week&week=2.5",1],["?view=week&week=-1",1],["?view=week&week=999",4],["?view=week",4],["?view=week&week=2",2]]){
 const x=boot(route,[student("partial",3)]);assertWeek(x,n,route);
}
for(const [midterm,n] of [[0,9],[79,9],[80,10],[100,10]]){
 const x=boot("?view=week&week=10",[student("nine",9,midterm)]);assertWeek(x,n,"midterm "+midterm);
}
b=boot("?view=week&week=18",[student("complete",18,80)]);assertWeek(b,18,"all weekly mastery");
for(const kind of ["lesson","assignment","response","quiz"]){
 const s=student("incomplete",3);
 if(kind==="lesson")s.completedLessons[2][0]=false;
 if(kind==="assignment")s.assignments["2-1"].text="";
 if(kind==="response")s.quizzes[2].shortResponse="";
 if(kind==="quiz")s.quizzes[2].bestPercent=79;
 assertWeek(boot("?view=week&week=4",[s]),2,"missing "+kind);
}
b=boot("?view=week&week=12",[],null,null);assertWeek(b,1,"guest");check(b.draws.length,0,"guest does not open assessment");check(b.writes,0,"guest doesn't write");
b=boot("?view=week&week=10",[student("advanced",9,80),student("beginner")]);assertWeek(b,10,"advanced learner");
const staleLesson=b.lesson.onchange,staleAssignment=b.save.onclick,staleQuiz=b.element("#saveQuiz").onclick;
b.switchStudent("beginner");assertWeek(b,1,"switch to beginner");
let after=b.bytes,writeCount=b.writes;b.lesson.checked=true;staleLesson();staleAssignment();staleQuiz();
check(b.bytes,after,"stale week handlers cannot modify new learner");check(b.writes,writeCount,"stale handlers do not save");
b.openWeek(18);assertWeek(b,1,"sidebar or scope future route");
b.lesson.checked=true;b.lesson.onchange();check(JSON.parse(b.bytes).students.find(s=>s.id==="beginner").completedLessons[1][0],true,"valid current learner lesson writes");
b.save.dataset.key="1-1";b.element('[data-assignment="1-1"]').value="Synthetic draft";b.save.onclick();
check(JSON.parse(b.bytes).students.find(s=>s.id==="beginner").assignments["1-1"].text,"Synthetic draft","valid current assignment is saved");
b.submit.dataset.key="1-1";b.submit.onclick();check(JSON.parse(b.bytes).students.find(s=>s.id==="beginner").assignments["1-1"].submitted,true,"valid current assignment submission");
b.element("#quizShort").value="Synthetic response draft";b.element("#saveQuiz").onclick();
check(JSON.parse(b.bytes).students.find(s=>s.id==="beginner").quizzes[1].shortResponseDraft,"Synthetic response draft","valid current quiz draft saved");
const draftBytes=b.bytes;b.save.dataset.key="18-1";b.save.onclick();check(b.bytes,draftBytes,"wrong-week assignment rejected");
b=boot("?view=week&week=2",[student("partial",1)]);
const before=b.bytes;b.switchOwner("synthetic-academy-b");b.lesson.checked=true;b.lesson.onchange();check(b.bytes,before,"Academy owner change denies old page save");check(b.writes,0,"owner change no writes");
b=boot("?view=week&week=2",[student("partial",1)]);b.storage.setItem(KEY,b.bytes+" ");const changed=b.bytes;b.lesson.checked=true;b.lesson.onchange();check(b.bytes,changed,"competing record preserved");check(b.writes,0,"competing tab denies save");
console.log("PASS "+checks+" Personal Finance mastery-route, learner-switch, stale-form and record-preservation checks.");
