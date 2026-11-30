(()=>{"use strict";
const PREVIEW=/\/index2\.html$/.test(location.pathname);
const source=window.KhaemenesAlgebra1DiagnosticConfig;
const CONFIG=PREVIEW&&source?{...source,storage_key:source.storage_key+":isolated-preview",result_key:source.result_key+":isolated-preview",export_name:"algebra1-diagnostic-preview-result.json"}:source;
if(!CONFIG)throw Error('Diagnostic configuration unavailable');
const contract=window.KhaemenesCourseEntryContract;
const owner=PREVIEW?null:contract?.readAcademyProfile?.();
function identityMatches(){return PREVIEW||Boolean(owner&&contract?.readAcademyProfile?.()?.learnerId===owner.learnerId)}
function recordKey(key){return PREVIEW?key:identityMatches()?contract.scopedKey(key,owner):null}
const PAGE_SIZE=12;
let section=0;
let draft=loadDraft();
function validPermutation(a,n){return Array.isArray(a)&&a.length===n&&new Set(a).size===n&&a.every(x=>Number.isInteger(x)&&x>=0&&x<n)}
function validForm(f){return f&&validPermutation(f.order,CONFIG.questions.length)&&Array.isArray(f.options)&&f.options.length===CONFIG.questions.length&&f.options.every((x,i)=>validPermutation(x,CONFIG.questions[i].options.length))}
if(draft.form&&!validForm(draft.form)){document.querySelector("#status").textContent="Saved form is invalid. Existing evidence is preserved. Start a new attempt to continue.";draft.form=null;draft.answers={};draft.work={};draft.submitted=true;}

const $=s=>document.querySelector(s);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c]));
function safeGet(key){try{const k=recordKey(key);return k===null?null:localStorage.getItem(k)}catch{return null}}
function safeSet(key,value){try{const k=recordKey(key);if(k===null)return false;localStorage.setItem(k,value);return localStorage.getItem(k)===value}catch{return false}}
function loadDraft(){
  try{
    const raw=safeGet(CONFIG.storage_key);
    const parsed=raw?JSON.parse(raw):null;
    return {
      answers:parsed?.answers&&typeof parsed.answers==="object"&&!Array.isArray(parsed.answers)?parsed.answers:{},
      work:parsed?.work&&typeof parsed.work==="object"&&!Array.isArray(parsed.work)?parsed.work:{},
      submitted:Boolean(parsed?.submitted),
      form:parsed?.form||null
    };
  }catch{return {answers:{},work:{},submitted:false}}
}
function saveDraft(message=true){
  const payload=JSON.stringify({answers:draft.answers,work:draft.work,submitted:draft.submitted,form:draft.form||null,updated:new Date().toISOString()});
  const ok=safeSet(CONFIG.storage_key,payload);
  if(message) $("#status").textContent=ok?"Draft saved and verified locally.":"Draft could not be verified. Keep this page open and export your work before leaving.";
  return ok;
}
function shuffleIndexes(n){
 const a=Array.from({length:n},(_,i)=>i);
 for(let i=n-1;i>0;i--){
   let j;
   if(window.crypto?.getRandomValues){const r=new Uint32Array(1);window.crypto.getRandomValues(r);j=r[0]%(i+1)}
   else j=Math.floor(Math.random()*(i+1));
   [a[i],a[j]]=[a[j],a[i]];
 }
 return a;
}
function newRetakeForm(previous){
 const order=shuffleIndexes(CONFIG.questions.length);
 if(previous?.order?.length===order.length&&order.every((v,i)=>v===previous.order[i]))[order[0],order[1]]=[order[1],order[0]];
 return {version:"readiness-monte-carlo-retake-v1",order,options:CONFIG.questions.map(()=>shuffleIndexes(4))};
}
function questionIndex(position){return draft.form?.order?.[position]??position}
function optionOrder(questionIndex){return draft.form?.options?.[questionIndex]||[0,1,2,3]}
function validAnswer(i){const x=draft.answers[i];return Number.isInteger(x)&&x>=0&&x<CONFIG.questions[i].options.length}
function answeredCount(){return CONFIG.questions.filter((_,i)=>validAnswer(i)).length}
function updateProgress(){
  const n=answeredCount(),total=CONFIG.questions.length;
  $("#progressLabel").textContent=n+"/"+total+" answered";
  $("#progressBar").style.width=(n/total*100)+"%";
}
function render(){
  const start=section*PAGE_SIZE,end=Math.min(CONFIG.questions.length,start+PAGE_SIZE);
  const host=$("#questionList");
  host.innerHTML="";
  for(let i=start;i<end;i++){
    const questionNumber=questionIndex(i),q=CONFIG.questions[questionNumber],selected=draft.answers[questionNumber],work=draft.work[questionNumber]||"";
    const article=document.createElement("article");
    article.className="question";
    const feedback=draft.submitted
      ? '<div class="feedback '+(Number(selected)===q.answer?'good':'bad')+'">'+(Number(selected)===q.answer?'Correct.':'Review. Correct answer: '+esc(q.options[q.answer])+'.')+' '+esc(q.explanation)+'</div>'
      : "";
    article.innerHTML=
      '<div class="q-number"><span>'+(i+1)+'</span></div>'+
      '<div class="q-body">'+
        '<p class="q-prompt">'+esc(q.prompt)+'</p>'+
        '<div class="options">'+optionOrder(questionNumber).map(j=>{const opt=q.options[j];return '<label class="option"><input type="radio" name="q'+questionNumber+'" value="'+j+'" '+(Number(selected)===j?'checked':'')+' '+(draft.submitted?'disabled':'')+'><span>'+esc(opt)+'</span></label>'
        }).join("")+'</div>'+
        '<label class="work-label" for="work'+questionNumber+'">Show your work · ungraded workspace</label>'+
        '<textarea class="work" id="work'+questionNumber+'" data-work="'+questionNumber+'" '+(draft.submitted?'readonly':'')+' placeholder="Calculations, graph notes, checks, or reasoning…">'+esc(work)+'</textarea>'+
        feedback+
      '</div>';
    host.append(article);
  }
  document.querySelectorAll("[data-section]").forEach(b=>b.classList.toggle("current",Number(b.dataset.section)===section));
  $("#prevSection").disabled=section===0;
  $("#nextSection").disabled=section===2;
  $("#bottomPrevSection").disabled=section===0;
  $("#bottomNextSection").textContent=section===2?"Review / Submit ↑":"Next →";
  updateProgress();
}
function goSection(n){
  if(n<0||n>2)return;
  section=n;render();
  $("#assessment").scrollIntoView({behavior:"smooth",block:"start"});
}
function buildResult(){
  let correct=0;
  const breakdown={};
  CONFIG.questions.forEach((q,i)=>{
    const key=q.category||"Assessment";
    breakdown[key]??={correct:0,total:0};
    breakdown[key].total++;
    if(Number(draft.answers[i])===q.answer){correct++;breakdown[key].correct++}
  });
  const percent=Math.round(correct/CONFIG.questions.length*1000)/10;
  const result={
    id:CONFIG.id,assessment_id:CONFIG.id,title:CONFIG.title,
    score:correct,total:CONFIG.questions.length,percent,selected_response_percent:percent,
    breakdown,answer_snapshot:CONFIG.questions.map((q,i)=>({
      item_id:q.id||CONFIG.id+"-item-"+(i+1),
      selected_original_index:Number(draft.answers[i]),
      correct_original_index:q.answer
    })),
    work_snapshot:{...draft.work},
    mastery_threshold:80,
    selected_response_mastery_met:percent>=80,
    overall_percent:percent,
    mastery:percent>=80,
    mastery_met:percent>=80,
    mastery_status:percent>=80?"mastery-met":"review-required",
    submitted:new Date().toISOString(),
    trust:{classification:"browser-local-self-scored",authoritative:false,confidential:false,digitally_signed:false,cryptographically_verified:false,editable_storage:true,review_required:true}
  };
  return result;
}
function persistResult(result){
  let prior=null;
  try{prior=JSON.parse(safeGet(CONFIG.result_key)||"null")}catch{}
  const evidence=prior&&typeof prior==="object"?prior:{
    result_schema:"khaemenes-algebra1-cumulative-evidence-v2",
    assessment_id:CONFIG.id,attempt_history:[],bestScore:null,bestSelectedScore:null,bestOverallScore:null,mastery:false,lastResult:null
  };
  evidence.attempt_history=[...(Array.isArray(evidence.attempt_history)?evidence.attempt_history:[]),result];
  evidence.bestScore=Math.max(Number.isFinite(evidence.bestScore)?evidence.bestScore:0,result.percent);
  evidence.bestSelectedScore=Math.max(Number.isFinite(evidence.bestSelectedScore)?evidence.bestSelectedScore:0,result.percent);
  evidence.bestOverallScore=evidence.bestScore;
  evidence.mastery=evidence.bestScore>=80;
  evidence.lastResult=result;
  evidence.updated=new Date().toISOString();
  return safeSet(CONFIG.result_key,JSON.stringify(evidence))?evidence:null;
}
// This 36-question readiness record is NOT an Algebra I course grade.
function qualifyingReadinessAttempt(attempt){
 if(!attempt||attempt.id!==CONFIG.id||attempt.total!==CONFIG.question_count)return false;
 const score=Number(attempt.score),percent=Number(attempt.percent);
 return Number.isInteger(score)&&score>=0&&score<=CONFIG.question_count&&
  Number.isFinite(percent)&&percent>=80&&percent<=100&&
  Math.abs((score/CONFIG.question_count)*100-percent)<0.2;
}
function hasPassingResult(evidence){
 return (Array.isArray(evidence?.attempt_history)?evidence.attempt_history:[])
  .some(qualifyingReadinessAttempt)||qualifyingReadinessAttempt(evidence?.lastResult);
}
function attachReadinessForCurrentLearner(event){
 const evidence=(()=>{try{return JSON.parse(safeGet(CONFIG.result_key)||"null")}catch{return null}})();
 if(PREVIEW||!identityMatches()||!hasPassingResult(evidence)){
  event.preventDefault();$("#readinessNextMessage").textContent="Select the original Academy learner and verify saved readiness before beginning the lesson. Existing records are preserved.";
 }
}
function showResult(result){
  $("#results").hidden=false;
  $("#resultTitle").textContent=result.percent>=80?"Readiness demonstrated":"Targeted review recommended";
  $("#resultScore").textContent=result.percent+"% · "+result.score+"/"+result.total;
  $("#scoreBox").value=result.score+" / "+result.total;
  $("#breakdown").innerHTML=Object.entries(result.breakdown).map(([k,v])=>'<p><strong>'+esc(k.replaceAll("_"," "))+'</strong><br>'+v.correct+'/'+v.total+' ('+Math.round(v.correct/v.total*100)+'%)</p>').join("");
  const passed=result.percent>=80;
  const next=$("#readinessNextLink");
  next.href=passed?"../units/unit-01/lessons/lesson-01-algebraic-habits-notation-mathematical-argument.html":"../../pre-algebra/";
  next.textContent=passed?"Use saved readiness · Begin Unit 01 Lesson 01":"Continue to Pre-Algebra";
  if(PREVIEW){next.href="#assessment";next.textContent="Preview complete";$("#readinessNextMessage").textContent="Preview evidence only. No official learner record or course admission is issued.";return;}
  $("#readinessNextMessage").textContent=passed
    ?"Readiness target met. Open Unit 01, where the lesson mastery gates remain in force."
    :"Readiness below 80%. Review the results, retake this diagnostic, or strengthen foundations in Pre-Algebra.";
}
function submit(){
  if(!identityMatches()){$("#status").textContent="Select your Academy learner and reopen this assessment before submitting. No learner evidence was changed.";return}
  if(draft.submitted){$("#status").textContent="This attempt is locked. Start a new attempt to retake.";return}
  const count=answeredCount();
  if(count!==CONFIG.questions.length){
    const missing=CONFIG.questions.findIndex((_,i)=>!validAnswer(i));
    section=Math.floor((draft.form?.order?.indexOf(missing)??missing)/PAGE_SIZE);
    render();
    $("#status").textContent="Answer all 36 questions before scoring. First unanswered item: question "+((draft.form?.order?.indexOf(missing)??missing)+1)+".";
    setTimeout(()=>document.querySelector('input[name="q'+missing+'"]')?.focus(),0);
    return;
  }
  draft.submitted=true;
  if(!saveDraft(false)){draft.submitted=false;$("#status").textContent="Submission paused because the draft could not be verified in browser storage.";return}
  const result=buildResult();
  const evidence=persistResult(result);
  if(!evidence){draft.submitted=false;saveDraft(false);$("#status").textContent="Result could not be verified in browser storage. Export your work before leaving.";return}
  render();showResult(result);
  if(!PREVIEW&&identityMatches())window.KhaemenesMathAssessmentDirective?.show({kind:"readiness",score:result.percent,mastered:result.percent>=80,nextHref:result.percent>=80?"/Khaemenes_High.github.io/courses/mathematics/algebra-1/units/unit-01/lessons/lesson-01-algebraic-habits-notation-mathematical-argument.html":undefined,nextLabel:result.percent>=80?"Begin Unit 01 Lesson 01":undefined});
  $("#status").textContent="Assessment scored. Review any missed items and preserve your exported result.";
  $("#results").scrollIntoView({behavior:"smooth",block:"center"});
}
function exportResult(){
  let data=null;
  try{data=JSON.parse(safeGet(CONFIG.result_key)||"null")}catch{}
  const payload=data||{assessment_id:CONFIG.id,draft};
  const blob=new Blob([JSON.stringify(payload,null,2)],{type:"application/json"});
  const url=URL.createObjectURL(blob),a=document.createElement("a");
  a.href=url;a.download=CONFIG.export_name||"algebra1-readiness-diagnostic-result.json";a.click();
  setTimeout(()=>URL.revokeObjectURL(url),500);
}
function reset(){
  if(!identityMatches()){$("#status").textContent="Select your Academy learner and reopen this assessment before starting a new attempt.";return}
  if(!confirm("Clear this diagnostic draft? Previously saved scored evidence will be preserved."))return;
  const previous=draft.form,previousDraft=draft;
  draft={answers:{},work:{},submitted:false,form:newRetakeForm(previous)};
  if(!saveDraft(false)){draft=previousDraft;$("#status").textContent="A new shuffled form could not be saved. Existing scored history remains unchanged.";return}
  section=0;$("#scoreBox").value="";$("#results").hidden=true;render();$("#status").textContent="Draft reset. Saved scored evidence was preserved.";
}
const info={
  evidence:{title:"Readiness Evidence",body:"This Week 1 diagnostic is separate from the official Algebra I course grade. Use the category breakdown together with prior work and learner needs to select Foundation, Core, or Extended support. A readiness score of at least 80% or existing qualifying returning-learner evidence is required for course entry."},
  standard:{title:"Answer Standard",body:"Every scored item has exactly one mathematically or definitionally correct option. Equivalent duplicate choices, overlapping forms, and undefined subjective criteria are excluded."},
  results:{title:"Using Results",body:"The score is browser-local readiness evidence. Use the skill-category breakdown to identify targeted review and preserve the exported result with representative work. Readiness evidence guides support; it does not replace course mastery checks."}
};

