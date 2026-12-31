/* Science 9 Unit 01 Academy identity authority. No legacy records are moved or deleted. */
(function(){
  "use strict";
  // The old lowercase keys may be ambiguous, even when they happen to match an Academy ID.
  const PREFIX="kh_sci9_u01_learner_v2:",LEGACY_PREFIX="kh_sci9_u01_learner_v1:";
  const ORIGINAL="khaemenes_science_u01_v1";
  const PROFILE="https://vervenveda.com/Khaemenes_High.github.io/grades/grade-09/student-profile/";
  function academyProfile(){try{return window.KhaemenesCourseEntryContract?.readAcademyProfile?.()||null}catch{return null}}
  function active(){const p=academyProfile();return typeof p?.learnerId==="string"&&p.learnerId.length?p.learnerId:null}
  function key(){const id=active();try{return id?PREFIX+encodeURIComponent(id)+":"+ORIGINAL:null}catch{return null}}
  function choose(){window.location.href=PROFILE;return false}
  // Recovery is an unsigned review export, never an academic record write.
  function recoveryCandidate(kind,legacyId){
    if(!window.KhaemenesUnit01?.identityStable?.())return null;
    const learner=active(),target=key();
    if(!learner||!target)return null;
    if(!["shared","named","unselected"].includes(kind))return null;
    if(kind==="named"&&(typeof legacyId!=="string"||!legacyId||legacyId.length>256))return null;
    try{
      const source=kind==="shared"?ORIGINAL:kind==="unselected"?"kh_sci9_u01_unselected_v1":LEGACY_PREFIX+encodeURIComponent(legacyId)+":"+ORIGINAL;
      const raw=localStorage.getItem(source);
      const sessions=["quiz","assessment"].map(field=>({key:source+"::mc::"+field,raw:localStorage.getItem(source+"::mc::"+field)})).filter(item=>item.raw!==null);
      if((raw===null&&!sessions.length)||(raw!==null&&raw.length>2000000)||sessions.some(item=>item.raw.length>2000000))return null;
      // Preserve the exact assessment bytes, even if an earlier session is malformed.
      const record=raw===null?{}:JSON.parse(raw);
      if(!record||typeof record!=="object"||Array.isArray(record))return null;
      return {learner,target,source,raw,sessions,kind,legacyId,lessonCount:new Set(Array.isArray(record.completedPages)?record.completedPages.filter(x=>/^day(?:0[1-9]|10)$/.test(x)):[]).size};
    }catch{return null}
  }
  function recoveryPackage(candidate,ownershipAttested){
    if(ownershipAttested!==true||!candidate||!window.KhaemenesUnit01?.identityStable?.())return null;
    const current=recoveryCandidate(candidate.kind,candidate.legacyId);
    if(!current||current.learner!==candidate.learner||current.target!==candidate.target||current.source!==candidate.source||current.raw!==candidate.raw||JSON.stringify(current.sessions)!==JSON.stringify(candidate.sessions))return null;
    return {schema:"khaemenes-science-u01-legacy-review-v1",authority:"unsigned-review-only",proposedLearnerId:current.learner,sourceKey:current.source,ownershipAttested:true,exportedAt:new Date().toISOString(),originalRecordRaw:current.raw,originalAssessmentSessions:current.sessions};
  }
  function recoverLegacy(){
    if(!window.KhaemenesUnit01?.identityStable?.())return false;
    const dialog=document.createElement("dialog");dialog.setAttribute("aria-label","Historical evidence recovery");
    dialog.style.cssText="width:min(540px,calc(100% - 32px));max-height:85vh;overflow:auto;padding:24px;border:1px solid #cdbf9f;border-radius:7px;background:#fffdf8;color:#243038;font:400 16px/1.6 Nunito,Arial,sans-serif";
    dialog.innerHTML='<h2 style="background:#243038;color:#fff8e9;padding:12px;border-radius:7px;text-align:center;font-weight:400">Historical Evidence Recovery</h2><p>Prepare an unsigned review package for the active Academy learner. No grades or mastery will be restored automatically. Legacy records may be ambiguous. Only an authorized reviewer can establish ownership; the local attestation is not proof.</p><label>Original record type<select style="display:block;width:100%;font-size:16px"><option value="shared">Earlier shared-browser record</option><option value="named">Known earlier learner ID</option><option value="unselected">Earlier unselected record</option></select></label><label>Exact earlier learner ID (case-sensitive, for named records)<input type="text" maxlength="256" autocomplete="off" style="display:block;width:100%;font-size:16px"></label><button type="button" data-preview>Check record</button><p role="status" aria-live="polite"></p><label><input type="checkbox"> I attest that this work belongs to the active Academy learner and request review.</label><div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:16px"><button type="button" data-export disabled>Export for review</button><button type="button" data-close>Close</button></div>';
    const select=dialog.querySelector("select"),input=dialog.querySelector("input[type=text]"),check=dialog.querySelector("input[type=checkbox]"),status=dialog.querySelector("[role=status]"),out=dialog.querySelector("[data-export]");
    let candidate=null;const reset=()=>{candidate=null;check.checked=false;out.disabled=true;status.textContent=""};
    select.onchange=reset;input.oninput=reset;check.onchange=()=>{out.disabled=!candidate||!check.checked};
    dialog.querySelector("[data-preview]").onclick=()=>{reset();candidate=recoveryCandidate(select.value,input.value.trim());status.textContent=candidate?"Record available for review: "+candidate.lessonCount+" distinct lesson markers; "+candidate.sessions.length+" earlier assessment session records. Verify ownership before exporting.":"No eligible record found, or learner changed. Nothing was modified."};
    out.onclick=()=>{if(!check.checked)return;const pkg=recoveryPackage(candidate,check.checked);if(!pkg){reset();status.textContent="Record or learner changed. Check again.";return}const url=URL.createObjectURL(new Blob([JSON.stringify(pkg,null,2)],{type:"application/json"}));const a=document.createElement("a");a.href=url;a.download="KH-SCI9-U01-legacy-review.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);status.textContent="Review package download requested. Original and active academic records remain unchanged.";out.disabled=true;candidate=null;check.checked=false};
    dialog.querySelector("[data-close]").onclick=()=>dialog.close();
    dialog.addEventListener("close",()=>dialog.remove(),{once:true});
    dialog.querySelectorAll("button").forEach(button=>button.style.cssText="min-height:44px;padding:8px 12px;border:1px solid #243038;border-radius:7px;background:#243038;color:#fff8e9;font:400 16px Nunito,Arial,sans-serif");
    document.body.append(dialog);dialog.showModal();return true;
  }
  function guard(){
    if(active()&&window.KhaemenesUnit01?.identityStable?.()){
      if(!document.getElementById("scienceLearnerSwitch")){
        const bar=document.createElement("div");bar.id="scienceLearnerSwitch";
        bar.style.cssText="position:fixed;z-index:9998;right:8px;bottom:8px;padding:8px 12px;border:1px solid #8c826b;border-radius:7px;background:#fff;color:#181818;font:14px Arial,sans-serif";
        const name=document.createElement("span");name.textContent="Academy learner: "+(academyProfile()?.name||"Learner")+" ";
        const switchButton=document.createElement("button");switchButton.type="button";switchButton.textContent="Student Profile";switchButton.style.cssText="margin-left:8px;border-radius:7px;padding:6px 10px";
        switchButton.addEventListener("click",choose);const restoreButton=document.createElement("button");restoreButton.type="button";restoreButton.textContent="Recover legacy";restoreButton.style.cssText="margin-left:8px;border-radius:7px;padding:6px 10px";restoreButton.addEventListener("click",recoverLegacy);bar.append(name,switchButton,restoreButton);document.body.append(bar);
      }
      return true;
    }
    document.documentElement.dataset.unit01Identity="locked";
    if(document.getElementById("scienceLearnerGuard"))return false;
    const panel=document.createElement("aside");
    panel.id="scienceLearnerGuard";panel.setAttribute("role","alert");
    panel.style.cssText="position:fixed;z-index:2147483647;inset:0;background:#f7f3e9;color:#181818;display:grid;place-items:center;padding:24px";
    const inner=document.createElement("div");inner.style.cssText="max-width:580px;background:white;border:1px solid #aaa;border-radius:7px;padding:24px;text-align:center";
    const title=document.createElement("h2");title.textContent="Reopen Unit 01 for the active Academy learner";
    const msg=document.createElement("p");msg.textContent="Unit 01 follows the active Academy Student Profile. Select your existing Academy learner to continue. Earlier Science 9 records remain preserved separately; prior work can be exported for ownership review. Reload this unit after switching learners.";
    const button=document.createElement("button");button.type="button";button.textContent="Open Student Profile";button.style.cssText="border-radius:7px;padding:12px 20px;cursor:pointer";button.onclick=choose;
    inner.append(title,msg,button);panel.append(inner);const style=document.createElement("style");style.textContent="@media print{html[data-unit01-identity=locked] body>*{display:none!important}}";document.head.append(style);document.body.append(panel);return false;
  }
  window.KhaemenesScienceU01Scope={active,key,choose,guard,recoverLegacy,recoveryCandidate,recoveryPackage,legacyKey:ORIGINAL,academyProfile};
  document.addEventListener("DOMContentLoaded",guard);
})();

"use strict";
(() => {
  const scope=window.KhaemenesScienceU01Scope;
  const boundLearner=scope.active(),KEY=scope.key(),ROOT_KEY=boundLearner?"kh_sci9_learner_v1:"+boundLearner+":khaemenes_science_integrated9_v1":null;
  const readRaw=k=>{try{return k?localStorage.getItem(k):null}catch{return undefined}};
  const boundAcademyIdentity=readRaw("khaemenes_active_learner_v1");
  let identityInvalidated=false;
  function identityStable(){
    if(identityInvalidated)return false;
    if(!boundLearner||!KEY||!ROOT_KEY||boundAcademyIdentity===undefined||readRaw("khaemenes_active_learner_v1")!==boundAcademyIdentity||scope.active()!==boundLearner||scope.key()!==KEY){identityInvalidated=true;return false}
    return true;
  }
  function canAccess(){return identityStable()&&window.KhaemenesScience9Unit01Entry?.allowed()===true}
  function requireIdentity(){if(identityStable())return true;window.alert("The Academy learner changed or is missing. Reopen Unit 01 from Student Profile. No record was saved.");return false}
  function validRecord(raw){if(raw===null)return true;if(typeof raw!=="string")return false;try{const v=JSON.parse(raw);return !!v&&typeof v==="object"&&!Array.isArray(v)}catch{return false}}
  const clone=v=>JSON.parse(JSON.stringify(v));
  const THEME_KEY="khaemenes_theme";
  const REQUIREMENTS=["day01","day02","day03","day04","day05","day06","day07","day08","day09","day10","helicopter","dataset","quiz","design","assessment","verification","reflection"];
  const DEFAULT={
    completedPages:[],
    helicopter:{complete:false,completedAt:null},
    dataset:{complete:false,completedAt:null},
    quiz:{passed:false,score:0,total:15,bestScore:0,bestPercent:0,attempts:0,completedAt:null},
    design:{submitted:false,title:"",completedAt:null},
    assessment:{passed:false,score:0,total:25,bestScore:0,bestPercent:0,attempts:0,completedAt:null},
    verification:{complete:false,designScore:null,designTotal:40,cr1Score:null,cr1Total:20,cr2Score:null,cr2Total:20,reviewer:"",reviewedAt:null},
    reflection:{complete:false,text:"",completedAt:null},
    updatedAt:null
  };

  const PROTOOLS_BASE="https://vervenveda.com/proresource_hub.github.io/Protools/";
  const RESOURCE_CATALOG={
    calculator:{label:"Scientific Calculator",url:`${PROTOOLS_BASE}Khaemenes_Scientific_Calculator/`,note:"Use for unit conversions, scientific notation, averages, percent change, and quantitative checks."},
    evidence:{label:"Evidence Citation Studio",url:`${PROTOOLS_BASE}Evidence_Citation_Studio/`,note:"Capture sources, distinguish evidence from interpretation, and build transparent citation records."},
    atlas:{label:"Atlas Evidence Analysis",url:`${PROTOOLS_BASE}Atlas_Evidence_Analysis.html`,note:"Classify claims, observations, assumptions, evidence, and limitations before drawing conclusions."},
    prose:{label:"PROSE Editorial Suite",url:`${PROTOOLS_BASE}PROSE/editorial-gateway.html`,note:"Revise CER explanations, lab summaries, methods, and scientific writing without replacing your reasoning."},
    dataset:{label:"Unit 01 Dataset Laboratory",url:"../dataset-laboratory.html",lessonUrl:"../dataset-laboratory.html",note:"Analyze a supplied dataset, graph evidence, identify variation, and evaluate conclusions."},
    design:{label:"Investigation Design Task",url:"../investigation-design-task.html",lessonUrl:"../investigation-design-task.html",note:"Turn a question into variables, controls, measurements, safety boundaries, and a defensible procedure."}
  };
  const $=(s,p=document)=>p.querySelector(s), $$=(s,p=document)=>[...p.querySelectorAll(s)];
  function parse(raw,fallback){try{return JSON.parse(raw)??fallback}catch{return fallback}}
  function load(){const raw=identityStable()?readRaw(KEY):null,saved=validRecord(raw)?parse(raw,{}):{};return {...DEFAULT,...saved,completedPages:Array.isArray(saved.completedPages)?saved.completedPages:[],helicopter:{...DEFAULT.helicopter,...(saved.helicopter||{})},dataset:{...DEFAULT.dataset,...(saved.dataset||{})},quiz:{...DEFAULT.quiz,...(saved.quiz||{})},design:{...DEFAULT.design,...(saved.design||{})},assessment:{...DEFAULT.assessment,...(saved.assessment||{})},verification:{...DEFAULT.verification,...(saved.verification||{})},reflection:{...DEFAULT.reflection,...(saved.reflection||{})}}}
  let state=load();
  function validPair(score,total,field){return Number.isInteger(score)&&Number.isInteger(total)&&score>=0&&score<=total&&({quiz:[15],assessment:[24,25]}[field]||[]).includes(total)}
  function bestEvidence(record,field){
    const r=record||{},pairs=[];
    if(validPair(r.score,r.total,field))pairs.push({score:r.score,total:r.total});
    if(validPair(r.bestScore,r.bestTotal,field))pairs.push({score:r.bestScore,total:r.bestTotal});
    // Old fixed forms stored bestScore without bestTotal. Accept only when
    // the recorded percent agrees and no Monte Carlo form marker exists.
    if(!r.lastFormId&&r.bestTotal===undefined&&r.total===(field==="quiz"?15:24)&&validPair(r.bestScore,r.total,field)&&r.bestPercent===Math.round(100*r.bestScore/r.total))pairs.push({score:r.bestScore,total:r.total});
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
  function quizPassed(){return assessmentEvidencePassed(state.quiz,"quiz")}
  function assessmentPassed(){return assessmentEvidencePassed(state.assessment,"assessment")}
  function verificationPassed(){const v=state.verification||{};return Boolean(v.complete)&&Number(v.designScore)>=32&&Number(v.cr1Score)>=16&&Number(v.cr2Score)>=16}
  function requirementComplete(id){if(/^day\d\d$/.test(id))return state.completedPages.includes(id);if(id==="helicopter")return Boolean(state.helicopter.complete);if(id==="dataset")return Boolean(state.dataset.complete);if(id==="quiz")return quizPassed();if(id==="design")return Boolean(state.design.submitted)&&Number(state.verification.designScore)>=32;if(id==="assessment")return assessmentPassed();if(id==="verification")return verificationPassed();if(id==="reflection")return Boolean(state.reflection.complete);return false}
  function unitComplete(){return REQUIREMENTS.every(requirementComplete)}
  let scienceLastSeen=readRaw(KEY),scienceConflict=false;
  window.addEventListener("storage",event=>{
    if(event.key===null||event.key==="khaemenes_active_learner_v1"||event.key==="khaemenes_family_registry_v1"){if(event.key===null||event.key==="khaemenes_active_learner_v1")identityInvalidated=true;if(!identityStable()){if(document.body)scope.guard();}}
    if(event.key===KEY&&event.newValue!==scienceLastSeen)scienceConflict=true;
  });
  window.addEventListener("pageshow",()=>{if(!identityStable()&&document.body)scope.guard()});
  window.addEventListener("focus",()=>{if(!identityStable()&&document.body)scope.guard()});
  function saveState(next){
    if(!requireIdentity()||!canAccess()||!next||typeof next!=="object"||Array.isArray(next))return false;
    if(scienceConflict||!validRecord(scienceLastSeen)||readRaw(KEY)!==scienceLastSeen){scienceConflict=true;window.alert("Unit 01 has newer or unreadable work. Reload before saving.");return false}
    const candidate={...state,...clone(next),updatedAt:new Date().toISOString()},serialized=JSON.stringify(candidate);
    try{if(!identityStable()||readRaw(KEY)!==scienceLastSeen)return false;localStorage.setItem(KEY,serialized);if(readRaw(KEY)!==serialized)return false;}catch{return false}
    state=candidate;scienceLastSeen=serialized;
    const synced=syncRoot();updatePage();
    if(!synced)window.alert("Unit 01 evidence saved, but the course summary could not be updated. Reopen the unit to reconcile.");
    return true;
  }
  function syncRoot(){
    if(!identityStable()||scienceLastSeen===null||readRaw(KEY)!==scienceLastSeen||!validRecord(scienceLastSeen))return false;
    const before=readRaw(ROOT_KEY);if(!validRecord(before))return false;
    const root=parse(before,{}),completed=new Set(Array.isArray(root.completedUnits)?root.completedUnits:[]);
    const archived=root.unit01HistoricalReview??(completed.has("u01")&&!root.unit01AcademyAuthority?{hadCompletionMarker:true,status:"pending-ownership-review",recordedAt:new Date().toISOString()}:null);
    if(unitComplete())completed.add("u01");else completed.delete("u01");
    const courseSequenceComplete=["u00","u01","u02","u03","u04","u05","u06","u07","u08","u09","u10","u11","u12"].every(id=>completed.has(id));
    const result=JSON.stringify({...root,...(archived?{unit01HistoricalReview:archived}:{}),unit01AcademyAuthority:"v2",pathway:root.pathway||"Core",completedUnits:[...completed],notes:root.notes&&typeof root.notes==="object"?root.notes:{},lastVisitedUnit:"u01",courseSequenceComplete,updatedAt:new Date().toISOString()});
    try{if(!identityStable()||readRaw(ROOT_KEY)!==before||readRaw(KEY)!==scienceLastSeen)return false;localStorage.setItem(ROOT_KEY,result);return readRaw(ROOT_KEY)===result}catch{return false}
  }
  function applyTheme(theme){const resolved=["dark","light"].includes(theme)?theme:"dark";document.documentElement.dataset.theme=resolved;localStorage.setItem(THEME_KEY,resolved);const b=$("#themeToggle");if(b){b.textContent=resolved==="dark"?"☼":"◐";b.setAttribute("aria-label",`Switch to ${resolved==="dark"?"light":"dark"} theme`)}}
  function initializeTheme(){const saved=localStorage.getItem(THEME_KEY),preferred=matchMedia("(prefers-color-scheme: light)").matches?"light":"dark";applyTheme(saved||preferred);$("#themeToggle")?.addEventListener("click",()=>applyTheme(document.documentElement.dataset.theme==="dark"?"light":"dark"))}
  function repairPortalLinks(){const repositoryRoot=location.pathname.includes("/lessons/")?"../../../../../../":"../../../../../";$$('a').forEach(link=>{const label=link.textContent.replace(/\s+/g," ").trim();if(label==="High School")link.href=`${repositoryRoot}index.html`;else if(label==="Grade 9")link.href=`${repositoryRoot}grades/grade-09/`})}
  function resourceHref(r){if(location.pathname.includes("/lessons/")&&r.lessonUrl)return r.lessonUrl;if(r.url.startsWith("../")&&!location.pathname.includes("/lessons/"))return r.url.replace(/^\.\.\//,"");return r.url}
  function chooseResources(){const text=`${document.title} ${$("h1")?.textContent||""} ${document.body?.textContent?.slice(0,6000)||""}`.toLowerCase(),chosen=[],add=id=>{if(!chosen.includes(id))chosen.push(id)};if(/measure|unit|precision|accuracy|uncertainty|average|mean|graph|data|quant|scientific notation/.test(text))add("calculator");if(/source|evidence|claim|citation|research|reliable|bias|correlation|causation|cer/.test(text))add("evidence");if(/question|variable|control|hypothesis|investigat|method|design|fair test|observation|inference/.test(text))add("atlas");if(/cer|claim|reasoning|explanation|reflection|report|communicat|conclusion|method/.test(text))add("prose");if(/data|graph|variation|anomal|uncertainty|mean|trend|correlation/.test(text))add("dataset");if(/question|variable|control|investigat|procedure|method|design/.test(text))add("design");if(!chosen.length){add("evidence");add("prose")}return chosen.slice(0,4)}
  function mountIntegrationDock(){if($("#scienceIntegrationDock"))return;const host=$("#scienceUnitIntegrationSlot")||$("article.lesson-page")||$("main article")||$("main .card")||$("main");if(!host)return;const selected=chooseResources(),section=document.createElement("section");section.id="scienceIntegrationDock";section.className="lesson-section science-integration-dock no-print";section.innerHTML=`<h2>Interactive Science Studio</h2><p>Use recommended tools only when they fit the scientific task. Record what the tool reveals and what evidence still comes from your own observations or reasoning.</p><div class="science-tool-grid">${selected.map(id=>{const r=RESOURCE_CATALOG[id],href=resourceHref(r),external=/^https?:/i.test(href);return `<a class="science-tool-card" href="${href}"${external?' target="_blank" rel="noopener noreferrer"':''}><strong>${r.label}</strong><span>${r.note}</span></a>`}).join("")}</div><p class="science-tool-rule"><strong>Evidence rule:</strong> tools do not replace measurement, reasoning, source evaluation, safety review, independent assessment conditions, or the ≥80% mastery requirement.</p>`;const actions=$(".lesson-actions",host);if(actions)host.insertBefore(section,actions);else host.append(section);if(!$("#scienceIntegrationDockStyles")){const style=document.createElement("style");style.id="scienceIntegrationDockStyles";style.textContent=`.science-integration-dock{border-top:1px solid var(--line,rgba(255,255,255,.15));margin-top:24px;padding-top:22px}.science-tool-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin:14px 0}.science-tool-card{display:flex;min-height:104px;flex-direction:column;gap:7px;justify-content:center;padding:15px;border:1px solid var(--line,#64748b);border-radius:14px;text-decoration:none}.science-tool-card span{font-size:.9rem;line-height:1.5}.science-tool-rule{font-size:.9rem}@media(max-width:720px){.science-tool-grid{grid-template-columns:1fr}}@media print{.science-integration-dock{display:none!important}}`;document.head.append(style)}}
  function toast(message){const box=$("#toast");if(!box)return;box.textContent=message;box.hidden=false;clearTimeout(toast.timer);toast.timer=setTimeout(()=>box.hidden=true,3400)}
  function togglePage(id){const set=new Set(state.completedPages);set.has(id)?set.delete(id):set.add(id);if(saveState({completedPages:[...set]}))toast(set.has(id)?"Lesson marked complete.":"Lesson completion removed.")}
  function markEvidence(type){if(!["helicopter","dataset"].includes(type))return;if(saveState({[type]:{complete:true,completedAt:new Date().toISOString()}}))toast("Investigation evidence recorded.")}
  function submitDesign(event){event.preventDefault();const checks=$$(".design-check");if(!checks.length||!checks.every(box=>box.checked)){toast("Complete every design component before recording submission.");return}const title=$("#designTitle")?.value.trim()||"Investigation design task";if(saveState({design:{...state.design,submitted:true,title,completedAt:new Date().toISOString()}}))toast("Independent design submission recorded; human rubric verification is still required.")}
  function submitReflection(event){event.preventDefault();const text=$("#reflectionText")?.value.trim()||"";if(text.length<80){toast("Add a substantive reflection of at least 80 characters.");return}if(saveState({reflection:{complete:true,text,completedAt:new Date().toISOString()}}))toast("Unit reflection recorded.")}
  function submitVerification(event){event.preventDefault();const designScore=Number($("#designScore")?.value),cr1Score=Number($("#cr1Score")?.value),cr2Score=Number($("#cr2Score")?.value),reviewer=$("#reviewerName")?.value.trim()||"",ack=Boolean($("#verificationAck")?.checked);if(!Number.isFinite(designScore)||designScore<0||designScore>40||!Number.isFinite(cr1Score)||cr1Score<0||cr1Score>20||!Number.isFinite(cr2Score)||cr2Score<0||cr2Score>20){toast("Enter valid rubric scores: design 0–40 and each constructed response 0–20.");return}if(!reviewer||!ack){toast("Enter the reviewer name and confirm that the required evidence was actually reviewed.");return}const complete=designScore>=32&&cr1Score>=16&&cr2Score>=16;if(saveState({verification:{complete,designScore,designTotal:40,cr1Score,cr1Total:20,cr2Score,cr2Total:20,reviewer,reviewedAt:new Date().toISOString()}}))toast(complete?"Human-scored mastery evidence verified.":"Scores recorded. One or more performance components remain below the 80% benchmark.")}
  function updatePage(){$$("[data-requirement]").forEach(card=>{const done=requirementComplete(card.dataset.requirement);card.dataset.complete=String(done);const status=$("[data-requirement-status]",card);if(status)status.textContent=done?"Complete":"Not complete"});const count=REQUIREMENTS.filter(requirementComplete).length,percent=Math.round(count/REQUIREMENTS.length*100);if($("#unitProgressFill"))$("#unitProgressFill").style.width=`${percent}%`;if($("#unitProgressCount"))$("#unitProgressCount").textContent=`${count} of ${REQUIREMENTS.length} requirements`;if($("#unitProgressPercent"))$("#unitProgressPercent").textContent=`${percent}%`;if($("#unitCompletionStatus"))$("#unitCompletionStatus").textContent=unitComplete()?"Unit 01 complete · mastery verified":"Unit 01 in progress";$$('[data-page-complete]').forEach(button=>{const id=button.dataset.pageComplete,done=state.completedPages.includes(id);button.setAttribute("aria-pressed",String(done));button.textContent=done?"Lesson Complete ✓":"Mark Lesson Complete"});$$('[data-evidence]').forEach(button=>{const type=button.dataset.evidence,done=Boolean(state[type]?.complete);button.disabled=done;button.textContent=done?"Evidence Recorded ✓":"Record Evidence Complete"});if($("#designTitle"))$("#designTitle").value=state.design.title||"";if($("#reflectionText"))$("#reflectionText").value=state.reflection.text||"";updateRecord()}
  function scoreText(record,threshold){const best=Number(record.bestScore||record.score||0),total=Number(record.total||0);return `${best} of ${total}${best>=threshold?" · Mastery":""}`}
  function updateRecord(){if(!$("#recordStatus"))return;$("#recordStatus").textContent=unitComplete()?"Complete · mastery verified":"In progress";$("#recordLessons").textContent=`${state.completedPages.filter(id=>/^day\d\d$/.test(id)).length} of 10`;$("#recordInvestigations").textContent=`${Number(state.helicopter.complete)+Number(state.dataset.complete)} of 2`;$("#recordQuiz").textContent=objectiveText(state.quiz,"quiz");$("#recordDesign").textContent=state.design.submitted?(Number(state.verification.designScore)>=32?`${state.verification.designScore}/40 · Mastery verified`:"Submitted · awaiting/needs rubric mastery"):"Not submitted";$("#recordAssessment").textContent=objectiveText(state.assessment,"assessment");if($("#recordConstructed"))$("#recordConstructed").textContent=state.verification.reviewedAt?`CR1 ${state.verification.cr1Score}/20 · CR2 ${state.verification.cr2Score}/20${verificationPassed()?" · Mastery verified":""}`:"Awaiting human scoring";if($("#recordVerification"))$("#recordVerification").textContent=verificationPassed()?"Verified":"Not yet verified";$("#recordReflection").textContent=state.reflection.complete?"Recorded":"Not recorded";$("#recordDate").textContent=new Date().toLocaleDateString();$("#recordReflectionText").textContent=state.reflection.text||"No reflection recorded.";if($("#designScore")&&state.verification.designScore!=null)$("#designScore").value=state.verification.designScore;if($("#cr1Score")&&state.verification.cr1Score!=null)$("#cr1Score").value=state.verification.cr1Score;if($("#cr2Score")&&state.verification.cr2Score!=null)$("#cr2Score").value=state.verification.cr2Score;if($("#reviewerName"))$("#reviewerName").value=state.verification.reviewer||""}
  function exportRecord(){if(!requireIdentity())return;const payload={schema:"khaemenes-science-u01-v2",course:"KH-SCI-IIS9",unit:"u01",learnerId:boundLearner,masteryVerified:unitComplete(),exportedAt:new Date().toISOString(),state};const blob=new Blob([JSON.stringify(payload,null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=`KH-SCI-IIS9-unit01-record-${new Date().toISOString().slice(0,10)}.json`;document.body.append(a);a.click();a.remove();URL.revokeObjectURL(url);toast("Unit 01 record exported.")}
  function initialize(){repairPortalLinks();initializeTheme();mountIntegrationDock();if(!scope.guard()||!canAccess())return;$$('[data-page-complete]').forEach(b=>b.addEventListener("click",()=>togglePage(b.dataset.pageComplete)));$$('[data-evidence]').forEach(b=>b.addEventListener("click",()=>markEvidence(b.dataset.evidence)));$("#designForm")?.addEventListener("submit",submitDesign);$("#reflectionForm")?.addEventListener("submit",submitReflection);$("#verificationForm")?.addEventListener("submit",submitVerification);$("#printPage")?.addEventListener("click",()=>{if(requireIdentity())window.print()});$("#exportUnitRecord")?.addEventListener("click",exportRecord);if(scienceLastSeen!==null&&validRecord(scienceLastSeen))syncRoot();updatePage()}
  window.KhaemenesUnit01={nextAssessmentEvidence,identityStable,canAccess,loadState:()=>identityStable()?clone(state):clone(DEFAULT),saveState,unitComplete:()=>identityStable()&&unitComplete(),toast};
  window.addEventListener("beforeprint",()=>{if(!identityStable()&&document.body){scope.guard();document.documentElement.dataset.unit01Identity="locked"}});
  document.addEventListener("DOMContentLoaded",initialize);
})();
(() => {const marker="/courses/science/integrated-science-9/",path=window.location.pathname,at=path.indexOf(marker),base=at>=0?path.slice(0,at+marker.length):new URL("./",window.location.href).pathname;if(document.querySelector('script[data-science-theme-loader]'))return;const script=document.createElement("script");script.src=`${base}science-theme-loader.js`;script.defer=true;script.dataset.scienceThemeLoader="true";document.head.append(script)})();
/* Course-wide print evidence header (local/offline; never modifies records). */
(()=>{if(document.querySelector('script[data-science-print-evidence]'))return;const script=document.createElement("script");script.src=new URL("../../science-print-evidence.js",document.currentScript?.src||location.href).href;script.defer=true;script.dataset.sciencePrintEvidence="true";document.head.append(script)})();


/* Science 9 canonical Academy shell: presentation/navigation only; learner records are untouched. */
(()=>{const here=document.currentScript?.src||location.href;if(document.querySelector('script[data-science9-academy-shell]'))return;const s=document.createElement("script");s.src=new URL("../../science9-academy-shell-v1.js",here).href;s.defer=true;s.dataset.science9AcademyShell="true";document.head.append(s)})();
