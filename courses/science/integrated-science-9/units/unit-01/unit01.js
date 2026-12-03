/* Science 9 Unit 01 learner identity adapter · Academy-first, legacy-preserving. */
(function(){
  "use strict";
  const LEGACY_ACTIVE="kh_sci9_u04_active_learner_v1",PREFIX="kh_sci9_u01_learner_v1:";
  const ORIGINAL="khaemenes_science_u01_v1";
  const safeLegacyId=v=>typeof v==="string"&&/^[a-z0-9_-]{3,32}$/i.test(v)?v.toLowerCase():null;
  const academyProfile=()=>{try{return window.KhaemenesCourseEntryContract?.readAcademyProfile?.()||null}catch{return null}};
  const legacyActive=()=>{try{return safeLegacyId(sessionStorage.getItem(LEGACY_ACTIVE))}catch{return null}};
  function active(){
    const academy=academyProfile();
    if(academy?.learnerId)return String(academy.learnerId);
    return legacyActive();
  }
  function authority(){return academyProfile()?.learnerId?"academy":legacyActive()?"legacy":"none"}
  function key(){const id=active();return id?PREFIX+encodeURIComponent(id)+":"+ORIGINAL:null}
  function choose(){
    const academy=academyProfile();
    if(academy){
      window.alert("Science 9 now follows the active Academy Student Profile. Change learners from Student Profile, then reload this page. No Unit 01 record was changed.");
      return false;
    }
    const raw=window.prompt("Legacy Science 9 recovery: enter the earlier learner ID (3–32 letters, numbers, - or _). This is only used when no Academy learner is selected. Existing records stay preserved separately.","");
    if(raw===null)return false;
    const id=safeLegacyId(raw.trim());if(!id){window.alert("Invalid legacy learner ID; no record was changed.");return false}
    try{sessionStorage.setItem(LEGACY_ACTIVE,id);window.location.reload();return true}catch{window.alert("Browser session storage is unavailable; no record was changed.");return false}
  }
  function recoverLegacy(){
    const target=key();if(!target){window.alert("Select an Academy learner first, or use the legacy recovery selector if no Academy profile is available.");return false}
    try{
      const raw=localStorage.getItem(ORIGINAL);
      if(!raw){window.alert("No earlier shared Unit 01 record was found on this browser.");return false}
      if(localStorage.getItem(target)!==null){window.alert("This learner already has a Unit 01 record. Export that record before requesting any merge. No data was changed.");return false}
      const parsed=JSON.parse(raw);
      if(!parsed||typeof parsed!=="object"||Array.isArray(parsed)){window.alert("Legacy record format is invalid; nothing was changed.");return false}
      const snapshot=new Blob([raw],{type:"application/json"});
      const url=URL.createObjectURL(snapshot),a=document.createElement("a");
      a.href=url;a.download="KH-SCI9-U01-legacy-backup.json";a.click();
      setTimeout(()=>URL.revokeObjectURL(url),30000);
      const label=academyProfile()?.name||active();
      if(!window.confirm("A backup download was requested. Only continue if you verified that the preserved shared-browser record belongs to '"+label+"'. A copy will be made; the original will remain untouched."))return false;
      localStorage.setItem(target,raw);window.location.reload();return true;
    }catch(e){window.alert("Recovery was not completed. Original records remain unchanged.");return false}
  }
  function guard(){
    const academy=academyProfile(),id=active();
    if(id){
      if(!document.getElementById("scienceLearnerSwitch")){
        const bar=document.createElement("div");bar.id="scienceLearnerSwitch";
        bar.style.cssText="position:fixed;z-index:9998;right:8px;bottom:8px;padding:8px 12px;border:1px solid #8c826b;border-radius:7px;background:#fff;color:#181818;font:14px Arial,sans-serif";
        const name=document.createElement("span");
        name.textContent=academy?"Science 9 · Academy learner: "+(academy.name||"Learner")+" ":"Science 9 · legacy learner: "+id+" ";
        const switchButton=document.createElement("button");switchButton.type="button";
        switchButton.textContent=academy?"Student Profile":"Switch legacy learner";
        switchButton.style.cssText="margin-left:8px;border-radius:7px;padding:6px 10px";
        if(academy) switchButton.addEventListener("click",()=>{location.href="https://vervenveda.com/Khaemenes_High.github.io/grades/grade-09/student-profile/"});
        else switchButton.addEventListener("click",choose);
        const restoreButton=document.createElement("button");restoreButton.type="button";restoreButton.textContent="Recover legacy";
        restoreButton.style.cssText="margin-left:8px;border-radius:7px;padding:6px 10px";restoreButton.addEventListener("click",recoverLegacy);
        bar.append(name,switchButton,restoreButton);document.body.append(bar);
      }
      return true;
    }
    if(document.getElementById("scienceLearnerGuard"))return false;
    const panel=document.createElement("aside");
    panel.id="scienceLearnerGuard";panel.setAttribute("role","alert");
    panel.style.cssText="position:fixed;z-index:2147483647;inset:0;background:#f7f3e9;color:#181818;display:grid;place-items:center;padding:24px";
    const inner=document.createElement("div");inner.style.cssText="max-width:580px;background:white;border:1px solid #aaa;border-radius:7px;padding:24px;text-align:center";
    const title=document.createElement("h2");title.textContent="Select an Academy learner";
    const msg=document.createElement("p");msg.textContent="Science 9 Unit 01 now follows the Academy Student Profile so course evidence and the four-year Scientific Investigation Notebook use the same learner identity. Earlier Science 9 records remain preserved and can be recovered without deletion.";
    const academyButton=document.createElement("button");academyButton.type="button";academyButton.textContent="Open Student Profile";academyButton.style.cssText="border-radius:7px;padding:12px 20px;cursor:pointer";academyButton.onclick=()=>{location.href="https://vervenveda.com/Khaemenes_High.github.io/grades/grade-09/student-profile/"};
    const legacyButton=document.createElement("button");legacyButton.type="button";legacyButton.textContent="Legacy recovery only";legacyButton.style.cssText="margin-left:8px;border-radius:7px;padding:12px 20px;cursor:pointer";legacyButton.onclick=choose;
    inner.append(title,msg,academyButton,legacyButton);panel.append(inner);document.body.append(panel);return false;
  }
  window.KhaemenesScienceU01Scope={active,key,choose,guard,recoverLegacy,legacyKey:ORIGINAL,academyProfile,authority,legacyActive};
  document.addEventListener("DOMContentLoaded",guard);
})();

