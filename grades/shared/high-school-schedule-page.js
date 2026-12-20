/* Dedicated Schedule landing page. Read-only evidence; only canonical pin controls write. */
(()=>{"use strict";
const root=document.getElementById("scheduleApp");if(!root)return;
const grade=String(document.body.dataset.grade||"").padStart(2,"0");
const catalog=window.KhaemenesHighEightClass,pins=window.KhaemenesHighCoursePins,continuation=window.KhaemenesLearningContinuation;
const gradeCtx=window.KhaemenesHighProfileGradeContext;
const profile=window.KhaemenesStudentProfileV2,contract=window.KhaemenesCourseEntryContract;
const g9=window.KhaemenesGrade09Courses;
const pathBase="https://vervenveda.com/Khaemenes_High.github.io/grades/grade-"+grade+"/student-profile/";
const languageDirectory="https://vervenveda.com/Khaemenes_Linguistics.github.io/Halls/high-school-language-directory/?grade="+grade;
const electiveDirectory="https://vervenveda.com/Khaemenes_High.github.io/courses/electives/";
const healthWellnessByGrade=Object.freeze({
 "09":"https://vervenveda.com/medicament-hub.github.io/academy/high-school-health/courses/health-wellness/grade-09/",
 "10":"https://vervenveda.com/medicament-hub.github.io/academy/high-school-health/courses/health-wellness/grade-10/",
 "11":"https://vervenveda.com/medicament-hub.github.io/academy/high-school-health/courses/health-wellness/grade-11/",
 "12":"https://vervenveda.com/medicament-hub.github.io/academy/high-school-health/courses/health-wellness/grade-12/"
});
const mathOptionsByGrade=Object.freeze({
 "09":["pre-algebra","algebra-1"],
 "10":["algebra-1","geometry"],
 "11":["geometry","algebra-2"],
 "12":["algebra-2"]
});
function gradeCourseOptions(row){
 const subject=row?.slot,id=row?.id;
 if(subject==="math"){
  return (mathOptionsByGrade[grade]||[]).map(courseId=>{
   const meta=pins?.COURSE_META?.[courseId];
   return meta?{title:meta.title,detail:meta.subtitle,url:meta.href,note:"Mathematics placement/readiness remains course-owned."}:null;
  }).filter(Boolean);
 }
 if(subject==="foreignLanguage")return [{title:"World Language Pathways",detail:"Choose from the Academy's approved language pathways. Upper-grade level placement is not inferred from grade alone.",url:languageDirectory,note:"Language choice does not award placement, grade, or credit."}];
 if(subject==="elective")return [{title:"Elective Directory",detail:"Browse available and developing elective pathways. Only production-approved selectable electives may be saved.",url:electiveDirectory,note:"The elective catalog remains the selection authority."}];
 if(subject==="peHealth"){
  const options=[];
  const pe=id&&pins?.COURSE_META?.[id];
  if(pe)options.push({title:pe.title,detail:pe.subtitle,url:pe.href,note:"Physical Education course pathway."});
  const health=healthWellnessByGrade[grade];
  if(health)options.push({title:"Health & Wellness "+Number(grade),detail:"Grade "+Number(grade)+" mastery-based Health & Wellness pathway.",url:health,note:"Health & Wellness uses its own ≥80% mastery authority."});
  return options;
 }
 const meta=id&&pins?.COURSE_META?.[id];
 return meta?[{title:meta.title,detail:meta.subtitle,url:meta.href,note:"This is the canonical Grade "+Number(grade)+" course for this subject slot."}]:[];
}
const $=id=>document.getElementById(id);
const valid=n=>typeof n==="number"&&Number.isFinite(n)&&n>=0&&n<=100;
const fmt=n=>Number.isInteger(n)?String(n):n.toFixed(1);
function student(){
 const ctx=gradeCtx?.active?.();
 const a=profile?.activeLearner?.()?.learnerId;
 const c=contract?.readAcademyProfile?.()?.learnerId;
 if(!ctx||ctx.grade!==grade||!a||!c||String(a)!==String(c)||String(a)!==String(ctx.learnerId))return null;
 return String(a);
}
function slots(){
 const id=student();
 return id?catalog?.learnerSlots?.(grade,id,records(id))||[]:[];
}
const alias=id=>/^english-(10|11|12)$/.test(id||"")?[id,"ela"+id.slice(-2)]:id?[id]:[];
function records(id){try{return (continuation?.readLearner?.(id)||[]).filter(r=>r?.learnerId===id&&r?.courseId)}catch{return []}}
function latestFor(data,courseId){
 const matches=data.filter(r=>alias(courseId).includes(r.courseId));
 return matches.find(r=>!r.stale)||null;
}
function average(record){
 let earned=0,possible=0,count=0;const used=new Set();
 for(const a of Array.isArray(record?.assessments)?record.assessments:[]){
  if(!a||!["quiz","test"].includes(a.kind)||typeof a.id!=="string"||used.has(a.id))continue;
  if(!Number.isFinite(a.earned)||!Number.isFinite(a.possible)||a.earned<0||a.possible<=0||a.earned>a.possible)continue;
  used.add(a.id);earned+=a.earned;possible+=a.possible;count++;
 }
 return {percent:possible?Math.round(earned/possible*1000)/10:null,count};
}
function safeDestination(url,item){
 if(typeof url!=="string"||!url)return null;
 try{
  const dest=new URL(url,location.href);
  if(dest.protocol!=="https:"||dest.hostname!=="vervenveda.com")return null;
  if(item.id&&/^(pre-algebra|algebra-1|geometry|algebra-2|english-\d+|integrated-science-9|biology-10|chemistry-11|physics-engineering-12|global-studies-9|social-studies-\d+)$/.test(item.id)){
   const home=pins.COURSE_META[item.id]?.href;
   if(home){const base=new URL(home);if(dest.origin!==base.origin||!dest.pathname.startsWith(base.pathname))return null;}
  }
  return dest.href;
 }catch{return null}
}
function instructionalRoute(item,record){
 // Upper-grade world-language enrollment remains a selection doorway. A
 // grade alone never implies French 102 or Spanish 102 placement.
 if(item.subject==="foreignLanguage"&&grade!=="09")
  return Promise.resolve({url:languageDirectory,label:"Choose Language",
   detail:"Explore seven language pathways and choose the appropriate level or available lessons."});
 if(!item.id)return null;
 const first=catalog.FIRST_STEPS?.[item.id]||null;
 const home=item.href||null;
 let selected=null;
 if(grade==="09"&&g9?.resolveContinueFor){
  // Grade 09 registry resolves placement, gates and next instructional step.
  return Promise.resolve(g9.resolveContinueFor(item.id)).then(next=>{
   const proposed=safeDestination(next?.url,item);
   const toPath=value=>{try{return new URL(value).pathname.replace(new RegExp("/+$"),"/")}catch{return null}};
   const wasOverview=proposed&&home&&toPath(proposed)===toPath(home)&&next?.hasSpecificLocation!==true;
   const url=(wasOverview?safeDestination(first,item):proposed)||safeDestination(first,item)||safeDestination(home,item);
   return {url,detail:next?.detail||record?.nextTitle||"Select the next learning step.",label:labelFor(url,item),kind:next?.actionLabel||""};
  }).catch(()=>({url:safeDestination(first,item)||safeDestination(home,item),detail:"Open the required step.",label:labelFor(first||home,item)}));
 }
 if(record&&!record.stale&&record.status!=="paused")selected=record.nextHref;
 if(record?.status==="paused")selected=home;
 let url=safeDestination(selected,item)||safeDestination(first,item)||safeDestination(home,item);
 if(url&&record?.status!=="paused"){
  try{
   const target=new URL(url),course=new URL(home||first||url);
   const week=target.pathname.match(new RegExp("/weeks/week-([0-9]{2})/?$"));
   const quiz=record?.status==="mastery"||record?.status==="corrections";
   if(week){
    if(/^english-(10|11|12)$/.test(item.id)){
     if(quiz)url=target.href.split("#")[0]+"#quiz";
     else if(week[1]==="01")url=new URL("weeks/week-01/"+(item.id==="english-10"?"monday/":"lessons/day-01.html"),course).href;
     else url=target.href.split("#")[0]+"#monday";
    }else if(!quiz&&/^(biology-10|chemistry-11|physics-engineering-12)$/.test(item.id))
     url=new URL("weeks/week-"+week[1]+"/lessons/day-01.html",course).href;
    else if(!quiz&&/^social-studies-(10|11|12)$/.test(item.id))
     url=new URL("weeks/week-"+week[1]+"/student-packet.html",course).href;
   }
  }catch{}
 }
 url=safeDestination(url,item);
 return Promise.resolve({url,detail:record?.nextTitle||record?.summary||"Ready for your next step.",label:labelFor(url,item)});
}
function labelFor(url,item){
 if(!url)return "Choose Course";
 const home=item.href;
 try{if(home&&new URL(url).pathname.replace(/\/+$/,"/")===new URL(home).pathname.replace(/\/+$/,"/"))return "Course Options"}catch{}
 return "Class";
}
function element(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=String(text);return n}
function metric(card,title,value,colorClass,note){
 const group=element("div","metric");
 const head=element("div","metric-head");head.append(element("span","",title),element("span","",valid(value)?fmt(value)+"%":"Not yet reported"));
 const bar=element("div","metric-track");bar.setAttribute("role","progressbar");bar.setAttribute("aria-label",title);
 if(valid(value)){bar.setAttribute("aria-valuenow",String(value));bar.setAttribute("aria-valuemin","0");bar.setAttribute("aria-valuemax","100");}
 else bar.setAttribute("aria-valuetext","Not yet reported");
 const fill=element("div","metric-fill "+(colorClass||""));fill.style.width=(valid(value)?value:0)+"%";bar.append(fill);
 group.append(head,bar);if(note)group.append(element("div","metric-note",note));card.append(group);
}
// Source-owned Algebra I readiness review: no unscoped reads or academic writes.
function grade09ReadinessStatus(id){
 if(grade!=="09"||!id)return null;
 try{
  const person=contract?.readAcademyProfile?.();
  if(person?.learnerId!==id)return null;
  const result=contract?.readJSON?.("khaemenes-algebra1-diagnostic-result-v1",null,person);
  if(!result||result.assessment_id!=="KH-MATH-A1-DIAGNOSTIC"||
    (result.attribution?.learnerId&&result.attribution.learnerId!==id))return null;
  const validAttempt=a=>a?.id==="KH-MATH-A1-DIAGNOSTIC"&&a.total===36&&
    Number.isInteger(a.score)&&a.score>=0&&a.score<=36&&
    Number.isFinite(a.percent)&&Math.abs(a.percent-a.score*100/36)<0.2&&
    typeof a.submitted==="string"&&Number.isFinite(Date.parse(a.submitted));
  const all=Array.isArray(result.attempt_history)?result.attempt_history:[];
  const valid=all.filter(validAttempt);
  if(!valid.length&&validAttempt(result.lastResult))valid.push(result.lastResult);
  if(!valid.length)return null;
  return Object.freeze({best:Math.max(...valid.map(a=>a.score)),count:valid.length});
 }catch{return null;}
}
function updateGrade09Readiness(id){
 const panel=$("grade09ReadinessReview"),message=$("grade09ReadinessMessage");
 if(!panel||!message)return;
 if(!id){panel.hidden=true;message.textContent="";return;}
 const evidence=grade09ReadinessStatus(id);
 message.textContent=evidence
  ?"A learner-scoped Algebra I readiness attempt is saved on this device (best recorded score: "+evidence.best+"/36). Review its date and provenance in Student Portfolio. This is not a certified course grade or cloud record."
  :"No learner-linked Algebra I readiness attempt was found in the canonical browser records. Student Portfolio can review a separately saved result and offer explicit learner confirmation if eligible. Do not retake an assessment just to repair its link.";
 panel.hidden=false;
}
const reviewed=["09","10","11","12"].includes(grade)&&document.body.hasAttribute("data-grade09-schedule-review");
const academic=reviewed&&document.body.hasAttribute("data-academic-dashboard");
let dialogRows=[],dialogOwner=null,dialogTrigger=null,academicReady=false;
const dialog=$("scheduleInformationDialog");
function showAcademicDialog(key,trigger,courseId=null){
 if(!academic||!dialog)return;
 const titles={timeline:"Academic Timeline",performance:"Academic Performance",responsibilities:"Academic Responsibilities",records:"Academic Records",options:"Course Options",pins:"My Class Pins",course:"Class Details"};
 $("scheduleDialogTitle").textContent=titles[key]||"Academic Information";
 const body=$("scheduleDialogBody");body.replaceChildren();
 const add=(parent,copy)=>parent.append(element("p","",copy));
 const linkTo=(parent,label,url)=>{const a=element("a","schedule-btn",label);a.href=url;parent.append(a);return a;};
 if(key==="timeline")add(body,"36-week core curriculum with up to 42 weeks for flexible completion. Elective and preparation lengths vary by course. An academic start date is not yet available; course percentages are not elapsed weeks.");
 if(key==="performance")add(body,"Reported completion, quiz/test averages and course-reported mastery are separate measures. No official grade or credit is inferred.");
 if(key==="responsibilities")add(body,"These are current course-published next steps, not a complete list of due assignments. Unreported deadlines are unknown.");
 if(key==="records")add(body,"Course snapshots and portfolio indicators are local learning evidence, not certified transcripts or awarded credits.");
 if(key==="options")add(body,"Grade "+Number(grade)+" course options are shown from approved Academy pathways. Opening an option does not by itself change placement, enrollment, mastery, grades, or credit.");
 if(key==="pins")add(body,"Pinned classes are learner preferences for navigation. Pins do not award enrollment, mastery, grades, or credit.");
 const active=student();
 if(!active||active!==dialogOwner){add(body,"Select your registered Grade "+Number(grade)+" learner before viewing private academic evidence.");linkTo(body,"Select My Learner","https://vervenveda.com/Khaemenes_Academy.github.io/family/");}
 else if(!academicReady){add(body,"Course evidence is still loading. Reopen this card after the overview finishes.");}
 else{
  const rows=courseId===null?dialogRows:dialogRows.filter(x=>x.slot===courseId);
  const pc=n=>valid(n)?fmt(n)+"%":"Not yet reported";
  const flag=n=>n===true?"Recorded":n===false?"Not recorded":"Not yet reported";
  const statuses={continue:"Continue learning",practice:"Practice",corrections:"Corrections required",mastery:"Mastery step required",assessment:"Assessment step",complete:"Course reports complete",paused:"Paused"};
  if(!rows.length)add(body,key==="options"?"No course options are available for this subject.":"No matching course evidence is available.");
  for(const row of rows){
   const card=element("article","");
   card.append(element("h3","",key==="options"?(row.subjectLabel||row.title):row.title));
   if(key==="options"){
    const options=gradeCourseOptions(row);
    if(!options.length)add(card,"No additional approved course option is published for this subject.");
    for(const option of options){
     const optionBlock=element("section","schedule-course-option");
     optionBlock.append(element("h4","",option.title),element("p","",option.detail));
     if(option.note)add(optionBlock,option.note);
     if(option.url)linkTo(optionBlock,"Open "+option.title,option.url);
     card.append(optionBlock);
    }
    body.append(card);
    continue;
   }
   if(key==="pins"){
    add(card,row.pinned?"Pinned to this learner's schedule navigation.":"Not currently pinned.");
    if(row.url)linkTo(card,row.pinned?"Open Pinned Class":"Open Class",row.url);
    body.append(card);
    continue;
   }
   if(["timeline","performance","course"].includes(key)){
    add(card,"Completion: "+pc(row.pct));
    if(Number.isFinite(row.completed)&&Number.isFinite(row.total)&&row.total>0&&row.completed>=0&&row.completed<=row.total)add(card,"Reported learning items: "+row.completed+" of "+row.total);
   }
   if(["performance","course"].includes(key)){
    add(card,"Quiz/test average: "+pc(row.avg)+" · "+row.assessmentCount+" valid scored items");
    add(card,"Best reported mastery: "+pc(row.masteryBest));
    if(row.mastered!==null)add(card,row.mastered?"Mastery reported achieved":"Mastery not reported achieved");
   }
   if(["timeline","responsibilities","course"].includes(key)){
    add(card,"Current step: "+(row.detail||"Not yet reported"));
    add(card,"Course status: "+(statuses[row.status]||"Not yet reported"));
    if(row.url){const a=linkTo(card,row.label||"Open Class",row.url);a.addEventListener("click",e=>{if(student()!==active){e.preventDefault();void render();return;}if(grade==="09"&&g9?.recordLaunch&&row.id)g9.recordLaunch(row.id,row.url,row.title);});}
   }
   if(["records","course"].includes(key)){add(card,"Portfolio indicator: "+flag(row.portfolio));add(card,"Transition indicator: "+flag(row.transition));add(card,"Course completion status: "+(statuses[row.status]||"Not yet reported"));}
   if(key==="course"&&row.assessments.length){const list=element("ul","");for(const assessment of row.assessments)list.append(element("li","",assessment.title+": "+assessment.earned+" / "+assessment.possible));card.append(list);}
   if(row.updatedAt)add(card,"Evidence published: "+row.updatedAt.slice(0,10));else add(card,"Current evidence not published.");
   body.append(card);
  }
  if(key==="records"){linkTo(body,"Open Student Portfolio","../../../../portfolio/index.html?grade="+grade);linkTo(body,"Generate Academic Progress Report","../../../../portfolio/index.html?grade="+grade+"#homeschoolReport");linkTo(body,"Authorized Parent Profile","https://vervenveda.com/Khaemenes_Academy.github.io/family/");}
 }
 dialogTrigger=trigger;if(!dialog.open)dialog.showModal();
}
function showDialog(key,trigger){
 if(academic){showAcademicDialog(key,trigger);return;}
 if(!reviewed||!dialog)return;
 const titles={classes:"Class Schedule",continue:"Continue Learning",progress:"Course Progress",pins:"My Class Pins",slots:"Subject Slots",pinned:"Pinned Classes",completion:"Average Reported Completion",grades:"Average Reported Class Grade"};
 const descriptions={classes:"Your eight subject pathways and current course selections.",continue:"Continue through the same Grade 9 course registry used on your profile.",progress:"Completion and quiz/test averages are distinct measures; missing evidence is not a zero.",pins:"Pin classes in the schedule below; your profile uses the same saved choices.",slots:"Eight subject slots are available; placement and course selection determine the actual classes.",pinned:"These are the classes currently pinned for the registered learner.",completion:"Mean completion among subjects reporting valid completion evidence.",grades:"Mean of reported class quiz/test averages, not an official transcript grade."};
 $("scheduleDialogTitle").textContent=titles[key]||"Schedule Information";
 const body=$("scheduleDialogBody");body.replaceChildren(element("p","",descriptions[key]||""));
 const active=student();
 if(!active||active!==dialogOwner){body.append(element("p","","Select your registered Grade 9 learner to view private course details. The subject overview below is public."));}
 else{
  const rows=(key==="pinned"||key==="pins")?dialogRows.filter(x=>x.pinned):dialogRows;
  if(!rows.length)body.append(element("p","","No matching class records are available yet."));
  for(const row of rows){
   const card=element("article","");card.append(element("h3","",row.title));
   if(["progress","completion","grades"].includes(key)){
    if(key!=="grades")card.append(element("p","","Completion: "+(valid(row.pct)?fmt(row.pct)+"%":"Not yet reported")));
    if(key!=="completion")card.append(element("p","","Quiz/test average: "+(valid(row.avg)?fmt(row.avg)+"%":"Not yet reported")));
   }else{card.append(element("p","",row.detail||"Choose the next learning step."));if(row.pinned)card.append(element("p","","Pinned"));}
   if(row.url&&["classes","continue","slots","pins","pinned"].includes(key)){const link=element("a","schedule-btn",row.label||"Open Class");link.href=row.url;card.append(link);}
   body.append(card);
  }
 }
 const jump=element("button","schedule-btn secondary","View My Eight Classes");jump.type="button";jump.addEventListener("click",()=>{dialog.close();$("scheduleHeading").scrollIntoView({block:"start"});});body.append(jump);
 dialogTrigger=trigger;if(!dialog.open)dialog.showModal();
}
if(reviewed&&dialog){
 document.querySelectorAll("[data-schedule-dialog]").forEach(btn=>btn.addEventListener("click",()=>showDialog(btn.dataset.scheduleDialog,btn)));
 $("scheduleDialogClose").addEventListener("click",()=>dialog.close());
 dialog.addEventListener("close",()=>dialogTrigger?.focus());
 dialog.addEventListener("click",e=>{if(e.target===dialog)dialog.close();});
}
let sequence=0;
async function render(){
 const current=++sequence;
 const id=student(),grid=$("scheduleGrid"),message=$("scheduleNotice");
 grid.replaceChildren();
 if(reviewed){dialogRows=[];dialogOwner=id;academicReady=false;if(dialog?.open)dialog.close();["countPinned","averageCompletion","averageGrades"].forEach(k=>$(k).textContent="—");}
 if(!id){updateGrade09Readiness(null);message.hidden=false;message.textContent="Select your registered Grade "+Number(grade)+" learner in the Academy to view this private schedule. No other learner's records are displayed."; $("scheduleSummary").textContent="Registered learner required";if(reviewed){const publicSubjects=(catalog?.slots?.(Number(grade))||[]).map(item=>item.label);for(const title of publicSubjects){const card=element("article","schedule-card");card.append(element("h3","",title),element("p","detail","Select your registered learner to see course selection and progress."));grid.append(card);}const select=element("a","schedule-btn","Select My Learner");select.href="https://vervenveda.com/Khaemenes_Academy.github.io/family/";message.append(document.createElement("br"),select); $("evidenceCaption").textContent="Private progress and assessment evidence are unavailable until a registered learner is selected.";}return;}
 message.hidden=true;
 updateGrade09Readiness(id);
 const rows=slots(),all=records(id),chosen=pins.readPins?.()||[],pinned=new Set(chosen);
 $("scheduleSummary").textContent="Your eight subjects, current learning steps and available course evidence.";
 $("countClasses").textContent=String(rows.length);
 $("countPinned").textContent=String(rows.filter(r=>r.id&&pinned.has(r.id)).length);
 const gathered=[];
 for(const [i,item] of rows.entries()){
  const record=latestFor(all,item.id),pct=valid(record?.progress?.percent)?record.progress.percent:null,avg=average(record);
  let result;try{result=await instructionalRoute(item,record);}catch{result=null;}
  if(current!==sequence||student()!==id){if(current===sequence)void render();return;}
  gathered.push({pct,average:avg.percent});
  if(reviewed)dialogRows.push({slot:item.subject,subjectLabel:item.label,id:item.id,title:item.title||item.label,pct,avg:avg.percent,pinned:pinned.has(item.id),detail:result?.detail,url:result?.url,label:result?.label,completed:record?.progress?.completed,total:record?.progress?.total,status:record?.status,masteryBest:record?.mastery?.best,mastered:typeof record?.mastery?.mastered==="boolean"&&valid(record?.mastery?.best)?record.mastery.mastered:null,portfolio:record?.evidence?.portfolioRecorded,transition:record?.evidence?.transitionRecorded,updatedAt:record?.updatedAt,assessmentCount:avg.count,assessments:(Array.isArray(record?.assessments)?record.assessments:[]).filter(a=>a&&["quiz","test"].includes(a.kind)&&Number.isFinite(a.earned)&&Number.isFinite(a.possible)&&a.earned>=0&&a.possible>0&&a.earned<=a.possible).map(a=>({title:a.title||a.id,earned:a.earned,possible:a.possible}))});
  const card=element("article","schedule-card");
  // Course title leads every card. A subject label is only shown when it adds
  // genuinely different information; never repeat the title or an ordinal.
  const title=element("h3","schedule-card-title",item.title||item.label);
  card.append(title);
  const subject=String(item.label||"").trim(),courseName=String(item.title||"").trim();
  const normalize=value=>value.toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
  const category=normalize(subject),name=normalize(courseName);
  if(category&&name&&category!==name&&!name.includes(category))
   card.append(element("span","subject",subject));
  const detail=String(result?.detail||"").trim();
  const fallback="Choose a course to begin learning.";
  // Hide generic continuation filler if the actual Class/Options button
  // already explains the only action available.
  if(detail&&!/^(Ready for your next step\.|Open the required step\.|Select the next learning step\.)$/.test(detail))
   card.append(element("p","detail",detail));
  else if(!result?.url)card.append(element("p","detail",fallback));
  const metrics=element("div","metrics");
  metric(metrics,"Course completion",pct,"",record?.stale?"Saved record is stale; refresh course evidence.":null);
  metric(metrics,"Quiz and test average",avg.percent,"grade",avg.count?avg.count+" graded assessment"+(avg.count===1?"":"s"):"No published quiz/test points");
  card.append(metrics);
  const actions=element("div","card-actions");
  if(result?.url){
   const a=element("a","schedule-btn",result.label);
   a.href=result.url;
   a.setAttribute("aria-label",result.label+" — "+item.title);
   if(grade==="09"&&g9?.recordLaunch)a.addEventListener("click",e=>{if(student()!==id){e.preventDefault();void render();return;}g9.recordLaunch(item.id,result.url,item.title);});
   actions.append(a);
  }else{
   const isLanguage=item.subject==="foreignLanguage",isElective=item.subject==="elective";
   const choose=element("a","schedule-btn",isLanguage?"Choose Language":isElective?"Choose Elective":"Choose Course");
   choose.href=isLanguage?languageDirectory:isElective?"https://vervenveda.com/Khaemenes_High.github.io/courses/electives/":pathBase+"profile/";
   actions.append(choose);
  }
  if(item.id&&item.pinAvailable){
   const btn=element("button","schedule-btn secondary",pinned.has(item.id)?"Unpin":"Pin Class");
   btn.type="button";btn.setAttribute("aria-pressed",String(pinned.has(item.id)));
   btn.addEventListener("click",()=>{
    if(student()!==id){void render();return;}
    if(grade==="09"&&g9?.setPinned){
     if(!g9.setPinned(item.id,!g9.isPinned(item.id))){message.hidden=false;message.textContent="Unable to save this class choice.";return;}
    }else{
     const old=pins.readPins?.()||[],next=old.includes(item.id)?old.filter(x=>x!==item.id):[...old,item.id];
     if(!pins.writePins(next)){message.hidden=false;message.textContent="Unable to save this class choice.";return;}
    }
    window.dispatchEvent(new CustomEvent("khaemenes-course-pins-changed"));
    void render();
   });
   actions.append(btn);
  }
  card.append(actions);
  if(academic){
   const extra=element("div","card-actions academic-card-actions");
   const options=element("button","schedule-btn secondary academic-course-options","Course Options");options.type="button";options.setAttribute("aria-haspopup","dialog");options.addEventListener("click",()=>showAcademicDialog("options",options,item.subject));
   const details=element("button","schedule-btn secondary academic-class-details","Class Details");details.type="button";details.setAttribute("aria-haspopup","dialog");details.addEventListener("click",()=>showAcademicDialog("course",details,item.subject));
   extra.append(options,details);card.append(extra);
  }
  // Course selection is a separate authority from Pin/Unpin. Keep the
  // two-button class action row intact and expose language changes discreetly.
  if(item.subject==="foreignLanguage"&&item.id&&grade==="09"){
   const change=element("a","schedule-language-choice","Change language");
   change.href=languageDirectory;
   change.setAttribute("aria-label","Choose another foreign language");
   card.append(change);
  }
  grid.append(card);
 }
 if(academic)academicReady=true;
 const reported=gathered.map(x=>x.pct).filter(valid);
 const graded=gathered.map(x=>x.average).filter(valid);
 $("averageCompletion").textContent=reported.length?fmt(Math.round(reported.reduce((a,b)=>a+b,0)/reported.length*10)/10)+"%":"—";
 $("averageGrades").textContent=graded.length?fmt(Math.round(graded.reduce((a,b)=>a+b,0)/graded.length*10)/10)+"%":"—";
 $("evidenceCaption").textContent="Completion: "+reported.length+" of "+rows.length+" subjects reporting. Assessment averages: "+graded.length+" of "+rows.length+" subjects reporting. Missing evidence is not a zero grade.";
}
window.addEventListener("storage",e=>{if(!e.key||/khaemenes.*(pin|language|learner|continuation|profile)/i.test(e.key))void render()});
window.addEventListener("pageshow",()=>void render());
if(reviewed){for(const event of ["khaemenes-family-changed","khaemenes-course-pins-changed","khaemenes-learning-continuation-changed","khaemenes-grade09-language-changed"])window.addEventListener(event,()=>void render());}
void render();
})();