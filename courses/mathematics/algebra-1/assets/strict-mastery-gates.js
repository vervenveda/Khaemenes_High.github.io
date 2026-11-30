(()=>{
"use strict";
const R=window.PAGE_REF||{},D=window.ALGEBRA1_DATA,$=s=>document.querySelector(s),MASTERY=80,A=window.KhaemenesAlgebra1MasteryAuthority;
if(!D||!R.unit)return;
const unitNo=Number(R.unit),unit=D.units.find(u=>u.number===unitNo),lessons=D.lessons.filter(l=>l.unit===unitNo);
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function unitMastered(n){return n<1||!!A?.unitMastered(n)}
function midtermMastered(){return !!A?.midtermMastered()}
function weekMastered(n){return !!A?.weekMastered(n)}
function lessonMastered(l){return !!(l&&A?.lessonMastered(unitNo,l.number,l.id))}
function unitUnlocked(){if(!A)return false;if(unitNo===1)return true;if(A.unitProgressionComplete?.(unitNo-1)!==true)return false;if(unitNo>=7&&!midtermMastered())return false;return true}
function lessonUnlocked(number){if(!unitUnlocked())return false;if(number<=1)return true;const prev=lessons.find(l=>l.number===number-1),cur=lessons.find(l=>l.number===number);if(!lessonMastered(prev))return false;if(Number(cur?.week)>Number(prev?.week)&&!weekMastered(Number(prev.week)))return false;return true}
function allLessonsMastered(){return lessons.length>0&&lessons.every(lessonMastered)}
function allWeeksMastered(){const weeks=[...new Set(lessons.map(l=>Number(l.week)).filter(Number.isFinite))];return weeks.length>0&&weeks.every(weekMastered)}
function progressionTarget(){
 const n=Number(R.lesson||0);if(R.type!=="lesson"||!n)return null;
 const current=lessons.find(l=>Number(l.number)===n),next=lessons.find(l=>Number(l.number)===n+1);if(!current)return null;
 if(next&&Number(next.week)>Number(current.week)&&!weekMastered(Number(current.week)))return {href:rootPath()+"assessments/weekly-mastery.html?week="+current.week,label:"Complete Week "+String(current.week).padStart(2,"0")+" Mastery",title:"Week "+String(current.week).padStart(2,"0")+" Mastery",kind:"gate"};
 if(next)return {href:next.slug+".html",label:"Go to Next Lesson · "+String(next.number).padStart(2,"0"),title:"Lesson "+String(next.number).padStart(2,"0")+" · "+next.title,kind:"lesson"};
 const pending=[...new Set(lessons.map(l=>Number(l.week)).filter(Number.isFinite))].find(w=>!weekMastered(w));
 if(pending)return {href:rootPath()+"assessments/weekly-mastery.html?week="+pending,label:"Complete Week "+String(pending).padStart(2,"0")+" Mastery",title:"Week "+String(pending).padStart(2,"0")+" Mastery",kind:"gate"};
 return {href:"../assessment/mastery-check.html",label:"Continue to Unit Mastery",title:"Unit Mastery",kind:"unit"};
}
function rootPath(){return R.root||"../../"}
function lockPage(title,detail,href){const main=$("#main");if(!main)return;document.body.dataset.masteryLocked="true";main.innerHTML=`<section class="hero"><div class="wrap"><p class="eyebrow">Strict 80% Mastery Gate</p><h1>${esc(title)}</h1><p class="lead">${esc(detail)}</p><div class="actions"><a class="btn primary" href="${esc(href)}">Return to required mastery step</a><a class="btn" href="${esc(rootPath())}">Course Home</a></div></div></section><section class="block"><div class="wrap"><article class="card"><h2>Why this is locked</h2><p>Algebra I requires at least ${MASTERY}% on each lesson check, each graded weekly gate, each unit mastery check, and the required cumulative gates before progression.</p></article></div></section>`}
function disableLink(a,message){if(!a)return;a.removeAttribute("href");a.setAttribute("aria-disabled","true");a.classList.remove("primary");a.textContent=message;a.addEventListener("click",e=>e.preventDefault())}
function gateUnitPage(){if(!A)return lockPage(`Unit ${String(unitNo).padStart(2,"0")} is locked`,`The canonical Algebra I mastery authority is unavailable. Reload before continuing.`,rootPath());if(!unitUnlocked()){const midtermBlock=unitNo>=7&&!midtermMastered();return lockPage(`Unit ${String(unitNo).padStart(2,"0")} is locked`,midtermBlock?`Full mixed-evidence Midterm mastery at ${MASTERY}% is required throughout second-half Algebra I progression.`:`Reach ${MASTERY}% mastery on Unit ${String(unitNo-1).padStart(2,"0")} before beginning this unit.`,midtermBlock?`${rootPath()}assessments/midterm-units-01-06.html`:`../unit-${String(unitNo-1).padStart(2,"0")}/assessment/mastery-check.html`)}const cards=[...document.querySelectorAll(".lesson-grid .lesson-card")];cards.forEach((card,i)=>{const lesson=lessons[i];if(!lesson)return;const unlocked=lessonUnlocked(lesson.number),a=card.querySelector("a.btn");if(!unlocked){const prev=lessons.find(l=>l.number===lesson.number-1),weekBlock=prev&&Number(lesson.week)>Number(prev.week)&&lessonMastered(prev)&&!weekMastered(Number(prev.week));card.classList.add("locked");disableLink(a,weekBlock?`Locked · Week ${prev.week} must reach 80%`:`Locked · Master Lesson ${String(lesson.number-1).padStart(2,"0")} at 80%`)}else if(lessonMastered(lesson)){const tag=document.createElement("span");tag.className="pill";tag.textContent="80% mastery met";card.prepend(tag)}});const mastery=[...document.querySelectorAll('a[href*="assessment/mastery-check.html"]')].at(-1);if(mastery&&(!allLessonsMastered()||!allWeeksMastered()))disableLink(mastery,!allLessonsMastered()?"Mastery Check Locked · Complete all lesson gates":"Mastery Check Locked · Complete all weekly gates")}
function showUnitNextStep(){
 if(document.getElementById("algebra1NextStep"))return;
 const completed=lessons.filter(lessonMastered).length;
 const next=lessons.find(l=>lessonUnlocked(l.number)&&!lessonMastered(l));
 const pendingWeek=[...new Set(lessons.map(l=>Number(l.week)))].find(w=>Number.isFinite(w)&&!weekMastered(w));
 const section=document.createElement("section");section.id="algebra1NextStep";section.className="block";
 const wrap=document.createElement("div");wrap.className="wrap";
 const card=document.createElement("article");card.className="card";card.style.cssText="max-width:920px;margin:auto;text-align:center;padding:clamp(22px,4vw,36px)";
 const h=document.createElement("h2");h.textContent="Pick up where you left off";
 const info=document.createElement("p");info.textContent=completed+" of "+lessons.length+" lessons have reached 80% mastery.";info.style.cssText="font-size:18px;line-height:1.65";
 const actions=document.createElement("div");actions.className="actions";
 let target="",label="";
 if(next){target="lessons/"+next.slug+".html";label="Continue · Lesson "+String(next.number).padStart(2,"0")}
 else if(allLessonsMastered()&&pendingWeek){target="../../assessments/weekly-mastery.html?week="+pendingWeek;label="Continue · Week "+String(pendingWeek).padStart(2,"0")+" mastery"}
 else if(allLessonsMastered()&&allWeeksMastered()){target="assessment/mastery-check.html";label="Continue · Unit mastery"}
 if(target){const a=document.createElement("a");a.className="btn primary";a.href=target;a.textContent=label;actions.append(a)}
 else{const p=document.createElement("p");p.className="notice";p.textContent="Complete the prerequisite shown in the lesson list to continue.";actions.append(p)}
 const note=document.createElement("p");note.textContent="Foundation, Core, and Extended practice support your understanding without replacing required mastery checks.";note.style.cssText="font-size:16px;line-height:1.65";
 card.append(h,info,actions,note);wrap.append(card);section.append(wrap);document.querySelector("#main .hero")?.after(section);
}
function gateLessonPage(){const lesson=lessons.find(l=>l.number===Number(R.lesson));if(!lesson)return;if(!lessonUnlocked(lesson.number)){const midtermBlock=unitNo>=7&&!midtermMastered(),prevLesson=lessons.find(l=>l.number===lesson.number-1),weekBlock=prevLesson&&Number(lesson.week)>Number(prevLesson.week)&&lessonMastered(prevLesson)&&!weekMastered(Number(prevLesson.week));const prev=midtermBlock?"the Midterm":weekBlock?`Week ${prevLesson.week} mastery`:lesson.number>1?`Lesson ${String(lesson.number-1).padStart(2,"0")}`:`Unit ${String(unitNo-1).padStart(2,"0")} mastery`,href=midtermBlock?`${rootPath()}assessments/midterm-units-01-06.html`:weekBlock?`${rootPath()}assessments/weekly-mastery.html?week=${prevLesson.week}`:lesson.number>1?`../${prevLesson?.slug||"index"}.html`:`../index.html`;lockPage(`${lesson.title} is locked`,`Reach ${MASTERY}% mastery on ${prev} before opening this lesson.`,href);return}const msg=$("#scoreMsg");if(msg&&!msg.dataset.gateNote){const note=document.createElement("p");note.className="notice";note.dataset.gateNote="true";note.innerHTML=`<strong>Progression gate:</strong> score ${MASTERY}% or higher on this Lesson Check. At a week boundary, the weekly mastery gate must also reach ${MASTERY}% before the next lesson opens.`;msg.before(note)}}
function gateMasteryPage(){if(!unitUnlocked())return lockPage(`Unit ${String(unitNo).padStart(2,"0")} mastery is locked`,unitNo>=7&&!midtermMastered()?`Complete the Midterm at ${MASTERY}% full mixed-evidence mastery first.`:`Complete the previous unit at ${MASTERY}% mastery first.`,`../index.html`);if(!allLessonsMastered())return lockPage(`Unit ${String(unitNo).padStart(2,"0")} mastery is locked`,`Every lesson check in this unit must reach ${MASTERY}% before formal unit mastery opens.`,`../index.html`);if(!allWeeksMastered())return lockPage(`Unit ${String(unitNo).padStart(2,"0")} mastery is locked`,`Every graded weekly mastery gate in this unit must reach ${MASTERY}% before formal unit mastery opens.`,`${rootPath()}assessments/weekly-mastery.html`)}
window.KhaemenesAlgebra1ProgressionContract=Object.freeze({version:"1.0.0",nextTarget:progressionTarget});
if(R.type==="unit"){gateUnitPage();if(A&&unitUnlocked())showUnitNextStep();}else if(R.type==="lesson")gateLessonPage();else if(R.type==="mastery")gateMasteryPage();
})();
