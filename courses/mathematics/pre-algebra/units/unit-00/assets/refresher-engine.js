(()=>{"use strict";const active=()=>window.KhaemenesCourseEntryContract?.readAcademyProfile?.()?.learnerId||null,pageOwner=active();let invalidated=false;const ownerOK=()=>{if(active()!==pageOwner)invalidated=true;return !!pageOwner&&!invalidated&&window.KhaemenesLearnerScope?.course==="pre-algebra"};
const W=window.REFRESHER_WEEK,MIN=80,NAIB="khaemenes-naib-readiness-profile-v1";if(!W)return;const $=s=>document.querySelector(s),read=(k,f=null)=>{try{if(!ownerOK())return f;const v=localStorage.getItem(k);return v?JSON.parse(v):f}catch{return f}},key=n=>`khaemenes-prealgebra-unit00-week${String(n).padStart(2,"0")}-v1`,round=n=>Math.round(n*1000)/1000;
function q(prompt,answer,explanation=""){return{prompt,answer:round(answer),explanation}}function make(week,count,seed=0){const out=[];for(let i=1;i<=count;i++){const n=i+seed;if(week===1){const t=n%5;if(t===0){const a=3+Math.floor(n/5),b=2+n%5,c=1+n%4;out.push(q(`Evaluate ${a} + ${b} × ${c}.`,a+b*c,"Multiply before adding."))}else if(t===1){const a=4+Math.floor(n/5),b=2+n%6;out.push(q(`Evaluate −${a} + ${b}.`,-a+b,"Treat the signs as direction on the number line."))}else if(t===2){const a=5+Math.floor(n/5),b=2+n%4;out.push(q(`Find |−${a} − ${b}|.`,a+b,"Absolute value is distance from zero."))}else if(t===3){const a=2+Math.floor(n/5),e=2+n%2;out.push(q(`Evaluate ${a}^${e}.`,a**e,"An exponent represents repeated multiplication."))}else{const a=2+Math.floor(n/5),b=3+n%5;out.push(q(`Evaluate (${a} − ${b}) × 3.`,(a-b)*3,"Evaluate the grouping first."))}}
else if(week===2){const t=n%5;if(t===0){const d=4+Math.floor(n/5),num=1+n%(d-1);out.push(q(`Write ${num}/${d} as a decimal, rounded to three decimal places.`,num/d,"Divide numerator by denominator."))}else if(t===1){const base=20+5*Math.floor(n/5),pct=[10,20,25,50][n%4];out.push(q(`Find ${pct}% of ${base}.`,base*pct/100,"Percent means per hundred."))}else if(t===2){const a=2+Math.floor(n/5),b=3+n%6,k=2+n%4;out.push(q(`If ${a}:${b} = ${a*k}:x, find x.`,b*k,"Equivalent ratios use the same scale factor."))}else if(t===3){const price=12+3*Math.floor(n/5),rate=5*(1+n%4);out.push(q(`A $${price} item is discounted ${rate}%. How many dollars is the discount?`,price*rate/100,"Multiply the original amount by the percent as a decimal."))}else{const d=5+Math.floor(n/5),num=1+n%(d-1);out.push(q(`Which percent equals ${num}/${d}? Enter the percent number only, rounded to three decimal places.`,100*num/d,"Convert the fraction to a decimal, then multiply by 100."))}}
else if(week===3){const t=n%5;if(t===0){const x=2+Math.floor(n/5),a=2+n%5,b=1+n%7;out.push(q(`Solve ${a}x + ${b} = ${a*x+b}.`,x,"Undo addition, then divide by the coefficient."))}else if(t===1){const x=3+Math.floor(n/5),a=2+n%4;out.push(q(`Solve ${a}(x − 2) = ${a*(x-2)}.`,x,"Divide, then undo the subtraction."))}else if(t===2){const x=2+Math.floor(n/5),a=1+n%5,b=2+n%4;out.push(q(`Evaluate ${a}x + ${b} when x = ${x}.`,a*x+b,"Substitute before calculating."))}else if(t===3){const x=3+Math.floor(n/5),b=2+n%6;out.push(q(`Solve x − ${b} = ${x-b}.`,x,"Add the same amount to both sides."))}else{const a=2+n%5,value=1+Math.floor(n/5);out.push(q(`Solve x/${a} = ${value}.`,a*value,"Multiply both sides by the denominator."))}}
else if(week===4){const t=n%5;if(t===0){const x=1+Math.floor(n/5),m=2+n%4,b=n%5;out.push(q(`For y = ${m}x + ${b}, find y when x = ${x}.`,m*x+b,"Substitute the input into the rule."))}else if(t===1){const x=2+Math.floor(n/5),y=3+n%7;out.push(q(`From (${x}, ${y}) move 4 units right. What is the new x-coordinate?`,x+4,"Horizontal movement changes x."))}else if(t===2){const x=2+Math.floor(n/5),y=3+n%7;out.push(q(`From (${x}, ${y}) move 5 units down. What is the new y-coordinate?`,y-5,"Downward movement decreases y."))}else if(t===3){const a=1+Math.floor(n/5),d=2+n%4;out.push(q(`A sequence starts at ${a} and increases by ${d}. What is the 4th term?`,a+3*d,"Add the common change three times."))}else{const x1=Math.floor(n/5),x2=x1+2,y1=2+n%5,m=1+n%4,y2=y1+m*2;out.push(q(`Find the rate of change from (${x1}, ${y1}) to (${x2}, ${y2}).`,m,"Rate of change is change in y divided by change in x."))}}
else if(week===5){const t=n%5;if(t===0){const l=4+Math.floor(n/5),w=2+n%6;out.push(q(`Find the area of a rectangle ${l} by ${w}.`,l*w,"Area = length × width."))}else if(t===1){const l=4+Math.floor(n/5),w=2+n%6;out.push(q(`Find the perimeter of a rectangle ${l} by ${w}.`,2*(l+w),"Perimeter is the distance around the figure."))}else if(t===2){const b=4+Math.floor(n/5),h=2+n%6;out.push(q(`Find the area of a triangle with base ${b} and height ${h}.`,b*h/2,"Triangle area = 1/2 × base × height."))}else if(t===3){const s=2+Math.floor(n/5),k=2+n%4;out.push(q(`A scale drawing uses 1 cm = ${k} m. A segment is ${s} cm. What is its real length in meters?`,s*k,"Multiply drawing length by the scale factor."))}else{const cm=100*(1+Math.floor(n/5));out.push(q(`Convert ${cm} centimeters to meters.`,cm/100,"100 centimeters = 1 meter."))}}
else{const t=n%5;if(t===0){const a=2+Math.floor(n/5),b=a+2,c=a+4;out.push(q(`Find the mean of ${a}, ${b}, and ${c}.`,(a+b+c)/3,"Mean = sum divided by count."))}else if(t===1){const a=1+Math.floor(n/5);out.push(q(`Find the median of ${a}, ${a+2}, ${a+5}, ${a+8}, ${a+10}.`,a+5,"The median is the middle ordered value."))}else if(t===2){const red=1+Math.floor(n/5),blue=3+n%6;out.push(q(`A bag has ${red} red and ${blue} blue counters. Give P(red) as a decimal rounded to three decimal places.`,red/(red+blue),"Probability = favorable outcomes / total outcomes."))}else if(t===3){const successes=4+Math.floor(n/5),trials=successes+5+n%5;out.push(q(`${successes} successes occurred in ${trials} trials. Give the experimental probability as a decimal rounded to three decimal places.`,successes/trials,"Use successes divided by total trials."))}else{const a=2+Math.floor(n/5);out.push(q(`For data ${a}, ${a}, ${a+1}, ${a+3}, ${a+4}, what is the mode?`,a,"The mode occurs most often."))}}}return out}

const BANK_VERSION="pa-u00-v2";
function questionBank(week,bucket){
 if(!Number.isInteger(week)||week<1||week>6||!["practice","quiz"].includes(bucket))throw Error("Invalid preparatory bank");
 const offset=bucket==="practice"?0:40,count=bucket==="practice"?40:20;
 return make(week,count,offset).map((question,i)=>({...question,id:BANK_VERSION+"-w"+week+"-"+bucket+"-"+(offset+i+1),skill:(offset+i+1)%5}));
}

const CURRENT_BANK_VERSION="pa-u00-v3";
function additionalQuestion(week,skill,n){
 const a=n+2,b=n+3;
 switch(week){
 case 1:
  switch(skill){
  case 5:return q("How many positive factors does "+(a*a)+" have? Enter a count.",Array.from({length:a*a},(_,i)=>i+1).filter(d=>a*a%d===0).length,"Count each positive divisor once, including the square root.");
  case 6:return q("Find the "+a+"th positive multiple of "+b+".",a*b,"Multiply by the position, starting with the first positive multiple.");
  case 7:{const v=[11,12,13,15,17,21][n];return q("Classify "+v+": enter 1 for prime or 2 for composite.",[11,13,17].includes(v)?1:2,"A prime has exactly two positive factors.");}
  case 8:return q("Evaluate −"+(a*b)+" ÷ "+a+".",-b,"Opposite signs give a negative quotient.");
  case 9:return q("Evaluate −"+a+" − (−"+(b+n)+").",b+n-a,"Subtracting a negative is adding its opposite.");
  }break;
 case 2:
  switch(skill){
  case 5:return q("Add 1/"+a+" + 1/"+b+". Enter a decimal rounded to three decimal places.",1/a+1/b,"Use a common denominator, then convert to a decimal.");
  case 6:return q("Divide 1/"+a+" by 1/"+b+". Enter a decimal rounded to three decimal places.",b/a,"Multiply by the reciprocal of the nonzero divisor.");
  case 7:return q("Multiply "+a+".5 by 0.2.",(a+.5)*.2,"Multiply the decimals and place the decimal point.");
  case 8:return q(a+" kilograms cost $"+(a*b)+". Find the unit price in dollars per kilogram.",b,"Divide total price by kilograms.");
  case 9:return q("A recipe uses "+a+" cups for "+b+" servings. Find cups per serving, rounded to three decimal places.",a/b,"Divide cups by servings.");
  }break;
 case 3:
  switch(skill){
  case 5:return q("After combining like terms in "+a+"x + "+b+"x − 4, what is the coefficient of x?",a+b,"Add the coefficients of like terms.");
  case 6:return q("Find the greatest integer x satisfying "+a+"x ≤ "+(a*b)+".",b,"Divide by a positive coefficient; the inequality direction stays the same.");
  case 7:return q("Find the greatest integer x satisfying −"+a+"x ≥ "+(a*b)+".",-b,"Divide by a negative coefficient and reverse the inequality.");
  case 8:return q("What is the constant term in "+a+"x − "+b+"?",-b,"The constant is the signed term without a variable.");
  case 9:return q("A fixed fee of $"+a+" plus $"+b+" per ticket totals $"+(a+b*(n+2))+". How many tickets?",n+2,"Subtract the fixed fee, then divide by price per ticket.");
  }break;
 case 4:
  switch(skill){
  case 5:{const x=n%2?-a:a,y=n%3?-b:b;return q("Which quadrant contains ("+x+", "+y+")? Enter 1, 2, 3 or 4.",x>0?(y>0?1:4):(y>0?2:3),"Use the signs of x and y to identify the quadrant.");}
  case 6:return q("A linear table contains (0, "+a+") and (2, "+(a+2*b)+"). Find the coefficient of x in y = mx + c.",b,"Divide change in output by change in input.");
  case 7:return q("A linear table contains (1, "+(a+b)+") and (2, "+(a+2*b)+"). Find c in y = "+b+"x + c.",a,"Substitute a point and subtract the product.");
  case 8:return q("A savings jar starts with $"+a+" and gains $"+b+" each week. Find its balance after 5 weeks.",a+5*b,"Starting value plus rate times elapsed weeks.");
  case 9:return q("From (−"+a+", "+b+") move "+(a+n+1)+" units right. Find the new x-coordinate.",n+1,"Add the horizontal displacement to the original x-coordinate.");
  }break;
 case 5:
  switch(skill){
  case 5:return q("A "+a+" m by "+b+" m garden needs "+(n%2?"edging":"flooring")+". Enter 1 for meters or 2 for square meters.",n%2?1:2,"Perimeter uses linear units; area uses square units.");
  case 6:return q("Convert "+(a*100+35)+" cm to meters.",a+.35,"Divide centimeters by 100.");
  case 7:return q("A rectangle has area "+(a*b)+" square meters and width "+a+" m. Find its length in meters.",b,"Divide area by width.");
  case 8:return q("A scale is 1 cm = "+a+" m. A real path is "+(a*b)+" m. Find its drawing length in centimeters.",b,"Divide real length by meters per centimeter.");
  case 9:return q("A "+a+" m by "+b+" m rectangle has proposed area "+(n%2?a*b:a+b)+" square meters. Enter 1 if correct or 2 if incorrect.",n%2?1:2,"Check the proposed area against length times width.");
  }break;
 case 6:
  switch(skill){
  case 5:return q("Data "+a+", "+a+", "+a+", "+(a+20)+" contain an outlier. Find the mean.",a+5,"Sum all four observations, then divide by four.");
  case 6:return q("A school survey interviews "+a+" students "+(n%2?"randomly selected from the full school roster":"selected only from chess club")+" about chess. Is selection bias a particular concern because only club members were eligible? Enter 1 for no or 2 for yes.",n%2?1:2,"Random selection across the target population reduces selection bias; a restricted club sample may be biased.");
  case 7:return q("In a survey of "+(a+b)+" volunteers, "+a+" prefer art. Is the claim that "+(n%2?a+" surveyed volunteers prefer art":"all students prefer art")+" supported? Enter 1 for yes or 2 for no.",n%2?1:2,"Conclusions must stay within the evidence and sampling limitations.");
  case 8:return q("Find the median of "+a+", "+(a+2)+", "+(a+5)+", "+(a+9)+".",a+3.5,"Average the middle two values of the ordered data.");
  case 9:return q("A table lists "+a+" red counters, "+b+" blue counters and 4 green counters. How many counters are listed in total?",a+b+4,"Add the frequencies.");
  }break;
 }
 throw Error("Invalid supplementary skill");
}
function currentQuestionBank(week,bucket){
 if(!Number.isInteger(week)||week<1||week>6||!["practice","quiz"].includes(bucket))throw Error("Invalid preparatory bank");
 const count=bucket==="practice"?4:2,offset=bucket==="practice"?0:4;
 const originals=make(week,count*5,60+offset*5);
 const items=originals.map((question,i)=>({...question,skill:(i+1)%5}));
 for(let skill=5;skill<10;skill++)for(let i=0;i<count;i++)items.push({...additionalQuestion(week,skill,offset+i),skill});
 return items.map((question,i)=>({...question,id:CURRENT_BANK_VERSION+"-w"+week+"-"+bucket+"-"+(i+1)}));
}
function formVersion(form){return form[0]?.id?.startsWith(CURRENT_BANK_VERSION+"-")?CURRENT_BANK_VERSION:BANK_VERSION}
function initialBank(week,bucket,state){
 const old=questionBank(week,bucket);
 return state?.activeForm?.version===BANK_VERSION&&restoreForm(old,state.activeForm.ids)?old:currentQuestionBank(week,bucket);
}

function shuffleForm(items,random=Math.random){const copy=[...items];for(let i=copy.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]];}return copy;}
function selectForm(bank,previous=[],random=Math.random){
 const used=new Set(previous),selected=[];
 for(const skill of new Set(bank.map(q=>q.skill))){
  const group=bank.filter(q=>q.skill===skill),count=group.length/2;
  const fresh=shuffleForm(group.filter(q=>!used.has(q.id)),random);
  const repeat=shuffleForm(group.filter(q=>used.has(q.id)),random);
  selected.push(...fresh.concat(repeat).slice(0,count));
 }
 return shuffleForm(selected,random);
}
function restoreForm(bank,ids){
 if(!Array.isArray(ids)||ids.length!==bank.length/2||new Set(ids).size!==ids.length)return null;
 const map=new Map(bank.map(q=>[q.id,q])),form=ids.map(id=>map.get(id));
 if(form.some(q=>!q))return null;
 if([...new Set(bank.map(q=>q.skill))].some(skill=>form.filter(q=>q.skill===skill).length!==bank.filter(q=>q.skill===skill).length/2))return null;
 return form;
}
function chooseActiveForm(bank,state,random=Math.random){
 const saved=restoreForm(bank,state?.activeForm?.ids);
 if(saved&&state.activeForm.version===formVersion(bank))return saved;
 const previous=state?.attempts?.at(-1)?.questionIds;
 return selectForm(bank,Array.isArray(previous)?previous:[],random);
}
window.KhaeRefresher={generate:make};
const rec=read(key(W.week),{schema_version:"1.0",week:W.week,practice:{attempts:[],best:0},quiz:{attempts:[],best:0},reflection:""});rec.practice??={attempts:[],best:0};rec.quiz??={attempts:[],best:0};rec.practice.attempts=Array.isArray(rec.practice.attempts)?rec.practice.attempts:[];rec.quiz.attempts=Array.isArray(rec.quiz.attempts)?rec.quiz.attempts:[];
let lastSavedRaw=null;try{if(ownerOK())lastSavedRaw=localStorage.getItem(key(W.week))}catch{}
function save(){if(!ownerOK())throw new Error("Learner changed; reload before saving.");if(localStorage.getItem(key(W.week))!==lastSavedRaw)throw Error("Assessment record changed; reload");const raw=JSON.stringify(rec);localStorage.setItem(key(W.week),raw);if(localStorage.getItem(key(W.week))!==raw)throw Error("Assessment record could not be verified");lastSavedRaw=raw}function qualifies(v){return typeof v==="number"&&Number.isFinite(v)&&v>=MIN&&v<=100}function mastered(n){const r=read(key(n),{});return qualifies(r?.practice?.best)&&qualifies(r?.quiz?.best)}function preceding(n){for(let i=1;i<n;i++)if(!mastered(i))return false;return true}function entry(){if(!ownerOK())return{ok:false,msg:"Select or reload the Academy learner before continuing."};const p=read(NAIB);if(!p||p.route!=="unit_0_refresher")return{ok:false,msg:"NAIB has not assigned Unit 0. Complete the pre-course Readiness Gateway first."};if(p.correction_status!=="complete")return{ok:false,msg:"Complete the required Readiness Gateway reasoning corrections before beginning Unit 0."};if(!preceding(W.week))return{ok:false,msg:`Week ${W.week} is locked until every preceding week has valid 80% practice and quiz mastery.`};return{ok:true}}
const banks={practice:initialBank(W.week,"practice",rec.practice),quiz:initialBank(W.week,"quiz",rec.quiz)};
const forms={practice:chooseActiveForm(banks.practice,rec.practice),quiz:chooseActiveForm(banks.quiz,rec.quiz)};
let practice=forms.practice,quiz=forms.quiz,formHealthy=true;
function persistForm(bucket,form,graded=false){rec[bucket].activeForm={version:formVersion(form),ids:form.map(q=>q.id),graded};}
function persistForms(){
 if(!entry().ok)return false;
 try{for(const bucket of ["practice","quiz"]){const form=forms[bucket],state=rec[bucket].activeForm;if(!state||state.version!==formVersion(form)||!restoreForm(banks[bucket],state.ids))persistForm(bucket,form);}
 save();return true;}catch{formHealthy=false;return false;}
}
function activeFormCurrent(bucket,graded=false){
 if(!ownerOK()||!formHealthy)return false;
 const saved=read(key(W.week),null)?.[bucket]?.activeForm;
 return saved?.version===formVersion(forms[bucket])&&!!saved.graded===graded&&JSON.stringify(saved.ids)===JSON.stringify(forms[bucket].map(q=>q.id));
}
function startNewForm(bucket){
 if(!entry().ok||!activeFormCurrent(bucket,true))return false;
 if(bucket==="quiz"&&!qualifies(read(key(W.week),{})?.practice?.best))return false;
 const nextBank=currentQuestionBank(W.week,bucket);const fresh=selectForm(nextBank,forms[bucket].map(q=>q.id));
 persistForm(bucket,fresh);
 try{save();}catch{formHealthy=false;return false;}
 banks[bucket]=nextBank;forms[bucket]=fresh;if(bucket==="practice")practice=fresh;else quiz=fresh;
 renderQs(bucket==="practice"?"#practiceQuestions":"#quizQuestions",fresh,bucket==="practice"?"p":"q");
 update();return true;
}
function renderQs(hostId,list,prefix){const host=$(hostId);if(!host)return;host.innerHTML=list.map((x,i)=>`<article class="question"><label for="${prefix}${i}">${i+1}. ${x.prompt}</label><input id="${prefix}${i}" inputmode="decimal" autocomplete="off" aria-describedby="${prefix}f${i}"><div class="feedback" id="${prefix}f${i}" aria-live="polite"></div></article>`).join("")}
function numericResponse(raw){if(typeof raw!=="string")return null;const value=raw.trim().replace(/^−/,"-");if(!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(value))return null;const n=Number(value);return Number.isFinite(n)?n:null}
function answerMatches(v,question){if(v===null)return false;return question.id?.startsWith("pa-u00-v3-")?v===question.answer:Math.abs(v-question.answer)<=.011;}
function score(list,prefix,bucket){let right=0;list.forEach((x,i)=>{const input=$("#"+prefix+i),f=$("#"+prefix+"f"+i),v=numericResponse(input?.value),ok=answerMatches(v,x);if(ok)right++;if(f){f.className=`feedback ${ok?"good":"bad"}`;f.textContent=ok?"Correct.":v===null?"No valid numerical answer entered.":`Review: ${x.explanation} Correct value: ${x.answer}.`}});const percent=Math.round(right/list.length*100),attempt={score:right,total:list.length,percent,at:new Date().toISOString(),questionIds:list.map(q=>q.id),bankVersion:list[0]?.id?.startsWith("pa-u00-v3-")?"pa-u00-v3":"pa-u00-v2"};rec[bucket].attempts.push(attempt);rec[bucket].latest=percent;rec[bucket].best=Math.max(typeof rec[bucket].best==="number"&&Number.isFinite(rec[bucket].best)&&rec[bucket].best>=0&&rec[bucket].best<=100?rec[bucket].best:0,percent);if(rec[bucket].activeForm)rec[bucket].activeForm.graded=true;save();return attempt}
function update(){const e=entry(),p=ownerOK()?rec.practice.best:0,qb=ownerOK()?rec.quiz.best:0;if($("#entryNotice")){$("#entryNotice").hidden=e.ok;$("#entryNotice").textContent=e.msg||""}if($("#submitPractice"))$("#submitPractice").disabled=!e.ok||!formHealthy||!!rec.practice.activeForm?.graded;if($("#practiceStatus"))$("#practiceStatus").textContent=`Best lesson-practice mastery: ${p}% ${qualifies(p)?"· mastered":"· 80% required"}.`;const quizOpen=e.ok&&formHealthy&&qualifies(p);if($("#quizSection"))$("#quizSection").dataset.locked=String(!quizOpen);if($("#quizLock"))$("#quizLock").textContent=quizOpen?`Quiz open. Best weekly-quiz mastery: ${qb}%.`:`Locked: reach 80% on lesson practice first.`;if($("#submitQuiz"))$("#submitQuiz").disabled=!quizOpen||!formHealthy||!!rec.quiz.activeForm?.graded;if($("#quizStatus"))$("#quizStatus").textContent=`Best weekly-quiz mastery: ${qb}% ${qualifies(qb)?"· mastered":"· 80% required"}.`;const done=e.ok&&formHealthy&&qualifies(p)&&qualifies(qb),next=$("#nextLink");if(next){if(done){next.classList.remove("locked");next.removeAttribute("aria-disabled");next.href=W.next;next.textContent=W.week===6?"Open Unit 0 Exit Mastery Assessment →":`Continue to Week ${W.week+1} →`}else{next.classList.add("locked");next.setAttribute("aria-disabled","true");next.href="#mastery";next.textContent="Locked · practice + quiz both require 80%"}}if($("#reflection"))$("#reflection").value=ownerOK()?(rec.reflection||""):"";for(const bucket of ["practice","quiz"]){const cap=bucket==="practice"?"Practice":"Quiz",graded=!!rec[bucket].activeForm?.graded,reset=$("#reset"+cap),fresh=$("#new"+cap+"Form");if(reset)reset.disabled=!e.ok||graded||!formHealthy||(bucket==="quiz"&&!quizOpen);if(fresh)fresh.disabled=!e.ok||!graded||!formHealthy||(bucket==="quiz"&&!quizOpen);const host=$(bucket==="practice"?"#practiceQuestions":"#quizQuestions");if(host)host.querySelectorAll("input").forEach(el=>el.disabled=!e.ok||graded||!formHealthy||(bucket==="quiz"&&!quizOpen));}if(!formHealthy&&$("#entryNotice")){$("#entryNotice").hidden=false;$("#entryNotice").textContent="Assessment form storage unavailable. Reload before continuing; no new mastery is awarded."}}
persistForms();renderQs("#practiceQuestions",practice,"p");renderQs("#quizQuestions",quiz,"q");for(const bucket of ["practice","quiz"]){const cap=bucket==="practice"?"Practice":"Quiz",reset=$("#reset"+cap);if(!reset)continue;const button=document.createElement("button");button.type="button";button.className="btn";button.id="new"+cap+"Form";button.textContent="Begin fresh "+bucket+" attempt";button.addEventListener("click",()=>{if(!startNewForm(bucket)){update();}});reset.after(button);}$("#submitPractice")?.addEventListener("click",()=>{if(!entry().ok||!activeFormCurrent("practice")){update();return}let a;try{a=score(practice,"p","practice")}catch{formHealthy=false;update();return}$("#practiceStatus").textContent=`Latest: ${a.percent}% · Best: ${rec.practice.best}%. ${rec.practice.best>=MIN?"Lesson practice mastered; weekly quiz unlocked.":"Review corrections and retry."}`;update()});$("#submitQuiz")?.addEventListener("click",()=>{if(!entry().ok||!qualifies(read(key(W.week),{})?.practice?.best)||!activeFormCurrent("quiz")){update();return}let a;try{a=score(quiz,"q","quiz")}catch{formHealthy=false;update();return}$("#quizStatus").textContent=`Latest: ${a.percent}% · Best: ${rec.quiz.best}%. ${rec.quiz.best>=MIN?"Weekly quiz mastered.":"Review corrections and retry."}`;update()});$("#resetPractice")?.addEventListener("click",()=>{if(!entry().ok||!activeFormCurrent("practice"))return;document.querySelectorAll('#practiceQuestions input').forEach(i=>i.value="");$("#practiceStatus").textContent="Visible practice reset. Prior mastery evidence is preserved."});$("#resetQuiz")?.addEventListener("click",()=>{if(!entry().ok||!activeFormCurrent("quiz")||!qualifies(read(key(W.week),{})?.practice?.best))return;document.querySelectorAll('#quizQuestions input').forEach(i=>i.value="");$("#quizStatus").textContent="Visible quiz reset. Prior mastery evidence is preserved."});$("#saveReflection")?.addEventListener("click",()=>{if(!entry().ok||!formHealthy){update();return}rec.reflection=$("#reflection")?.value.trim()||"";try{save()}catch{formHealthy=false;update();return}$("#reflectionStatus").textContent="Reflection saved locally. It is separate from mastery evidence."});update();function refresh(){if(!ownerOK()){document.querySelectorAll("#practiceQuestions input,#quizQuestions input").forEach(x=>x.value="");document.querySelectorAll("#practiceQuestions .feedback,#quizQuestions .feedback").forEach(x=>x.textContent="");update();if($("#saveReflection"))$("#saveReflection").disabled=true}}window.addEventListener("storage",refresh);window.addEventListener("focus",refresh);window.addEventListener("pageshow",refresh);document.addEventListener("visibilitychange",()=>{if(!document.hidden)refresh()});document.addEventListener("click",event=>{if(event.target.closest?.("#nextLink")&&(!entry().ok||!formHealthy||!qualifies(read(key(W.week),{})?.practice?.best)||!qualifies(read(key(W.week),{})?.quiz?.best))){event.preventDefault();refresh();update()}},true);
})();
