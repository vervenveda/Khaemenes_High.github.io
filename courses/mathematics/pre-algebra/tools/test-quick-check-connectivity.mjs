import fs from "node:fs";
function exercise(source,unit,mode,adapter){
 const key="fixture-progress",id="l02",prior={pathway:"Core",lessonScores:{l02:80},lessonBestScores:{l02:80},lessonAttempts:{l02:[{percent:80}]},reviewedLessons:["l02"],completedLessons:["l02"],lessonNotes:{l02:"note"},reflections:{l02:"reflection"},sectionChecks:{l02:{reading:true}},quickChecks:{l01:{0:true},l02:{1:true}}};
 let raw=JSON.stringify(prior),failure=false,writes=0,checks=0,gates=0,selected=null,count=0;
 const other=new Map(),store={getItem:k=>k===key?raw:other.get(k)??null,setItem(k,v){if(k!==key){other.set(k,v);return}writes++;if(failure&&mode==="denied")throw Error("denied");if(!(failure&&mode==="noop"))raw=v}};
 const host={innerHTML:"",textContent:"",childElementCount:0,addEventListener(n,f){this[n]=f}},feedback={hidden:true,className:"",textContent:""},next={dataset:{},setAttribute(){},removeAttribute(){},addEventListener(){}};
 const nodes={"#quickCheckList":host,"#quick-feedback-0":feedback,"#nextLesson":next};
 const doc={querySelector:s=>s==='input[name="quick0"]:checked'?selected:nodes[s]||null,querySelectorAll:()=>[],documentElement:{dataset:{}},addEventListener(){}};
 const lesson={id,questions:[],quick_checks:[{prompt:"<script>literal</script>",options:["one","two","three"],answer:1,explanation:"Reason"},{prompt:"Other",options:["a","b"],answer:0,explanation:"Other reason"}]};
 const win={LESSON_DATA:lesson,UNIT_MAP_FALLBACK:{unit:{progress_key:key},lessons:[{id,file:"lessons/l02.html"}]},KhaemenesPreAlgebraLessonV2:{renderChecklist(){checks++},gateNext(){gates++}}};
 if(adapter)win.KhaemenesMathStorageAdapter={readJSON:()=>JSON.parse(raw),writeJSON(k,v){try{store.setItem(k,JSON.stringify(v));return {persisted:!(failure&&mode==="noop"),verified:raw===JSON.stringify(v)}}catch{return {persisted:false,verified:false}}}};
 const tail=unit===1?"  init();":"render();queueMicrotask(()=>window.KhaemenesPreAlgebraLessonV2?.gateNext?.());";
 if(!source.includes(tail))throw Error("missing seam");
 const instrumented=source.replace(tail,"window.fixture={renderQuickChecks,checkQuick,saveAgain:"+(unit===1?"saveProgress":"save")+",bind:"+(unit===1?"bindEvents":"()=>{}")+"};");
 new Function("window","document","localStorage","matchMedia","console",instrumented)(win,doc,store,()=>({matches:false}),{warn(){},error(){}});
 const eq=(x,y,m)=>{if(JSON.stringify(x)!==JSON.stringify(y))throw Error(m+": "+JSON.stringify(x)+" != "+JSON.stringify(y));count++};
 const t=win.fixture;t.bind();t.renderQuickChecks();
 eq((host.innerHTML.match(/data-quick-check=/g)||[]).length,2,"two checks");eq(host.innerHTML.includes("&lt;script&gt;"),true,"escaped prompt");eq(host.innerHTML.includes('name="quick0"'),true,"separate radio namespace");eq(host.innerHTML.includes('value="1"'),true,"original answer index");
 const click=()=>host.click({target:{closest:()=>({dataset:{check:"0"}})}});
 let snapshot=raw,writeCount=writes;click();eq(raw,snapshot,"blank preserves evidence");eq(writes,writeCount,"blank no write");eq(feedback.textContent,"Choose an answer first.","blank feedback");
 selected={value:"999"};click();eq(raw,snapshot,"invalid selection no write");eq(writes,writeCount,"invalid write count");
 const external=JSON.parse(raw);external.lessonNotes.l03="newer note";external.lessonBestScores.l03=95;external.quickChecks.l03={0:true};raw=JSON.stringify(external);
 selected={value:"1"};failure=mode!=="ok";snapshot=raw;writeCount=writes;click();
 eq(writes,writeCount+1,"single evidence write");eq(win.KhaemenesPreAlgebraPersistence.verified(),!failure,"verification flag");eq(checks>0,true,"checklist refresh");eq(gates>0,true,"navigation refresh");
 if(failure){eq(raw,snapshot,"failed persistence unchanged");eq(feedback.textContent.includes("could not be verified"),true,"failure warning");failure=false;click();eq(win.KhaemenesPreAlgebraPersistence.verified(),true,"retry verified")}
 let record=JSON.parse(raw);eq(record.quickChecks.l02[0],true,"correct evidence");eq(record.quickChecks.l02[1],true,"other check preserved");eq(record.quickChecks.l01[0],true,"other lesson preserved");eq(record.quickChecks.l03[0],true,"newer check preserved");eq(record.lessonNotes.l03,"newer note","newer note preserved");eq(record.lessonBestScores.l03,95,"newer score preserved");eq(record.lessonAttempts,prior.lessonAttempts,"attempts preserved");eq(record.lessonScores,prior.lessonScores,"scored practice unchanged");
 selected=null;snapshot=raw;click();eq(raw,snapshot,"blank does not erase correct");
 selected={value:"0"};click();eq(JSON.parse(raw).quickChecks.l02[0],false,"wrong answer existing policy");eq(feedback.textContent.startsWith("Try again."),true,"wrong feedback");
 selected={value:"1"};click();eq(JSON.parse(raw).quickChecks.l02[0],true,"correction");
 const newer=JSON.parse(raw);newer.quickChecks.l04={0:true};raw=JSON.stringify(newer);t.saveAgain();eq(JSON.parse(raw).quickChecks.l04[0],true,"ordinary save preserves newer check");
 return count;
}
let assertions=0,scenarios=0;
for(const [i,file] of ["units/unit-01/assets/lesson-engine-core.js","assets/prealgebra-lesson-engine-core-v2.js"].entries()){
 const source=fs.readFileSync("courses/mathematics/pre-algebra/"+file,"utf8");
 for(const mode of ["ok","denied","noop"])for(const adapter of [false,true]){assertions+=exercise(source,i+1,mode,adapter);scenarios++;}
}
const shell=fs.readFileSync("courses/mathematics/pre-algebra/assets/prealgebra-math-lesson-v2-adapter.js","utf8");
if(shell.includes("observeQuickChecks"))throw Error("duplicate quick-check writer");
console.log("PREALGEBRA_QUICK_CHECK="+assertions+" assertions / "+scenarios+" scenarios PASS");
