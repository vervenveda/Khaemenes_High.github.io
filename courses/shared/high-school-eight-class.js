/* Khaemenes Academy High School · eight-subject plan (9–12).
 * Declarative view shared by the High School front desk, students and family.
 * Pin authority remains KhaemenesHighCoursePins; grades, placement, lesson
 * mastery and course enrollment remain with their existing owners.
 * Idempotent, no storage writes, no external dependencies or account sharing.
 */
(()=>{
"use strict";
if(window.KhaemenesHighEightClass)return;
const SUBJECTS=Object.freeze([
 ["math","Mathematics"],
 ["science","Science"],
 ["languageArts","Language Arts"],
 ["socialStudies","Social Studies"],
 ["peHealth","PE / Health"],
 ["psychology","Psychology / Life Skills"],
 ["foreignLanguage","Foreign Language"],
 ["elective","Elective"]
]);
const COURSES=Object.freeze({
 "9":Object.freeze({
  science:"integrated-science-9",languageArts:"english-9",socialStudies:"global-studies-9",
  peHealth:"physical-education-9",psychology:"psychology-101",elective:"elective-9"
 }),
 "10":Object.freeze({
  math:"algebra-1",science:"biology-10",languageArts:"english-10",
  socialStudies:"social-studies-10",peHealth:"physical-education-10",
  psychology:"life-skills-10",foreignLanguage:"world-language-10",elective:"elective-10"
 }),
 "11":Object.freeze({
  math:"geometry",science:"chemistry-11",languageArts:"english-11",
  socialStudies:"social-studies-11",peHealth:"physical-education-11",
  psychology:"life-skills-11",foreignLanguage:"world-language-11",elective:"elective-11"
 }),
 "12":Object.freeze({
  math:"algebra-2",science:"physics-engineering-12",languageArts:"english-12",
  socialStudies:"social-studies-12",peHealth:"physical-education-12",
  psychology:"senior-capstone",foreignLanguage:"world-language-12",elective:"elective-12"
 })
});
const LANGS=Object.freeze(["spanish","french","german","mandarin","japanese","arabic","russian"]);
const FIRST_STEPS=Object.freeze({
 "pre-algebra":"https://vervenveda.com/Khaemenes_High.github.io/courses/mathematics/pre-algebra/diagnostic/",
 "algebra-1":"https://vervenveda.com/Khaemenes_High.github.io/courses/mathematics/algebra-1/diagnostic/",
 "geometry":"https://vervenveda.com/Khaemenes_High.github.io/courses/mathematics/geometry/diagnostic/",
 "algebra-2":"https://vervenveda.com/Khaemenes_High.github.io/courses/mathematics/algebra-2/diagnostic/",
 "english-9":"https://vervenveda.com/Khaemenes_High.github.io/courses/language-arts/english-9/weeks/week-01/day-01/",
 "english-10":"https://vervenveda.com/Khaemenes_High.github.io/courses/language-arts/english-10/weeks/week-01/monday/",
 "english-11":"https://vervenveda.com/Khaemenes_High.github.io/courses/language-arts/english-11/weeks/week-01/lessons/day-01.html",
 "english-12":"https://vervenveda.com/Khaemenes_High.github.io/courses/language-arts/english-12/weeks/week-01/lessons/day-01.html",
 "integrated-science-9":"https://vervenveda.com/Khaemenes_High.github.io/courses/science/integrated-science-9/diagnostic/readiness-diagnostic.html",
 "biology-10":"https://vervenveda.com/Khaemenes_High.github.io/courses/science/biology-10/weeks/week-01/lessons/day-01.html",
 "chemistry-11":"https://vervenveda.com/Khaemenes_High.github.io/courses/science/chemistry-11/weeks/week-01/lessons/day-01.html",
 "physics-engineering-12":"https://vervenveda.com/Khaemenes_High.github.io/courses/science/physics-engineering-12/weeks/week-01/lessons/day-01.html",
 "global-studies-9":"https://vervenveda.com/Khaemenes_High.github.io/courses/social-studies/grade-09/week-01/student-packet.html",
 "social-studies-10":"https://vervenveda.com/Khaemenes_High.github.io/courses/social-studies/grade-10/week-01/student-packet.html",
 "social-studies-11":"https://vervenveda.com/Khaemenes_High.github.io/courses/social-studies/grade-11/weeks/week-01/student-packet.html",
 "social-studies-12":"https://vervenveda.com/Khaemenes_High.github.io/courses/social-studies/grade-12/weeks/week-01/student-packet.html",
 "physical-education-9":"https://vervenveda.com/Khaemenes_High.github.io/courses/physical-education/?start=grade09-week01",
 "physical-education-10":"https://vervenveda.com/Khaemenes_High.github.io/courses/physical-education/?start=grade10-week01",
 "physical-education-11":"https://vervenveda.com/Khaemenes_High.github.io/courses/physical-education/?start=grade11-week01",
 "physical-education-12":"https://vervenveda.com/Khaemenes_High.github.io/courses/physical-education/grade-12.html",
 "senior-capstone":"https://vervenveda.com/Khaemenes_High.github.io/courses/capstone/senior-capstone/",
 "psychology-101":"https://vervenveda.com/Khaemenes_High.github.io/electives/grades/grade-09/psych-101/lessons/week-01/day-01.html"
});
function gradeOf(value){
 const grade=String(Number(value));
 return Object.prototype.hasOwnProperty.call(COURSES,grade)?grade:null;
}
function slots(grade,options={}){
 const key=gradeOf(grade);
 if(!key)return [];
 const base=COURSES[key];
 const math=key==="9"
  ? (["pre-algebra","algebra-1"].includes(options.mathId)?options.mathId:null)
  : (options.mathId&&["algebra-1","geometry","algebra-2"].includes(options.mathId)?options.mathId:base.math);
 const language=key==="9"
  ? (LANGS.includes(options.language)?`world-language-9-${options.language}`:null)
  : base.foreignLanguage;
 const electiveChoice=typeof options.electiveId==="string"&&window.KhaemenesHighCoursePins?.electiveStatus?.(options.electiveId)?.selectable===true
  ? options.electiveId:null;
 const pin=window.KhaemenesHighCoursePins;
 return SUBJECTS.map(([subject,label],index)=>{
  const id=subject==="math"?math:subject==="foreignLanguage"?language:subject==="elective"?(electiveChoice||base[subject]):base[subject];
  const meta=id?pin?.COURSE_META?.[id]:null;
  const displayLabel=key==="12"&&subject==="psychology"?"Senior Capstone":label;
  return Object.freeze({
   index:index+1,subject,label:displayLabel,id:id||null,
   title:meta?.title||(subject==="math"?"Choose mathematics pathway":subject==="foreignLanguage"?"Choose foreign language":label),
   href:meta?.href||null,
   firstStepHref:id?FIRST_STEPS[id]||meta?.href||null:null,
   pinAvailable:!!(id&&meta),
   resourceOnly:subject==="psychology"&&key!=="9"&&key!=="12",
   isElective:subject==="elective"
  });
 });
}
// Shared read-only selection policy for verified student schedule and records views.
// Upper-grade defaults remain catalogue pathways, not proof of enrollment or mastery.
function learnerSlots(grade,learnerId,records=[]){
 const key=gradeOf(grade),pin=window.KhaemenesHighCoursePins;
 if(!key||!learnerId||pin?.activeLearner?.()!==learnerId)return [];
 const language=pin.readLanguageChoices?.()?.[key]||null;
 const electiveId=pin.readElectiveChoices?.()?.[key]||null;
 const data=Array.isArray(records)?records.filter(r=>r?.learnerId===learnerId):[];
 let mathId=null;
 if(key==="9")mathId=window.KhaemenesGrade09Courses?.mathPathway?.()||null;
 if(key==="10")mathId=data.some(r=>r.courseId==="geometry")?"geometry":data.some(r=>r.courseId==="algebra-1")?"algebra-1":null;
 // Preserve the approved Academic Schedule policy for Grades 11 and 12.
 const items=slots(key,{mathId,language,electiveId});
 if(pin.activeLearner()!==learnerId)return [];
 return items.map(item=>key!=="9"&&item.subject==="foreignLanguage"&&LANGS.includes(language)
   ?Object.freeze({...item,title:language.charAt(0).toUpperCase()+language.slice(1)+" · Language Pathway"}):item);
}
// Records routes are explicit, source-inspected destinations, not inferred from course homes.
const RECORDS=Object.freeze({
 "pre-algebra":["courses/mathematics/pre-algebra/records/","Open Course Record"],
 "algebra-1":["courses/mathematics/algebra-1/records/","Open Course Record"],
 "geometry":["courses/mathematics/geometry/records/","Open Course Record"],
 "algebra-2":["courses/mathematics/algebra-2/records/","Open Course Record"],
 "english-9":["courses/language-arts/english-9/records/","Open Course Record"],
 "english-10":["courses/language-arts/english-10/records/","Open Course Record"],
 "english-11":["courses/language-arts/english-11/records/","Open Course Record"],
 "english-12":["courses/language-arts/english-12/records/","Open Course Record"],
 "integrated-science-9":["courses/science/integrated-science-9/science-evidence-portfolio.html","Open Evidence Portfolio"],
 "psychology-101":["electives/grades/grade-09/psych-101/progress/","Open Progress Center"]
});
function recordDestination(id){
 const entry=Object.prototype.hasOwnProperty.call(RECORDS,id)?RECORDS[id]:null;
 return entry?Object.freeze({href:"https://vervenveda.com/Khaemenes_High.github.io/"+entry[0],label:entry[1]}):null;
}
// Only course-owned HTTPS destinations, not arbitrary URLs from local snapshots.
// Cross-repository language choices use the catalogue/registry handoff instead.
function continuationDestination(slot,raw){
 if(!slot?.id||!slot.href||typeof raw!=="string"||!raw)return null;
 try{
  const base=new URL(slot.href),target=new URL(raw,base.origin);
  if(target.protocol!=="https:"||target.origin!==base.origin||target.username||target.password)return null;
  if(!base.pathname.startsWith("/Khaemenes_High.github.io/"))return null;
  if(/^physical-education-(9|10|11|12)$/.test(slot.id)){
   const g=slot.id.slice(-2).padStart(2,"0"),root="/Khaemenes_High.github.io/courses/physical-education/";
   if(target.pathname===root&&target.searchParams.get("start")?.match(new RegExp("^grade"+g+"-week(?:0[1-9]|[1-3][0-9]|4[0-2])$"))&&target.searchParams.size===1&&!target.hash)return target.href;
   if(target.pathname===root+"grade-"+g+".html"&&!target.search&&!target.hash)return target.href;
   return null;
  }
  if(/^elective-(9|10|11|12)$/.test(slot.id)||slot.resourceOnly)return null;
  if(!base.pathname.endsWith("/")||!target.pathname.startsWith(base.pathname))return null;
  if(/(?:^|\/)(?:teacher|answer[_-]?keys?|records|portfolio|progress)(?:\/|$)/i.test(target.pathname))return null;
  if(target.pathname===base.pathname&&!target.search&&!target.hash)return null;
  return target.href;
 }catch{return null}
}
// Read-only interpretation of published evidence. Legacy normalization can turn
// missing numeric inputs into zero; zero mastery and unsupported zero progress
// are therefore ambiguous until the publisher can distinguish missing values.
function selectedSnapshot(slot,learnerId,records){
 const ids=slot?.id?[/^english-(10|11|12)$/.test(slot.id)?"ela"+slot.id.slice(-2):null,slot.id].filter(Boolean):[];
 const matches=learnerId&&Array.isArray(records)?records.filter(r=>r?.learnerId===learnerId&&ids.includes(r.courseId)):[];
 const validDate=r=>typeof r?.updatedAt==="string"&&Number.isFinite(Date.parse(r.updatedAt))&&Date.parse(r.updatedAt)<=Date.now()+300000;
 const fresh=r=>validDate(r)&&r.stale!==true&&r.freshness!=="stale"&&r.freshness!=="unknown";
 const sorted=matches.slice().sort((a,b)=>(validDate(b)?Date.parse(b.updatedAt):-Infinity)-(validDate(a)?Date.parse(a.updatedAt):-Infinity));
 return sorted.find(fresh)||sorted.find(validDate)||sorted[0]||null;
}
function academicEvidence(slot,learnerId,records){
 const record=selectedSnapshot(slot,learnerId,records);
 const validDate=r=>typeof r?.updatedAt==="string"&&Number.isFinite(Date.parse(r.updatedAt))&&Date.parse(r.updatedAt)<=Date.now()+300000;
 const number=(v,min,max)=>typeof v==="number"&&Number.isFinite(v)&&v>=min&&v<=max?v:null;
 const timestamp=validDate(record)?record.updatedAt:null;
 const freshness=!record?"not reported":!timestamp||record.freshness==="unknown"?"unknown":record.stale===true||record.freshness==="stale"?"needs refresh":"current";
 const current=freshness==="current";
 const completed=number(record?.progress?.completed,0,100000),total=number(record?.progress?.total,1,100000);
 const explicit=record?.numericProvenance==="explicit-finite-v1";
 const counts=current&&Number.isInteger(completed)&&Number.isInteger(total)&&completed<=total&&(completed!==0||explicit);
 let percent=current?number(record?.progress?.percent,0,100):null;
 // Do not infer zero from an absent/zero denominator or inconsistent counts.
 if(percent===0&&(!explicit||(counts&&completed!==0)))percent=null;
 if(counts&&percent!==null&&Math.abs(percent-completed/total*100)>1)percent=null;
 let earned=0,possible=0,count=0;const used=new Set();
 if(current)for(const x of Array.isArray(record.assessments)?record.assessments:[]){
  if(!x||!["quiz","test"].includes(x.kind)||typeof x.id!=="string"||!x.id.trim()||used.has(x.id))continue;
  if(number(x.earned,0,Number.MAX_VALUE)===null||number(x.possible,Number.MIN_VALUE,Number.MAX_VALUE)===null||x.earned>x.possible)continue;
  if(!Number.isFinite(earned+x.earned)||!Number.isFinite(possible+x.possible))continue;
  used.add(x.id);earned+=x.earned;possible+=x.possible;count++;
 }
 const best=current?number(record.mastery?.best,explicit?0:Number.MIN_VALUE,100):null;
 const threshold=current?number(record.mastery?.threshold,Number.MIN_VALUE,100):null;
 const flag=v=>current&&typeof v==="boolean"?v:null;
 return Object.freeze({freshness,updatedAt:timestamp,percent,completed:counts?completed:null,total:counts?total:null,assessmentAverage:count?Math.round(earned/possible*1000)/10:null,assessmentCount:count,best,threshold,portfolio:flag(record?.evidence?.portfolioRecorded),transition:flag(record?.evidence?.transitionRecorded)});

}
function scheduleEvidence(slot,learnerId,records){
 const e=academicEvidence(slot,learnerId,records),snapshot=selectedSnapshot(slot,learnerId,records);
 const record=e.freshness==="current"?snapshot:null;
 const items=[],used=new Set();let earned=0,possible=0;
 for(const x of Array.isArray(record?.assessments)?record.assessments:[]){
  if(!x||!["quiz","test"].includes(x.kind)||typeof x.id!=="string"||!x.id.trim()||used.has(x.id)||!Number.isFinite(x.earned)||!Number.isFinite(x.possible)||x.earned<0||x.possible<=0||x.earned>x.possible||!Number.isFinite(earned+x.earned)||!Number.isFinite(possible+x.possible))continue;
  used.add(x.id);earned+=x.earned;possible+=x.possible;items.push({title:typeof x.title==="string"?x.title:x.id,earned:x.earned,possible:x.possible});
 }
 return {e,record,items,mastered:e.best!==null&&typeof record?.mastery?.mastered==="boolean"?record.mastery.mastered:null};
}
function evidenceLines(e){
 const pct=v=>v===null?"Not reported":v+"%";
 const flag=v=>v===null?"Not reported":v?"Recorded":"Reported not recorded";
 return [
  ["Record freshness",e.freshness],
  ["Published completion",pct(e.percent)],
  ["Completed / total",e.total===null?"Not reported":e.completed+" / "+e.total],
  ["Reported assessment average",e.assessmentAverage===null?"Not reported":pct(e.assessmentAverage)+" ("+e.assessmentCount+" graded items)"],
  ["Best published mastery",pct(e.best)],
  ["Published mastery threshold",pct(e.threshold)],
  ["Portfolio evidence",flag(e.portfolio)],
  ["Transition evidence",flag(e.transition)],
  ["Published at",e.updatedAt||"Not reported"]
 ];
}
// Report projection uses the same evidence interpreter as the screen, never raw
// continuation snapshots (which may contain stale values and unrelated metadata).
function reportRows(slots,learnerId,records){
 if(!learnerId||!Array.isArray(slots)||slots.length!==8)return null;
 return slots.map(slot=>Object.freeze({subject:slot.label,courseId:slot.id||null,title:slot.title,home:slot.href||null,record:academicEvidence(slot,learnerId,records)}));
}
function reportFingerprint(rows){return JSON.stringify(rows)}
const REPORT_NOTICE="Private local academic summary. Not an official transcript or independently authenticated grade. Missing or stale evidence is not a zero grade. Keep this report in a private location.";
function printReport(host,grade,learner,rows,createdAt){
 host.replaceChildren();
 const add=(parent,tag,value)=>{const n=document.createElement(tag);n.textContent=value;parent.append(n);return n};
 if(!learner||!rows){add(host,"p","No verified learner report is available.");return;}
 add(host,"h1","Khaemenes Academy — Course Records");
 add(host,"p","Grade "+grade+" · "+(learner.nickname||"Learner"));
 add(host,"p","Report generated: "+createdAt);
 add(host,"p",REPORT_NOTICE);
 for(const row of rows){
  const section=document.createElement("section");host.append(section);
  add(section,"h2",row.subject+" — "+row.title);
  for(const [label,value] of evidenceLines(row.record))add(section,"p",label+": "+value);
 }
}
function summary(grade,pinned=[],options={}){
 const list=slots(grade,options);
 const pins=new Set(Array.isArray(pinned)?pinned:[]);
 return Object.freeze({
  grade:gradeOf(grade),total:list.length,
  count:list.filter(s=>s.id&&pins.has(s.id)).length,
  items:Object.freeze(list.map(s=>Object.freeze({...s,pinned:!!s.id&&pins.has(s.id)})))
 });
}
window.KhaemenesHighEightClass=Object.freeze({
 version:2,subjects:SUBJECTS,FIRST_STEPS,gradeOf,slots,learnerSlots,recordDestination,continuationDestination,selectedSnapshot,academicEvidence,scheduleEvidence,evidenceLines,reportRows,reportFingerprint,printReport,REPORT_NOTICE,summary
});
})();