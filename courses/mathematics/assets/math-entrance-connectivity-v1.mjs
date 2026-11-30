/* Read-only entrance connectivity. No records written; no legacy claims. */
const $=id=>document.getElementById(id),slug=document.documentElement.dataset.previewCourse,ids={"algebra-1":"math-algebra1","geometry":"math-geometry","algebra-2":"math-algebra2"},counts={"algebra-1":87,geometry:90,"algebra-2":92};
const contract=()=>window.KhaemenesCourseEntryContract,engine=()=>window.KhaemenesMathEngine;
let map=null,last=null;
function link(label,href){const a=document.createElement("a");a.className="action";a.textContent=label;a.href=href;return a}
function clear(){for(const el of document.querySelectorAll("[data-preview-evidence]"))el.remove();$("previewResume").replaceChildren()}
function score(value){return typeof value==="number"&&Number.isFinite(value)&&value>=0&&value<=100?value:null}
function algebraResume(A,map,decision){
 if(!decision.allow)return {label:decision.label||"Begin Readiness Assessment",href:decision.href||"diagnostic/"};
 for(const u of map.units){
  if(u.number===7&&!A.midtermMastered())return A.allUnitsMastered(1,6)?{label:"Continue Midterm",href:map.assessments.midterm}:null;
  if(u.number>1&&!A.unitProgressionComplete(u.number-1))return null;
  for(const week of A.unitWeekRefs(u.number)){
   const refs=A.weekLessonRefs(week);
   for(const ref of refs){
    if(ref.unit!==u.number)continue;
    if(!A.lessonEvidence(ref.unit,ref.lesson,ref.lesson_id).mastery){
     const l=u.lessons[ref.lesson-1];
     return A.lessonLaunchEligible(ref.unit,ref.lesson)&&l?.id===ref.lesson_id?{label:"Continue Learning",href:l.source_path}:null;
    }
   }
   if(!A.weekMastered(week))return A.weekLessonsMastered(week)?{label:"Continue Week "+week+" Mastery",href:"assessments/weekly-mastery.html?week="+week}:null;
  }
  if(!A.unitMastered(u.number))return {label:"Continue Unit "+String(u.number).padStart(2,"0")+" Mastery",href:u.path+"assessment/mastery-check.html"};
  if(!A.unitProgressionComplete(u.number))return null;
 }
 if(A.allUnitsMastered(1,13)&&A.allWeeksMastered(2,36)&&A.midtermMastered())return A.finalMastered()?{label:"Course Completion Records",href:map.assessments.certificate}:{label:"Continue Final Examination",href:map.assessments.final};
 return null;
}
function paint(){
 const status=$("previewAcademicStatus");if(!map||!status)return;
 try{
 const profile=contract()?.readAcademyProfile?.(),decision=window.KhaemenesMathEntry?.decision?.();
 if(!profile||!decision){last=null;clear();status.textContent="Select an Academy learner before viewing progress.";if(slug==="algebra-1")$("previewResume").append(link("Learner Profile","https://vervenveda.com/Khaemenes_Academy.github.io/student/"));return}
 const A=window.KhaemenesAlgebra1MasteryAuthority,B=window.KhaemenesAlgebra2Progression;
 if(slug==="algebra-1"&&!A||slug==="algebra-2"&&!B)throw Error("Course authority unavailable");
 const unitRows=[...document.querySelectorAll("#units details.unit")];
 const evidence=map.units.map(u=>u.lessons.map((l,i)=>{
 if(slug==="algebra-1"){const e=A.lessonEvidence(u.number,i+1,l.id);return {mastery:e.mastery===true,best:score(e.best),open:decision.allow===true&&A.lessonLaunchEligible?.(u.number,i+1)===true}}
 if(slug==="algebra-2"){const e=B.lessonEvidence(l.id);return {mastery:e.mastery===true,best:score(e.best),open:decision.allow===true&&B.lessonUnlocked(u.number,i+1)===true}}
 return {mastery:null,best:null,open:false};
 }));
 const resume=slug==="algebra-1"?algebraResume(A,map,decision):null;const signature=JSON.stringify([profile.learnerId,decision.allow,decision.pathway,evidence,resume]);if(signature===last)return;last=signature;clear();
 status.textContent=decision.allow?"Existing entrance decision: eligible · "+profile.name:"Existing entrance decision: readiness review required · "+profile.name;
 if(slug==="geometry"){status.textContent+=". Geometry progress withheld pending unit/lesson authority reconciliation.";return}
 if(slug==="algebra-1"){status.textContent+=decision.allow?". Select your next eligible lesson or assessment.":". Complete the readiness diagnostic before beginning.";if(resume)$("previewResume").append(link(resume.label,resume.href));else status.textContent+=" Progression evidence requires review.";}
 let next=null;
 map.units.forEach((u,ui)=>{const lis=[...unitRows[ui].querySelectorAll("ol > li")];u.lessons.forEach((l,li)=>{const e=evidence[ui][li],node=document.createElement("span");node.dataset.previewEvidence="true";node.textContent=e.mastery?" · Recorded mastery"+(e.best===null?"":" ("+e.best+"%)"):e.best===null?" · No recorded score":" · Recorded "+e.best+"%";lis[li].append(node);if((slug==="algebra-2"||slug==="algebra-1")&&e.open){const href=slug==="algebra-1"?l.source_path:u.path+"lessons/"+l.id+".html";if(!/^units\/unit-\d{2}\/lessons\/[a-z0-9-]+\.html$/.test(href))return;const a=link(e.mastery?"Review":"Open Lesson",href);a.dataset.previewEvidence="true";lis[li].append(" ",a);if(!e.mastery&&!next)next={href,label:"Continue Learning"}}})});
 if(slug==="algebra-2"&&decision.allow&&next)$("previewResume").append(link(next.label,next.href));
 if(slug==="algebra-2"&&decision.allow&&!next)status.textContent+=". Use the active course for the next weekly, unit or cumulative assessment.";
 }catch(e){last=null;clear();status.textContent="Academic preview unavailable: "+e.message+". Use active course."}
}
async function boot(){try{if(!ids[slug]||!contract()?.readAcademyProfile)throw Error("Identity contract unavailable");const mount=engine()?.mount({level:"high-school",courseId:ids[slug],evidenceMode:"course-navigation",masteryAuthority:"existing-course-runtime"});if(!mount?.ok||engine().audit().roots!==1)throw Error("Canonical engine ownership unavailable");const response=await fetch("course-map-v2.json",{cache:"no-store"});if(!response.ok)throw Error("Course map unavailable");map=await response.json();if(map.units?.length!==13||map.units.reduce((n,u)=>n+u.lessons.length,0)!==counts[slug]||map.units.some((u,i)=>u.number!==i+1||u.path!=="units/unit-"+String(i+1).padStart(2,"0")+"/"||u.lessons.some((l,j)=>l.id!=="u"+String(i+1).padStart(2,"0")+"-l"+String(j+1).padStart(2,"0"))))throw Error("Curriculum map mismatch");const rows=[...document.querySelectorAll("#units details.unit")];if(rows.length!==13||rows.some((row,i)=>row.querySelectorAll("ol > li").length!==map.units[i].lessons.length))throw Error("Directory mismatch");paint();window.addEventListener("focus",paint);window.addEventListener("pageshow",paint);window.addEventListener("storage",paint)}catch(e){clear();$("previewAcademicStatus").textContent="Academic preview unavailable: "+e.message+". Use active course."}}
boot();