"use strict";
(() => {
  const KEY=window.KhaemenesScienceU01Scope.key()||"kh_sci9_u01_unselected_v1";
  const ROOT_KEY=window.KhaemenesScienceU01Scope.active()?"kh_sci9_learner_v1:"+window.KhaemenesScienceU01Scope.active()+":khaemenes_science_integrated9_v1":"kh_sci9_u01_root_unselected_v1";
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
  function load(){const saved=parse(localStorage.getItem(KEY),{});return {...DEFAULT,...saved,completedPages:Array.isArray(saved.completedPages)?saved.completedPages:[],helicopter:{...DEFAULT.helicopter,...(saved.helicopter||{})},dataset:{...DEFAULT.dataset,...(saved.dataset||{})},quiz:{...DEFAULT.quiz,...(saved.quiz||{})},design:{...DEFAULT.design,...(saved.design||{})},assessment:{...DEFAULT.assessment,...(saved.assessment||{})},verification:{...DEFAULT.verification,...(saved.verification||{})},reflection:{...DEFAULT.reflection,...(saved.reflection||{})}}}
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
  let scienceLastSeen=localStorage.getItem(KEY),scienceConflict=false;
  window.addEventListener("storage",event=>{if(event.key===KEY&&event.newValue!==scienceLastSeen){scienceConflict=true;window.alert("This learner's Unit 01 record changed in another tab. Reload before saving to protect newer work.");}});
  function save(){
    if(scienceConflict||localStorage.getItem(KEY)!==scienceLastSeen){scienceConflict=true;window.alert("Unit 01 has newer work in another tab. Reload before saving.");return}
    state.updatedAt=new Date().toISOString();const serialized=JSON.stringify(state);
    localStorage.setItem(KEY,serialized);scienceLastSeen=serialized;syncRoot();updatePage()
  }
  function syncRoot(){const root=parse(localStorage.getItem(ROOT_KEY),{}),completed=new Set(Array.isArray(root.completedUnits)?root.completedUnits:[]);if(unitComplete())completed.add("u01");else completed.delete("u01");const courseSequenceComplete=["u00","u01","u02","u03","u04","u05","u06","u07","u08","u09","u10","u11","u12"].every(id=>completed.has(id));localStorage.setItem(ROOT_KEY,JSON.stringify({...root,pathway:root.pathway||"Core",completedUnits:[...completed],notes:root.notes&&typeof root.notes==="object"?root.notes:{},lastVisitedUnit:"u01",courseSequenceComplete,updatedAt:new Date().toISOString()}))}
  function applyTheme(theme){const resolved=["dark","light"].includes(theme)?theme:"dark";document.documentElement.dataset.theme=resolved;localStorage.setItem(THEME_KEY,resolved);const b=$("#themeToggle");if(b){b.textContent=resolved==="dark"?"☼":"◐";b.setAttribute("aria-label",`Switch to ${resolved==="dark"?"light":"dark"} theme`)}}
  function initializeTheme(){const saved=localStorage.getItem(THEME_KEY),preferred=matchMedia("(prefers-color-scheme: light)").matches?"light":"dark";applyTheme(saved||preferred);$("#themeToggle")?.addEventListener("click",()=>applyTheme(document.documentElement.dataset.theme==="dark"?"light":"dark"))}
  function repairPortalLinks(){const repositoryRoot=location.pathname.includes("/lessons/")?"../../../../../../":"../../../../../";$$('a').forEach(link=>{const label=link.textContent.replace(/\s+/g," ").trim();if(label==="High School")link.href=`${repositoryRoot}index.html`;else if(label==="Grade 9")link.href=`${repositoryRoot}grades/grade-09/`})}
  function resourceHref(r){if(location.pathname.includes("/lessons/")&&r.lessonUrl)return r.lessonUrl;if(r.url.startsWith("../")&&!location.pathname.includes("/lessons/"))return r.url.replace(/^\.\.\//,"");return r.url}
  function chooseResources(){const text=`${document.title} ${$("h1")?.textContent||""} ${document.body?.textContent?.slice(0,6000)||""}`.toLowerCase(),chosen=[],add=id=>{if(!chosen.includes(id))chosen.push(id)};if(/measure|unit|precision|accuracy|uncertainty|average|mean|graph|data|quant|scientific notation/.test(text))add("calculator");if(/source|evidence|claim|citation|research|reliable|bias|correlation|causation|cer/.test(text))add("evidence");if(/question|variable|control|hypothesis|investigat|method|design|fair test|observation|inference/.test(text))add("atlas");if(/cer|claim|reasoning|explanation|reflection|report|communicat|conclusion|method/.test(text))add("prose");if(/data|graph|variation|anomal|uncertainty|mean|trend|correlation/.test(text))add("dataset");if(/question|variable|control|investigat|procedure|method|design/.test(text))add("design");if(!chosen.length){add("evidence");add("prose")}return chosen.slice(0,4)}
  function mountIntegrationDock(){if($("#scienceIntegrationDock"))return;const host=$("#scienceUnitIntegrationSlot")||$("article.lesson-page")||$("main article")||$("main .card")||$("main");if(!host)return;const selected=chooseResources(),section=document.createElement("section");section.id="scienceIntegrationDock";section.className="lesson-section science-integration-dock no-print";section.innerHTML=`<h2>Interactive Science Studio</h2><p>Use recommended tools only when they fit the scientific task. Record what the tool reveals and what evidence still comes from your own observations or reasoning.</p><div class="science-tool-grid">${selected.map(id=>{const r=RESOURCE_CATALOG[id],href=resourceHref(r),external=/^https?:/i.test(href);return `<a class="science-tool-card" href="${href}"${external?' target="_blank" rel="noopener noreferrer"':''}><strong>${r.label}</strong><span>${r.note}</span></a>`}).join("")}</div><p class="science-tool-rule"><strong>Evidence rule:</strong> tools do not replace measurement, reasoning, source evaluation, safety review, independent assessment conditions, or the ≥80% mastery requirement.</p>`;const actions=$(".lesson-actions",host);if(actions)host.insertBefore(section,actions);else host.append(section);if(!$("#scienceIntegrationDockStyles")){const style=document.createElement("style");style.id="scienceIntegrationDockStyles";style.textContent=`.science-integration-dock{border-top:1px solid var(--line,rgba(255,255,255,.15));margin-top:24px;padding-top:22px}.science-tool-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin:14px 0}.science-tool-card{display:flex;min-height:104px;flex-direction:column;gap:7px;justify-content:center;padding:15px;border:1px solid var(--line,#64748b);border-radius:14px;text-decoration:none}.science-tool-card span{font-size:.9rem;line-height:1.5}.science-tool-rule{font-size:.9rem}@media(max-width:720px){.science-tool-grid{grid-template-columns:1fr}}@media print{.science-integration-dock{display:none!important}}`;document.head.append(style)}}
  function toast(message){const box=$("#toast");if(!box)return;box.textContent=message;box.hidden=false;clearTimeout(toast.timer);toast.timer=setTimeout(()=>box.hidden=true,3400)}
  function togglePage(id){const set=new Set(state.completedPages);set.has(id)?set.delete(id):set.add(id);state.completedPages=[...set];save();toast(set.has(id)?"Lesson marked complete.":"Lesson completion removed.")}
  function markEvidence(type){if(type==="helicopter")state.helicopter={complete:true,completedAt:new Date().toISOString()};if(type==="dataset")state.dataset={complete:true,completedAt:new Date().toISOString()};save();toast("Investigation evidence recorded.")}
  function submitDesign(event){event.preventDefault();const checks=$$(".design-check");if(!checks.length||!checks.every(box=>box.checked)){toast("Complete every design component before recording submission.");return}const title=$("#designTitle")?.value.trim()||"Investigation design task";state.design={...state.design,submitted:true,title,completedAt:new Date().toISOString()};save();toast("Independent design submission recorded; human rubric verification is still required.")}
  function submitReflection(event){event.preventDefault();const text=$("#reflectionText")?.value.trim()||"";if(text.length<80){toast("Add a substantive reflection of at least 80 characters.");return}state.reflection={complete:true,text,completedAt:new Date().toISOString()};save();toast("Unit reflection recorded.")}
  function submitVerification(event){event.preventDefault();const designScore=Number($("#designScore")?.value),cr1Score=Number($("#cr1Score")?.value),cr2Score=Number($("#cr2Score")?.value),reviewer=$("#reviewerName")?.value.trim()||"",ack=Boolean($("#verificationAck")?.checked);if(!Number.isFinite(designScore)||designScore<0||designScore>40||!Number.isFinite(cr1Score)||cr1Score<0||cr1Score>20||!Number.isFinite(cr2Score)||cr2Score<0||cr2Score>20){toast("Enter valid rubric scores: design 0–40 and each constructed response 0–20.");return}if(!reviewer||!ack){toast("Enter the reviewer name and confirm that the required evidence was actually reviewed.");return}const complete=designScore>=32&&cr1Score>=16&&cr2Score>=16;state.verification={complete,designScore,designTotal:40,cr1Score,cr1Total:20,cr2Score,cr2Total:20,reviewer,reviewedAt:new Date().toISOString()};save();toast(complete?"Human-scored mastery evidence verified.":"Scores recorded. One or more performance components remain below the 80% benchmark.")}
  function updatePage(){$$("[data-requirement]").forEach(card=>{const done=requirementComplete(card.dataset.requirement);card.dataset.complete=String(done);const status=$("[data-requirement-status]",card);if(status)status.textContent=done?"Complete":"Not complete"});const count=REQUIREMENTS.filter(requirementComplete).length,percent=Math.round(count/REQUIREMENTS.length*100);if($("#unitProgressFill"))$("#unitProgressFill").style.width=`${percent}%`;if($("#unitProgressCount"))$("#unitProgressCount").textContent=`${count} of ${REQUIREMENTS.length} requirements`;if($("#unitProgressPercent"))$("#unitProgressPercent").textContent=`${percent}%`;if($("#unitCompletionStatus"))$("#unitCompletionStatus").textContent=unitComplete()?"Unit 01 complete · mastery verified":"Unit 01 in progress";$$('[data-page-complete]').forEach(button=>{const id=button.dataset.pageComplete,done=state.completedPages.includes(id);button.setAttribute("aria-pressed",String(done));button.textContent=done?"Lesson Complete ✓":"Mark Lesson Complete"});$$('[data-evidence]').forEach(button=>{const type=button.dataset.evidence,done=Boolean(state[type]?.complete);button.disabled=done;button.textContent=done?"Evidence Recorded ✓":"Record Evidence Complete"});if($("#designTitle"))$("#designTitle").value=state.design.title||"";if($("#reflectionText"))$("#reflectionText").value=state.reflection.text||"";updateRecord()}
  function scoreText(record,threshold){const best=Number(record.bestScore||record.score||0),total=Number(record.total||0);return `${best} of ${total}${best>=threshold?" · Mastery":""}`}
  function updateRecord(){if(!$("#recordStatus"))return;$("#recordStatus").textContent=unitComplete()?"Complete · mastery verified":"In progress";$("#recordLessons").textContent=`${state.completedPages.filter(id=>/^day\d\d$/.test(id)).length} of 10`;$("#recordInvestigations").textContent=`${Number(state.helicopter.complete)+Number(state.dataset.complete)} of 2`;$("#recordQuiz").textContent=objectiveText(state.quiz,"quiz");$("#recordDesign").textContent=state.design.submitted?(Number(state.verification.designScore)>=32?`${state.verification.designScore}/40 · Mastery verified`:"Submitted · awaiting/needs rubric mastery"):"Not submitted";$("#recordAssessment").textContent=objectiveText(state.assessment,"assessment");if($("#recordConstructed"))$("#recordConstructed").textContent=state.verification.reviewedAt?`CR1 ${state.verification.cr1Score}/20 · CR2 ${state.verification.cr2Score}/20${verificationPassed()?" · Mastery verified":""}`:"Awaiting human scoring";if($("#recordVerification"))$("#recordVerification").textContent=verificationPassed()?"Verified":"Not yet verified";$("#recordReflection").textContent=state.reflection.complete?"Recorded":"Not recorded";$("#recordDate").textContent=new Date().toLocaleDateString();$("#recordReflectionText").textContent=state.reflection.text||"No reflection recorded.";if($("#designScore")&&state.verification.designScore!=null)$("#designScore").value=state.verification.designScore;if($("#cr1Score")&&state.verification.cr1Score!=null)$("#cr1Score").value=state.verification.cr1Score;if($("#cr2Score")&&state.verification.cr2Score!=null)$("#cr2Score").value=state.verification.cr2Score;if($("#reviewerName"))$("#reviewerName").value=state.verification.reviewer||""}
  function exportRecord(){const payload={schema:"khaemenes-science-u01-v2",course:"KH-SCI-IIS9",unit:"u01",masteryVerified:unitComplete(),exportedAt:new Date().toISOString(),state};const blob=new Blob([JSON.stringify(payload,null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=`KH-SCI-IIS9-unit01-record-${new Date().toISOString().slice(0,10)}.json`;document.body.append(a);a.click();a.remove();URL.revokeObjectURL(url);toast("Unit 01 record exported.")}
  function initialize(){repairPortalLinks();initializeTheme();mountIntegrationDock();$$('[data-page-complete]').forEach(b=>b.addEventListener("click",()=>togglePage(b.dataset.pageComplete)));$$('[data-evidence]').forEach(b=>b.addEventListener("click",()=>markEvidence(b.dataset.evidence)));$("#designForm")?.addEventListener("submit",submitDesign);$("#reflectionForm")?.addEventListener("submit",submitReflection);$("#verificationForm")?.addEventListener("submit",submitVerification);$("#printPage")?.addEventListener("click",()=>window.print());$("#exportUnitRecord")?.addEventListener("click",exportRecord);syncRoot();updatePage()}
  window.KhaemenesUnit01={nextAssessmentEvidence,loadState:()=>state,saveState(next){state={...state,...next};save()},unitComplete,toast};
  document.addEventListener("DOMContentLoaded",initialize);
})();
(() => {const marker="/courses/science/integrated-science-9/",path=window.location.pathname,at=path.indexOf(marker),base=at>=0?path.slice(0,at+marker.length):new URL("./",window.location.href).pathname;if(document.querySelector('script[data-science-theme-loader]'))return;const script=document.createElement("script");script.src=`${base}science-theme-loader.js`;script.defer=true;script.dataset.scienceThemeLoader="true";document.head.append(script)})();
(() => {const marker="/courses/science/integrated-science-9/",path=window.location.pathname,at=path.indexOf(marker),base=at>=0?path.slice(0,at+marker.length):new URL("../../",window.location.href).pathname;if(document.querySelector('script[data-unit01-entry-gate]'))return;const script=document.createElement("script");script.src=`${base}units/unit-01/unit01-entry-gate.js`;script.dataset.unit01EntryGate="true";document.head.append(script)})();
/* Course-wide print evidence header (local/offline; never modifies records). */
(()=>{if(document.querySelector('script[data-science-print-evidence]'))return;const script=document.createElement("script");script.src=new URL("../../science-print-evidence.js",document.currentScript?.src||location.href).href;script.defer=true;script.dataset.sciencePrintEvidence="true";document.head.append(script)})();


/* Science 9 canonical Academy shell: presentation/navigation only; learner records are untouched. */
(()=>{const here=document.currentScript?.src||location.href;if(document.querySelector('script[data-science9-academy-shell]'))return;const s=document.createElement("script");s.src=new URL("../../science9-academy-shell-v1.js",here).href;s.defer=true;s.dataset.science9AcademyShell="true";document.head.append(s)})();
