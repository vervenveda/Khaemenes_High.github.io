/* Science 9 Unit 12 learner isolation pilot. No legacy records are moved or deleted. */
(function(){
  "use strict";
  const ACTIVE="kh_sci9_u12_active_learner_v1",PREFIX="kh_sci9_u12_learner_v1:";
  const ORIGINAL="khaemenes_science_u12_v1";
  const safeId=v=>typeof v==="string"&&/^[a-z0-9_-]{3,32}$/i.test(v)?v.toLowerCase():null;
  function active(){try{const academy=window.KhaemenesCourseEntryContract?.readAcademyProfile?.();const common=safeId(sessionStorage.getItem("kh_sci9_u04_active_learner_v1"));const previous=safeId(sessionStorage.getItem(ACTIVE));const selected=common||previous;if(academy&&selected&&safeId(String(academy.learnerId||""))!==selected)return null;if(common)return common;if(previous){sessionStorage.setItem("kh_sci9_u04_active_learner_v1",previous);return previous}return null}catch{return null}}
  function key(){const id=active();return id?PREFIX+id+":"+ORIGINAL:null}
  function choose(){
    const raw=window.prompt("Science 9 Unit 12: enter a learner ID (3–32 letters, numbers, - or _). Use the same ID on this device to resume. Existing shared-browser records stay preserved separately.","");
    if(raw===null)return false;
    const id=safeId(raw.trim());if(!id){window.alert("Invalid learner ID; no record was changed.");return false}
    try{sessionStorage.setItem(ACTIVE,id);sessionStorage.setItem("kh_sci9_u04_active_learner_v1",id);window.location.reload();return true}catch{window.alert("Browser session storage is unavailable; no record was changed.");return false}
  }
  function recoverLegacy(){
    const target=key();if(!target){window.alert("Select a learner first.");return false}
    try{
      const raw=localStorage.getItem(ORIGINAL);
      if(!raw){window.alert("No earlier shared Unit 12 record was found on this browser.");return false}
      if(localStorage.getItem(target)!==null){window.alert("This learner already has a record. Export that record before requesting any merge. No data was changed.");return false}
      const parsed=JSON.parse(raw);
      if(!parsed||typeof parsed!=="object"||Array.isArray(parsed)){window.alert("Legacy record format is invalid; nothing was changed.");return false}
      const snapshot=new Blob([raw],{type:"application/json"});
      const url=URL.createObjectURL(snapshot),a=document.createElement("a");
      a.href=url;a.download="KH-SCI9-U12-legacy-backup.json";a.click();
      setTimeout(()=>URL.revokeObjectURL(url),30000);
      if(!window.confirm("A backup download was requested. Only continue if you have verified that the shared-browser record belongs to learner '"+active()+"'. Copy it to this learner? The original will remain untouched."))return false;
      localStorage.setItem(target,raw);window.location.reload();return true;
    }catch(e){window.alert("Recovery was not completed. Original records remain unchanged.");return false}
  }
  function guard(){
    if(active()){
      if(!document.getElementById("scienceLearnerSwitch")){
        const bar=document.createElement("div");bar.id="scienceLearnerSwitch";
        bar.style.cssText="position:fixed;z-index:9998;right:8px;bottom:8px;padding:8px 12px;border:1px solid #8c826b;border-radius:7px;background:#fff;color:#181818;font:14px Arial,sans-serif";
        const name=document.createElement("span");name.textContent="Science 9 learner: "+active()+" ";
        const switchButton=document.createElement("button");switchButton.type="button";switchButton.textContent="Switch learner";switchButton.style.cssText="margin-left:8px;border-radius:7px;padding:6px 10px";
        switchButton.addEventListener("click",choose);const restoreButton=document.createElement("button");restoreButton.type="button";restoreButton.textContent="Recover legacy";restoreButton.style.cssText="margin-left:8px;border-radius:7px;padding:6px 10px";restoreButton.addEventListener("click",recoverLegacy);bar.append(name,switchButton,restoreButton);document.body.append(bar);
      }
      return true;
    }
    if(document.getElementById("scienceLearnerGuard"))return false;
    const panel=document.createElement("aside");
    panel.id="scienceLearnerGuard";panel.setAttribute("role","alert");
    panel.style.cssText="position:fixed;z-index:2147483647;inset:0;background:#f7f3e9;color:#181818;display:grid;place-items:center;padding:24px";
    const inner=document.createElement("div");inner.style.cssText="max-width:580px;background:white;border:1px solid #aaa;border-radius:7px;padding:24px;text-align:center";
    const title=document.createElement("h2");title.textContent="Choose a Science 9 learner record";
    const msg=document.createElement("p");msg.textContent="This Unit 12 pilot keeps selected learners in separate local browser records. Earlier shared records are preserved, not assigned automatically. This is not password-protected authentication, and other units and labs are not yet isolated.";
    const button=document.createElement("button");button.type="button";button.textContent="Select learner";button.style.cssText="border-radius:7px;padding:12px 20px;cursor:pointer";button.onclick=choose;
    inner.append(title,msg,button);panel.append(inner);document.body.append(panel);return false;
  }
  window.KhaemenesScienceU12Scope={active,key,choose,guard,recoverLegacy,legacyKey:ORIGINAL};
  document.addEventListener("DOMContentLoaded",guard);
})();

