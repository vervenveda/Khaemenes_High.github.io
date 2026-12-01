(()=>{
"use strict";

const PIN_KEY="khaemenes-high-pinned-courses-v2";
const pinStore=window.KhaemenesHighCoursePins||null;
const MATH_PATHWAY_KEY="khaemenes-high-math-pathway-v1";
const PREALGEBRA_CONTINUE_KEY="khaemenes-grade09-last-open-v1";
const LAST_LAUNCH_KEY="khaemenes-grade09-course-launches-v1";
const A1_DIAGNOSTIC_RESULT_KEY="khaemenes-algebra1-diagnostic-result-v1";
const A1_WEEKLY_KEY="khaemenes-algebra1-weekly-mastery-v2";
const A1_MIDTERM_KEY="khaemenes-algebra1-midterm-result-v1";
const A1_FINAL_KEY="khaemenes-algebra1-final-result-v1";
function repositoryBasePath(){
  const path=String(location.pathname||"/").replace(/\/{2,}/g,"/");
  const marker="/grades/grade-09";
  const at=path.indexOf(marker);
  return at>=0 ? (path.slice(0,at+1)||"/") : "/";
}
const REPO_BASE=repositoryBasePath();
function repoPath(relative=""){
  return `${REPO_BASE}${String(relative).replace(/^\/+/,"")}`;
}
function normalizeLegacyRoute(value){
  if(typeof value!=="string")return value;
  const old="/Khaemenes_High.github.io/";
  return value.startsWith(old)?repoPath(value.slice(old.length)):value;
}
const A1_HOME=repoPath("courses/mathematics/algebra-1/");
const A1_DIAGNOSTIC=`${A1_HOME}diagnostic/`;
const MASTERY=80;
const MATH_IDS=Object.freeze(["pre-algebra","algebra-1"]);
const MATH_ID_SET=new Set(MATH_IDS);

const COURSES=Object.freeze([
  Object.freeze({
    id:"pre-algebra",
    title:"Pre-Algebra",
    subject:"Mathematics",
    short:"Pre-Algebra",
    className:"math",
    home:repoPath("courses/mathematics/pre-algebra/"),
    defaultContinue:repoPath("courses/mathematics/pre-algebra/"),
    prefix:repoPath("courses/mathematics/pre-algebra/"),
    mentorSubject:"mathematics",
    placementBased:true
  }),
  Object.freeze({
    id:"algebra-1",
    title:"Algebra I",
    subject:"Mathematics",
    short:"Algebra I",
    className:"math",
    home:A1_HOME,
    defaultContinue:A1_DIAGNOSTIC,
    prefix:A1_HOME,
    mentorSubject:"mathematics",
    placementBased:true
  }),
  Object.freeze({
    id:"english-9",
    title:"English 9",
    subject:"Language Arts",
    short:"English",
    className:"ela",
    home:repoPath("courses/language-arts/english-9/"),
    defaultContinue:repoPath("courses/language-arts/english-9/"),
    prefix:repoPath("courses/language-arts/english-9/"),
    mentorSubject:"language-arts"
  }),
  Object.freeze({
    id:"integrated-science-9",
    title:"Integrated Science 9",
    subject:"Science",
    short:"Science",
    className:"science",
    home:repoPath("courses/science/integrated-science-9/"),
    defaultContinue:repoPath("courses/science/integrated-science-9/"),
    prefix:repoPath("courses/science/integrated-science-9/"),
    mentorSubject:"science"
  }),
  Object.freeze({
    id:"global-studies-9",
    title:"Global Studies Honors",
    subject:"Social Studies",
    short:"Social Studies",
    className:"social",
    home:repoPath("courses/social-studies/grade-09/"),
    defaultContinue:repoPath("courses/social-studies/grade-09/"),
    prefix:repoPath("courses/social-studies/grade-09/"),
    mentorSubject:"social-studies"
  }),
  Object.freeze({
    id:"physical-education-9",title:"Physical Education 9",subject:"Physical Education",short:"PE",
    className:"science",home:repoPath("courses/physical-education/"),
    defaultContinue:repoPath("courses/physical-education/"),
    prefix:repoPath("courses/physical-education/"),mentorSubject:"physical-education"
  }),
  Object.freeze({
    id:"psychology-101",title:"Psychology 101",subject:"Psychology / Life Skills",short:"Psychology",
    className:"ela",home:repoPath("electives/grades/grade-09/psych-101/"),
    defaultContinue:repoPath("electives/grades/grade-09/psych-101/"),
    prefix:repoPath("electives/grades/grade-09/psych-101/"),mentorSubject:"general"
  }),
  Object.freeze({
    id:"elective-9",title:"Elective · Grade 09",subject:"Elective",short:"Elective",
    className:"ela",home:repoPath("courses/electives/"),
    defaultContinue:repoPath("courses/electives/"),
    prefix:repoPath("courses/electives/"),mentorSubject:"general"
  }),
  ...[
    ["spanish","Spanish"],["french","French"],["german","German"],
    ["mandarin","Mandarin Chinese"],["japanese","Japanese"],
    ["arabic","Arabic"],["russian","Russian"]
  ].map(([id,name])=>{
    const formal=!["arabic","russian"].includes(id);
    // French 101 is the canonical Grade 09 French doorway. Keeping this here
    // makes every Grade 09 surface (dashboard, seven-class profile, pins and
    // continuation) resolve to the same course entrance without bypassing the
    // lesson-level 80% mastery gates inside French 101.
    const returnTo=encodeURIComponent(`https://vervenveda.com${repoPath("grades/grade-09/student-profile/")}`);
    const source="khaemenes-high-grade09";
    const french101=`https://vervenveda.com/Khaemenes_Linguistics.github.io/apps/French_101_index.html?source=${source}&return=${returnTo}`;
    const yearOne=({"arabic":"arabic-1","russian":"russian-1"})[id]||null;
    const handoff=id==="french"
      ? french101
      : yearOne
        ? `https://vervenveda.com/Khaemenes_Linguistics.github.io/Halls/courses/${yearOne}/?source=${source}&return=${returnTo}`
        : `https://vervenveda.com/Khaemenes_Linguistics.github.io/Halls/index.html?language=${encodeURIComponent(id)}&course=hs1&source=${source}&return=${returnTo}`;
    return Object.freeze({
      id:"world-language-9-"+id,
      title:id==="french"?"French 101":(formal?name+" I":name+" I · Instructional Draft"),
      subject:"World Languages",
      short:name,
      className:"ela",
      home:handoff,
      defaultContinue:handoff,
      prefix:id==="french"?french101:yearOne?`https://vervenveda.com/Khaemenes_Linguistics.github.io/Halls/courses/${yearOne}/`:"https://vervenveda.com/Khaemenes_Linguistics.github.io/Halls/",
      mentorSubject:"language-arts",
      courseMode:formal?"formal":"instructional-draft"
    });
  })
]);
const PIN_ALIASES=Object.freeze({"science-9":"integrated-science-9","social-studies-9":"global-studies-9"});
const canonicalPin=id=>PIN_ALIASES[id]||id;

const COURSE_MAP=new Map(COURSES.map(course=>[course.id,course]));
const entryContract=window.KhaemenesCourseEntryContract||null;
function activeProfile(){
  try{return entryContract?.readAcademyProfile?.()||null}catch{return null}
}
const readJSON=(key,fallback)=>{
  try{
    const profile=activeProfile();
    if(profile&&entryContract?.scopedKey){
      const scoped=entryContract.scopedKey(key,profile);
      const scopedRaw=localStorage.getItem(scoped);
      if(scopedRaw!==null)return JSON.parse(scopedRaw);
      // An identified learner never inherits another browser user's legacy record.
      // Legacy unscoped data remains untouched for explicit migration or recovery.
      return fallback;
    }
    const raw=localStorage.getItem(key);
    return raw===null?fallback:JSON.parse(raw);
  }catch{return fallback}
};
const writeJSON=(key,value)=>{
  try{
    const profile=activeProfile();
    if(profile&&entryContract?.writeJSON){
      entryContract.writeJSON(key,value,profile);
      return true;
    }
    localStorage.setItem(key,JSON.stringify(value));
    return true;
  }catch{return false}
};
const numeric=value=>{if(value===null||value===undefined||value==="")return null;const n=Number(value);return Number.isFinite(n)?n:null};
const pad=n=>String(Number(n)).padStart(2,"0");
const lessonId=(u,l)=>`u${pad(u)}-l${pad(l)}`;
const a1DedicatedKey=n=>`khaemenes-algebra1-unit${pad(n)}-a3-v1`;
const a1SharedKey=n=>`khaemenes-algebra1-unit${pad(n)}-progress-v1`;

const A1_WEEK_LESSONS=Object.freeze({
  2:[[1,1],[1,2],[1,3]],3:[[1,4],[1,5],[1,6]],
  4:[[2,1],[2,2]],5:[[2,3],[2,4],[2,5]],6:[[2,6],[2,7]],
  7:[[3,1],[3,2]],8:[[3,3],[3,4],[3,5]],9:[[3,6],[3,7]],
  10:[[4,1],[4,2],[4,3]],11:[[4,4],[4,5],[4,6]],
  12:[[5,1],[5,2]],13:[[5,3],[5,4],[5,5]],14:[[5,6],[5,7]],
  15:[[6,1],[6,2]],16:[[6,3],[6,4]],17:[[6,5],[6,6]],18:[[6,7],[6,8]],
  19:[[7,1],[7,2],[7,3]],20:[[7,4],[7,5]],21:[[7,6],[7,7]],
  22:[[8,1],[8,2],[8,3]],23:[[8,4],[8,5],[8,6]],
  24:[[9,1],[9,2],[9,3]],25:[[9,4],[9,5]],26:[[9,6],[9,7]],
  27:[[10,1],[10,2]],28:[[10,3],[10,4]],29:[[10,5],[10,6]],30:[[10,7],[10,8]],
  31:[[11,1],[11,2],[11,3]],32:[[11,4],[11,5],[11,6]],
  33:[[12,1],[12,2],[12,3]],34:[[12,4],[12,5]],35:[[12,6],[12,7]],
  36:[[13,1],[13,2],[13,3],[13,4],[13,5]]
});
const A1_UNIT_END_WEEK=Object.freeze({1:3,2:6,3:9,4:11,5:14,6:18,7:21,8:23,9:26,10:30,11:32,12:35,13:36});
let a1UnitMapsPromise=null;

function allStoredPins(){return pinStore?.readPins()||readJSON(PIN_KEY,[])}
function rawPins(value=allStoredPins()){
  const source=Array.isArray(value)?value:[];
  const seen=new Set();
  return source.map(canonicalPin).filter(id=>COURSE_MAP.has(id)&&!seen.has(id)&&seen.add(id));
}
function saveSelectedPins(selected){
  const other=allStoredPins().filter(id=>!COURSE_MAP.has(canonicalPin(id)));
  const next=[...other,...selected];
  return pinStore?.writePins(next)??writeJSON(PIN_KEY,next);
}
function hasDiagnosticEvidence(){
  const result=readJSON(A1_DIAGNOSTIC_RESULT_KEY,null);
  const attempts=[...(Array.isArray(result?.attempt_history)?result.attempt_history:[]),result?.lastResult].filter(Boolean);
  // A learner-scoped, explicitly passed 36-item diagnostic is readiness
  // evidence only. Never infer a passing gate from a saved draft or a failed
  // attempt, and never silently import another browser user's unscoped record.
  return attempts.some(a=>a?.id==="KH-MATH-A1-DIAGNOSTIC"&&a?.total===36&&
    Number.isInteger(numeric(a.score))&&numeric(a.score)>=0&&numeric(a.score)<=36&&
    numeric(a.percent)!==null&&numeric(a.percent)>=MASTERY&&numeric(a.percent)<=100&&
    Math.abs(numeric(a.score)/36*100-numeric(a.percent))<0.2);
}
function a1UnitRecords(unit){return {dedicated:readJSON(a1DedicatedKey(unit),null),shared:readJSON(a1SharedKey(unit),null)}}
function a1LessonMastered(unit,lesson){
  const records=a1UnitRecords(unit),scores=[];
  const dedicated=numeric(records.dedicated?.best?.[`lesson-${Number(lesson)}`]);
  if(dedicated!==null)scores.push(dedicated);
  const id=lessonId(unit,lesson),shared=numeric(records.shared?.scores?.[id]);
  if(shared!==null)scores.push(shared);
  if(Array.isArray(records.shared?.completed)&&records.shared.completed.includes(id)&&shared===null)scores.push(MASTERY);
  return scores.some(score=>score>=MASTERY);
}
function a1UnitMastered(unit){
  const records=a1UnitRecords(unit),scores=[];
  const dedicated=numeric(records.dedicated?.best?.mastery);
  if(dedicated!==null)scores.push(dedicated);
  const shared=numeric(records.shared?.scores?.mastery);
  if(shared!==null)scores.push(shared);
  if(Array.isArray(records.shared?.completed)&&records.shared.completed.includes("mastery")&&shared===null)scores.push(MASTERY);
  return scores.some(score=>score>=MASTERY);
}
function a1WeekMastered(week){
  const store=readJSON(A1_WEEKLY_KEY,{weeks:{}}),record=store?.weeks?.[week]||store?.weeks?.[String(week)]||null,best=numeric(record?.best);
  return (best!==null&&best>=MASTERY)||(Array.isArray(record?.attempts)&&record.attempts.some(attempt=>attempt?.mastery_met===true));
}
function a1CumulativeMastered(key){
  const record=readJSON(key,null),attempts=Array.isArray(record?.attempt_history)?record.attempt_history:[];
  if(attempts.some(attempt=>attempt?.mastery===true&&!attempt?.legacy_selected_only&&attempt?.constructed_response?.review_complete===true))return true;
  return record?.mastery===true&&numeric(record?.bestOverallScore)>=MASTERY;
}
function hasAlgebraCourseEvidence(){
  for(let unit=1;unit<=13;unit++){
    const records=a1UnitRecords(unit);
    if(records.dedicated||records.shared)return true;
  }
  const weekly=readJSON(A1_WEEKLY_KEY,null);
  if(weekly&&weekly.weeks&&Object.keys(weekly.weeks).length)return true;
  return !!readJSON(A1_MIDTERM_KEY,null)||!!readJSON(A1_FINAL_KEY,null);
}
function hasPreAlgebraCourseEvidence(){
  const last=readJSON(PREALGEBRA_CONTINUE_KEY,null);
  return !!(last&&(last.course==="pre-algebra"||last.course==="prealgebra")&&last.url);
}
function explicitMathPathway(){const value=readJSON(MATH_PATHWAY_KEY,null);return MATH_ID_SET.has(value)?value:null}
function mathPathway(pinSource=rawPins()){
  const explicit=explicitMathPathway();
  if(explicit)return explicit;
  if(hasAlgebraCourseEvidence())return "algebra-1";
  if(hasPreAlgebraCourseEvidence())return "pre-algebra";
  if(hasDiagnosticEvidence())return "algebra-1";
  const mathPins=pinSource.filter(id=>MATH_ID_SET.has(id));
  return mathPins.length===1?mathPins[0]:null;
}
function normalizePins(value=allStoredPins()){
  const source=rawPins(value),mathPins=source.filter(id=>MATH_ID_SET.has(id));
  if(mathPins.length<2)return source;
  const chosen=mathPathway(source)||mathPins[0];
  return source.filter(id=>!MATH_ID_SET.has(id)||id===chosen);
}
function pinnedIds(){
  const source=allStoredPins(),original=rawPins(source),normalized=normalizePins(source);
  if(original.join("|")!==normalized.join("|")||source.some(id=>PIN_ALIASES[id])||
    normalized.some(id=>!source.includes(id)))saveSelectedPins(normalized);
  return normalized;
}
function pinnedCourses(){return pinnedIds().map(id=>COURSE_MAP.get(id)).filter(Boolean)}
function isPinned(id){return pinnedIds().includes(canonicalPin(id))}
function isMathCourse(id){return MATH_ID_SET.has(id)}
function setMathPathway(id,{pin=true}={}){
  if(!MATH_ID_SET.has(id))return false;
  if(!writeJSON(MATH_PATHWAY_KEY,id))return false;
  if(!pin)return true;
  const next=[id,...pinnedIds().filter(item=>!MATH_ID_SET.has(item))];
  return saveSelectedPins(next);
}
function setPinned(id,shouldPin){
  if(!COURSE_MAP.has(id))return false;
  if(shouldPin&&MATH_ID_SET.has(id))return setMathPathway(id,{pin:true});
  const current=pinnedIds().filter(item=>item!==id),next=shouldPin?[id,...current]:current;
  return saveSelectedPins(next);
}
function togglePinned(id){const next=!isPinned(id);return setPinned(id,next)?next:null}

function safeCourseURL(course,value){
  const normalized=normalizeLegacyRoute(value);
  if(typeof normalized!=="string")return course.defaultContinue;
  // Existing cross-repository language handoffs must retain their exact approved
  // prefix; never broaden acceptance to arbitrary external destinations.
  if(normalized.startsWith(course.prefix))return normalized;
  try{
    const target=new URL(normalized,location.origin);
    const base=new URL(course.prefix,location.origin);
    // FIRST_STEPS uses canonical absolute VNV URLs, while course.prefix is a
    // repository-relative path. Compare their parsed same-origin paths.
    if(base.origin===location.origin&&target.origin===base.origin&&
       target.pathname.startsWith(base.pathname)){
      return target.pathname+target.search+target.hash;
    }
  }catch{}
  return course.defaultContinue;
}
function genericContinue(course){
  // Science 9 publishes learner-owned readiness, week and mastery next steps.
  // Use that authoritative continuation when present rather than a historical
  // public-landing launch. Global Studies may provide the same course-scoped
  // continuation; never infer academic completion from a browser shortcut.
  if(["integrated-science-9","global-studies-9"].includes(course.id)){
    const learnerId=activeProfile()?.learnerId;
    let stream=null;
    try{if(learnerId)stream=window.KhaemenesLearningContinuation?.readLearner?.(learnerId)||null}catch{}
    const snapshot=Array.isArray(stream)?stream.find(x=>x?.courseId===course.id):null;
    if(snapshot?.nextHref){
      const approved=safeCourseURL(course,snapshot.nextHref);
      const raw=normalizeLegacyRoute(snapshot.nextHref);
      let valid=false;
      try{valid=new URL(raw,location.origin).href===new URL(approved,location.origin).href}catch{}
      if(valid){
        const paused=snapshot.status==="paused";
        const start=snapshot.courseId==="integrated-science-9"&&approved===course.home&&snapshot.status==="continue"
          ?repoPath("courses/science/integrated-science-9/units/unit-01/lessons/day-01.html")
          :approved;
        const url=paused?course.home:start===course.home
          ?window.KhaemenesHighEightClass?.FIRST_STEPS?.[course.id]||course.home:start;
        return {url,label:String(snapshot.nextTitle||course.title),hasSpecificLocation:url!==course.home,
          actionLabel:paused?"Recover Course Record":String(snapshot.nextLabel||"Continue "+course.short),
          detail:String(snapshot.summary||"Open the next required course-owned learning step.")};
      }
    }
  }
  const launches=readJSON(LAST_LAUNCH_KEY,{}),last=launches&&typeof launches==="object"?launches[course.id]:null;
  const first=window.KhaemenesHighEightClass?.FIRST_STEPS?.[course.id]||course.defaultContinue||course.home;
  const saved=safeCourseURL(course,last?.url||first);
  // A prior click on a public course landing is not an instructional
  // resume point. Preserve historical record data and open the approved
  // first step for English 9, Science 9, and Global Studies 9 instead.
  const learnerSubject=["english-9","integrated-science-9","global-studies-9"].includes(course.id);
  const validLast=learnerSubject&&saved===course.home?false:Boolean(last?.url);
  const url=learnerSubject&&saved===course.home?safeCourseURL(course,first):saved;
  const specific=validLast||url!==course.home;
  return {url,label:validLast&&last?.title?String(last.title):course.title,hasSpecificLocation:specific,actionLabel:validLast?`Continue ${course.short}`:`Begin ${course.short}`,detail:validLast?`Return to ${last.title?String(last.title):"your last class location"}.`:`${course.subject} · open the first required instructional step`};
}
function continueFor(id){
  const course=COURSE_MAP.get(id);
  if(!course)return null;
  if(id==="pre-algebra"){
    const last=readJSON(PREALGEBRA_CONTINUE_KEY,null);
    if(last&&(last.course==="pre-algebra"||last.course==="prealgebra")&&last.url){
      return {url:safeCourseURL(course,last.url),label:last.title?String(last.title):course.title,hasSpecificLocation:true,actionLabel:"Continue Pre-Algebra",detail:`Continue: ${last.title?String(last.title):"current Pre-Algebra lesson"}`};
    }
    const first=window.KhaemenesHighEightClass?.FIRST_STEPS?.["pre-algebra"]||course.home;
    return {url:first,label:course.title,hasSpecificLocation:first!==course.home,actionLabel:"Begin Pre-Algebra Readiness",detail:"Begin with the Pre-Algebra readiness pathway before Unit 01."};
  }
  if(id==="algebra-1"){
    if(!hasDiagnosticEvidence()&&!hasAlgebraCourseEvidence())return {url:A1_DIAGNOSTIC,label:"Algebra I Readiness Diagnostic",hasSpecificLocation:true,actionLabel:"Begin Algebra I Readiness",detail:"Week 1 readiness comes before Unit 01."};
    const launches=readJSON(LAST_LAUNCH_KEY,{}),last=launches&&typeof launches==="object"?launches[id]:null;
    if(last?.url&&last.url.startsWith(A1_HOME)&&!last.url.includes("/diagnostic/"))return {url:safeCourseURL(course,last.url),label:last.title?String(last.title):course.title,hasSpecificLocation:true,actionLabel:"Continue Algebra I",detail:`Return to ${last.title?String(last.title):"your last Algebra I location"}.`};
    // Never send a learner who has already demonstrated readiness back to
    // the diagnostic just because the course-map fetch has not completed.
    const first=`${A1_HOME}units/unit-01/lessons/lesson-01-algebraic-habits-notation-mathematical-argument.html`;
    return {url:first,label:course.title,hasSpecificLocation:true,actionLabel:"Begin Algebra I · Unit 01 Lesson 01",detail:"Readiness evidence is present. Open the first Algebra I learning-engine lesson."};
  }
  return genericContinue(course);
}

async function loadA1UnitMaps(){
  if(a1UnitMapsPromise)return a1UnitMapsPromise;
  a1UnitMapsPromise=Promise.all(Array.from({length:13},(_,index)=>{
    const unit=index+1,url=`${A1_HOME}units/unit-${pad(unit)}/unit-map.json`;
    const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),4000);
    return fetch(url,{credentials:"same-origin",signal:controller.signal}).then(response=>{if(!response.ok)throw new Error(`Unit ${unit} map ${response.status}`);return response.json()}).finally(()=>clearTimeout(timer));
  })).then(maps=>new Map(maps.map(map=>[Number(map?.unit?.number??map?.unit),map]).filter(([unit])=>Number.isFinite(unit)))).catch(()=>{a1UnitMapsPromise=null;return null});
  return a1UnitMapsPromise;
}
function lessonURLFromMap(map,lesson){
  const entry=Array.isArray(map?.lessons)?map.lessons.find(item=>Number(item.number)===Number(lesson)):null;
  const unit=Number(map?.unit?.number??map?.unit);
  return entry?.file&&Number.isFinite(unit)?`${A1_HOME}units/unit-${pad(unit)}/${entry.file}`:null;
}
function unitMasteryURLFromMap(map){const unit=Number(map?.unit?.number??map?.unit)||1;return map?.mastery?`${A1_HOME}units/unit-${pad(unit)}/${map.mastery}`:`${A1_HOME}units/unit-${pad(unit)}/`}
async function resolveAlgebraNext(){
  if(!hasDiagnosticEvidence()&&!hasAlgebraCourseEvidence())return continueFor("algebra-1");
  const maps=await loadA1UnitMaps();
  if(!maps)return continueFor("algebra-1");
  for(let week=2;week<=36;week++){
    const refs=A1_WEEK_LESSONS[week]||[];
    for(const [unit,lesson] of refs){
      if(!a1LessonMastered(unit,lesson)){
        const map=maps.get(unit),url=lessonURLFromMap(map,lesson)||`${A1_HOME}units/unit-${pad(unit)}/`;
        const title=map?.lessons?.find(item=>Number(item.number)===Number(lesson))?.title||`Unit ${pad(unit)} · Lesson ${pad(lesson)}`;
        return {url,label:title,hasSpecificLocation:true,actionLabel:`Continue Algebra I · Week ${week}`,detail:`Next required lesson: ${title}`};
      }
    }
    if(!a1WeekMastered(week))return {url:`${A1_HOME}assessments/weekly-mastery.html?week=${week}`,label:`Week ${week} Mastery`,hasSpecificLocation:true,actionLabel:`Take Week ${week} Mastery`,detail:`Week ${week} lessons are mastered. The weekly 80% check is next.`};
    const unit=refs[0]?.[0];
    if(unit&&A1_UNIT_END_WEEK[unit]===week&&!a1UnitMastered(unit)){
      const map=maps.get(unit);
      return {url:unitMasteryURLFromMap(map),label:`Unit ${pad(unit)} Mastery`,hasSpecificLocation:true,actionLabel:`Take Unit ${pad(unit)} Mastery`,detail:`Unit ${pad(unit)} lessons and weekly work are complete. The unit mastery check is next.`};
    }
    if(unit===6&&week===18&&!a1CumulativeMastered(A1_MIDTERM_KEY))return {url:`${A1_HOME}assessments/midterm-units-01-06.html`,label:"Algebra I Midterm",hasSpecificLocation:true,actionLabel:"Take Algebra I Midterm",detail:"Units 01–06 are complete. The reviewed cumulative Midterm is next."};
  }
  if(!a1CumulativeMastered(A1_FINAL_KEY))return {url:`${A1_HOME}assessments/final-exam-36-weeks.html`,label:"Algebra I Final",hasSpecificLocation:true,actionLabel:"Open Algebra I Final",detail:"The instructional pathway is complete. Open the cumulative Final requirements."};
  return {url:A1_HOME,label:"Algebra I",hasSpecificLocation:false,actionLabel:"Review Algebra I Record",detail:"All detected Algebra I mastery gates are complete. Open the course record and completion pathway."};
}
async function resolveContinueFor(id){return id==="algebra-1"?resolveAlgebraNext():continueFor(id)}