$("#questionList").addEventListener("change",e=>{
  const input=e.target.closest('input[type="radio"]');
  if(!input||draft.submitted)return;
  const m=input.name.match(/^q(\d+)$/);if(!m)return;
  draft.answers[m[1]]=Number(input.value);
  saveDraft(false);updateProgress();
});
$("#questionList").addEventListener("input",e=>{
  const ta=e.target.closest("[data-work]");if(!ta||draft.submitted)return;
  draft.work[ta.dataset.work]=ta.value;
});
$("#questionList").addEventListener("change",e=>{
  const ta=e.target.closest("[data-work]");if(!ta||draft.submitted)return;
  draft.work[ta.dataset.work]=ta.value;saveDraft(false);
});
document.querySelectorAll("[data-section]").forEach(b=>b.addEventListener("click",()=>goSection(Number(b.dataset.section))));
$("#prevSection").addEventListener("click",()=>goSection(section-1));
$("#nextSection").addEventListener("click",()=>goSection(section+1));$("#bottomPrevSection").addEventListener("click",()=>goSection(section-1));$("#bottomNextSection").addEventListener("click",()=>section<2?goSection(section+1):$("#submitButton").scrollIntoView({behavior:"smooth",block:"center"}));
$("#submitButton").addEventListener("click",submit);
$("#saveButton").addEventListener("click",()=>saveDraft(true));
$("#exportButton").addEventListener("click",exportResult);
$("#resetButton").addEventListener("click",reset);
$("#readinessRetakeButton").addEventListener("click",reset);
$("#startButton").addEventListener("click",()=>{$("#assessment").scrollIntoView({behavior:"smooth",block:"start"});setTimeout(()=>$("#questionList input")?.focus(),250)});
$("#printButton").addEventListener("click",()=>window.print());
document.querySelectorAll("[data-info]").forEach(b=>b.addEventListener("click",()=>{
  const item=info[b.dataset.info];$("#infoTitle").textContent=item.title;$("#infoBody").innerHTML="<p>"+esc(item.body)+"</p>";$("#infoDialog").showModal();
}));
$("#closeInfo").addEventListener("click",()=>$("#infoDialog").close());
$("#infoDialog").addEventListener("click",e=>{if(e.target===$("#infoDialog"))$("#infoDialog").close()});
$("#assessmentDate").value=new Date().toLocaleDateString();

render();
if(!PREVIEW){if(owner)$("#studentName").value=owner.name||"";else $("#status").textContent="Select your Academy learner before saving or submitting. You can review the worksheet now.";}
try{
  const evidence=JSON.parse(safeGet(CONFIG.result_key)||"null");
  $("#readinessNextLink")?.addEventListener("click",event=>{
    if($("#readinessNextLink")?.getAttribute("href")?.includes("/units/unit-01/"))
      attachReadinessForCurrentLearner(event);
  });
  if(evidence?.lastResult)showResult(evidence.lastResult);
}catch{}

})();
