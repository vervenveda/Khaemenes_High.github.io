/* Opt-in formal assessment controller. Mount only after a certified writer
 * binding and core render; never auto-activate. Uses existing controls/styles.
 */
(function(root){"use strict";
const fail=m=>{throw Error(m)},object=x=>x!==null&&typeof x==="object"&&!Array.isArray(x);
function legacyDraft({unit,learner,lesson,record,storage,scope}){
 if(![1,2].includes(unit)||!learner||scope?.course!=="pre-algebra"||scope.profile?.()?.learnerId!==learner)fail("legacy-owner-unverified");
 if(unit===1)return record?.practiceDrafts?.[lesson]??null;
 const courseKey="KHAE_OPEN_PREALGEBRA_FORGE_V2";
 if(scope.scopedKey(courseKey)!==courseKey+":learner:"+encodeURIComponent(learner))fail("legacy-course-scope-unverified");
 const raw=storage.getItem(courseKey);
 if(raw===null)return null;
 const course=JSON.parse(raw);
 if(!object(course)||!Array.isArray(course.students))fail("invalid-course-draft-owner");
 const id=course.activeId;
 if(typeof id!=="string"||!course.students.some(s=>s?.id===id))return null;
 const key="khaemenes-prealgebra-lesson-draft-v2:"+id.slice(0,90)+":u02:"+lesson;
 
 // Old course ID may differ from Academy identity. Require the existing
 // learner-scope authority to resolve the exact physical key, not a guess.
 if(scope.scopedKey(key)!==key+":learner:"+encodeURIComponent(learner))fail("legacy-draft-scope-unverified");
 const draft=storage.getItem(key);
 if(draft===null)return null;
 const value=JSON.parse(draft);
 if(!object(value)||value.schema!==2||value.learner!==id.slice(0,90)||value.unit!==2||value.lesson!==lesson||!Array.isArray(value.answers)||value.answers.length!==20)fail("legacy-draft-invalid");
 return {...value,learner};
}
function create({bridge,contract,bank,view,onRecord=()=>{},onFailure=()=>{},random=Math.random}){
 const {unit,learner,lesson}=bank.context;
 if(!bridge?.active(unit,lesson)||bridge.active(unit,lesson).learner!==learner)fail("controller-binding-required");
 if(!view||!["render","busy","message","bind"].every(k=>typeof view[k]==="function"))fail("controller-view-required");
 let current=null,pending=false,blocked=false,unbound=null;
 const form=(action,...args)=>bridge.form(unit,lesson,action,...args);
 function draw(){
  const items=contract.restore(bank,current.form);
  if(!items)fail("invalid-controller-form");
  view.render(items,current.form,current.receipt);
 }
 async function run(operation){
  if(pending||blocked)return false;
  pending=true;view.busy(true);
  try{await operation();return true;}
  catch(error){
   blocked=true;try{await onFailure(error)}catch{}view.message("Assessment state could not be verified. Reload to recover saved work. "+String(error?.message||error));
   return false;
  }finally{pending=false;view.busy(blocked);}
 }
 async function sync(){const record=await bridge.read(unit,lesson);await onRecord(record);}
 async function start(draft=null){
  if(current||unbound)fail("controller-already-started");
  return run(async()=>{
   current=await form("open",draft);draw();await sync();
   unbound=view.bind({answer,submit,reset})||(()=>{});
   view.message(current.receipt?"Verified completed assessment restored.":"Your assignment is ready. Choices are saved as you work.");
  });
 }
 async function answer(index,value){return run(async()=>{
  if(!current||current.form.graded)fail("graded-or-missing-form");
  current=await form("answer",current.token,index,value);draw();
 });}
 async function submit(){
  if(!current||pending||blocked)return false;
  if(current.form.graded){view.message("This assignment has already been scored. Use Reset Practice to begin a fresh attempt.");return false;}
  if(current.form.answers.some(v=>v===null)){view.message("Answer every question before submitting.");return false;}
  return run(async()=>{
   current=await form("submit",current.token);draw();await sync();
   const r=current.receipt;
   view.message("Score: "+r.correct+"/"+r.total+" ("+r.percent+"%). "+(r.percent>=80?"Lesson mastery evidence recorded. Complete the required checklist.":"Review the explanations and try again. Prior mastery is preserved."));
  });
 }
 async function reset(){return run(async()=>{
  if(!current)fail("missing-form");
  const graded=current.form.graded;
  current=graded?await form("fresh",current.token,random):await form("clear",current.token);
  draw();await sync();view.message(graded?"Fresh assignment ready. Prior mastery is preserved.":"Unsubmitted answers cleared. Prior mastery is preserved.");
 });}
 return Object.freeze({start,answer,submit,reset,state:()=>current,blocked:()=>blocked,dispose(){unbound?.();blocked=true;view.busy(true)}});
}
function domView(doc){
 const host=doc.getElementById("questionList"),submit=doc.getElementById("submitPractice"),reset=doc.getElementById("resetPractice"),message=doc.getElementById("scoreMessage");
 if(!host||!submit||!reset||!message)fail("missing-existing-assessment-controls");
 let locked=false,graded=false;
 function busy(value){locked=value;submit.disabled=value||graded;reset.disabled=value;host.querySelectorAll('input[type="radio"]').forEach(n=>n.disabled=value||graded);}
 function render(items,state,receipt){
  graded=state.graded;const fragment=doc.createDocumentFragment();
  items.forEach((q,i)=>{
   const article=doc.createElement("article");article.className="question";article.dataset.question=String(i);
   const field=doc.createElement("fieldset"),legend=doc.createElement("legend");legend.textContent=(i+1)+". "+q.prompt;field.append(legend);
   const options=doc.createElement("div");options.className="options";
   q.options.forEach((option,j)=>{const label=doc.createElement("label"),input=doc.createElement("input"),span=doc.createElement("span");label.className="option";input.type="radio";input.name="q"+i;input.value=String(j);input.checked=state.answers[i]===j;input.disabled=locked||graded;span.textContent=option;label.append(input,span);options.append(label);});
   field.append(options);
   const feedback=doc.createElement("div");feedback.id="feedback-"+i;feedback.className="feedback";feedback.hidden=!graded;
   if(graded){const ok=state.answers[i]===q.answer;feedback.className+=" "+(ok?"correct":"incorrect");feedback.textContent=(ok?"Correct. ":"Review. ")+(q.explanation||"");}
   field.append(feedback);article.append(field);fragment.append(article);
  });
  host.replaceChildren(fragment);
  const label=doc.getElementById("practiceProgressLabel"),bar=doc.getElementById("practiceProgressBar"),n=state.answers.filter(v=>v!==null).length;
  if(label)label.textContent=n+" of 20 answered";if(bar){bar.style.setProperty("--value",(n*5)+"%");bar.setAttribute("aria-valuenow",String(n*5));}
  reset.textContent=graded?"Start Fresh Attempt":"Reset Practice";busy(locked);
 }
 function bind(actions){
  const change=e=>{const n=e.target;if(n?.matches?.('input[type="radio"]')&&/^q[0-9]+$/.test(n.name))void actions.answer(Number(n.name.slice(1)),Number(n.value));};
  const score=()=>void actions.submit(),clear=()=>void actions.reset();
  host.addEventListener("change",change);submit.addEventListener("click",score);reset.addEventListener("click",clear);
  return ()=>{host.removeEventListener("change",change);submit.removeEventListener("click",score);reset.removeEventListener("click",clear);};
 }
 return {render,busy,bind,message:t=>{message.textContent=t}};
}
const api=Object.freeze({create,legacyDraft,domView});
if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.KhaemenesPreAlgebraFormController=api;
})(typeof globalThis!=="undefined"?globalThis:this);
