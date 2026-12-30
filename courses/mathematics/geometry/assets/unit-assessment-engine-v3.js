(() => {
"use strict";
const cfg=window.GEO_ASSESSMENT_CONFIG||{},diagnostic=cfg.source==="diagnostic",engineScript=document.currentScript;
const KEY="khaemenes-geometry-assessment-records-v1",LESSON_KEY="khaemenes-geometry-lesson-progress-v1",WEEK_KEY="khaemenes-geometry-weekly-mastery-v2",MASTERY=80;
const LESSON_COUNTS={1:6,2:7,3:7,4:6,5:7,6:8,7:7,8:8,9:7,10:7,11:7,12:7,13:6},UNIT_WEEKS={1:[1,2],2:[3,4,5],3:[6,7,8],4:[9,10],5:[11,12,13],6:[14,15,16,17],7:[19,20,21],8:[22,23,24],9:[25,26,27],10:[28,29],11:[30,31],12:[32,33,34],13:[35,36]};
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])),parse=(key,f={})=>{const S=window.KhaemenesMathStorageAdapter;if(S?.readJSON)return S.readJSON(key,f)||f;try{return JSON.parse(localStorage.getItem(key)||"null")||f}catch{return f}};
function boot(){
 const all=diagnostic?window.GEOMETRY_DIAGNOSTIC:window.GEOMETRY_QUESTIONS,host=document.getElementById("assessmentRoot");if(!host||!Array.isArray(all))return;
 const DEPTH=(window.KhaemenesGeometryExamDepth||{})[cfg.recordKey]||null,MASTERY_TARGET=diagnostic?null:Number(cfg.masteryTarget??MASTERY);let set=[],submitted=false;
 const load=()=>parse(KEY,{});
 const save=x=>{
  const S=window.KhaemenesMathStorageAdapter;
  if(S?.writeJSON){const result=S.writeJSON(KEY,x)||{};return result.persisted===true&&result.verified!==false}
  try{const raw=JSON.stringify(x);localStorage.setItem(KEY,raw);return localStorage.getItem(KEY)===raw}catch{return false}
 };
 // Keep the published record keys. A flag or an out-of-range grade cannot grant mastery.
 function passing(value){
  if(typeof value!=="number"&&(typeof value!=="string"||!value.trim()))return false;
  const n=Number(value);return Number.isFinite(n)&&n>=MASTERY&&n<=100;
 }
 function lessonMastered(u,l){
  const id=`u${String(u).padStart(2,"0")}-l${String(l).padStart(2,"0")}`,r=parse(LESSON_KEY,{})[id];
  return passing(r?.bestScore??r?.score)&&(r?.mastery===true||r?.complete===true);
 }
 function allLessonsMastered(u){const count=LESSON_COUNTS[u]||0;return count>0&&Array.from({length:count},(_,i)=>i+1).every(l=>lessonMastered(u,l))}
 function weekMastered(w){
  const r=parse(WEEK_KEY,{weeks:{}})?.weeks?.[w];
  return passing(r?.best)||Array.isArray(r?.attempts)&&r.attempts.some(a=>a?.mastery_met===true&&passing(a.score??a.percent));
 }
 function unitMastered(u){
  const r=load()[`unit-${String(u).padStart(2,"0")}`];
  return passing(r?.bestScore)||Array.isArray(r?.attempts)&&r.attempts.some(a=>passing(a?.score??a?.percent));
 }
 function cumulativeMastered(k){
  const attempts=load()[k]?.attempts;
  return Array.isArray(attempts)&&attempts.some(a=>a?.mastery_met===true&&a?.constructed_response?.review_complete===true&&passing(a.selected_response_percent)&&passing(a.constructed_response.percent)&&passing(a.overall_percent));
 }
 function recordUnit(){const m=String(cfg.recordKey||"").match(/^unit-(\d{2})$/);return m?Number(m[1]):null}
 function missingPrereqs(){
  if(diagnostic)return[];
  const out=[],u=recordUnit();
  const requireUnit=(n,requireFormal)=>{
   const label=String(n).padStart(2,"0");
   if(requireFormal&&!unitMastered(n))out.push(`Unit ${label} mastery ≥80%`);
   if(!allLessonsMastered(n))out.push(`all ${LESSON_COUNTS[n]} lesson gates in Unit ${label} ≥80%`);
   for(const w of UNIT_WEEKS[n]||[])if(!weekMastered(w))out.push(`Week ${String(w).padStart(2,"0")} mastery ≥80%`);
  };
  if(u){
   if(!LESSON_COUNTS[u])return ["Unknown unit assessment"];
   for(let n=1;n<u;n++)requireUnit(n,true);
   if(u>=7&&!cumulativeMastered("midterm"))out.push("reviewed Midterm mastery ≥80%");
   requireUnit(u,false);
  }else if(cfg.recordKey==="midterm"||cfg.recordKey==="final"){
   for(let n=1;n<=(cfg.recordKey==="midterm"?6:13);n++)requireUnit(n,true);
   if(cfg.recordKey==="final"&&!cumulativeMastered("midterm"))out.push("reviewed Midterm mastery ≥80%");
  }
  return out;
 }
 function locked(m){host.innerHTML=`<article class="card"><p class="eyebrow">Strict 80% Mastery Gate</p><h2>${esc(cfg.title||"Assessment")} is locked</h2><p>Complete the required prior mastery evidence first.</p><ul>${m.slice(0,14).map(x=>`<li>${esc(x)}</li>`).join("")}</ul>${m.length>14?`<p>Plus ${m.length-14} additional prerequisite gate(s).</p>`:""}<p class="notice">Sub-80 attempts remain learning evidence but never unlock the next graded stage.</p></article>`;document.getElementById("startAssessment")?.setAttribute("disabled","true");document.getElementById("resetAssessment")?.setAttribute("disabled","true")}
 function shuffle(a){a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
 function pool(){let p=[...all];if(Array.isArray(cfg.units)&&cfg.units.length)p=p.filter(q=>cfg.units.includes(q.unit));return p}
 function balancedSet(){const p=pool(),requested=Math.min(Number(cfg.count)||10,p.length),units=Array.isArray(cfg.units)?[...cfg.units]:[];const isUnit=/^unit-\\d{2}$/.test(String(cfg.recordKey||""));if(isUnit)return p.slice(0,requested);if(requested>=p.length)return shuffle(p);if(diagnostic||units.length<2)return shuffle(p).slice(0,requested);const base=Math.floor(requested/units.length),extra=requested%units.length,out=[];units.forEach((u,i)=>out.push(...shuffle(p.filter(q=>q.unit===u)).slice(0,base+(i<extra?1:0))));if(out.length<requested){const used=new Set(out.map(q=>q.id));out.push(...shuffle(p.filter(q=>!used.has(q.id))).slice(0,requested-out.length))}return shuffle(out).slice(0,requested)}
 function record(){const d=load();d[cfg.recordKey]??={title:cfg.title||cfg.recordKey,attempts:[],masteryTarget:MASTERY_TARGET,mastery:null,bestScore:null};d[cfg.recordKey].attempts=Array.isArray(d[cfg.recordKey].attempts)?d[cfg.recordKey].attempts:[];return[d,d[cfg.recordKey]]}
 function bestText(){const r=load()[cfg.recordKey];if(!r)return"No saved attempt yet.";if(diagnostic)return Number.isFinite(r.bestScore)?`Best saved score: ${r.bestScore}%`:"No saved attempt yet.";if(DEPTH)return r.mastery?`Full mastery demonstrated · Best overall ${r.bestScore}%`:Number.isFinite(r.bestSelectedScore)?`Best selected-response score ${r.bestSelectedScore}% · full mastery pending/requires written review`:"No saved attempt yet.";return Number.isFinite(r.bestScore)?`Best ${r.bestScore}% · ${r.mastery?"mastery demonstrated":"mastery pending"}`:"No saved attempt yet."}
 function installStyles(){if(document.getElementById("geometryDepthStyles"))return;const s=document.createElement("style");s.id="geometryDepthStyles";s.textContent=`.constructed-list{display:grid;gap:14px;margin-top:16px}.constructed-item,.evaluator-review{padding:18px;border:1px solid var(--soft);border-radius:12px;background:var(--panel2)}.constructed-item textarea{min-height:170px}.evaluator-grid{display:grid;gap:9px}.evaluator-row{display:grid;grid-template-columns:minmax(0,1fr) 100px;gap:10px;align-items:center}.evaluator-row input{width:100%}@media(max-width:700px){.evaluator-row{grid-template-columns:1fr}}`;document.head.append(s)}
 function start(){submitted=false;const missing=missingPrereqs();if(missing.length)return locked(missing);set=balancedSet();const token=`geo-${Date.now()}`;host.innerHTML=`<article class="card"><div class="form-grid"><label>Learner name or initials<input id="assessmentLearner" maxlength="60"></label><label>Pathway<select id="assessmentPathway"><option>Foundation</option><option selected>Core</option><option>Extended</option></select></label></div><p class="notice">${esc(cfg.instructions||"Answer every question and preserve written work.")}</p>${DEPTH?`<p class="notice"><strong>Mixed-evidence mastery:</strong> selected response 70% + constructed response 30%. Full mastery requires ≥80% in each component and ≥80% overall.</p>`:MASTERY_TARGET==null?"":`<p class="notice"><strong>Mastery gate:</strong> ${MASTERY_TARGET}% required.</p>`}</article>`+set.map((q,i)=>`<article class="question"><fieldset><legend>${i+1}. ${esc(q.prompt)}</legend><div class="options">${q.options.map((o,j)=>`<label class="option"><input type="radio" name="${token}-q${i}" value="${j}"><span>${esc(o)}</span></label>`).join("")}</div><div class="feedback" id="${token}-fb${i}" hidden></div></fieldset></article>`).join("")+(DEPTH?`<article class="card"><p class="eyebrow">Required constructed response</p><h2>${esc(DEPTH.title)}</h2><p>Complete all ${DEPTH.constructed.length} tasks. These are reviewed by a parent, teacher, or authorized evaluator using the 0–${DEPTH.rubric_max} rubric.</p><div class="constructed-list">${DEPTH.constructed.map((t,i)=>`<label class="constructed-item"><strong>Response ${i+1} · ${esc(t.domain)}</strong><span>${esc(t.prompt)}</span><textarea id="cr${i}" aria-label="Constructed response ${i+1}"></textarea></label>`).join("")}</div></article>`:"")+`<div class="assessment-result"><button class="btn primary" id="submitAssessment" type="button">${DEPTH?"Submit Auto-Scored Work & Reasoning":"Submit & Score"}</button><button class="btn" id="printAssessment" type="button">Print</button><p id="assessmentMessage">${esc(bestText())}</p></div>`;document.getElementById("submitAssessment").onclick=()=>score(token);document.getElementById("printAssessment").onclick=()=>print()}
 function score(token){
  if(submitted||!set.length)return;
  const missing=missingPrereqs();if(missing.length)return locked(missing);
  const answers=set.map((q,i)=>document.querySelector(`input[name="${token}-q${i}"]:checked`));
  if(answers.some(s=>!s)){
    document.getElementById("assessmentMessage").textContent="Answer every selected-response question before scoring. No answers have been revealed.";
    return;
  }
  let responses=null;
  if(DEPTH){
    responses={};
    for(let i=0;i<DEPTH.constructed.length;i++){
      const v=document.getElementById(`cr${i}`)?.value.trim()||"";
      if(v.length<(DEPTH.response_min_chars||60)){
        document.getElementById("assessmentMessage").textContent=`Complete response ${i+1} with at least ${DEPTH.response_min_chars||60} meaningful characters.`;
        return;
      }
      responses[i]=v;
    }
  }
  let right=0,missed=[];
  set.forEach((q,i)=>{
    const s=answers[i],fb=document.getElementById(`${token}-fb${i}`),ok=Number(s.value)===q.answer;
    if(ok)right++;else missed.push(q.id);
    fb.hidden=false;fb.className=`feedback ${ok?"good":"bad"}`;
    fb.textContent=`${ok?"Correct.":"Review."} ${q.explanation}`;
  });
  const selected=Math.round(right/set.length*1000)/10,[data,r]=record(),attempt={result_schema:DEPTH?"khaemenes-geometry-cumulative-evidence-v2":"khaemenes-geometry-assessment-v2",assessment_id:cfg.recordKey,title:cfg.title,submitted_at:new Date().toISOString(),selected_response_percent:selected,score:selected,right,total:set.length,missed,learner:document.getElementById("assessmentLearner").value.trim(),pathway:document.getElementById("assessmentPathway").value,questionIds:set.map(q=>q.id),unitCoverage:[...new Set(set.map(q=>q.unit))].sort((a,b)=>a-b),mastery_threshold:MASTERY_TARGET,mastery:DEPTH?false:MASTERY_TARGET==null?null:selected>=MASTERY_TARGET,mastery_met:DEPTH?false:MASTERY_TARGET==null?null:selected>=MASTERY_TARGET,mastery_status:DEPTH?(selected>=MASTERY?"pending-evaluator-review":"selected-response-review-required"):(MASTERY_TARGET==null?"diagnostic":selected>=MASTERY_TARGET?"mastery-met":"review-required"),constructed_response:DEPTH?{responses,review_complete:false,evaluator_scores:null,percent:null,rubric_max:DEPTH.rubric_max}:null,overall_percent:DEPTH?null:selected,trust:{classification:DEPTH?"browser-local-self-scored-plus-local-evaluator-review":"browser-local-self-scored",authoritative:false,digitally_signed:false,editable_storage:true,review_required:true}};
  r.attempts.push(attempt);r.bestSelectedScore=Math.max(Number(r.bestSelectedScore)||0,selected);if(!DEPTH){r.bestScore=Math.max(Number(r.bestScore)||0,selected);r.mastery=MASTERY_TARGET==null?null:r.bestScore>=MASTERY_TARGET}else r.mastery=r.attempts.some(a=>a.mastery===true);const persisted=save(data);submitted=true;for(const radio of host.querySelectorAll?.('input[type="radio"]')||[])radio.disabled=true;document.getElementById("submitAssessment").disabled=true;if(!persisted){document.getElementById("assessmentMessage").textContent="Attempt could not be saved. No mastery credit was recorded.";return}showResult(attempt);if(DEPTH)renderEvaluator(attempt);else if(persisted)window.KhaemenesMathAssessmentDirective?.show({kind:diagnostic?"readiness":recordUnit()?"unit":"assessment",score:selected,mastered:MASTERY_TARGET==null?selected>=MASTERY:attempt.mastery===true,unit:recordUnit()||undefined})}
 function showResult(a){const m=document.getElementById("assessmentMessage");m.innerHTML="";const span=document.createElement("span");span.className="score";if(DEPTH&&Number.isFinite(a.overall_percent))span.textContent=`${a.overall_percent}% overall`;else span.textContent=`${a.selected_response_percent}%`;m.append(span,document.createTextNode(DEPTH?(a.mastery?" · Full mixed-evidence mastery demonstrated.":a.constructed_response?.review_complete?" · Mastery requirements not yet met; correct and retake.":" · Written evaluator review required before full mastery."):(MASTERY_TARGET==null?" · Diagnostic evidence recorded.":a.mastery?" · Mastery demonstrated.":" · Review, correct, and retake.")));const old=document.getElementById("academyNextStep");old?.remove();const panel=document.createElement("div");panel.id="academyNextStep";panel.className="card";panel.style.marginTop="14px";const title=document.createElement("p");title.textContent="Next learning step";panel.append(title);const add=(label,url)=>{const link=document.createElement("a");link.className="btn";link.href=url;link.textContent=label;link.style.margin="5px 9px 5px 0";panel.append(link)};const unit=Number((location.pathname.match(/unit-(\d{2})/)||[])[1]);if(diagnostic){add("Continue to Geometry Course","../index.html#units");}else if(a.mastery===true){add("Return to course pathway",unit?"../../../index.html#units":"../index.html#units");if(unit&&unit<13)add("Check next unit", "../../unit-"+String(unit+1).padStart(2,"0")+"/");}else{add("Review unit lessons",unit?"../index.html":"../index.html#units");}m.after(panel)}
 function renderEvaluator(attempt){installStyles();let panel=document.getElementById("evaluatorReview");if(!panel){panel=document.createElement("article");panel.id="evaluatorReview";panel.className="card evaluator-review";host.append(panel)}panel.innerHTML=`<p class="eyebrow">Human-reviewed geometry reasoning</p><h2>Evaluator Review</h2><p>Score each response 0–${DEPTH.rubric_max}. Full mastery requires selected response ≥80%, constructed response ≥80%, and weighted overall ≥80%.</p><ul>${DEPTH.rubric.map(x=>`<li>${esc(x)}</li>`).join("")}</ul><div class="evaluator-grid">${DEPTH.constructed.map((t,i)=>`<label class="evaluator-row"><span>Response ${i+1} · ${esc(t.domain)}</span><input type="number" min="0" max="${DEPTH.rubric_max}" step="1" data-eval="${i}"></label>`).join("")}</div><button class="btn primary" id="saveEvaluator" type="button">Save Evaluator Review</button><p id="evaluatorStatus"></p>`;document.getElementById("saveEvaluator").onclick=()=>saveEvaluator(attempt)}
 function saveEvaluator(attempt){const inputs=[...document.querySelectorAll("[data-eval]")],scores={};for(const input of inputs){const raw=input.value.trim(),v=Number(raw);if(raw===""||!Number.isInteger(v)||v<0||v>DEPTH.rubric_max){document.getElementById("evaluatorStatus").textContent=`Enter a whole-number score from 0 to ${DEPTH.rubric_max} for every response.`;return}scores[input.dataset.eval]=v}const constructed=Math.round(Object.values(scores).reduce((a,b)=>a+b,0)/(DEPTH.constructed.length*DEPTH.rubric_max)*1000)/10,selected=Number(attempt.selected_response_percent),overall=Math.round((selected*DEPTH.selected_weight/100+constructed*DEPTH.constructed_weight/100)*10)/10,full=selected>=MASTERY&&constructed>=MASTERY&&overall>=MASTERY,[data,r]=record(),idx=r.attempts.findIndex(a=>a.submitted_at===attempt.submitted_at);const updated={...(idx>=0?r.attempts[idx]:attempt),constructed_response:{...attempt.constructed_response,evaluator_scores:scores,percent:constructed,review_complete:true,reviewed_at:new Date().toISOString()},overall_percent:overall,mastery:full,mastery_met:full,mastery_status:full?"mastery-met":"review-required"};if(idx>=0)r.attempts[idx]=updated;else r.attempts.push(updated);r.bestSelectedScore=Math.max(Number(r.bestSelectedScore)||0,selected);r.bestOverallScore=Math.max(Number(r.bestOverallScore)||0,overall);r.bestScore=r.bestOverallScore;r.mastery=r.attempts.some(a=>a.mastery===true);const persisted=save(data);showResult(updated);document.getElementById("evaluatorStatus").textContent=`Constructed ${constructed}% · Overall ${overall}% · ${full?"Full mastery demonstrated.":"Mastery requirements not yet met."}`;if(persisted)window.KhaemenesMathAssessmentDirective?.show({kind:cfg.recordKey==="midterm"?"midterm":cfg.recordKey==="final"?"final":"assessment",score:overall,mastered:full})
 }
 const missing=missingPrereqs();if(missing.length)locked(missing);else{document.getElementById("startAssessment")?.addEventListener("click",start);document.getElementById("resetAssessment")?.addEventListener("click",()=>{if(confirm("Retry the same mastery form? Saved history remains intact."))start()});start()}
}
const needDepth=cfg.recordKey==="midterm"||cfg.recordKey==="final";if(needDepth&&!window.KhaemenesGeometryExamDepth){const s=document.createElement("script");s.src=new URL("../assessments/assets/exam-depth-v2.js",engineScript?.src||location.href).href;s.onload=boot;s.onerror=()=>{const h=document.getElementById("assessmentRoot");if(h)h.innerHTML='<article class="card"><p class="notice"><strong>Assessment depth module unavailable.</strong> Full cumulative mastery cannot be issued.</p></article>'};document.head.appendChild(s)}else boot();
})();
/* Academy-first assessment identity; no grading or gate changes. */
;(()=>{const apply=()=>{const brand=document.querySelector(".site-header .brand-copy");if(!brand)return;const title=brand.querySelector("strong"),subtitle=brand.querySelector("small");if(title)title.textContent="Khaemenes Academy";if(subtitle)subtitle.textContent="Geometry · Assessment";};if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",apply,{once:true});else apply()})();

;(()=>{if(document.querySelector('script[src*="geometry-presentation-unifier-v1.js"]'))return;const s=document.createElement("script");s.src=new URL("geometry-presentation-unifier-v1.js",document.currentScript?.src||location.href).href;s.defer=true;s.dataset.geometryPresentationUnifier="v1";document.head.appendChild(s)})();


/* Shared mathematics storage/evidence hardening for assessment surfaces. */
;(()=>{
 if(window.KhaemenesMathHardeningLoader||document.getElementById("khaeMathHardeningAssessmentLoader"))return;
 const current=document.currentScript;
 const loader=document.createElement("script");
 loader.id="khaeMathHardeningAssessmentLoader";
 loader.src=new URL("../../assets/math-hardening-loader-v1.js",current?.src||location.href).href;
 loader.async=false;
 loader.onerror=()=>console.warn("Mathematics assessment hardening layer unavailable; assessment remains usable under existing safeguards.");
 (document.head||document.documentElement).appendChild(loader);
})();