function resumePriorityCourse(){
  const pins=pinnedIds();
  if(!pins.length)return null;
  const launches=readJSON(LAST_LAUNCH_KEY,{});
  const recent=pins.map(id=>{
    const at=Date.parse(launches?.[id]?.at||"");
    return {id,at:Number.isFinite(at)?at:-1};
  }).filter(item=>item.at>=0).sort((a,b)=>b.at-a.at);
  if(recent.length)return COURSE_MAP.get(recent[0].id)||null;
  const math=mathPathway(pins);
  if(math&&pins.includes(math))return COURSE_MAP.get(math)||null;
  return COURSE_MAP.get(pins[0])||null;
}

function recordLaunch(id,url,title){
  const course=COURSE_MAP.get(id);
  if(!course)return false;
  const requested=url||course.home;
  const approved=safeCourseURL(course,requested);
  try{
    // Never replace a valid last lesson with a different course's URL or an
    // unapproved external address disguised as this course's continuation.
    if(new URL(normalizeLegacyRoute(requested),location.origin).href!==
       new URL(approved,location.origin).href)return false;
  }catch{return false}
  if(MATH_ID_SET.has(id))writeJSON(MATH_PATHWAY_KEY,id);
  const launches=readJSON(LAST_LAUNCH_KEY,{}),next=launches&&typeof launches==="object"?launches:{};
  next[id]={url:approved,title:title||course.title,at:new Date().toISOString()};
  return writeJSON(LAST_LAUNCH_KEY,next);
}
function mentorFor(id,source=location.pathname){
  const course=COURSE_MAP.get(id),params=new URLSearchParams({stage:"high",subject:course?.mentorSubject||"general",course:course?.id||"grade-09",source});
  return `${repoPath("mentor/")}?${params.toString()}`;
}
function getCourse(id){return COURSE_MAP.get(canonicalPin(id))||null}
function shouldRefreshForStorageKey(key){
  if(!key)return true;
  const bases=[PIN_KEY,MATH_PATHWAY_KEY,PREALGEBRA_CONTINUE_KEY,LAST_LAUNCH_KEY,A1_DIAGNOSTIC_RESULT_KEY,A1_WEEKLY_KEY,A1_MIDTERM_KEY,A1_FINAL_KEY];
  if(bases.some(base=>key===base||key.startsWith(`${base}:learner:`)))return true;
  return /^khaemenes-algebra1-unit\d{2}-(?:a3|progress)-v1(?::learner:.+)?$/.test(key);
}

window.KhaemenesGrade09Courses=Object.freeze({
  PIN_KEY,MATH_PATHWAY_KEY,PREALGEBRA_CONTINUE_KEY,LAST_LAUNCH_KEY,A1_DIAGNOSTIC_RESULT_KEY,A1_WEEKLY_KEY,A1_MIDTERM_KEY,A1_FINAL_KEY,
  get courses(){
    const pins=new Set(pinnedIds());
    const selected=pinStore?.readLanguageChoices()?.["9"]||null;
    return COURSES.filter(c=>["pre-algebra","algebra-1","english-9","integrated-science-9","global-studies-9","physical-education-9","psychology-101","elective-9","world-language-9-"+selected].includes(c.id)||pins.has(c.id));
  },
  getCourse,pinnedIds,pinnedCourses,isPinned,isMathCourse,setPinned,togglePinned,setMathPathway,mathPathway,continueFor,resolveContinueFor,resumePriorityCourse,recordLaunch,mentorFor,shouldRefreshForStorageKey
});
})();
