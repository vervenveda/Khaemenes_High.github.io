/* Science 9 Unit 02 Academy identity authority. No legacy records are moved or deleted. */
(function(){
  "use strict";
  const PREFIX="kh_sci9_u02_learner_v1:";
  const ORIGINAL="khaemenes_science_u02_v1";
  const PROFILE="https://vervenveda.com/Khaemenes_High.github.io/grades/grade-09/student-profile/";
  function academyProfile(){try{return window.KhaemenesCourseEntryContract?.readAcademyProfile?.()||null}catch{return null}}
  function active(){const p=academyProfile();return typeof p?.learnerId==="string"&&p.learnerId.length?p.learnerId:null}
  function key(){const id=active();try{return id?PREFIX+encodeURIComponent(id)+":"+ORIGINAL:null}catch{return null}}
  function choose(){window.location.href=PROFILE;return false}
  // Recovery is an unsigned review export, never an academic record write.
  function recoveryCandidate(kind,legacyId){
    if(!window.KhaemenesUnit02?.identityStable?.())return null;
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
    if(ownershipAttested!==true||!candidate||!window.KhaemenesUnit02?.identityStable?.()||active()!==candidate.learner||key()!==candidate.target)return null;
    const kind=candidate.source===ORIGINAL?"shared":"named";
    const legacyId=kind==="named"?candidate.source.slice(PREFIX.length,-(":"+ORIGINAL).length):"";
    const current=recoveryCandidate(kind,legacyId);
    if(!current||current.source!==candidate.source||current.raw!==candidate.raw)return null;
    return {schema:"khaemenes-science-u02-legacy-review-v1",authority:"unsigned-review-only",proposedLearnerId:current.learner,sourceKey:current.source,ownershipAttested:true,exportedAt:new Date().toISOString(),assessmentSummary:current.assessmentSummary,originalRecord:JSON.parse(current.raw)};
  }
  function recoverLegacy(){
    if(!window.KhaemenesUnit02?.identityStable?.())return false;
    const dialog=document.createElement("dialog");dialog.setAttribute("aria-label","Historical evidence recovery");
    dialog.style.cssText="width:min(540px,calc(100% - 32px));max-height:85vh;overflow:auto;padding:24px;border:1px solid #cdbf9f;border-radius:7px;background:#fffdf8;color:#243038;font:400 16px/1.6 Nunito,Arial,sans-serif";
    dialog.innerHTML='<h2 style="background:#243038;color:#fff8e9;padding:12px;border-radius:7px;text-align:center;font-weight:400">Historical Evidence Recovery</h2><p>Prepare an unsigned review package for the active Academy learner. No grades or mastery will be restored automatically.</p><label>Original record type<select style="display:block;width:100%;font-size:16px"><option value="shared">Earlier shared-browser record</option><option value="named">Known legacy learner ID</option></select></label><label>Exact legacy ID (lowercase, for named records only)<input type="text" maxlength="32" autocomplete="off" style="display:block;width:100%;font-size:16px"></label><button type="button" data-preview>Check record</button><p role="status" aria-live="polite"></p><label><input type="checkbox"> I have verified that this historical work belongs to the active Academy learner.</label><div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:16px"><button type="button" data-export disabled>Export for review</button><button type="button" data-close>Close</button></div>';
    const select=dialog.querySelector("select"),input=dialog.querySelector("input[type=text]"),check=dialog.querySelector("input[type=checkbox]"),status=dialog.querySelector("[role=status]"),out=dialog.querySelector("[data-export]");
    let candidate=null;const reset=()=>{candidate=null;check.checked=false;out.disabled=true;status.textContent=""};
    select.onchange=reset;input.oninput=reset;check.onchange=()=>{out.disabled=!candidate||!check.checked};
    dialog.querySelector("[data-preview]").onclick=()=>{reset();candidate=recoveryCandidate(select.value,input.value.trim());status.textContent=candidate?"Record available for review: "+candidate.lessonCount+" distinct lesson markers. Verify ownership before exporting.":"No eligible record found, or learner changed. Nothing was modified."};
    out.onclick=()=>{if(!check.checked)return;const pkg=recoveryPackage(candidate,check.checked);if(!pkg){reset();status.textContent="Record or learner changed. Check again.";return}const url=URL.createObjectURL(new Blob([JSON.stringify(pkg,null,2)],{type:"application/json"}));const a=document.createElement("a");a.href=url;a.download="KH-SCI9-U02-legacy-review.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);status.textContent="Review package download requested. Original and active records remain unchanged.";out.disabled=true;candidate=null;check.checked=false};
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
    const msg=document.createElement("p");msg.textContent="Unit 02 follows the active Academy Student Profile. Select your existing Academy learner to continue. Earlier Science 9 records remain preserved; unmatched legacy IDs are not automatically assigned.";
    const button=document.createElement("button");button.type="button";button.textContent="Open Student Profile";button.style.cssText="border-radius:7px;padding:12px 20px;cursor:pointer";button.onclick=choose;
    inner.append(title,msg,button);panel.append(inner);document.body.append(panel);return false;
  }
  window.KhaemenesScienceU02Scope={active,key,choose,guard,recoverLegacy,recoveryCandidate,recoveryPackage,legacyKey:ORIGINAL,academyProfile};
  document.addEventListener("DOMContentLoaded",guard);
})();

"use strict";
(() => {
  const scope=window.KhaemenesScienceU02Scope;
  const boundLearner=scope.active(),KEY=scope.key(),ROOT_KEY=boundLearner?"kh_sci9_learner_v1:"+boundLearner+":khaemenes_science_integrated9_v1":null,THEME_KEY="khaemenes_theme";
  const academyIdentityRaw=()=>{try{return localStorage.getItem("khaemenes_active_learner_v1")}catch{return undefined}};
  const boundAcademyIdentity=academyIdentityRaw();
  function identityStable(){return !!boundLearner&&!!KEY&&!!ROOT_KEY&&boundAcademyIdentity!==undefined&&academyIdentityRaw()===boundAcademyIdentity&&scope.active()===boundLearner&&scope.key()===KEY}
  function requireIdentity(){if(identityStable())return true;window.alert("The Science 9 learner selection is missing or changed. Reopen this page from Student Profile before continuing. No record was saved.");return false}
  const REQUIREMENTS=["day01","day02","day03","day04","day05","day06","day07","day08","day09","day10","day11","day12","day13","day14","day15","microscopy","diffusion","transport","sav","model","quiz","assessment","verification","reflection"];
  const DEFAULT={
    completedPages:[],
    microscopy:{passed:false,score:0,total:6,bestScore:0,bestPercent:0,attempts:0},
    diffusion:{complete:false},transport:{complete:false},sav:{complete:false},
    model:{submitted:false,title:"",completedAt:null},
    quiz:{passed:false,score:0,total:15,bestScore:0,bestPercent:0,attempts:0},
    assessment:{passed:false,score:0,total:25,bestScore:0,bestPercent:0,attempts:0},
    verification:{complete:false,modelScore:null,modelTotal:40,cr1Score:null,cr1Total:20,cr2Score:null,cr2Total:20,reviewer:"",reviewedAt:null},
    reflection:{complete:false,text:""},updatedAt:null
  };
  const $=(s,p=document)=>p.querySelector(s),$$=(s,p=document)=>[...p.querySelectorAll(s)];
  function parse(raw,fallback){try{return JSON.parse(raw)??fallback}catch{return fallback}}
  function rootState(){return identityStable()?parse(localStorage.getItem(ROOT_KEY),{}):{}}
  function prerequisiteStatus(){
    if(!identityStable())return "locked";
    const r=rootState(),hasMarker=Array.isArray(r.completedUnits)&&r.completedUnits.includes("u01");
    if(r.unit01AcademyAuthority==="v2"&&hasMarker)return "verified";
    if((!r.unit01AcademyAuthority&&hasMarker)||(r.unit01HistoricalReview?.hadCompletionMarker===true&&r.unit01HistoricalReview.status==="pending-ownership-review"))return "historical-review";
    return "locked";
  }
  function prerequisiteMet(){return prerequisiteStatus()!=="locked"}
  function prerequisiteVerified(){return prerequisiteStatus()==="verified"}
  function load(){const s=identityStable()?parse(localStorage.getItem(KEY),{}):{};return {...DEFAULT,...s,completedPages:Array.isArray(s.completedPages)?s.completedPages:[],microscopy:{...DEFAULT.microscopy,...(s.microscopy||{})},diffusion:{...DEFAULT.diffusion,...(s.diffusion||{})},transport:{...DEFAULT.transport,...(s.transport||{})},sav:{...DEFAULT.sav,...(s.sav||{})},model:{...DEFAULT.model,...(s.model||{})},quiz:{...DEFAULT.quiz,...(s.quiz||{})},assessment:{...DEFAULT.assessment,...(s.assessment||{})},verification:{...DEFAULT.verification,...(s.verification||{})},reflection:{...DEFAULT.reflection,...(s.reflection||{})}}}
  let state=load();
  // Preserve score/denominator pairs. Historical mixed-form maxima without
  // a reliable denominator are not promoted into mastery evidence.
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
  function quizPassed(){return assessmentEvidencePassed(state.quiz,"quiz")}
  function assessmentPassed(){return assessmentEvidencePassed(state.assessment,"assessment")}
  function nextAssessmentEvidence(prior,field,score,total){
    if(!validPair(score,total,field))return null;
    const candidate=bestEvidence(prior,field);
    const previous=candidate&&(prior?.passed===true||5*candidate.score<4*candidate.total)?candidate:null;
    const best=previous&&previous.score*total>score*previous.total?previous:{score,total};
    const historicalReview=prior?.historicalReview??(prior?.attempts>0&&prior.bestTotal===undefined?{score:prior.score,total:prior.total,bestScore:prior.bestScore,bestPercent:prior.bestPercent,passed:prior.passed,lastFormId:prior.lastFormId}:null);
    return {bestScore:best.score,bestTotal:best.total,bestPercent:Math.round(100*best.score/best.total),passed:5*best.score>=4*best.total,...(historicalReview?{historicalReview}:{})};
  }
  function microscopyPassed(){return !!state.microscopy.passed&&Number(state.microscopy.bestScore||state.microscopy.score||0)>=5}
  function verificationPassed(){const v=state.verification||{};return !!v.complete&&Number(v.modelScore)>=32&&Number(v.cr1Score)>=16&&Number(v.cr2Score)>=16}
  function done(id){if(/^day\d\d$/.test(id))return state.completedPages.includes(id);if(id==="microscopy")return microscopyPassed();if(["diffusion","transport","sav"].includes(id))return !!state[id].complete;if(id==="model")return !!state.model.submitted&&Number(state.verification.modelScore)>=32;if(id==="quiz")return quizPassed();if(id==="assessment")return assessmentPassed();if(id==="verification")return verificationPassed();if(id==="reflection")return !!state.reflection.complete;return false}
  function complete(){return prerequisiteVerified()&&REQUIREMENTS.every(done)}
  function syncRoot(){if(!identityStable()||!prerequisiteVerified()||scienceConflict||localStorage.getItem(KEY)!==scienceLastSeen)return;const r=rootState(),set=new Set(Array.isArray(r.completedUnits)?r.completedUnits:[]),isComplete=complete();if(isComplete)set.add("u02");else set.delete("u02");const courseSequenceComplete=["u00","u01","u02","u03","u04","u05","u06","u07","u08","u09","u10","u11","u12"].every(id=>set.has(id));localStorage.setItem(ROOT_KEY,JSON.stringify({...r,pathway:r.pathway||"Core",completedUnits:[...set],notes:r.notes&&typeof r.notes==="object"?r.notes:{},lastVisitedUnit:prerequisiteMet()?"u02":(r.lastVisitedUnit||"u01"),courseSequenceComplete,updatedAt:new Date().toISOString()}))}
  let scienceLastSeen=identityStable()?localStorage.getItem(KEY):null,scienceConflict=false;
  window.addEventListener("storage",event=>{if((event.key==="khaemenes_active_learner_v1"&&!identityStable())||(KEY&&event.key===KEY&&event.newValue!==scienceLastSeen)){scienceConflict=true;window.alert("This learner's Unit 02 record changed in another tab. Reload before saving to protect newer work.");}});
  function save(){if(!requireIdentity())return false;if(!prerequisiteMet()){showPrerequisiteGate();return false}
    if(scienceConflict||localStorage.getItem(KEY)!==scienceLastSeen){scienceConflict=true;window.alert("Unit 02 has newer saved work from another tab. Reload before saving.");return}
    state.updatedAt=new Date().toISOString();const serialized=JSON.stringify(state);
    localStorage.setItem(KEY,serialized);scienceLastSeen=serialized;syncRoot();update();return true}
  function theme(t){const v=["dark","light"].includes(t)?t:"dark";document.documentElement.dataset.theme=v;localStorage.setItem(THEME_KEY,v);const b=$("#themeToggle");if(b){b.textContent=v==="dark"?"☼":"◐";b.setAttribute("aria-label",`Switch to ${v==="dark"?"light":"dark"} theme`)}}
  function toast(m){const b=$("#toast");if(!b)return;b.textContent=m;b.hidden=false;clearTimeout(toast.timer);toast.timer=setTimeout(()=>b.hidden=true,3200)}
  function repairPortalLinks(){const repositoryRoot=location.pathname.includes("/lessons/")?"../../../../../../":"../../../../../";$$('a').forEach(link=>{const label=link.textContent.replace(/\s+/g," ").trim();if(label==="High School")link.href=`${repositoryRoot}index.html`;else if(label==="Grade 9")link.href=`${repositoryRoot}grades/grade-09/`})}
  function showPrerequisiteGate(){let gate=$("#sciencePrerequisiteGate");if(!gate){gate=document.createElement("section");gate.id="sciencePrerequisiteGate";gate.setAttribute("role","status");gate.style.cssText="position:relative;z-index:50;width:min(920px,calc(100% - 32px));margin:28px auto;padding:24px;border:2px solid #a67b35;border-radius:14px;background:#fff8e7;color:#1d2730;box-shadow:0 14px 34px rgba(0,0,0,.14);text-align:center";const back=location.pathname.includes("/lessons/")?"../../unit-01/":"../unit-01/";gate.innerHTML=`<p style="margin:0 0 8px;font-size:.8rem;letter-spacing:.12em;text-transform:uppercase;color:#7a5b1f">Mastery prerequisite</p><h2 style="margin:.2rem 0 .7rem">Unit 02 is locked</h2><p style="max-width:720px;margin:0 auto 16px;line-height:1.6">Unit 01 — Scientific Inquiry, Measurement &amp; Evidence must be fully completed and mastery-verified before Unit 02 progress can be recorded.</p><a href="${back}" style="display:inline-flex;padding:10px 16px;border-radius:7px;background:#17344a;color:#fff;text-decoration:none">Return to Unit 01</a>`;($("main")||document.body).prepend(gate)}$$('[data-page-complete],[data-evidence],#modelForm button[type="submit"],#reflectionForm button[type="submit"],#verificationForm button[type="submit"]').forEach(el=>{el.disabled=true;el.setAttribute("aria-disabled","true")});$$('a[href*="mastery"],a[href*="assessment"],a[href*="lessons/"]').forEach(a=>{a.setAttribute("aria-disabled","true");a.onclick=e=>{if(!prerequisiteMet()){e.preventDefault();gate.scrollIntoView({behavior:"smooth",block:"center"})}}})}
  function toggle(id){if(!prerequisiteMet())return showPrerequisiteGate();const s=new Set(state.completedPages);s.has(id)?s.delete(id):s.add(id);state.completedPages=[...s];save();toast(s.has(id)?"Lesson marked complete.":"Lesson completion removed.")}
  function evidence(type){if(!prerequisiteMet())return showPrerequisiteGate();state[type]={...state[type],complete:true,completedAt:new Date().toISOString()};save();toast("Evidence recorded.")}
  function submitVerification(e){e.preventDefault();if(!prerequisiteMet())return showPrerequisiteGate();const modelScore=Number($("#modelScore")?.value),cr1Score=Number($("#cr1Score")?.value),cr2Score=Number($("#cr2Score")?.value),reviewer=$("#reviewerName")?.value.trim()||"",ack=!!$("#verificationAck")?.checked;if(!Number.isFinite(modelScore)||modelScore<0||modelScore>40||!Number.isFinite(cr1Score)||cr1Score<0||cr1Score>20||!Number.isFinite(cr2Score)||cr2Score<0||cr2Score>20){toast("Enter valid scores: model 0–40; each constructed response 0–20.");return}if(!reviewer||!ack){toast("Enter the reviewer name and confirm that the evidence was reviewed.");return}const ok=modelScore>=32&&cr1Score>=16&&cr2Score>=16;state.verification={complete:ok,modelScore,modelTotal:40,cr1Score,cr1Total:20,cr2Score,cr2Total:20,reviewer,reviewedAt:new Date().toISOString()};save();toast(ok?"Human-scored Unit 02 mastery verified.":"Scores recorded. One or more performance components remain below 80%.")}
  function scoreText(record,field){const best=bestEvidence(record,field);return best?`${best.score} of ${best.total}${assessmentEvidencePassed(record,field)?" · Mastery":""}`:"No valid score recorded"}
  function update(){if(!prerequisiteMet()){showPrerequisiteGate();if($("#unitCompletionStatus"))$("#unitCompletionStatus").textContent="Unit 02 locked · Unit 01 mastery required";return}$("#sciencePrerequisiteGate")?.remove();
    if(prerequisiteStatus()==="historical-review"&&document.body&&!$("#unit01HistoricalNotice")){
      const notice=document.createElement("aside");notice.id="unit01HistoricalNotice";notice.setAttribute("role","status");notice.style.cssText="margin:16px auto;padding:16px;max-width:920px;border:1px solid #cdbf9f;border-radius:7px;background:#fffdf8;color:#243038";notice.textContent="Unit 01 historical completion is pending ownership review. You may continue Unit 02 coursework and save evidence. New Unit 02 mastery cannot be certified until Unit 01 is verified.";
      const link=document.createElement("a");link.textContent=" Review Unit 01 evidence";link.href=location.pathname.includes("/lessons/")?"../../unit-01/":"../unit-01/";notice.append(link);($("main")||document.body).prepend(notice);
    }else if(prerequisiteVerified())$("#unit01HistoricalNotice")?.remove();
    $$("[data-requirement]").forEach(c=>{const v=done(c.dataset.requirement);c.dataset.complete=String(v);const s=$("[data-requirement-status]",c);if(s)s.textContent=v?"Complete":"Not complete"});const count=REQUIREMENTS.filter(done).length,pct=Math.round(count/REQUIREMENTS.length*100);if($("#unitProgressFill"))$("#unitProgressFill").style.width=`${pct}%`;if($("#unitProgressCount"))$("#unitProgressCount").textContent=`${count} of ${REQUIREMENTS.length} requirements`;if($("#unitProgressPercent"))$("#unitProgressPercent").textContent=`${pct}%`;if($("#unitCompletionStatus"))$("#unitCompletionStatus").textContent=complete()?"Unit 02 complete · mastery verified":"Unit 02 in progress";$$("[data-page-complete]").forEach(b=>{const v=state.completedPages.includes(b.dataset.pageComplete);b.disabled=false;b.removeAttribute("aria-disabled");b.setAttribute("aria-pressed",String(v));b.textContent=v?"Lesson Complete ✓":"Mark Lesson Complete"});$$("[data-evidence]").forEach(b=>{const v=!!state[b.dataset.evidence]?.complete;b.disabled=v;b.textContent=v?"Evidence Recorded ✓":"Record Evidence Complete"});if($("#modelTitle"))$("#modelTitle").value=state.model.title||"";if($("#reflectionText"))$("#reflectionText").value=state.reflection.text||"";if($("#modelScore")&&state.verification.modelScore!=null)$("#modelScore").value=state.verification.modelScore;if($("#cr1Score")&&state.verification.cr1Score!=null)$("#cr1Score").value=state.verification.cr1Score;if($("#cr2Score")&&state.verification.cr2Score!=null)$("#cr2Score").value=state.verification.cr2Score;if($("#reviewerName"))$("#reviewerName").value=state.verification.reviewer||"";if($("#recordStatus")){ $("#recordDate").textContent=new Date().toLocaleDateString();$("#recordStatus").textContent=complete()?"Complete · mastery verified":"In progress";$("#recordLessons").textContent=`${state.completedPages.filter(x=>/^day\d\d$/.test(x)).length} of 15`;$("#recordLabs").textContent=`${Number(microscopyPassed())+Number(state.diffusion.complete)+Number(state.transport.complete)+Number(state.sav.complete)} of 4`;$("#recordModel").textContent=state.model.submitted?(Number(state.verification.modelScore)>=32?`${state.verification.modelScore}/40 · Mastery verified`:"Submitted · awaiting/needs rubric mastery"):"Not submitted";$("#recordQuiz").textContent=scoreText(state.quiz,"quiz");$("#recordAssessment").textContent=scoreText(state.assessment,"assessment");if($("#recordConstructed"))$("#recordConstructed").textContent=state.verification.reviewedAt?`CR1 ${state.verification.cr1Score}/20 · CR2 ${state.verification.cr2Score}/20${verificationPassed()?" · Mastery verified":""}`:"Awaiting human scoring";if($("#recordVerification"))$("#recordVerification").textContent=verificationPassed()?"Verified":"Not yet verified";$("#recordReflection").textContent=state.reflection.complete?"Recorded":"Not recorded";$("#recordReflectionText").textContent=state.reflection.text||"No reflection recorded."}}
  function exportRecord(){if(!requireIdentity())return;if(!prerequisiteMet())return showPrerequisiteGate();const payload={schema:"khaemenes-science-u02-v2",course:"KH-SCI-IIS9",unit:"u02",prerequisiteUnit01Verified:prerequisiteVerified(),prerequisiteUnit01Status:prerequisiteStatus(),masteryVerified:complete(),exportedAt:new Date().toISOString(),state};const blob=new Blob([JSON.stringify(payload,null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=`KH-SCI-IIS9-unit02-record-${new Date().toISOString().slice(0,10)}.json`;document.body.append(a);a.click();a.remove();URL.revokeObjectURL(url);toast("Unit 02 record exported.")}
  function init(){repairPortalLinks();theme(localStorage.getItem(THEME_KEY)||(matchMedia("(prefers-color-scheme: light)").matches?"light":"dark"));$("#themeToggle")?.addEventListener("click",()=>theme(document.documentElement.dataset.theme==="dark"?"light":"dark"));$$("[data-page-complete]").forEach(b=>b.addEventListener("click",()=>toggle(b.dataset.pageComplete)));$$("[data-evidence]").forEach(b=>b.addEventListener("click",()=>evidence(b.dataset.evidence)));$("#modelForm")?.addEventListener("submit",e=>{e.preventDefault();if(!prerequisiteMet())return showPrerequisiteGate();const checks=$$(".model-check");if(!checks.length||!checks.every(x=>x.checked)){toast("Complete every model criterion.");return}state.model={submitted:true,title:$("#modelTitle")?.value.trim()||"Cell model",completedAt:new Date().toISOString()};save();toast("Cell model submitted; rubric mastery verification is still required.")});$("#verificationForm")?.addEventListener("submit",submitVerification);$("#reflectionForm")?.addEventListener("submit",e=>{e.preventDefault();if(!prerequisiteMet())return showPrerequisiteGate();const text=$("#reflectionText")?.value.trim()||"";if(text.length<80){toast("Add a substantive reflection of at least 80 characters.");return}state.reflection={complete:true,text,completedAt:new Date().toISOString()};save();toast("Reflection recorded.")});$("#printPage")?.addEventListener("click",()=>window.print());$("#exportUnitRecord")?.addEventListener("click",exportRecord);syncRoot();update()}
  window.KhaemenesUnit02={identityStable,nextAssessmentEvidence,loadState:()=>JSON.parse(JSON.stringify(identityStable()?state:load())),prerequisiteMet,prerequisiteStatus,prerequisiteVerified,masteryVerified:complete,saveState(next){if(!requireIdentity())return;if(!prerequisiteMet())return showPrerequisiteGate();const prior=state;state={...state,...next};if(save())return true;state=prior;return false},toast};
  document.addEventListener("DOMContentLoaded",init);
})();
(() => {const marker="/courses/science/integrated-science-9/",path=window.location.pathname,at=path.indexOf(marker),base=at>=0?path.slice(0,at+marker.length):new URL("./",window.location.href).pathname;if(document.querySelector('script[data-science-theme-loader]'))return;const script=document.createElement("script");script.src=`${base}science-theme-loader.js`;script.defer=true;script.dataset.scienceThemeLoader="true";document.head.append(script)})();
/* Course-wide print evidence header (local/offline; never modifies records). */
(()=>{if(document.querySelector('script[data-science-print-evidence]'))return;const script=document.createElement("script");script.src=new URL("../../science-print-evidence.js",document.currentScript?.src||location.href).href;script.defer=true;script.dataset.sciencePrintEvidence="true";document.head.append(script)})();


/* Science 9 canonical Academy shell: presentation/navigation only; learner records are untouched. */
(()=>{const here=document.currentScript?.src||location.href;if(document.querySelector('script[data-science9-academy-shell]'))return;const s=document.createElement("script");s.src=new URL("../../science9-academy-shell-v1.js",here).href;s.defer=true;s.dataset.science9AcademyShell="true";document.head.append(s)})();
