/* Science 9 Unit 04 Academy identity authority. No legacy records are moved or deleted. */
(function(){
  "use strict";
  // The old lowercase keys may be ambiguous, even when they happen to match an Academy ID.
  const PREFIX="kh_sci9_u04_learner_v2:",LEGACY_PREFIX="kh_sci9_u04_learner_v1:";
  const ORIGINAL="khaemenes_science_u04_v1";
  const REVIEW_PREFIX="kh_sci9_u04_review_v1:";
  const reviewKey=id=>REVIEW_PREFIX+encodeURIComponent(id);
  const reviewStatus=()=>{if(!window.KhaemenesUnit04?.identityStable?.())return null;try{const id=active(),raw=localStorage.getItem(reviewKey(id)),r=JSON.parse(raw||"null");return r?.schema==="khaemenes-science-u04-review-receipt-v1"&&r.learnerId===id&&Array.isArray(r.receipts)?r:null}catch{return null}};
  const PROFILE="https://vervenveda.com/Khaemenes_High.github.io/grades/grade-09/student-profile/";
  function academyProfile(){try{return window.KhaemenesCourseEntryContract?.readAcademyProfile?.()||null}catch{return null}}
  function active(){const p=academyProfile();return typeof p?.learnerId==="string"&&p.learnerId.length?p.learnerId:null}
  function key(){const id=active();try{return id?PREFIX+encodeURIComponent(id)+":"+ORIGINAL:null}catch{return null}}
  function choose(){window.location.href=PROFILE;return false}
  // Recovery is an unsigned review export, never an academic record write.
  function recoveryCandidate(kind,legacyId){
    if(!window.KhaemenesUnit04?.identityStable?.())return null;
    const learner=active(),target=key();
    if(!learner||!target)return null;
    if(kind!=="shared"&&kind!=="named")return null;
    if(kind==="named"&&(typeof legacyId!=="string"||!/^[a-z0-9_-]{3,32}$/.test(legacyId)))return null;
    const source=kind==="shared"?ORIGINAL:LEGACY_PREFIX+legacyId+":"+ORIGINAL;
    if(source===target)return null;
    try{
      const raw=localStorage.getItem(source);if(raw&&raw.length>2000000)return null;
      const notes=[];
      if(kind==="named")for(let i=0;i<localStorage.length;i++){
        const k=localStorage.key(i),prefix="kh_sci9_formative_v1:"+legacyId+":units/unit-04/";
        if(!k?.startsWith(prefix))continue;
        const activity=k.slice(("kh_sci9_formative_v1:"+legacyId+":").length);
        if(!/^units\/unit-04\/[a-z0-9-]+\.html$/.test(activity))continue;
        const bytes=localStorage.getItem(k);if(!bytes||bytes.length>200000)continue;
        let n;try{n=JSON.parse(bytes)}catch{continue}
        if(n?.schema==="khaemenes-science-formative-v1"&&n.learner===legacyId&&n.activity===activity&&typeof n.notes==="string"&&n.notes.length<=100000)notes.push({key:k,raw:bytes});
      }
      notes.sort((a,b)=>a.key.localeCompare(b.key));if(notes.length>24||(!raw&&!notes.length))return null;
      const record=raw?JSON.parse(raw):{completedPages:[]};
      if(!record||typeof record!=="object"||Array.isArray(record)||!Array.isArray(record.completedPages)||!record.completedPages.every(x=>typeof x==="string"&&/^day(?:0[1-9]|1[0-5])$/.test(x)))return null;
      const assessmentSummary={};
      for(const [field,totals] of [["quiz",[15,20]],["assessment",[25,30]]]){
        const v=record[field],score=v?.score,total=v?.total;
        const valid=Number.isInteger(score)&&totals.includes(total)&&score>=0&&score<=total;
        assessmentSummary[field]=valid?{score,total,meetsNumericThreshold:5*score>=4*total,requiresReview:true}:{requiresReview:true};
      }
      return {learner,target,source,raw,notes,assessmentSummary,lessonCount:new Set(record.completedPages).size};
    }catch{return null}
  }
  function recoveryPackage(candidate,ownershipAttested){
    if(ownershipAttested!==true||!candidate||!window.KhaemenesUnit04?.identityStable?.()||active()!==candidate.learner||key()!==candidate.target)return null;
    const kind=candidate.source===ORIGINAL?"shared":"named";
    const legacyId=kind==="named"?candidate.source.slice(LEGACY_PREFIX.length,-(":"+ORIGINAL).length):"";
    const current=recoveryCandidate(kind,legacyId);
    if(!current||current.source!==candidate.source||current.raw!==candidate.raw||JSON.stringify(current.notes)!==JSON.stringify(candidate.notes))return null;
    return {schema:"khaemenes-science-u04-legacy-review-v1",authority:"unsigned-review-only",proposedLearnerId:current.learner,sourceKey:current.source,ownershipAttested:true,exportedAt:new Date().toISOString(),assessmentSummary:current.assessmentSummary,originalRecord:current.raw?JSON.parse(current.raw):null,originalFormativeNotes:current.notes.map(n=>({sourceKey:n.key,record:JSON.parse(n.raw)}))};
  }
  // Record an attested review request, never a grade, mastery flag, or ownership certificate.
  function recordReview(candidate,attested){
    const pkg=recoveryPackage(candidate,attested);if(!pkg)return false;
    const target=reviewKey(pkg.proposedLearnerId);
    try{
      const before=localStorage.getItem(target),prior=before?reviewStatus():null;
      if(before&&!prior)return false;
      const receipts=prior?.receipts||[];
      if(receipts.some(r=>r.sourceKey===pkg.sourceKey))return true;
      if(receipts.length>=24||!window.KhaemenesUnit04.identityStable()||localStorage.getItem(target)!==before)return false;
      const next=JSON.stringify({schema:"khaemenes-science-u04-review-receipt-v1",learnerId:pkg.proposedLearnerId,receipts:[...receipts,{sourceKey:pkg.sourceKey,status:"pending-review",requestedAt:pkg.exportedAt}]});
      localStorage.setItem(target,next);return localStorage.getItem(target)===next;
    }catch{return false}
  }
  function recoverLegacy(){
    if(!window.KhaemenesUnit04?.identityStable?.())return false;
    const dialog=document.createElement("dialog");dialog.setAttribute("aria-label","Historical evidence recovery");
    dialog.style.cssText="width:min(540px,calc(100% - 32px));max-height:85vh;overflow:auto;padding:24px;border:1px solid #cdbf9f;border-radius:7px;background:#fffdf8;color:#243038;font:400 16px/1.6 Nunito,Arial,sans-serif";
    dialog.innerHTML='<h2 style="background:#243038;color:#fff8e9;padding:12px;border-radius:7px;text-align:center;font-weight:400">Historical Evidence Recovery</h2><p>Prepare an unsigned review package for the active Academy learner. No grades or mastery will be restored automatically. Legacy records may be ambiguous. Only an authorized reviewer can establish ownership; the local attestation is not proof.</p><label>Original record type<select style="display:block;width:100%;font-size:16px"><option value="shared">Earlier shared-browser record</option><option value="named">Known legacy learner ID</option></select></label><label>Exact legacy ID (lowercase, for named records and notes)<input type="text" maxlength="32" autocomplete="off" style="display:block;width:100%;font-size:16px"></label><button type="button" data-preview>Check record</button><p role="status" aria-live="polite"></p><label><input type="checkbox"> I attest that this work belongs to the active Academy learner and request review.</label><div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:16px"><button type="button" data-export disabled>Export for review</button><button type="button" data-close>Close</button></div>';
    const select=dialog.querySelector("select"),input=dialog.querySelector("input[type=text]"),check=dialog.querySelector("input[type=checkbox]"),status=dialog.querySelector("[role=status]"),out=dialog.querySelector("[data-export]");
    let candidate=null;const reset=()=>{candidate=null;check.checked=false;out.disabled=true;status.textContent=""};
    select.onchange=reset;input.oninput=reset;check.onchange=()=>{out.disabled=!candidate||!check.checked};
    dialog.querySelector("[data-preview]").onclick=()=>{reset();candidate=recoveryCandidate(select.value,input.value.trim());status.textContent=candidate?"Record available for review: "+candidate.lessonCount+" distinct lesson markers; "+candidate.notes.length+" formative notes. Verify ownership before exporting.":"No eligible record found, or learner changed. Nothing was modified."};
    out.onclick=()=>{if(!check.checked)return;const pkg=recoveryPackage(candidate,check.checked);if(!pkg){reset();status.textContent="Record or learner changed. Check again.";return}const recorded=recordReview(candidate,true);const url=URL.createObjectURL(new Blob([JSON.stringify(pkg,null,2)],{type:"application/json"}));const a=document.createElement("a");a.href=url;a.download="KH-SCI9-U04-legacy-review.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);status.textContent="Review package download requested. "+(recorded?"Pending review recorded locally. ":"Local review receipt unavailable. ")+"Original and active academic records remain unchanged.";out.disabled=true;candidate=null;check.checked=false};
    dialog.querySelector("[data-close]").onclick=()=>dialog.close();
    dialog.addEventListener("close",()=>dialog.remove(),{once:true});
    dialog.querySelectorAll("button").forEach(button=>button.style.cssText="min-height:44px;padding:8px 12px;border:1px solid #243038;border-radius:7px;background:#243038;color:#fff8e9;font:400 16px Nunito,Arial,sans-serif");
    document.body.append(dialog);dialog.showModal();return true;
  }
  function guard(){
    if(active()&&window.KhaemenesUnit04?.identityStable?.()){
      if(!document.getElementById("scienceLearnerSwitch")){
        const bar=document.createElement("div");bar.id="scienceLearnerSwitch";
        bar.style.cssText="position:fixed;z-index:9998;right:8px;bottom:8px;padding:8px 12px;border:1px solid #8c826b;border-radius:7px;background:#fff;color:#181818;font:14px Arial,sans-serif";
        const name=document.createElement("span");name.textContent="Academy learner: "+(academyProfile()?.name||"Learner")+" "+(reviewStatus()?.receipts.length?"· Historical review pending ":"");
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
    const msg=document.createElement("p");msg.textContent="Unit 04 follows the active Academy Student Profile. Select your existing Academy learner to continue. Earlier Science 9 records remain preserved separately; prior work can be exported for ownership review. Reload this unit after switching learners.";
    const button=document.createElement("button");button.type="button";button.textContent="Open Student Profile";button.style.cssText="border-radius:7px;padding:12px 20px;cursor:pointer";button.onclick=choose;
    inner.append(title,msg,button);panel.append(inner);document.body.append(panel);return false;
  }
  window.KhaemenesScienceU04Scope={active,key,choose,guard,recoverLegacy,recoveryCandidate,recoveryPackage,recordReview,reviewStatus,legacyKey:ORIGINAL,academyProfile};
  document.addEventListener("DOMContentLoaded",guard);
})();

"use strict";
(() => {
  const scope=window.KhaemenesScienceU04Scope;
  const boundLearner=scope.active(),KEY=scope.key(),ROOT_KEY=boundLearner?"kh_sci9_learner_v1:"+boundLearner+":khaemenes_science_integrated9_v1":null;
  const readRaw=k=>{try{return localStorage.getItem(k)}catch{return undefined}};
  const boundAcademyIdentity=readRaw("khaemenes_active_learner_v1");
  let identityInvalidated=false;
  function identityStable(){
    if(identityInvalidated)return false;
    if(!boundLearner||!KEY||!ROOT_KEY||boundAcademyIdentity===undefined||readRaw("khaemenes_active_learner_v1")!==boundAcademyIdentity||scope.active()!==boundLearner||scope.key()!==KEY){identityInvalidated=true;return false}
    return true;
  }
  function requireIdentity(){if(identityStable())return true;window.alert("The Academy learner selection is missing or changed. Reopen Unit 04 from Student Profile. No record was saved.");return false}
  const THEME_KEY = "khaemenes_theme";
  const REQUIREMENTS = ["day01", "day02", "day03", "day04", "day05", "day06", "day07", "day08", "day09", "day10", "day11", "day12", "day13", "day14", "day15", "cycle", "meiosis", "probability", "variation", "case", "quiz", "assessment", "reflection"];
  const DEFAULT = {
    completedPages: [],
    cycle: {passed:false,score:0,total:8,attempts:0},
    meiosis: {passed:false,score:0,total:8,attempts:0},
    probability: {complete:false},
    variation: {complete:false},
    case: {submitted:false,title:""},
    quiz: {passed:false,score:0,total:15,attempts:0},
    assessment: {passed:false,score:0,total:25,attempts:0},
    reflection: {complete:false,text:""}
  };
  const $ = (s,p=document) => p.querySelector(s);
  const $$ = (s,p=document) => [...p.querySelectorAll(s)];
  const parse = (raw,fallback) => {
    try { return JSON.parse(raw) || fallback; } catch { return fallback; }
  };
  function validRecord(raw){if(raw===null)return true;if(typeof raw!=="string")return false;try{const v=JSON.parse(raw);return !!v&&typeof v==="object"&&!Array.isArray(v)}catch{return false}}
  function load(){
    const raw=identityStable()?readRaw(KEY):null;
    const saved=validRecord(raw)?parse(raw,{}):{};
    const next={...DEFAULT,...saved};
    for(const key of ["cycle","meiosis","probability","variation","case","quiz","assessment","reflection"])next[key]={...DEFAULT[key],...(saved[key]||{})};
    next.completedPages=Array.isArray(saved.completedPages)?[...saved.completedPages]:[];
    return next;
  }
  let state=load();

  function validPair(score,total,field){return Number.isInteger(score)&&Number.isInteger(total)&&score>=0&&score<=total&&({quiz:[15,20],assessment:[25,30],lab:[8]}[field]||[]).includes(total)}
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
  function labPassed(record){return record?.passed===true&&validPair(record.score,record.total,"lab")&&5*record.score>=4*record.total}
  function isComplete(id) {
    if (/^day/.test(id)) return state.completedPages.includes(id);
    if (["cycle","meiosis"].includes(id)) return labPassed(state[id]);
    if (["quiz","assessment"].includes(id)) return assessmentEvidencePassed(state[id],id);
    if (["probability","variation"].includes(id)) return Boolean(state[id].complete);
    if (id === "case") return Boolean(state.case.submitted);
    if (id === "reflection") return Boolean(state.reflection.complete);
    return false;
  }
  function unitComplete() { return REQUIREMENTS.every(isComplete); }
  function syncRoot(previousCanonical=true){
    if(!identityStable()||scienceConflict||readRaw(KEY)!==scienceLastSeen||scienceLastSeen==null)return false;
    const isComplete=unitComplete();
    const rootRaw=readRaw(ROOT_KEY);if(!validRecord(rootRaw))return false;
    const root=parse(rootRaw,{});
    const completed=new Set(Array.isArray(root.completedUnits)?root.completedUnits:[]);
    // Preserve any pre-v2 completion claim before replacing it with verified v2 state.
    const historical=(!previousCanonical&&completed.has("u04")&&!root.unit04HistoricalReview)?{status:"pending-review",previousCompletionMarker:true,recordedAt:new Date().toISOString()}:root.unit04HistoricalReview;
    if(isComplete) completed.add("u04");
    else completed.delete("u04");
    const courseSequenceComplete=["u00","u01","u02","u03","u04","u05","u06","u07","u08","u09","u10","u11","u12"].every(id=>completed.has(id));
    const serialized=JSON.stringify({
      ...root,
      ...(historical?{unit04HistoricalReview:historical}:{}),
      pathway:root.pathway||"Core",
      completedUnits:[...completed],
      notes:root.notes&&typeof root.notes==="object"?root.notes:{},
      lastVisitedUnit:"u04",
      courseSequenceComplete,
      updatedAt:new Date().toISOString()
    });
    try{if(!identityStable()||readRaw(ROOT_KEY)!==rootRaw)return false;localStorage.setItem(ROOT_KEY,serialized);return readRaw(ROOT_KEY)===serialized}catch{return false}
  }
  let scienceLastSeen=identityStable()?readRaw(KEY):undefined,scienceConflict=!validRecord(scienceLastSeen);
  window.addEventListener("storage",event=>{
    if(event.key==="khaemenes_active_learner_v1"&&event.newValue!==boundAcademyIdentity)identityInvalidated=true;
    if(event.key==="khaemenes_family_registry_v1")identityStable();
    if(event.key===KEY&&event.newValue!==scienceLastSeen){scienceConflict=true;window.alert("This learner's Unit 04 record changed in another tab. Reload before saving to protect newer work.")}
    if(!identityStable())scope.guard();
  });
  window.addEventListener("focus",()=>{if(!identityStable())scope.guard()});
  window.addEventListener("pageshow",()=>{if(!identityStable())scope.guard()});
  function save(){
    if(!requireIdentity())return false;
    if(scienceConflict||scienceLastSeen===undefined||readRaw(KEY)!==scienceLastSeen){scienceConflict=true;window.alert("Unit 04 has newer work or storage is unavailable. Reload before saving.");return false}
    const hadCanonical=scienceLastSeen!==null;
    const next={...state,updatedAt:new Date().toISOString()},serialized=JSON.stringify(next);
    try{localStorage.setItem(KEY,serialized);if(readRaw(KEY)!==serialized)throw Error("unverified write")}catch{window.alert("Unit 04 evidence could not be verified in browser storage. No saved mastery is claimed.");return false}
    state=next;scienceLastSeen=serialized;
    if(!syncRoot(hadCanonical))window.alert("Unit 04 work was saved, but course progress could not be refreshed. Reopen the unit to retry synchronization.");
    updatePage();return true;
  }
  function toast(message) {
    const box = $("#toast");
    if (!box) return;
    box.textContent = message;
    box.hidden = false;
    setTimeout(() => { box.hidden = true; }, 2800);
  }
  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem(THEME_KEY, theme);
    const button = $("#themeToggle");
    if (button) button.textContent = theme === "dark" ? "☼" : "◐";
  }
  function updateRecord() {
    if (!$("#recordStatus")) return;
    $("#recordDate").textContent = new Date().toLocaleDateString();
    $("#recordStatus").textContent = unitComplete() ? "Complete" : "In progress";
    $("#recordLessons").textContent = `${state.completedPages.filter(x => /^day/.test(x)).length} of 15`;
    $("#recordLabs").textContent = `${[
      labPassed(state.cycle),
      labPassed(state.meiosis),
      state.probability.complete,
      state.variation.complete
    ].filter(Boolean).length} of 4`;
    $("#recordCase").textContent = state.case.submitted ? "Submitted" : "Not submitted";
    $("#recordQuiz").textContent = objectiveText(state.quiz,"quiz");
    $("#recordAssessment").textContent = objectiveText(state.assessment,"assessment");
    $("#recordReflection").textContent = state.reflection.complete ? "Recorded" : "Not recorded";
    $("#recordReflectionText").textContent = state.reflection.text || "No reflection recorded.";
  }
  function updatePage() {
    $$("[data-requirement]").forEach(card => {
      const done = isComplete(card.dataset.requirement);
      card.dataset.complete = String(done);
      const status = $("[data-requirement-status]", card);
      if (status) status.textContent = done ? "Complete" : "Not complete";
    });
    const count = REQUIREMENTS.filter(isComplete).length;
    const percent = Math.round(count / REQUIREMENTS.length * 100);
    if ($("#unitProgressFill")) $("#unitProgressFill").style.width = `${percent}%`;
    if ($("#unitProgressCount")) $("#unitProgressCount").textContent = `${count} of ${REQUIREMENTS.length} requirements`;
    if ($("#unitProgressPercent")) $("#unitProgressPercent").textContent = `${percent}%`;
    if ($("#unitCompletionStatus")) $("#unitCompletionStatus").textContent = unitComplete() ? "Unit 04 complete" : "Unit 04 in progress";
    $$("[data-page-complete]").forEach(button => {
      const done = state.completedPages.includes(button.dataset.pageComplete);
      button.setAttribute("aria-pressed", String(done));
      button.textContent = done ? "Lesson Complete ✓" : "Mark Lesson Complete";
    });
    $$("[data-evidence]").forEach(button => {
      const done = Boolean(state[button.dataset.evidence]?.complete);
      button.disabled = done;
      button.textContent = done ? "Evidence Recorded ✓" : "Record Evidence Complete";
    });
    if ($("#caseTitle")) $("#caseTitle").value = state.case.title || "";
    if ($("#reflectionText")) $("#reflectionText").value = state.reflection.text || "";
    updateRecord();
  }
  function exportRecord() {
    if(!requireIdentity())return;
    const blob = new Blob(
      [JSON.stringify({schema:"khaemenes-science-u04-v1",state}, null, 2)],
      {type:"application/json"}
    );
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "KH-SCI-IIS9-unit04-record.json";
    link.click();
    URL.revokeObjectURL(url);
  }

  document.addEventListener("DOMContentLoaded", () => {
    applyTheme(localStorage.getItem(THEME_KEY) || "dark");
    $("#themeToggle")?.addEventListener("click", () => {
      applyTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
    });
    $$("[data-page-complete]").forEach(button => {
      button.addEventListener("click", () => {
        if(!requireIdentity())return;
        const id = button.dataset.pageComplete;
        const completed = new Set(state.completedPages);
        completed.has(id) ? completed.delete(id) : completed.add(id);
        window.KhaemenesUnit04.saveState({completedPages:[...completed]});
      });
    });
    $$("[data-evidence]").forEach(button => {
      button.addEventListener("click", () => {
        if(!requireIdentity())return;
        const id = button.dataset.evidence;
        if(!["probability","variation"].includes(id))return;
        window.KhaemenesUnit04.saveState({[id]:{...state[id],complete:true,completedAt:new Date().toISOString()}});
      });
    });
    $("#caseForm")?.addEventListener("submit", event => {
      event.preventDefault();
      if(!requireIdentity())return;
      if (!$$(".case-check").every(box => box.checked)) {
        toast("Complete every case criterion.");
        return;
      }
      window.KhaemenesUnit04.saveState({case:{submitted:true,title:$("#caseTitle")?.value.trim()||"Moonflower case",completedAt:new Date().toISOString()}});
    });
    $("#reflectionForm")?.addEventListener("submit", event => {
      event.preventDefault();
      if(!requireIdentity())return;
      const text = $("#reflectionText")?.value.trim() || "";
      if (text.length < 50) {
        toast("Add at least 50 characters.");
        return;
      }
      window.KhaemenesUnit04.saveState({reflection:{complete:true,text,completedAt:new Date().toISOString()}});
    });
    $("#printPage")?.addEventListener("click", () => {if(requireIdentity())window.print()});
    $("#exportUnitRecord")?.addEventListener("click", exportRecord);
    if(identityStable()){if(scienceLastSeen!==null)syncRoot(unitComplete());updatePage();}
  });

  window.KhaemenesUnit04 = {
    identityStable,nextAssessmentEvidence,
    loadState: () => identityStable()?JSON.parse(JSON.stringify(state)):load(),
    saveState: next => {
      if(!requireIdentity())return false;
      const prior=state;state={...state,...next};
      if(save())return true;state=prior;return false;
    }
  };
})();
/* Shared redesigned-gateway theme layer. */
(() => {
  const marker="/courses/science/integrated-science-9/";
  const path=window.location.pathname;
  const at=path.indexOf(marker);
  const base=at>=0 ? path.slice(0,at+marker.length) : new URL("./",window.location.href).pathname;
  if(document.querySelector('script[data-science-theme-loader]')) return;
  const script=document.createElement("script");
  script.src=`${base}science-theme-loader.js`;
  script.defer=true;
  script.dataset.scienceThemeLoader="true";
  document.head.append(script);
})();

/* Course-wide print evidence header (local/offline; never modifies records). */
(()=>{if(document.querySelector('script[data-science-print-evidence]'))return;const script=document.createElement("script");script.src=new URL("../../science-print-evidence.js",document.currentScript?.src||location.href).href;script.defer=true;script.dataset.sciencePrintEvidence="true";document.head.append(script)})();


/* Science 9 canonical Academy shell: presentation/navigation only; learner records are untouched. */
(()=>{const here=document.currentScript?.src||location.href;if(document.querySelector('script[data-science9-academy-shell]'))return;const s=document.createElement("script");s.src=new URL("../../science9-academy-shell-v1.js",here).href;s.defer=true;s.dataset.science9AcademyShell="true";document.head.append(s)})();
