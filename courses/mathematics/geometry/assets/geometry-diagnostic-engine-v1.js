(()=>{"use strict";
const PREVIEW=/\/index2\.html$/.test(location.pathname);
const source=window.KhaemenesGeometryDiagnosticConfig;
const CONFIG=PREVIEW&&source?{...source,storage_key:source.storage_key+":isolated-preview",result_key:source.result_key+":isolated-preview",export_name:"geometry-diagnostic-preview-result.json"}:source;
if(!CONFIG)throw Error('Diagnostic configuration unavailable');
const contract=window.KhaemenesCourseEntryContract;
const owner=PREVIEW?null:contract?.readAcademyProfile?.();
function identityMatches(){return PREVIEW||Boolean(owner&&contract?.readAcademyProfile?.()?.learnerId===owner.learnerId)}
function recordKey(key){return PREVIEW?key:identityMatches()?contract.scopedKey(key,owner):null}
const PAGE_SIZE=10;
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
  $("#nextSection").disabled=section===3;
  $("#bottomPrevSection").disabled=section===0;
  $("#bottomNextSection").textContent=section===3?"Review / Submit ↑":"Next →";
  updateProgress();
}
function goSection(n){
  if(n<0||n>3)return;
  section=n;render();
  $("#assessment").scrollIntoView({behavior:"smooth",block:"start"});
}
function buildResult(){
  let correct=0;const breakdown={};
  CONFIG.questions.forEach((q,i)=>{const key=q.readiness_domain||q.skill||"Assessment";breakdown[key]??={correct:0,total:0};breakdown[key].total++;if(Number(draft.answers[i])===q.answer){correct++;breakdown[key].correct++}});
  const percent=Math.round(correct/CONFIG.questions.length*1000)/10;
  return {id:CONFIG.id,title:CONFIG.title,score:correct,total:CONFIG.questions.length,percent,breakdown,submitted:new Date().toISOString(),learner:PREVIEW?"Preview":owner?.name||"",work_snapshot:{...draft.work},trust:{classification:"browser-local-self-scored",authoritative:false,review_required:true}};
}
function persistResult(result){
  let data={};try{data=JSON.parse(safeGet(CONFIG.result_key)||"{}")||{}}catch{}
  if(!data||typeof data!=="object"||Array.isArray(data))return null;
  const key=CONFIG.record_key;
  const record=data[key]&&typeof data[key]==="object"?data[key]:{title:CONFIG.title,attempts:[],masteryTarget:null,mastery:null,bestScore:null};
  record.attempts=[...(Array.isArray(record.attempts)?record.attempts:[]),{...result,result_schema:"khaemenes-geometry-assessment-v2",assessment_id:key,selected_response_percent:result.percent,score:result.percent,correct:result.score,questionIds:CONFIG.questions.map(q=>q.id),unitCoverage:[0],mastery_threshold:null,mastery:null,mastery_met:null,mastery_status:"diagnostic"}];
  record.bestScore=Math.max(Number(record.bestScore)||0,result.percent);
  record.masteryTarget=null;record.mastery=null;data[key]=record;
  return safeSet(CONFIG.result_key,JSON.stringify(data))?record:null;
}
function showResult(result){
  if(!result||!result.breakdown||!Number.isFinite(result.percent))return;
  $("#results").hidden=false;
  $("#resultTitle").textContent="Readiness review complete";
  $("#resultScore").textContent=result.percent+"% · "+(result.correct??Math.round(result.percent*result.total/100))+"/"+result.total;
  $("#scoreBox").value=(result.correct??Math.round(result.percent*result.total/100))+" / "+result.total;
  $("#readinessNextMessage").textContent="This optional diagnostic is planning evidence only. You may continue Geometry at any score.";
  $("#breakdown").innerHTML=Object.entries(result.breakdown).map(([k,v])=>'<p><strong>'+esc(k.replaceAll("_"," "))+'</strong><br>'+v.correct+'/'+v.total+' ('+Math.round(v.correct/v.total*100)+'%)</p>').join("");
}
function submit(){
  if(!identityMatches()){$("#status").textContent="Select your Academy learner and reopen this assessment before submitting. No learner evidence was changed.";return}
  if(draft.submitted){$("#status").textContent="This attempt is locked. Start a new attempt to retake.";return}
  const count=answeredCount();
  if(count!==CONFIG.questions.length){
    const missing=CONFIG.questions.findIndex((_,i)=>!validAnswer(i));
    section=Math.floor((draft.form?.order?.indexOf(missing)??missing)/PAGE_SIZE);
    render();
    $("#status").textContent="Answer all 40 questions before scoring. First unanswered item: question "+((draft.form?.order?.indexOf(missing)??missing)+1)+".";
    setTimeout(()=>document.querySelector('input[name="q'+missing+'"]')?.focus(),0);
    return;
  }
  draft.submitted=true;
  if(!saveDraft(false)){draft.submitted=false;$("#status").textContent="Submission paused because the draft could not be verified in browser storage.";return}
  const result=buildResult();
  const evidence=persistResult(result);
  if(!evidence){draft.submitted=false;saveDraft(false);$("#status").textContent="Result could not be verified in browser storage. Export your work before leaving.";return}
  render();showResult(result);
  if(!PREVIEW&&identityMatches())window.KhaemenesMathAssessmentDirective?.show({course:"geometry",kind:"readiness",score:result.percent,mastered:false});
  $("#status").textContent="Assessment scored. Review any missed items and preserve your exported result.";
  $("#results").scrollIntoView({behavior:"smooth",block:"center"});
}
function exportResult(){
  let data=null;
  try{data=JSON.parse(safeGet(CONFIG.result_key)||"null")}catch{}
  const payload=data||{assessment_id:CONFIG.id,draft};
  const blob=new Blob([JSON.stringify(payload,null,2)],{type:"application/json"});
  const url=URL.createObjectURL(blob),a=document.createElement("a");
  a.href=url;a.download=CONFIG.export_name||"geometry-readiness-diagnostic-result.json";a.click();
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
  evidence:{title:"Readiness Evidence",body:"This optional diagnostic is planning evidence, not the official Geometry course grade. Use the domain breakdown with prior work to identify support needs."},
  standard:{title:"Geometry Readiness",body:"The diagnostic samples linear equations, proportions and scale, coordinate graphing, radicals and exponents, and measurement reasoning. Each scored item has one correct response."},
  results:{title:"Using Results",body:"Use the domain breakdown to plan targeted prerequisite review. Diagnostic evidence does not replace Geometry unit mastery checks or the 80% course progression standard."}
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
$("#nextSection").addEventListener("click",()=>goSection(section+1));$("#bottomPrevSection").addEventListener("click",()=>goSection(section-1));$("#bottomNextSection").addEventListener("click",()=>section<3?goSection(section+1):$("#submitButton").scrollIntoView({behavior:"smooth",block:"center"}));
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
  const evidence=JSON.parse(safeGet(CONFIG.result_key)||"{}");
  const attempts=evidence?.[CONFIG.record_key]?.attempts;
  if(draft.submitted&&Array.isArray(attempts)&&attempts.length)showResult(attempts[attempts.length-1]);
}catch{}
})();
