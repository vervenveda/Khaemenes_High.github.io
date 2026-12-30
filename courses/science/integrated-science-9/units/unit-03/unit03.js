/* Science 9 Unit 03 Academy identity authority. No legacy records are moved or deleted. */
(function(){
  "use strict";
  const PREFIX="kh_sci9_u03_learner_v1:";
  const ORIGINAL="khaemenes_science_u03_v1";
  const PROFILE="https://vervenveda.com/Khaemenes_High.github.io/grades/grade-09/student-profile/";
  function academyProfile(){try{return window.KhaemenesCourseEntryContract?.readAcademyProfile?.()||null}catch{return null}}
  function active(){const p=academyProfile();return typeof p?.learnerId==="string"&&p.learnerId.length?p.learnerId:null}
  function key(){const id=active();try{return id?PREFIX+encodeURIComponent(id)+":"+ORIGINAL:null}catch{return null}}
  function choose(){window.location.href=PROFILE;return false}
  // Recovery is an unsigned review export, never an academic record write.
  function recoveryCandidate(kind,legacyId){
    if(!window.KhaemenesUnit03?.identityStable?.())return null;
    const learner=active(),target=key();
    if(!learner||!target)return null;
    if(kind!=="shared"&&kind!=="named")return null;
    if(kind==="named"&&(typeof legacyId!=="string"||!/^[a-z0-9_-]{3,32}$/.test(legacyId)))return null;
    const source=kind==="shared"?ORIGINAL:PREFIX+legacyId+":"+ORIGINAL;
    if(source===target)return null;
    try{
      const raw=localStorage.getItem(source);if(!raw||raw.length>2000000)return null;
      const record=JSON.parse(raw);
      if(!record||typeof record!=="object"||Array.isArray(record)||!Array.isArray(record.completedPages)||!record.completedPages.every(x=>typeof x==="string"&&/^day(?:0[1-9]|1[0-5])$/.test(x)))return null;
      const assessmentSummary={};
      for(const [field,totals] of [["quiz",[15,20]],["assessment",[25,30]]]){
        const v=record[field],score=v?.score,total=v?.total;
        const valid=Number.isInteger(score)&&totals.includes(total)&&score>=0&&score<=total;
        assessmentSummary[field]=valid?{score,total,meetsNumericThreshold:5*score>=4*total,requiresReview:true}:{requiresReview:true};
      }
      return {learner,target,source,raw,assessmentSummary,lessonCount:new Set(record.completedPages).size};
    }catch{return null}
  }
  function recoveryPackage(candidate,ownershipAttested){
    if(ownershipAttested!==true||!candidate||!window.KhaemenesUnit03?.identityStable?.()||active()!==candidate.learner||key()!==candidate.target)return null;
    const kind=candidate.source===ORIGINAL?"shared":"named";
    const legacyId=kind==="named"?candidate.source.slice(PREFIX.length,-(":"+ORIGINAL).length):"";
    const current=recoveryCandidate(kind,legacyId);
    if(!current||current.source!==candidate.source||current.raw!==candidate.raw)return null;
    return {schema:"khaemenes-science-u03-legacy-review-v1",authority:"unsigned-review-only",proposedLearnerId:current.learner,sourceKey:current.source,ownershipAttested:true,exportedAt:new Date().toISOString(),assessmentSummary:current.assessmentSummary,originalRecord:JSON.parse(current.raw)};
  }
  function recoverLegacy(){
    if(!window.KhaemenesUnit03?.identityStable?.())return false;
    const dialog=document.createElement("dialog");dialog.setAttribute("aria-label","Historical evidence recovery");
    dialog.style.cssText="width:min(540px,calc(100% - 32px));max-height:85vh;overflow:auto;padding:24px;border:1px solid #cdbf9f;border-radius:7px;background:#fffdf8;color:#243038;font:400 16px/1.6 Nunito,Arial,sans-serif";
    dialog.innerHTML='<h2 style="background:#243038;color:#fff8e9;padding:12px;border-radius:7px;text-align:center;font-weight:400">Historical Evidence Recovery</h2><p>Prepare an unsigned review package for the active Academy learner. No grades or mastery will be restored automatically.</p><label>Original record type<select style="display:block;width:100%;font-size:16px"><option value="shared">Earlier shared-browser record</option><option value="named">Known legacy learner ID</option></select></label><label>Exact legacy ID (lowercase, for named records only)<input type="text" maxlength="32" autocomplete="off" style="display:block;width:100%;font-size:16px"></label><button type="button" data-preview>Check record</button><p role="status" aria-live="polite"></p><label><input type="checkbox"> I have verified that this historical work belongs to the active Academy learner.</label><div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:16px"><button type="button" data-export disabled>Export for review</button><button type="button" data-close>Close</button></div>';
    const select=dialog.querySelector("select"),input=dialog.querySelector("input[type=text]"),check=dialog.querySelector("input[type=checkbox]"),status=dialog.querySelector("[role=status]"),out=dialog.querySelector("[data-export]");
    let candidate=null;const reset=()=>{candidate=null;check.checked=false;out.disabled=true;status.textContent=""};
    select.onchange=reset;input.oninput=reset;check.onchange=()=>{out.disabled=!candidate||!check.checked};
    dialog.querySelector("[data-preview]").onclick=()=>{reset();candidate=recoveryCandidate(select.value,input.value.trim());status.textContent=candidate?"Record available for review: "+candidate.lessonCount+" distinct lesson markers. Verify ownership before exporting.":"No eligible record found, or learner changed. Nothing was modified."};
    out.onclick=()=>{if(!check.checked)return;const pkg=recoveryPackage(candidate,check.checked);if(!pkg){reset();status.textContent="Record or learner changed. Check again.";return}const url=URL.createObjectURL(new Blob([JSON.stringify(pkg,null,2)],{type:"application/json"}));const a=document.createElement("a");a.href=url;a.download="KH-SCI9-U03-legacy-review.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);status.textContent="Review package download requested. Original and active records remain unchanged.";out.disabled=true;candidate=null;check.checked=false};
    dialog.querySelector("[data-close]").onclick=()=>dialog.close();
    dialog.addEventListener("close",()=>dialog.remove(),{once:true});
    dialog.querySelectorAll("button").forEach(button=>button.style.cssText="min-height:44px;padding:8px 12px;border:1px solid #243038;border-radius:7px;background:#243038;color:#fff8e9;font:400 16px Nunito,Arial,sans-serif");
    document.body.append(dialog);dialog.showModal();return true;
  }
  function guard(){
    if(active()){
      if(!document.getElementById("scienceLearnerSwitch")){
        const bar=document.createElement("div");bar.id="scienceLearnerSwitch";
        bar.style.cssText="position:fixed;z-index:9998;right:8px;bottom:8px;padding:8px 12px;border:1px solid #8c826b;border-radius:7px;background:#fff;color:#181818;font:14px Arial,sans-serif";
        const name=document.createElement("span");name.textContent="Academy learner: "+(academyProfile()?.name||"Learner")+" ";
        const switchButton=document.createElement("button");switchButton.type="button";switchButton.textContent="Student Profile";switchButton.style.cssText="margin-left:8px;border-radius:7px;padding:6px 10px";
        switchButton.addEventListener("click",choose);const restoreButton=document.createElement("button");restoreButton.type="button";restoreButton.textContent="Recover legacy";restoreButton.style.cssText="margin-left:8px;border-radius:7px;padding:6px 10px";restoreButton.addEventListener("click",recoverLegacy);bar.append(name,switchButton,restoreButton);document.body.append(bar);
      }
      return true;
    }
    if(document.getElementById("scienceLearnerGuard"))return false;
    const panel=document.createElement("aside");
    panel.id="scienceLearnerGuard";panel.setAttribute("role","alert");
    panel.style.cssText="position:fixed;z-index:2147483647;inset:0;background:#f7f3e9;color:#181818;display:grid;place-items:center;padding:24px";
    const inner=document.createElement("div");inner.style.cssText="max-width:580px;background:white;border:1px solid #aaa;border-radius:7px;padding:24px;text-align:center";
    const title=document.createElement("h2");title.textContent="Select an Academy learner";
    const msg=document.createElement("p");msg.textContent="Unit 03 follows the active Academy Student Profile. Select your existing Academy learner to continue. Earlier Science 9 records remain preserved; unmatched legacy IDs are not automatically assigned.";
    const button=document.createElement("button");button.type="button";button.textContent="Open Student Profile";button.style.cssText="border-radius:7px;padding:12px 20px;cursor:pointer";button.onclick=choose;
    inner.append(title,msg,button);panel.append(inner);document.body.append(panel);return false;
  }
  window.KhaemenesScienceU03Scope={active,key,choose,guard,recoverLegacy,recoveryCandidate,recoveryPackage,legacyKey:ORIGINAL,academyProfile};
  document.addEventListener("DOMContentLoaded",guard);
})();

"use strict";
(()=>{
 const scope=window.KhaemenesScienceU03Scope;
 const boundLearner=scope.active(),KEY=scope.key(),ROOT=boundLearner?"kh_sci9_learner_v1:"+boundLearner+":khaemenes_science_integrated9_v1":null,THEME="khaemenes_theme";
 const academyIdentityRaw=()=>{try{return localStorage.getItem("khaemenes_active_learner_v1")}catch{return undefined}};
 const boundAcademyIdentity=academyIdentityRaw();
 function identityStable(){return !!boundLearner&&!!KEY&&!!ROOT&&boundAcademyIdentity!==undefined&&academyIdentityRaw()===boundAcademyIdentity&&scope.active()===boundLearner&&scope.key()===KEY}
 function requireIdentity(){if(identityStable())return true;window.alert("The Science 9 learner selection is missing or changed. Reopen Unit 03 from Student Profile before continuing. No record was saved.");return false}
 const REQ=["day01","day02","day03","day04","day05","day06","day07","day08","day09","day10","day11","day12","day13","day14","day15","simulator","circulation","exercise","feedback","case","quiz","assessment","verification","reflection"];
 const DEFAULT={completedPages:[],lessonEvidence:{},simulator:{complete:false},circulation:{passed:false,score:0,total:8,bestScore:0,bestPercent:0,attempts:0},exercise:{complete:false},feedback:{passed:false,score:0,total:8,bestScore:0,bestPercent:0,attempts:0},case:{submitted:false,title:""},quiz:{passed:false,score:0,total:15,bestScore:0,bestPercent:0,attempts:0},assessment:{passed:false,score:0,total:25,bestScore:0,bestPercent:0,attempts:0},verification:{complete:false,caseScore:null,caseTotal:40,cr1Score:null,cr1Total:20,cr2Score:null,cr2Total:20,reviewer:"",reviewedAt:null},reflection:{complete:false,text:""},updatedAt:null};
 const $=(s,p=document)=>p.querySelector(s),$$=(s,p=document)=>[...p.querySelectorAll(s)];
 function parse(x,d){try{return JSON.parse(x)||d}catch{return d}}
 function root(){return identityStable()?parse(localStorage.getItem(ROOT),{}):{}}
 function prerequisiteMet(){const r=root();return Array.isArray(r.completedUnits)&&r.completedUnits.includes("u02")}
 function load(){const s=identityStable()?parse(localStorage.getItem(KEY),{}):{},legacy=Array.isArray(s.completedPages)?s.completedPages:[],lessonEvidence=s.lessonEvidence&&typeof s.lessonEvidence==="object"?s.lessonEvidence:{};legacy.filter(x=>/^day\d\d$/.test(x)).forEach(id=>{if(!lessonEvidence[id])lessonEvidence[id]={complete:true,attested:true,completedAt:s.updatedAt||null,migratedFromLegacy:true}});return {...DEFAULT,...s,completedPages:legacy,lessonEvidence,simulator:{...DEFAULT.simulator,...(s.simulator||{})},circulation:{...DEFAULT.circulation,...(s.circulation||{})},exercise:{...DEFAULT.exercise,...(s.exercise||{})},feedback:{...DEFAULT.feedback,...(s.feedback||{})},case:{...DEFAULT.case,...(s.case||{})},quiz:{...DEFAULT.quiz,...(s.quiz||{})},assessment:{...DEFAULT.assessment,...(s.assessment||{})},verification:{...DEFAULT.verification,...(s.verification||{})},reflection:{...DEFAULT.reflection,...(s.reflection||{})}}}
 let state=load();
  function validPair(score,total,field){return Number.isInteger(score)&&Number.isInteger(total)&&score>=0&&score<=total&&({quiz:[15,20],assessment:[25,30]}[field]||[]).includes(total)}
  function bestEvidence(record,field){
    const r=record||{},pairs=[];
    if(validPair(r.score,r.total,field))pairs.push({score:r.score,total:r.total});
    if(validPair(r.bestScore,r.bestTotal,field))pairs.push({score:r.bestScore,total:r.bestTotal});
    // Old fixed forms stored bestScore without bestTotal. Accept only when
    // the recorded percent agrees and no Monte Carlo form marker exists.
    if(!r.lastFormId&&r.bestTotal===undefined&&r.total===(field==="quiz"?20:30)&&validPair(r.bestScore,r.total,field)&&r.bestPercent===Math.round(100*r.bestScore/r.total))pairs.push({score:r.bestScore,total:r.total});
    return pairs.sort((a,b)=>b.score*a.total-a.score*b.total)[0]||null;
  }
  function assessmentEvidencePassed(record,field){const best=bestEvidence(record,field);return record?.passed===true&&!!best&&5*best.score>=4*best.total}
  function nextAssessmentEvidence(prior,field,score,total){
    if(!validPair(score,total,field))return null;
    const candidate=bestEvidence(prior,field);
    const previous=candidate&&(prior?.passed===true||5*candidate.score<4*candidate.total)?candidate:null;
    const best=previous&&previous.score*total>score*previous.total?previous:{score,total};
    const historicalReview=prior?.historicalReview??(prior?.attempts>0&&prior.bestTotal===undefined?{score:prior.score,total:prior.total,bestScore:prior.bestScore,bestPercent:prior.bestPercent,passed:prior.passed,lastFormId:prior.lastFormId}:null);
    return {bestScore:best.score,bestTotal:best.total,bestPercent:Math.round(100*best.score/best.total),passed:5*best.score>=4*best.total,...(historicalReview?{historicalReview}:{})};
  }
  function objectiveText(record,field){const best=bestEvidence(record,field);return best?`${best.score} of ${best.total}${assessmentEvidencePassed(record,field)?" · Mastery":""}`:"No valid score recorded"}
 function scorePassed(rec,threshold){return Boolean(rec?.passed)&&Number(rec.bestScore||rec.score||0)>=threshold}
 function verificationPassed(){const v=state.verification||{};return Boolean(v.complete)&&Number(v.caseScore)>=32&&Number(v.cr1Score)>=16&&Number(v.cr2Score)>=16}
 function lessonDone(id){const r=state.lessonEvidence?.[id];return Boolean(r?.complete&&r?.attested)}
 function done(id){if(/^day\d\d$/.test(id))return lessonDone(id);if(["simulator","exercise"].includes(id))return !!state[id].complete;if(id==="circulation")return scorePassed(state.circulation,7);if(id==="feedback")return scorePassed(state.feedback,7);if(id==="case")return !!state.case.submitted&&Number(state.verification.caseScore)>=32;if(id==="quiz")return assessmentEvidencePassed(state.quiz,"quiz");if(id==="assessment")return assessmentEvidencePassed(state.assessment,"assessment");if(id==="verification")return verificationPassed();if(id==="reflection")return !!state.reflection.complete;return false}
 function complete(){return prerequisiteMet()&&REQ.every(done)}
 function syncRoot(){if(!identityStable()||!prerequisiteMet()||scienceConflict||localStorage.getItem(KEY)!==scienceLastSeen)return;const r=root(),set=new Set(Array.isArray(r.completedUnits)?r.completedUnits:[]);if(complete())set.add("u03");else set.delete("u03");const courseSequenceComplete=["u00","u01","u02","u03","u04","u05","u06","u07","u08","u09","u10","u11","u12"].every(id=>set.has(id));localStorage.setItem(ROOT,JSON.stringify({...r,pathway:r.pathway||"Core",completedUnits:[...set],notes:r.notes&&typeof r.notes==="object"?r.notes:{},lastVisitedUnit:prerequisiteMet()?"u03":(r.lastVisitedUnit||"u02"),courseSequenceComplete,updatedAt:new Date().toISOString()}))}
 let scienceLastSeen=identityStable()?localStorage.getItem(KEY):null,scienceConflict=false;
  window.addEventListener("storage",event=>{if((event.key==="khaemenes_active_learner_v1"&&!identityStable())||(KEY&&event.key===KEY&&event.newValue!==scienceLastSeen)){scienceConflict=true;window.alert("This learner's Unit 03 record changed in another tab. Reload before saving to protect newer work.");}});
  function save(){if(!requireIdentity())return false;if(!prerequisiteMet()){showGate();return false}
    if(scienceConflict||localStorage.getItem(KEY)!==scienceLastSeen){scienceConflict=true;window.alert("Unit 03 has newer saved work from another tab. Reload before saving.");return}
    state.updatedAt=new Date().toISOString();const serialized=JSON.stringify(state);
    localStorage.setItem(KEY,serialized);scienceLastSeen=serialized;syncRoot();update();return true}
 function toast(t){const b=$("#toast");if(!b)return;b.textContent=t;b.hidden=false;clearTimeout(toast.timer);toast.timer=setTimeout(()=>b.hidden=true,3600)}
 function theme(t){const v=["dark","light"].includes(t)?t:"dark";document.documentElement.dataset.theme=v;localStorage.setItem(THEME,v);const b=$("#themeToggle");if(b){b.textContent=v==="dark"?"☼":"◐";b.setAttribute("aria-label",`Switch to ${v==="dark"?"light":"dark"} theme`)}}
 function showGate(){let g=$("#sciencePrerequisiteGate");if(!g){g=document.createElement("section");g.id="sciencePrerequisiteGate";g.setAttribute("role","status");g.style.cssText="position:relative;z-index:50;width:min(920px,calc(100% - 32px));margin:28px auto;padding:24px;border:2px solid #a67b35;border-radius:14px;background:#fff8e7;color:#1d2730;box-shadow:0 14px 34px rgba(0,0,0,.14);text-align:center";const back=location.pathname.includes("/lessons/")?"../../unit-02/":"../unit-02/";g.innerHTML=`<p style="margin:0 0 8px;font-size:.8rem;letter-spacing:.12em;text-transform:uppercase;color:#7a5b1f">Mastery prerequisite</p><h2 style="margin:.2rem 0 .7rem">Unit 03 is locked</h2><p style="max-width:720px;margin:0 auto 16px;line-height:1.6">Unit 02 — Cells &amp; the Organization of Life must be fully completed and mastery-verified before Unit 03 progress can be recorded, including objective and human-scored performance evidence.</p><a href="${back}" style="display:inline-flex;padding:10px 16px;border-radius:7px;background:#17344a;color:#fff;text-decoration:none">Return to Unit 02</a>`;($("main")||document.body).prepend(g)}$$('[data-page-complete],[data-evidence],#caseForm button[type="submit"],#reflectionForm button[type="submit"],#verificationForm button[type="submit"]').forEach(el=>{el.disabled=true;el.setAttribute("aria-disabled","true")})}
 function record(){if(!$("#recordStatus"))return;$("#recordDate").textContent=new Date().toLocaleDateString();$("#recordStatus").textContent=complete()?"Complete · mastery verified":"In progress";$("#recordLessons").textContent=`${REQ.filter(id=>/^day\d\d$/.test(id)&&done(id)).length} of 15`;$("#recordLabs").textContent=`${Number(state.simulator.complete)+Number(done("circulation"))+Number(state.exercise.complete)+Number(done("feedback"))} of 4`;$("#recordCase").textContent=state.case.submitted?(Number(state.verification.caseScore)>=32?`${state.verification.caseScore}/40 · Mastery verified`:"Submitted · awaiting/needs rubric mastery"):"Not submitted";$("#recordQuiz").textContent=objectiveText(state.quiz,"quiz");$("#recordAssessment").textContent=objectiveText(state.assessment,"assessment");if($("#recordConstructed"))$("#recordConstructed").textContent=state.verification.reviewedAt?`CR1 ${state.verification.cr1Score}/20 · CR2 ${state.verification.cr2Score}/20${verificationPassed()?" · Mastery verified":""}`:"Awaiting human scoring";if($("#recordVerification"))$("#recordVerification").textContent=verificationPassed()?"Verified":"Not yet verified";$("#recordReflection").textContent=state.reflection.complete?"Recorded":"Not recorded";$("#recordReflectionText").textContent=state.reflection.text||"No reflection recorded.";if($("#caseScore")&&state.verification.caseScore!=null)$("#caseScore").value=state.verification.caseScore;if($("#cr1Score")&&state.verification.cr1Score!=null)$("#cr1Score").value=state.verification.cr1Score;if($("#cr2Score")&&state.verification.cr2Score!=null)$("#cr2Score").value=state.verification.cr2Score;if($("#reviewerName"))$("#reviewerName").value=state.verification.reviewer||""}
 function update(){if(!prerequisiteMet()){showGate();if($("#unitCompletionStatus"))$("#unitCompletionStatus").textContent="Unit 03 locked · Unit 02 mastery required";record();return}$("#sciencePrerequisiteGate")?.remove();$$("[data-requirement]").forEach(c=>{const d=done(c.dataset.requirement);c.dataset.complete=String(d);const s=$("[data-requirement-status]",c);if(s)s.textContent=d?"Complete":"Not complete"});const n=REQ.filter(done).length,pct=Math.round(n/REQ.length*100);if($("#unitProgressFill"))$("#unitProgressFill").style.width=`${pct}%`;if($("#unitProgressCount"))$("#unitProgressCount").textContent=`${n} of ${REQ.length} requirements`;if($("#unitProgressPercent"))$("#unitProgressPercent").textContent=`${pct}%`;if($("#unitCompletionStatus"))$("#unitCompletionStatus").textContent=complete()?"Unit 03 complete · mastery verified":"Unit 03 in progress";$$("[data-page-complete]").forEach(b=>{const id=b.dataset.pageComplete,d=lessonDone(id);b.disabled=false;b.removeAttribute("aria-disabled");b.setAttribute("aria-pressed",String(d));b.textContent=d?"Lesson Evidence Recorded ✓":"Record Lesson Evidence Complete";b.title=d?"This lesson's required portfolio evidence has been attested as complete.":"Use only after completing the lesson's required checkpoint, model, calculation, explanation, or portfolio evidence."});$$("[data-evidence]").forEach(b=>{const d=!!state[b.dataset.evidence]?.complete;b.disabled=d;b.textContent=d?"Evidence Recorded ✓":"Record Evidence Complete"});record()}
 function attestLesson(id){if(!prerequisiteMet())return showGate();const prior=state.lessonEvidence?.[id];if(prior?.complete){if(!confirm("Remove this lesson evidence-completion record? Use this only if the required lesson evidence is no longer complete."))return;delete state.lessonEvidence[id];state.completedPages=state.completedPages.filter(x=>x!==id);save();toast("Lesson evidence record removed.");return}const ok=confirm("Evidence attestation\n\nBefore recording this lesson complete, confirm that you actually completed the required lesson checkpoint, model, calculation, explanation, or portfolio evidence.\n\nSelect OK only if that evidence exists in your notebook, portfolio, saved work, or assigned activity.");if(!ok)return;state.lessonEvidence={...(state.lessonEvidence||{}),[id]:{complete:true,attested:true,completedAt:new Date().toISOString(),evidenceType:"lesson-required-work",provenance:"learner-attestation"}};if(!state.completedPages.includes(id))state.completedPages=[...state.completedPages,id];save();toast("Lesson evidence completion recorded with timestamp.")}
 function submitVerification(e){e.preventDefault();const caseScore=Number($("#caseScore")?.value),cr1Score=Number($("#cr1Score")?.value),cr2Score=Number($("#cr2Score")?.value),reviewer=$("#reviewerName")?.value.trim()||"",ack=Boolean($("#verificationAck")?.checked);if(!Number.isFinite(caseScore)||caseScore<0||caseScore>40||!Number.isFinite(cr1Score)||cr1Score<0||cr1Score>20||!Number.isFinite(cr2Score)||cr2Score<0||cr2Score>20){toast("Enter valid rubric scores: case study 0–40 and each constructed response 0–20.");return}if(!state.case.submitted){toast("Record the case-study submission before educator verification.");return}if(!reviewer||!ack){toast("Enter the reviewer name and confirm the evidence was actually reviewed.");return}const ok=caseScore>=32&&cr1Score>=16&&cr2Score>=16;state.verification={complete:ok,caseScore,caseTotal:40,cr1Score,cr1Total:20,cr2Score,cr2Total:20,reviewer,reviewedAt:new Date().toISOString()};save();toast(ok?"Human-scored Unit 03 mastery evidence verified.":"Scores recorded. One or more performance components remain below the 80% benchmark.")}
 function exportRecord(){if(!requireIdentity())return;if(!prerequisiteMet()){showGate();return}const payload={schema:"khaemenes-science-u03-v3",course:"KH-SCI-IIS9",unit:"u03",prerequisiteUnit02Verified:true,masteryVerified:complete(),exportedAt:new Date().toISOString(),state};const blob=new Blob([JSON.stringify(payload,null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=`KH-SCI-IIS9-unit03-record-${new Date().toISOString().slice(0,10)}.json`;document.body.append(a);a.click();a.remove();URL.revokeObjectURL(url);toast("Unit 03 record exported.")}
 function init(){theme(localStorage.getItem(THEME)||(matchMedia("(prefers-color-scheme: light)").matches?"light":"dark"));$("#themeToggle")?.addEventListener("click",()=>theme(document.documentElement.dataset.theme==="dark"?"light":"dark"));syncRoot();$$("[data-page-complete]").forEach(b=>b.onclick=()=>attestLesson(b.dataset.pageComplete));$$("[data-evidence]").forEach(b=>b.onclick=()=>{if(!prerequisiteMet())return showGate();state[b.dataset.evidence]={...state[b.dataset.evidence],complete:true,completedAt:new Date().toISOString()};save();toast("Evidence recorded.")});$("#caseForm")?.addEventListener("submit",e=>{e.preventDefault();if(!prerequisiteMet())return showGate();if(!$$('.case-check').every(x=>x.checked))return toast("Complete every case criterion before recording submission.");state.case={submitted:true,title:$("#caseTitle")?.value.trim()||"Integrated systems case study",completedAt:new Date().toISOString()};save();toast("Case study recorded; human rubric mastery is still required.")});$("#reflectionForm")?.addEventListener("submit",e=>{e.preventDefault();if(!prerequisiteMet())return showGate();const t=$("#reflectionText")?.value.trim()||"";if(t.length<80)return toast("Add a substantive reflection of at least 80 characters.");state.reflection={complete:true,text:t,completedAt:new Date().toISOString()};save();toast("Reflection recorded.")});$("#verificationForm")?.addEventListener("submit",submitVerification);$("#printPage")?.addEventListener("click",()=>print());$("#exportUnitRecord")?.addEventListener("click",exportRecord);update()}
 window.KhaemenesUnit03={identityStable,nextAssessmentEvidence,loadState:()=>identityStable()?state:load(),prerequisiteMet,saveState(next){if(!requireIdentity())return false;if(!prerequisiteMet())return showGate();const prior=state;state={...state,...next};if(save())return true;state=prior;return false},toast};document.addEventListener("DOMContentLoaded",init)
})();
(()=>{const marker="/courses/science/integrated-science-9/",path=window.location.pathname,at=path.indexOf(marker),base=at>=0?path.slice(0,at+marker.length):new URL("./",window.location.href).pathname;if(document.querySelector('script[data-science-theme-loader]'))return;const script=document.createElement("script");script.src=`${base}science-theme-loader.js`;script.defer=true;script.dataset.scienceThemeLoader="true";document.head.append(script)})();
/* Course-wide print evidence header (local/offline; never modifies records). */
(()=>{if(document.querySelector('script[data-science-print-evidence]'))return;const script=document.createElement("script");script.src=new URL("../../science-print-evidence.js",document.currentScript?.src||location.href).href;script.defer=true;script.dataset.sciencePrintEvidence="true";document.head.append(script)})();


/* Science 9 canonical Academy shell: presentation/navigation only; learner records are untouched. */
(()=>{const here=document.currentScript?.src||location.href;if(document.querySelector('script[data-science9-academy-shell]'))return;const s=document.createElement("script");s.src=new URL("../../science9-academy-shell-v1.js",here).href;s.defer=true;s.dataset.science9AcademyShell="true";document.head.append(s)})();
