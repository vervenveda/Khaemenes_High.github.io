import fs from "node:fs";
const root="courses/mathematics/pre-algebra/";
function exercise(source,unit,alias,mode,useAdapter){
 const id="l02",key="khaemenes-prealgebra-unit-progress-fixture";
 const prior={lessonNotes:{l01:"preserved",l02:"old"},lessonScores:{l02:80},lessonBestScores:{l02:80},lessonAttempts:{l02:[{percent:80}]},sectionChecks:{l02:{reading:true}},quickChecks:{l02:{0:true}},reflections:{l02:"reflection"},reviewedLessons:["l02"],completedLessons:["l02"],pathway:"Core"};
 let raw=JSON.stringify(prior),failure=false,checks=0,gate=0,writes=0;
 const field={value:"",addEventListener(){}},message={textContent:""},button={addEventListener(n,f){this[n]=f}},next={dataset:{},setAttribute(){},removeAttribute(){},addEventListener(){}};
 const nodes={"#notesMessage":message,"#saveNotes":button,"#nextLesson":next};if(alias)nodes["#"+alias]=field;
 const otherKeys=new Map();
 const store={getItem:k=>k===key?raw:otherKeys.get(k)??null,setItem(k,v){if(k!==key){otherKeys.set(k,v);return}writes++;if(failure&&mode==="denied")throw Error("denied");if(!(failure&&mode==="unverified"))raw=v}};
 const document={querySelector:s=>nodes[s]||null,querySelectorAll:()=>[],documentElement:{dataset:{}},addEventListener(){}};
 const window={LESSON_DATA:{id,questions:[],quick_checks:[]},UNIT_MAP_FALLBACK:{unit:{progress_key:key},lessons:[{id,file:"lessons/l02.html"}]},KhaemenesPreAlgebraLessonV2:{renderChecklist(){checks++},gateNext(){gate++}}};
 if(useAdapter)window.KhaemenesMathStorageAdapter={readJSON:()=>JSON.parse(raw),writeJSON(k,v){try{store.setItem(k,JSON.stringify(v));return {persisted:!(failure&&mode==="unverified"),verified:raw===JSON.stringify(v)}}catch{return {persisted:false,verified:false}}}};
 const tail=unit===1?"  init();":"render();queueMicrotask(()=>window.KhaemenesPreAlgebraLessonV2?.gateNext?.());";
 if(!source.includes(tail))throw Error("test seam absent");
 const instrumented=source.replace(tail,"window.fixture={renderNotes,saveNotes,saveAgain:"+(unit===1?"saveProgress":"save")+",bind:"+(unit===1?"bindEvents":"()=>{}")+"};");
 new Function("window","document","localStorage","matchMedia","console",instrumented)(window,document,store,()=>({matches:false}),{warn(){},error(){}});
 const t=window.fixture;t.bind();t.renderNotes();let count=0;const eq=(x,y,m)=>{if(JSON.stringify(x)!==JSON.stringify(y))throw Error(m+": "+JSON.stringify(x)+" != "+JSON.stringify(y));count++};
 if(!alias){const snapshot=raw,before=writes;button.click();eq(raw,snapshot,"no field no record change");eq(writes,before,"no field no write");return count}
 eq(field.value,"old","restore");const external=JSON.parse(raw);external.lessonNotes.l03="newer other note";external.reflections.l03="newer reflection";external.lessonBestScores.l03=95;raw=JSON.stringify(external);
 const snapshot=raw;field.value="  updated reasoning  ";failure=mode!=="success";button.click();
 eq(window.KhaemenesPreAlgebraPersistence.verified(),!failure,"verified flag");eq(checks>0,true,"checklist refreshed");eq(gate>0,true,"gate refreshed");
 if(failure){eq(raw,snapshot,"failed save unchanged");eq(field.value,"  updated reasoning  ","draft remains");eq(message.textContent.includes("could not be verified"),true,"warning");failure=false;button.click();eq(JSON.parse(raw).lessonNotes[id],"updated reasoning","retry");eq(window.KhaemenesPreAlgebraPersistence.verified(),true,"retry verified")}
 else{eq(JSON.parse(raw).lessonNotes[id],"updated reasoning","save");eq(message.textContent.includes("saved in this browser"),true,"success message")}
 const stored=JSON.parse(raw);eq(stored.lessonNotes.l01,"preserved","other note");eq(stored.lessonNotes.l03,"newer other note","newer note");eq(stored.reflections.l03,"newer reflection","newer evidence");eq(stored.lessonBestScores.l03,95,"newer score");eq(stored.lessonAttempts,prior.lessonAttempts,"attempts");eq(stored.quickChecks,prior.quickChecks,"quick evidence");eq(stored.sectionChecks,prior.sectionChecks,"section evidence");
 field.value="   ";button.click();eq(JSON.parse(raw).lessonNotes[id],"","clear note");eq(window.KhaemenesPreAlgebraPersistence.verified(),true,"clear verified");t.renderNotes();eq(field.value,"","restore cleared note");
 const other=JSON.parse(raw);other.lessonNotes.l04="subsequent note";raw=JSON.stringify(other);t.saveAgain();eq(JSON.parse(raw).lessonNotes.l04,"subsequent note","ordinary save preserves notes");return count;
}
let assertions=0,scenarios=0;
for(const [i,file] of ["units/unit-01/assets/lesson-engine-core.js","assets/prealgebra-lesson-engine-core-v2.js"].entries()){
 const source=fs.readFileSync(root+file,"utf8");
 for(const alias of ["guidedNotes","lessonNotes",null])for(const mode of alias?["success","denied","unverified"]:["success"])for(const adapter of [false,true]){assertions+=exercise(source,i+1,alias,mode,adapter);scenarios++;}
}
console.log("PREALGEBRA_GUIDED_NOTES="+assertions+" assertions / "+scenarios+" scenarios PASS");
