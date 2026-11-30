(()=>{"use strict";const cfg=window.CAREER_ASSESSMENT;if(!cfg)return;const root=document.getElementById("assessmentRoot"),status=document.getElementById("assessmentStatus");const questions=cfg.questions.map((q,i)=>{const item=Array.isArray(q)?{prompt:q[0],options:q[1],answer:q[2],skill:q[3]}:{...q};return {...item,id:item.id||("q"+(i+1))}});function readLearner(){try{const id=JSON.parse(localStorage.getItem("khaemenes_active_learner_v1")||"null");const registry=JSON.parse(localStorage.getItem("khaemenes_family_registry_v1")||"null");return typeof id==="string"&&/^[A-Za-z0-9_-]{1,100}$/.test(id)&&registry?.learners?.[id]?.learnerId===id?id:null}catch{return null}}const openedFor=readLearner();let invalidated=false;function learner(){if(invalidated)return null;if(readLearner()!==openedFor){checkSession();return null}return openedFor}function checkSession(){if(readLearner()===openedFor&&!invalidated)return;invalidated=true;root.querySelectorAll("input,button,textarea").forEach(el=>{if(el.type==="radio")el.checked=false;if(el.tagName==="TEXTAREA")el.value="";el.disabled=true});root.querySelectorAll("[data-career-private]").forEach(el=>el.remove());if(status)status.textContent="Learner session changed. Reopen this page to continue safely.";if(!document.getElementById("careerSessionReopen")){const button=document.createElement("button");button.id="careerSessionReopen";button.type="button";button.textContent="Reopen for selected learner";button.addEventListener("click",()=>location.reload());(status||document.body).append(button)}}window.addEventListener("storage",e=>{if(e.key===null||["khaemenes_active_learner_v1","khaemenes_family_registry_v1"].includes(e.key))checkSession()});window.addEventListener("pageshow",checkSession);function shuffle(a){a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}const count=cfg.count||10;
const original=questions.slice(0,count), alternatives=questions.slice(count);
const formKey=openedFor?"khae-career-assessment-v1:"+encodeURIComponent(openedFor)+":"+cfg.id:null;
let previousIds=[], openedRecord=null;
function readRecord(){
 if(!formKey)return null;
 const raw=localStorage.getItem(formKey);
 if(raw===null)return null;
 const record=JSON.parse(raw);
 if(!record||record.id!==cfg.id||!Number.isFinite(record.score)||record.score<0||record.score>100||typeof record.mastered!=="boolean")throw Error("Invalid assessment record");
 if(record.history!==undefined&&(!Array.isArray(record.history)||!record.history.length||record.history.some(x=>!x||typeof x.attemptId!=="string"||!Number.isFinite(x.score)||x.verified!==false)))throw Error("Invalid attempt history");
 return record;
}
try{openedRecord=readRecord();previousIds=Array.isArray(openedRecord?.questionIds)?openedRecord.questionIds:[]}catch{status.textContent="Saved assessment evidence could not be read. Reopen after resolving storage; existing evidence was not overwritten.";return;}
function revision(record){return JSON.stringify(record)}
function legacyHistory(record){
 if(!record)return [];
 if(Array.isArray(record.history))return record.history;
 return [{attemptId:"legacy-"+(record.attemptedAt||"unknown"),score:record.score,mastered:record.mastered,attemptedAt:record.attemptedAt||null,questionIds:Array.isArray(record.questionIds)?record.questionIds:[],reviewSkills:Array.isArray(record.reviewSkills)?record.reviewSkills:[],verified:false,legacy:true}];
}
function pending(record){return !!record&&!record.mastered&&!legacyHistory(record).at(-1)?.correction;}
let busy=false;
async function commit(change){
 if(busy||!learner())return false;
 if(!navigator.locks?.request){status.textContent="Safe assessment saving requires browser lock support. Use a supported browser; existing records are unchanged.";return false;}
 busy=true;
 try{return await navigator.locks.request(formKey,()=>{
  if(!learner())return false;
  const latest=readRecord();
  if(revision(latest)!==revision(openedRecord))throw Error("Record changed");
  const next=change(latest);
  if(!next)return false;
  localStorage.setItem(formKey,JSON.stringify(next));
  openedRecord=next;
  return true;
 });}catch{if(!invalidated)status.textContent="Assessment evidence could not be saved or changed in another tab. Reopen this page; existing records were not overwritten.";return false;}finally{busy=false;}
}
function make(tag,text){const el=document.createElement(tag);if(text!==undefined)el.textContent=text;return el;}
function showHistory(){
 root.querySelector("#careerAttemptHistory")?.remove();
 if(!openedRecord||!learner())return;
 const box=make("details");box.id="careerAttemptHistory";box.className="section";box.dataset.careerPrivate="1";
 box.append(make("summary","Assessment attempt history"),make("p","Browser-local provisional evidence. Earlier attempts before this upgrade may not be recoverable."));
 const list=make("ol");
 legacyHistory(openedRecord).forEach((item,i)=>{const li=make("li","Attempt "+(i+1)+" · "+item.score+"% · "+(item.mastered?"Mastery met":"Correction required")+(item.correction?" · Correction recorded":"")+(item.legacy?" · Imported latest legacy result":""));if(item.attemptedAt)li.append(make("span"," · "+item.attemptedAt));list.append(li)});
 box.append(list);root.append(box);
}
function showCorrection(){
 root.querySelector("#careerCorrection")?.remove();
 if(!pending(openedRecord)||!learner())return;
 const box=make("section");box.id="careerCorrection";box.className="section";box.dataset.careerPrivate="1";
 box.append(make("h2","Targeted Correction"),make("p","Review each missed skill in the course lessons. Explain the corrected reasoning and one example or source that supports it. Your reflection is self-reported, not teacher verification."));
 const link=make("a","Review course lessons");link.href="../lessons/";link.className="btn secondary";box.append(link);
 const last=legacyHistory(openedRecord).at(-1);
 const skills=[...new Set(last.reviewSkills?.filter(x=>typeof x==="string"&&x.trim())||[])];if(!skills.length)skills.push("Review the previous assessment and its learning objectives");
 const fields=skills.map((skill,i)=>{const label=make("label",skill);const input=make("textarea");input.id="careerCorrection"+i;input.required=true;input.maxLength=2000;input.placeholder="Corrected reasoning and supporting example";label.append(input);box.append(label);return {skill,input}});
 const save=make("button","Save correction and unlock retake");save.type="button";box.append(save);
 save.addEventListener("click",async()=>{
  if(!learner()||busy)return;
  if(fields.some(x=>x.input.value.trim().length<20)){status.textContent="Write at least 20 characters of meaningful correction for every missed skill.";return;}
  const entries=fields.map(x=>({skill:x.skill,reflection:x.input.value.trim()}));
  const saved=await commit(record=>{if(!pending(record))return null;const history=[...legacyHistory(record)];history[history.length-1]={...history.at(-1),correction:{completedAt:new Date().toISOString(),entries,verified:false}};return {...record,history,verified:false}});
  if(saved&&learner()){status.textContent="Correction recorded locally. You may now open another assessment form.";box.remove();showHistory();addRetake();}
 });
 root.append(box);
}
function addRetake(){
 if(form.querySelector("[data-career-retake]"))return;
 const retake=make("button","Open another form");retake.type="button";retake.dataset.careerRetake="1";retake.addEventListener("click",()=>{if(learner()&&!pending(openedRecord))location.reload()});form.append(retake);
}
function sample(pool,n){const unseen=shuffle(pool.filter(q=>!previousIds.includes(q.id)));const seen=shuffle(pool.filter(q=>previousIds.includes(q.id)));return [...unseen,...seen].slice(0,n)}
const alternateCount=Math.min(alternatives.length,Math.floor(count/3),Math.max(0,count-1));
const selected=shuffle([...sample(original,count-alternateCount),...sample(alternatives,alternateCount)]);
if(selected.length!==count||new Set(selected.map(q=>q.id)).size!==count){status.textContent="Assessment bank unavailable. Reopen after updating the course.";return;}
const form=document.createElement("form");selected.forEach((q,n)=>{const card=document.createElement("section");card.className="section";const h=document.createElement("h2");h.textContent=(n+1)+". "+q.prompt;card.append(h);shuffle(q.options.map((text,i)=>({text,i}))).forEach(o=>{const label=document.createElement("label");label.style.display="block";label.style.margin="8px 0";const input=document.createElement("input");input.type="radio";input.name=q.id;input.value=String(o.i);input.style.width="auto";input.style.marginRight="8px";label.append(input,document.createTextNode(o.text));card.append(label)});form.append(card)});const submit=document.createElement("button");submit.type="submit";submit.textContent="Score Assessment";form.append(submit);root.append(form);if(pending(openedRecord)){
 form.querySelectorAll("input,button").forEach(el=>el.disabled=true);
 form.querySelectorAll("section").forEach(el=>el.hidden=true);
 status.textContent="Complete your targeted correction before opening another form.";
 showCorrection();
}
showHistory();
form.addEventListener("submit",async e=>{
 e.preventDefault();
 if(busy||submit.disabled)return;
 const id=learner();
 if(!id){if(!invalidated)status.textContent="Select your learner and reopen the assessment before scoring.";return;}
 if(pending(openedRecord)){status.textContent="Complete targeted correction first.";return;}
 if(!selected.length||selected.some(q=>!form.querySelector('input[name="'+q.id+'"]:checked'))){status.textContent="Answer all questions before scoring.";return;}
 let correct=0,review=[];
 const responses=selected.map(q=>{
  const picked=Number(form.querySelector('input[name="'+q.id+'"]:checked').value);
  const right=picked===q.answer;if(right)correct++;else review.push(q.skill||cfg.title);
  return {questionId:q.id,selectedOption:picked,correct:right,skill:q.skill||cfg.title};
 });
 const pct=Math.round(correct/selected.length*100),mastered=pct>=80;
 const attempt={attemptId:crypto.randomUUID(),score:pct,mastered,attemptedAt:new Date().toISOString(),verified:false,reviewSkills:[...new Set(review)],questionIds:selected.map(q=>q.id),responses};
 const saved=await commit(prior=>pending(prior)?null:{id:cfg.id,title:cfg.title,score:pct,mastered,best:Math.max(pct,prior?.best||0,prior?.score||0),attemptedAt:attempt.attemptedAt,verified:false,reviewSkills:attempt.reviewSkills,questionIds:attempt.questionIds,history:[...legacyHistory(prior),attempt]});
 if(!saved||!learner())return;
 form.querySelectorAll("input,button").forEach(el=>el.disabled=true);
 status.textContent=pct+"% · "+(mastered?"Mastery threshold met.":"Below 80%: complete targeted correction, then use a parallel-form retake.")+" Review: "+(review.length?[...new Set(review)].join(", "):"none")+". Browser score is provisional learning evidence only; it is not teacher verification or transcript credit.";
 showHistory();if(mastered)addRetake();else showCorrection();
 status.scrollIntoView({behavior:"smooth",block:"center"});
});
})();;(()=>{if(document.querySelector('script[src*="vnv-ecosystem-toolbar.js"],script[data-vnv-ecosystem-toolbar]'))return;const s=document.createElement("script");s.src="https://vervenveda.com/assets/vnv-ecosystem-toolbar.js";s.defer=true;s.dataset.vnvEcosystemToolbar="1";document.head.append(s)})();