"use strict";(()=>{const KEY=window.KhaemenesScienceU12Scope.key()||"kh_sci9_u12_unselected_v1",ROOT_KEY=window.KhaemenesScienceU12Scope.active()?"kh_sci9_learner_v1:"+window.KhaemenesScienceU12Scope.active()+":khaemenes_science_integrated9_v1":"kh_sci9_u12_root_unselected_v1",THEME_KEY="khaemenes_theme";const REQ=["day01","day02","day03","day04","day05","day06","day07","day08","day09","day10","day11","day12","day13","day14","day15","decision","testing","lifecycle","risk","capstone","quiz","assessment","reflection"];const DEF={completedPages:[],decision:{passed:false,score:0,total:8,attempts:0},testing:{passed:false,score:0,total:8,attempts:0},lifecycle:{passed:false,score:0,total:8,attempts:0},risk:{passed:false,score:0,total:8,attempts:0},capstone:{submitted:false,title:""},quiz:{passed:false,score:0,total:15,attempts:0},assessment:{passed:false,score:0,total:25,attempts:0},reflection:{complete:false,text:""}};const $=(s,p=document)=>p.querySelector(s),$$=(s,p=document)=>[...p.querySelectorAll(s)],parse=(r,f)=>{try{return JSON.parse(r)||f}catch{return f}};const saved=parse(localStorage.getItem(KEY),{});let state={...DEF,...saved};for(const k of ["decision","testing","lifecycle","risk","capstone","quiz","assessment","reflection"])state[k]={...DEF[k],...(saved[k]||{})};state.completedPages=Array.isArray(saved.completedPages)?saved.completedPages:[];  function validPair(score,total,field){return Number.isInteger(score)&&Number.isInteger(total)&&score>=0&&score<=total&&({quiz:[15,20],assessment:[25,30],lab:[8]}[field]||[]).includes(total)}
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

function done(id){if(/^day/.test(id))return state.completedPages.includes(id);if(["decision","testing","lifecycle","risk"].includes(id))return labPassed(state[id]);if(["quiz","assessment"].includes(id))return assessmentEvidencePassed(state[id],id);if(id==="capstone")return!!state.capstone.submitted;if(id==="reflection")return!!state.reflection.complete;return false}function complete(){return REQ.every(done)}function sync(){if(!window.KhaemenesScienceU12Scope.active())return;const isComplete=complete(),root=parse(localStorage.getItem(ROOT_KEY),{}),set=new Set(Array.isArray(root.completedUnits)?root.completedUnits:[]);if(isComplete)set.add("u12");else set.delete("u12");const courseSequenceComplete=["u00","u01","u02","u03","u04","u05","u06","u07","u08","u09","u10","u11","u12"].every(id=>set.has(id));localStorage.setItem(ROOT_KEY,JSON.stringify({...root,completedUnits:[...set],lastVisitedUnit:"u12",courseSequenceComplete,updatedAt:new Date().toISOString()}))}let scienceLastSeen=localStorage.getItem(KEY),scienceConflict=false;window.addEventListener("storage",e=>{if(e.key===KEY&&e.newValue!==scienceLastSeen)scienceConflict=true;});function save(){if(!window.KhaemenesScienceU12Scope.active()){window.alert("Select the matching Academy learner before saving Science 9 work.");return;}if(scienceConflict||localStorage.getItem(KEY)!==scienceLastSeen){scienceConflict=true;window.alert("Unit 12 project progress changed in another tab. Reload before saving.");return;}state.updatedAt=new Date().toISOString();const value=JSON.stringify(state);localStorage.setItem(KEY,value);scienceLastSeen=value;sync();update()}function toast(m){const b=$("#toast");if(!b)return;b.textContent=m;b.hidden=false;setTimeout(()=>b.hidden=true,2800)}function theme(t){document.documentElement.dataset.theme=t;localStorage.setItem(THEME_KEY,t);if($("#themeToggle"))$("#themeToggle").textContent=t==="dark"?"☼":"◐"}function record(){if(!$("#recordStatus"))return;$("#recordDate").textContent=new Date().toLocaleDateString();$("#recordStatus").textContent=complete()?"Course sequence complete":"In progress";$("#recordLessons").textContent=`${state.completedPages.filter(x=>/^day/.test(x)).length} of 15`;$("#recordLabs").textContent=`${[labPassed(state.decision),labPassed(state.testing),labPassed(state.lifecycle),labPassed(state.risk)].filter(Boolean).length} of 4`;$("#recordCapstone").textContent=state.capstone.submitted?"Submitted":"Not submitted";$("#recordQuiz").textContent=objectiveText(state.quiz,"quiz");$("#recordAssessment").textContent=objectiveText(state.assessment,"assessment");$("#recordReflection").textContent=state.reflection.complete?"Recorded":"Not recorded";$("#recordReflectionText").textContent=state.reflection.text||"No reflection recorded."}function update(){$$("[data-requirement]").forEach(c=>{const d=done(c.dataset.requirement);c.dataset.complete=String(d);const s=$("[data-requirement-status]",c);if(s)s.textContent=d?"Complete":"Not complete"});const n=REQ.filter(done).length,p=Math.round(n/REQ.length*100);if($("#unitProgressFill"))$("#unitProgressFill").style.width=`${p}%`;if($("#unitProgressCount"))$("#unitProgressCount").textContent=`${n} of ${REQ.length} requirements`;if($("#unitProgressPercent"))$("#unitProgressPercent").textContent=`${p}%`;if($("#unitCompletionStatus"))$("#unitCompletionStatus").textContent=complete()?"Unit 12 and the instructional sequence are complete":"Unit 12 in progress";$$("[data-page-complete]").forEach(b=>{const d=state.completedPages.includes(b.dataset.pageComplete);b.setAttribute("aria-pressed",String(d));b.textContent=d?"Lesson Complete ✓":"Mark Lesson Complete"});if($("#capstoneTitle"))$("#capstoneTitle").value=state.capstone.title||"";if($("#capstoneEvidence"))$("#capstoneEvidence").value=state.capstone.evidence||"";if($("#capstoneRevisionList")){const list=$("#capstoneRevisionList");list.textContent="";const versions=Array.isArray(state.capstone.revisions)?state.capstone.revisions:[];if(!versions.length)list.textContent="No submitted revisions yet.";else versions.forEach((v,i)=>{const item=document.createElement("p"),b=document.createElement("button");b.type="button";b.className="btn";b.textContent="Review version "+(i+1)+" · "+new Date(v.savedAt).toLocaleString();b.addEventListener("click",()=>{if($("#capstoneTitle"))$("#capstoneTitle").value=v.title||"";if($("#capstoneEvidence"))$("#capstoneEvidence").value=v.evidence||"";toast("Older version loaded for review. Save a new draft or submission to keep your changes.");});item.append(b);list.append(item);});}renderCapstoneRevisions();if($("#reflectionText"))$("#reflectionText").value=state.reflection.text||"";record()}function renderCapstoneRevisions(){const target=$("#capstoneRevisionHistory");if(!target)return;target.replaceChildren();const versions=Array.isArray(state.capstone.revisions)?state.capstone.revisions:[];if(!versions.length){target.textContent="No saved revisions yet.";return;}versions.forEach((version,index)=>{const wrap=document.createElement("p"),label=document.createElement("span"),button=document.createElement("button");label.textContent="Revision "+(index+1)+" · "+(version.savedAt||"Date unknown")+" · "+(version.title||"Untitled")+" ";button.type="button";button.textContent="Load into editor";button.style.cssText="border-radius:7px;padding:6px 10px";button.addEventListener("click",()=>{if($("#capstoneTitle"))$("#capstoneTitle").value=version.title||"";if($("#capstoneEvidence"))$("#capstoneEvidence").value=version.evidence||"";toast("Earlier revision loaded in the editor. Submit to save a new revision.");});wrap.append(label,button);target.append(wrap);});}function exportRecord(){const blob=new Blob([JSON.stringify({schema:"khaemenes-science-u12-v1",course:"KH-SCI-IIS9",state},null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="KH-SCI-IIS9-unit12-capstone-record.json";a.click();URL.revokeObjectURL(url)}document.addEventListener("DOMContentLoaded",()=>{theme(localStorage.getItem(THEME_KEY)||"dark");$("#themeToggle")?.addEventListener("click",()=>theme(document.documentElement.dataset.theme==="dark"?"light":"dark"));$$("[data-page-complete]").forEach(b=>b.addEventListener("click",()=>{const s=new Set(state.completedPages),id=b.dataset.pageComplete;s.has(id)?s.delete(id):s.add(id);state.completedPages=[...s];save()}));$("#saveCapstoneDraft")?.addEventListener("click",()=>{if(!window.KhaemenesScienceU12Scope.active()){toast("Select your learner profile before saving.");return;}if(scienceConflict||localStorage.getItem(KEY)!==scienceLastSeen){toast("Another tab changed this record. Reload before saving.");return;}state.capstone={...state.capstone,title:$("#capstoneTitle")?.value.trim()||"",evidence:$("#capstoneEvidence")?.value||"",draftSavedAt:new Date().toISOString()};save();if(!scienceConflict)toast("Portfolio draft saved for this learner.");});$("#exportCapstoneRecord")?.addEventListener("click",exportRecord);$("#capstoneForm")?.addEventListener("submit",e=>{e.preventDefault();if(!window.KhaemenesScienceU12Scope.active()){toast("Select your learner profile before submitting.");return}if(scienceConflict||localStorage.getItem(KEY)!==scienceLastSeen){toast("Another tab changed this record. Reload before submitting.");return}if(!$(".capstone-check").every(x=>x.checked)){toast("Complete every capstone criterion.");return}const evidence=$("#capstoneEvidence")?.value.trim()||"";if(evidence.length<150){toast("Document at least 150 characters of engineering evidence.");return}const at=new Date().toISOString(),title=$("#capstoneTitle").value.trim()||"Sustainable engineering capstone";const history=Array.isArray(state.capstone.revisions)?state.capstone.revisions:[];state.capstone={...state.capstone,submitted:true,title,evidence,revisions:[...history,{title,evidence,savedAt:at}],completedAt:state.capstone.completedAt||at,updatedAt:at};save();if(!scienceConflict)toast("Capstone evidence and dated revision saved.")});$("#reflectionForm")?.addEventListener("submit",e=>{e.preventDefault();const text=$("#reflectionText").value.trim();if(text.split(/\s+/).filter(Boolean).length<150){toast("Add at least 150 words.");return}state.reflection={complete:true,text,completedAt:new Date().toISOString()};save();toast("Final reflection recorded.")});$("#printPage")?.addEventListener("click",()=>print());$("#exportUnitRecord")?.addEventListener("click",exportRecord);sync();update()});window.KhaemenesUnit12={nextAssessmentEvidence,loadState:()=>state,saveState:n=>{state={...state,...n};save()}}})();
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

/* Optional formative investigation evidence (no score writes). */
(()=>{if(document.querySelector('script[data-science-upper-evidence]'))return;const script=document.createElement("script");script.src=new URL("../../science-upper-unit-evidence.js",document.currentScript?.src||location.href).href;script.defer=true;script.dataset.scienceUpperEvidence="true";document.head.append(script)})();


/* Science 9 canonical Academy shell: presentation/navigation only; learner records are untouched. */
(()=>{const here=document.currentScript?.src||location.href;if(document.querySelector('script[data-science9-academy-shell]'))return;const s=document.createElement("script");s.src=new URL("../../science9-academy-shell-v1.js",here).href;s.defer=true;s.dataset.science9AcademyShell="true";document.head.append(s)})();
