/* Khaemenes Academy · Algebra I Mathematics Engine v2.2.1 adapter
 * Canonical course-wide lesson-shell normalizer.
 * Preserves lesson curriculum, specialized labs, question banks, learner-record keys and scoring.
 */
(()=>{"use strict";
 if(window.KhaemenesAlgebra1LessonV2)return;
 const rubricSource=document.currentScript?.src||location.href;
 function registerRubric(){
  const report=()=>window.KhaemenesMathRubric?.register("algebra-1","algebra-1-lesson-v2",()=>({lessonId:lessonId(),family:document.querySelector(".kme-algebra-stage")?"inquiry":"standard",keys:[...document.querySelectorAll("[data-checklist-section]")].map(n=>n.dataset.checklistSection)}));
  if(window.KhaemenesMathRubric){report();return;}
  if(document.getElementById("khaeMathRubricContract"))return;
  const s=document.createElement("script");s.id="khaeMathRubricContract";s.src=new URL("../../assets/math-rubric-contract-v1.js",rubricSource).href;s.onload=report;s.onerror=()=>console.warn("Mathematics rubric inspection unavailable");document.head.append(s);
 }
 const VERSION="2.3.0";
 const MANUAL_KEY="sectionChecks";
 const QUICK_KEY="quickChecks";
 const ITEMS=[
  ["learning-goals-warmup","Learning Goals & Warm-up","manual"],
  ["lesson-record","Your Lesson Record","reviewed"],
  ["mystery","Mystery","manual"],
  ["discover","Discover","evidence"],
  ["learn","Learn","manual"],
  ["interactive-lab","Experiment","evidence"],
  ["challenge","Challenge","manual"],
  ["defend","Defend","evidence"],
  ["reading-room","Reading Room","manual"],
  ["quick-check","Quick Check","quick"],
  ["worked-examples","Worked Examples","manual"],
  ["pathway-support","Pathway Support","manual"],
  ["vocabulary-bridge","Vocabulary Bridge","manual"],
  ["global-application","Global Application","manual"],
  ["guided-notes","Guided Notes","notes"],
  ["lesson-practice","Lesson Practice","mastery"],
  ["reflection","Reflection","reflection"]
 ];
 let bound=false,observing=false;
 let unit01ResetTaken=false;
 const $=(s,r=document)=>r.querySelector(s);
 const $$=(s,r=document)=>[...r.querySelectorAll(s)];
 const lessonId=()=>window.LESSON_DATA?.id||(window.PAGE_REF?.type==="lesson"?"u"+String(window.PAGE_REF.unit).padStart(2,"0")+"-l"+String(window.PAGE_REF.lesson).padStart(2,"0"):null)||document.body?.dataset?.lessonId||location.pathname.split("/").pop()?.replace(/\.html$/,"")||"lesson";
 const unit01Rubric=()=>document.body?.dataset?.mode==="lesson"&&!!window.KHAE_UNIT01&&!!document.querySelector("#rubric-learning-goals-warmup");
 const sharedLesson=()=>window.PAGE_REF?.type==="lesson"&&[10,11,12,13].includes(Number(window.PAGE_REF.unit));
 const sharedKeys=["learning-goals-warmup","learn","reading-room","worked-examples","challenge","pathway-support","reflection","lesson-practice"];
 const sharedRecord=()=>{const key="khaemenes-algebra1-unit"+String(window.PAGE_REF.unit).padStart(2,"0")+"-progress-v1";try{const S=window.KhaemenesMathStorageAdapter;return S?.readJSON?S.readJSON(key,{}):JSON.parse(localStorage.getItem(key)||"{}")}catch{return {}}};
 const threshold=()=>Number(window.LESSON_DATA?.mastery_threshold||80);
 const progressKey=()=>{
   if(window.UNIT_MAP_FALLBACK?.unit?.progress_key)return window.UNIT_MAP_FALLBACK.unit.progress_key;
   const unit=location.pathname.match(/\/unit-(\d+)\//i)?.[1];
   return unit?"khaemenes-algebra1-unit"+String(Number(unit)).padStart(2,"0")+"-lesson-shell-v2":"khaemenes-algebra1-unit-progress-v2";
 };
 let persistenceHealthy=true,persistenceError="";
 const readProgress=()=>{try{return JSON.parse(localStorage.getItem(progressKey())||"{}")||{}}catch{return {}}};
 const writeProgress=p=>{const key=progressKey(),raw=JSON.stringify(p);try{localStorage.setItem(key,raw);const ok=localStorage.getItem(key)===raw;persistenceHealthy=ok;persistenceError=ok?"":"write-verification-mismatch";return ok}catch(error){persistenceHealthy=false;persistenceError=String(error?.name||error?.message||error||"storage-unavailable");return false}};
 const persistenceNote=()=>persistenceHealthy?"":" · Storage warning: this checklist change is not verified as persistent. Export or copy important work before leaving.";
 const ensureProgress=()=>{
   const p=readProgress(),id=lessonId();
   if(!p[MANUAL_KEY]||typeof p[MANUAL_KEY]!=="object")p[MANUAL_KEY]={};
   if(!p[MANUAL_KEY][id]||typeof p[MANUAL_KEY][id]!=="object")p[MANUAL_KEY][id]={};
   if(!p[QUICK_KEY]||typeof p[QUICK_KEY]!=="object")p[QUICK_KEY]={};
   if(!p[QUICK_KEY][id]||typeof p[QUICK_KEY][id]!=="object")p[QUICK_KEY][id]={};
   return p;
 };
 function headingText(section){
   const head=$(".section-head",section);
   const eyebrow=$(".eyebrow",head||section);
   const h2=$("h2",head||section);
   return (eyebrow?.textContent||h2?.textContent||"").trim();
 }
 function normalizeHead(section){
   const head=$(".section-head",section);
   if(!head)return;
   const eyebrow=$(":scope > .eyebrow",head);
   const h2=$(":scope > h2",head);
   if(eyebrow&&h2){
     const title=eyebrow.textContent.trim();
     const desc=h2.textContent.trim();
     const titleEl=document.createElement("h2");
     titleEl.textContent=title.replace(/\s*·\s*Not graded$/i,"").trim();
     titleEl.id=h2.id||eyebrow.id||"";
     const descEl=document.createElement("p");
     descEl.textContent=desc;
     eyebrow.replaceWith(titleEl);
     h2.replaceWith(descEl);
     head.classList.add("kme-section__head");
   }
 }
 function keyFor(section){
   const text=headingText(section).toLowerCase();
   if(/reading/.test(text))return "reading-room";
   if(/quick check/.test(text))return "quick-check";
   if(/worked example/.test(text))return "worked-examples";
   if(/pathway/.test(text))return "pathway-support";
   if(/vocab/.test(text))return "vocabulary-bridge";
   if(/global application|^application$/.test(text))return "global-application";
   if(/guided note/.test(text))return "guided-notes";
   if(/lesson practice|practice.*question/.test(text)||section.id==="practice")return "lesson-practice";
   if(/reflection/.test(text))return "reflection";
   if(/interactive|laboratory|explorer|lab/.test(text))return "interactive-lab";
   return "";
 }
 function labelFor(key,section){
   if(key==="interactive-lab"){
     const raw=headingText(section).replace(/^Interactive\s+/i,"").trim();
     return raw||"Interactive Lab";
   }
   return ITEMS.find(x=>x[0]===key)?.[1]||headingText(section)||key;
 }
 function collapseSection(section,key){
   if(!section||!key)return;
   if($("details.kme-lesson-accordion",section)) {
     const d=$("details.kme-lesson-accordion",section);
     d.dataset.checklistSection=key;
     return;
   }
   const wrap=$(":scope > .wrap",section);
   if(!wrap)return;
   normalizeHead(section);
   const head=$(".section-head",section);
   const details=document.createElement("details");
   details.className="kme-lesson-accordion";
   details.dataset.checklistSection=key;
   const summary=document.createElement("summary");
   summary.textContent=labelFor(key,section);
   const body=document.createElement("div");
   body.className="kme-accordion-body";
   if(head){
     const descriptor=$(":scope > p:not(.help-text)",head);
     const help=$(":scope > .help-text",head);
     const compact=document.createElement("header");
     compact.className="section-head";
     if(descriptor)compact.append(descriptor);
     if(help)compact.append(help);
     head.remove();
     if(compact.childNodes.length)body.append(compact);
   }
   while(wrap.firstChild)body.append(wrap.firstChild);
   details.append(summary,body);
   wrap.classList.add("kme-disclosure-wrap");
   wrap.append(details);
 }
 function normalizeOpening(){
   const section=$("#learn")||$(".lesson-layout")?.closest("section");
   if(!section)return;
   const wrap=$(":scope > .wrap",section)||$(".lesson-layout",section);
   const layout=$(".lesson-layout",section);
   if(!layout||$("details",section))return;
   const main=$(".lesson-main",layout),side=$(".lesson-side",layout);
   if(main){
     const d=document.createElement("details");d.className="kme-lesson-accordion";d.dataset.checklistSection="learning-goals-warmup";
     const s=document.createElement("summary");s.textContent="Learning Goals & Warm-up";
     const b=document.createElement("div");b.className="kme-accordion-body";b.append(main);
     d.append(s,b);layout.before(d);
   }
   if(side){
     const d=document.createElement("details");d.className="kme-lesson-accordion";d.dataset.checklistSection="lesson-record";
     const s=document.createElement("summary");s.textContent="Your Lesson Record";
     const b=document.createElement("div");b.className="kme-accordion-body";b.append(side);
     d.append(s,b);layout.before(d);
   }
   layout.remove();
   (wrap||section).classList.add("kme-opening-stack");
 }
 function stageKey(card){
   const eyebrow=(card.querySelector(".eyebrow")?.textContent||"").toLowerCase();
   const title=(card.querySelector("h2,h3")?.textContent||"").toLowerCase();
   const text=eyebrow+" "+title;
   if(/mystery/.test(text))return "mystery";
   if(/discover/.test(text))return "discover";
   if(/learn|objective/.test(text))return "learn";
   if(/experiment|laboratory/.test(text))return "interactive-lab";
   if(/challenge|wrong answer/.test(text))return "challenge";
   if(/defend|defense/.test(text))return "defend";
   if(/reflect|retrieve|lesson check/.test(text))return "lesson-practice";
   return "";
 }
 function normalizeStageCards(){
   if(unit01Rubric())return true;
   const cards=$$("#main article.card");
   if(!cards.length)return false;
   let staged=false;
   cards.forEach(card=>{
    const key=inquiryStage(card.querySelector(":scope > .eyebrow")?.textContent)||stageKey(card); if(!key)return; staged=true; if(card.closest("details.kme-lesson-accordion"))return;
    const details=document.createElement("details");
    details.className="kme-lesson-accordion kme-algebra-stage";
    details.dataset.checklistSection=key;
    const summary=document.createElement("summary");
    const eyebrow=(card.querySelector(".eyebrow")?.textContent||"").replace(/^\s*\d+\s*·\s*/,"").trim();
    const title=(card.querySelector("h2,h3")?.textContent||"").trim();
    summary.textContent=eyebrow&&title?eyebrow+" · "+title:(title||eyebrow||labelFor(key,card));
    const body=document.createElement("div"); body.className="kme-accordion-body";
    card.replaceWith(details); body.append(card); details.append(summary,body);
   });
   if(document.body.dataset.algebraPresentation==="prealgebra-pilot"){
     const reading=document.getElementById("lessonFullInstructionUnit01L"+String(document.body.dataset.lesson).padStart(2,"0"))||document.getElementById("lessonReading");
     if(reading&&!reading.closest("details.kme-lesson-accordion")){
       const details=document.createElement("details");
       details.className="kme-lesson-accordion kme-algebra-stage";
       const summary=document.createElement("summary");
       details.dataset.checklistSection="reading-room";
       summary.textContent="Reading Room · Read, Reason, Apply";
       const body=document.createElement("div");
       body.className="kme-accordion-body";
       reading.replaceWith(details);body.append(reading);details.append(summary,body);
     }
   }
   return staged;
 }
 function normalizeSharedLesson(){
   const main=$("#main");if(!main||!$("#score")||!$("#lessonReading"))return false;
   if($("#algebraSharedRubricStack")&&sharedKeys.every(key=>main.querySelector('[data-checklist-section="'+key+'"]')))return true;
   const groups=[
    ["learning-goals-warmup","Learning Goals & Warm-up",main.querySelector(".card.col8")],
    ["learn","Learn · Mathematical Concepts",main.querySelector(".concept-grid")],
    ["reading-room","Reading Room · Read, Reason, Apply",$("#lessonReading")],
    ["worked-examples","Worked Examples",main.querySelector(".example-grid")],
    ["challenge","Challenge · Error Analysis",main.querySelector(".card.col4")],
    ["pathway-support","Pathway Support",$("#lessonPath")?.closest("aside")],
    ["reflection","Reflection",$("#reflection")?.closest("div[data-algebra-reflection]")],
    ["lesson-practice","Lesson Practice",$("#score")?.closest("article.card")]
   ];
   const side=$("#lessonPath")?.closest("aside");
   if(side&&!groups[6][2]){
     const field=$("#reflection"),heading=field?.previousElementSibling,save=$("#saveReflection");
     if(!field||!heading||!save)return false;
     const reflection=document.createElement("div");reflection.dataset.algebraReflection="true";reflection.className="card";
     side.after(reflection);reflection.append(heading,field,save);groups[6][2]=reflection;
   }
   if(groups.some(g=>!g[2]))return false;
   let stack=$("#algebraSharedRubricStack");
   if(!stack){stack=document.createElement("section");stack.id="algebraSharedRubricStack";stack.className="block";const wrap=document.createElement("div");wrap.className="wrap";stack.append(wrap);main.querySelector(".hero")?.after(stack)}
   const wrap=stack.firstElementChild;
   for(const [key,label,node] of groups){
     if(node.closest("details[data-checklist-section]"))continue;
     const old=node.closest(".block");
     const details=document.createElement("details");details.className="kme-lesson-accordion kme-algebra-stage";details.dataset.checklistSection=key;
     const summary=document.createElement("summary");summary.textContent=label;
     const body=document.createElement("div");body.className="kme-accordion-body";body.append(node);details.append(summary,body);wrap.append(details);
     if(old&&old!==stack&&!old.querySelector("article,aside,button,input,textarea,select,a,.concept-grid,.example-grid,.lesson-reading")&&!old.textContent.trim())old.remove();
   }
   return sharedKeys.every(key=>main.querySelector('[data-checklist-section="'+key+'"]'));
 }
 function nextLessonTarget(){
   try{const explicit=window.KhaemenesAlgebra1ProgressionContract?.nextTarget?.();if(explicit?.href)return {href:explicit.href,title:explicit.title||explicit.label||"Continue",kind:explicit.kind||"contract"}}catch{}
   const n=Number(document.body?.dataset?.lesson||0);
   const dataKey=Object.keys(window).find(k=>/^KHAE_UNIT\d+$/.test(k)&&Array.isArray(window[k]?.lessons));
   const lessons=dataKey?window[dataKey].lessons:null;
   const next=Array.isArray(lessons)?lessons.find(x=>Number(x.number)===n+1):null;
   if(next?.file)return {href:next.file,title:"Lesson "+String(n+1).padStart(2,"0")+" · "+(next.title||"Continue")};
   return {href:"../index.html",title:"Unit Home"};
 }
 function ensureStageCompletionCard(){
   if($("#lessonCompletion"))return;
   const stages=$$("details.kme-algebra-stage");
   if(!stages.length)return;
   const last=stages[stages.length-1],target=nextLessonTarget();
   const section=document.createElement("section");
   section.className="kme-section"; section.id="lessonCompletion";
   section.innerHTML='<div class="wrap"><article class="kme-completion-card"><header class="section-head"><h2>Lesson Completion Checklist</h2><p>Open every lesson stage, complete the written evidence, and reach at least '+threshold()+'% on Lesson Check before moving forward.</p></header><div id="lessonCompletionChecklist" class="kme-completion-list" aria-live="polite"></div><div class="kme-completion-status" id="lessonCompletionStatus" role="status"></div><nav class="lesson-nav" aria-label="Lesson navigation"><a class="btn locked" id="nextLesson" data-target-href="'+target.href+'" data-target-title="'+target.title+'" href="#lessonCompletion" aria-disabled="true">Next Lesson · Locked until checklist + '+threshold()+'% mastery</a></nav></article></div>';
   const block=last.closest(".block,.section");if(unit01Rubric()&&block)block.after(section);else last.after(section);
 }
 function installFineTuneStyles(){
   if($("#khaemenesAlgebraFineTune"))return;
   const style=document.createElement("style"); style.id="khaemenesAlgebraFineTune";
   style.textContent=`
/* Course-owned lesson headings; do not style shared VNV chrome. */
html:root:root body #main{font-family:"Brandon Grotesque",Nunito,"Avenir Next",Arial,sans-serif!important;font-size:16px!important}
html:root:root body #main :is(p,li,dt,dd,span,small,label,a,button,input,select,textarea,legend,th,td,figcaption,output){font-size:max(16px,1em)!important}
html:root:root body #main :is(h1,h2,h3,h4,h5,h6,details.kme-algebra-stage>summary){font-family:Cinzel,Georgia,serif!important}
html:root:root body #main :is(details.kme-algebra-stage>summary,h4,h5,h6){font-size:max(16px,1em)!important}
html:root:root body :is(footer.kme-footer,footer.kme-footer p){font-size:16px!important}

.khaemenes-math-engine :is(.section-head h2,.lesson-section>h2,.visual-card>h2,.kme-completion-card h2,.kme-geometry-completion h2,.kme-algebra2-completion h2){text-align:center}

    html:root:root body{font-size:16px!important;line-height:1.68!important}
    html:root:root body :is(p,li,label,button,input,select,textarea,summary,.feedback,.notice){font-size:max(16px,1em)!important}
    html:root:root body :is(.eyebrow,.kicker,.dialog-eyebrow,.dialog-kicker,.worksheet-kicker){font-size:16px!important;line-height:1.35!important;letter-spacing:.12em!important}
    #main{max-width:100%;overflow-x:clip}
    #main .wrap{width:min(calc(100% - 33px),1180px);margin-inline:auto}
    details.kme-algebra-stage{margin:14px auto;border-radius:7px;overflow:hidden}
    details.kme-algebra-stage>summary{min-height:55px;display:flex;align-items:center;padding:14px 18px;cursor:pointer}
    details.kme-algebra-stage .card{margin:0!important;border-radius:0!important;box-shadow:none!important}
    /* A question stem is one text node (number + prompt), not two grid items. */
    #main .question{display:grid!important;grid-template-columns:minmax(0,1fr);gap:11px;align-items:start;min-width:0}
    #main .question>strong{grid-column:1/-1;display:block;width:100%;max-width:100%;min-width:0;white-space:normal;overflow-wrap:break-word}
    #main .question>strong::first-letter{font-variant-numeric:tabular-nums}
    #main .question .option,#main .question .feedback{grid-column:1/-1;min-width:0}
    #main [data-checklist-section="lesson-practice"] fieldset.card{min-width:0;max-width:100%}
    #main [data-checklist-section="lesson-practice"] fieldset.card>legend{display:block;max-width:100%;white-space:normal;overflow-wrap:break-word}
    .actions{display:flex;flex-wrap:wrap;gap:11px!important;align-items:center}
    .actions .btn,.actions button{margin:0!important}
    textarea{min-height:180px;padding:14px!important}
    #lessonCompletion{padding-top:24px;padding-bottom:55px}
    /* Approved Pre-Algebra palette and full-width lesson rhythm. Pilot only.
       Scoped to the instructional workspace; no assessment or shared chrome styling. */
    @media screen{
      html:root:root body[data-algebra-presentation="prealgebra-pilot"]{background:#e6dfce!important;color:#202724!important;color-scheme:light}
      html:root:root body[data-algebra-presentation="prealgebra-pilot"] #main{background:#e6dfce!important;color:#202724!important}
      html:root:root body[data-algebra-presentation="prealgebra-pilot"] #main .hero{background:#202724!important;color:#fff8e9!important}
      html:root:root body[data-algebra-presentation="prealgebra-pilot"] #main .hero :is(h1,h2,p,span,strong){color:#fff8e9!important}
      html:root:root body[data-algebra-presentation="prealgebra-pilot"] #main .hero h1{font-size:clamp(33px,5vw,55px)!important;font-weight:400!important}
      html:root:root body[data-algebra-shared-ready="true"] #main #algebraSharedRubricStack :is(.concept-grid,.example-grid){display:grid!important;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr))!important;gap:14px!important}
      html:root:root body[data-algebra-shared-ready="true"] #main #algebraSharedRubricStack .practice-side{position:static!important;width:100%!important}
      html:root:root body[data-algebra-presentation="prealgebra-pilot"] #main .hero .algebra-lesson-title{font-size:24px!important;line-height:1.35!important;margin:10px auto 14px;max-width:850px}
      html:root:root body[data-algebra-presentation="prealgebra-pilot"] #main .block>.wrap.grid{grid-template-columns:minmax(0,1fr)!important;max-width:1040px;gap:14px!important}
      html:root:root body[data-algebra-presentation="prealgebra-pilot"] > #main{box-sizing:border-box;width:100%!important;max-width:100%!important;margin-inline:auto!important;min-width:0!important;grid-column:1/-1!important}
      html:root:root body[data-algebra-presentation="prealgebra-pilot"] #main > .block > .wrap.grid{box-sizing:border-box;display:grid!important;grid-template-columns:minmax(0,1fr)!important;grid-auto-columns:minmax(0,1fr)!important;width:min(calc(100% - 24px),1040px)!important;margin-inline:auto!important;min-width:0!important}
      html:root:root body[data-algebra-presentation="prealgebra-pilot"] #main > .block > .wrap.grid > *{box-sizing:border-box;grid-column:1/-1!important;width:100%!important;max-width:100%!important;min-width:0!important;justify-self:stretch!important;margin-inline:0!important}
      html:root:root body[data-algebra-shared-ready="true"][data-algebra-presentation="prealgebra-pilot"] #main > #algebraSharedRubricStack > .wrap{box-sizing:border-box;width:min(calc(100% - 24px),1040px)!important;max-width:1040px!important;margin-inline:auto!important;min-width:0!important}
      html:root:root body[data-algebra-presentation="prealgebra-pilot"] #main :is(.card,.question,.notice,.lab,.boss,.movement,.deep-section,.lesson-reading,.lesson-panel,.unit-drawer,.kme-completion-card){background:#fffdf5!important;color:#202724!important;border-color:#bfb5a2!important;box-shadow:none!important;border-radius:7px!important}
      html:root:root body[data-algebra-presentation="prealgebra-pilot"] #main :is(.card,.question,.notice,.lab,.boss,.movement,.deep-section,.lesson-reading,.lesson-panel,.unit-drawer,.kme-completion-card) :is(h1,h2,h3,h4,p,li,strong,legend,label,span,small,summary){color:#202724!important}
      html:root:root body[data-algebra-presentation="prealgebra-pilot"] #main :is(.card,.question,.notice,.lesson-reading) a:not(.btn){color:#304b40!important}
      html:root:root body[data-algebra-presentation="prealgebra-pilot"] #main details.kme-algebra-stage{margin:0!important;width:100%;border-radius:7px!important}
      html:root:root body[data-algebra-presentation="prealgebra-pilot"] #main details.kme-algebra-stage>summary{background:#202724!important;color:#fff8e9!important;justify-content:center;text-align:center;border-radius:7px!important;font-weight:400!important}
      html:root:root body[data-algebra-presentation="prealgebra-pilot"] #main :is(.btn,button):not(.kme-completion-jump){background:#202724!important;color:#fff8e9!important;border:1px solid #202724!important;border-radius:7px!important;font-weight:400!important}
      html:root:root body[data-algebra-presentation="prealgebra-pilot"] #main .hero :is(.btn,button){border-color:#fff8e9!important}
      html:root:root body[data-algebra-presentation="prealgebra-pilot"] #main #lessonCompletion .kme-completion-jump{background:#fffdf5!important;color:#202724!important;border:1px solid #bfb5a2!important;border-radius:7px!important;min-height:44px;padding:10px 14px!important;text-align:left}
      html:root:root body[data-algebra-presentation="prealgebra-pilot"] #main #lessonCompletion .kme-completion-jump :is(.kme-completion-copy,.kme-completion-label,.kme-completion-note){color:#202724!important;opacity:1!important}
      html:root:root body[data-algebra-presentation="prealgebra-pilot"] #main #lessonCompletion .kme-completion-jump:hover{background:#eee7d7!important}
      html:root:root body[data-algebra-presentation="prealgebra-pilot"] #main #lessonCompletion .kme-completion-item.is-complete .kme-completion-jump{background:#e4efe5!important;color:#234c34!important}
      html:root:root body[data-algebra-presentation="prealgebra-pilot"] #main #lessonCompletion #nextLesson[aria-disabled="true"]{background:#e6dfce!important;color:#4a4e46!important;border:1px solid #bfb5a2!important;opacity:1!important}
      html:root:root body[data-algebra-presentation="prealgebra-pilot"] #main :is(textarea,input:not([type=radio]):not([type=checkbox]),select,.option){background:#fffdf5!important;color:#202724!important;border-color:#bfb5a2!important}
      html:root:root body[data-algebra-presentation="prealgebra-pilot"] #main :is(input,textarea)::placeholder{color:#66675f!important;opacity:1}
      html:root:root body[data-algebra-presentation="prealgebra-pilot"] #main .feedback.good{background:#e4efe5!important;color:#234c34!important}
      html:root:root body[data-algebra-presentation="prealgebra-pilot"] #main .feedback.bad{background:#f5e4e1!important;color:#742e2a!important}
      html:root:root body[data-algebra-presentation="prealgebra-pilot"] #main :is(a,button,input,select,textarea):focus-visible{outline:3px solid #9a773c!important;outline-offset:3px}
    }
    .kme-completion-item{gap:14px!important}
/* Unit 01 Vocabulary Bridge: one term-definition group per full-width card. */
#main #rubric-vocabulary-bridge .kme-vocabulary-stack{display:grid!important;grid-template-columns:minmax(0,1fr)!important;gap:14px;margin:0;padding:0;min-width:0}
#main #rubric-vocabulary-bridge .kme-vocabulary-card{box-sizing:border-box;width:100%;min-width:0;padding:16px;border:1px solid #bfb5a2;border-radius:7px;background:#fffdf5;color:#243038;text-align:left;overflow-wrap:break-word}
html:root:root body #main #rubric-vocabulary-bridge .kme-vocabulary-term{font-size:18px!important;font-weight:444!important;line-height:1.4;margin:0 0 8px;text-align:left;color:#243038}
html:root:root body #main #rubric-vocabulary-bridge .kme-vocabulary-definition{font-size:16px!important;font-weight:400!important;line-height:1.55;margin:0;text-align:left;color:#243038}

/* Unit 01 canonical pathway and checklist layout. */
body[data-mode="lesson"][data-algebra-presentation="prealgebra-pilot"] #main [data-checklist-section="pathway-support"] .a1-pathway-grid{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:14px;align-items:stretch}
body[data-mode="lesson"][data-algebra-presentation="prealgebra-pilot"] #main .a1-pathway-grid>.a1-pathway-card{display:flex;flex-direction:column;min-width:0;padding:16px;border:1px solid #bfb5a2;border-radius:7px!important;text-align:center}
body[data-mode="lesson"][data-algebra-presentation="prealgebra-pilot"] #main .a1-pathway-actions{display:grid;grid-template-columns:minmax(0,1fr);gap:7px;margin-top:auto;padding-top:12px}
body[data-mode="lesson"][data-algebra-presentation="prealgebra-pilot"] #main .a1-pathway-actions .btn{display:block;width:100%;min-width:0;box-sizing:border-box;white-space:normal;text-align:center;font-size:16px!important;text-decoration:none}
body[data-mode="lesson"][data-algebra-presentation="prealgebra-pilot"] #main #lessonCompletion .kme-completion-list{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;align-items:stretch;gap:14px}
body[data-mode="lesson"][data-algebra-presentation="prealgebra-pilot"] #main #lessonCompletion .kme-completion-item{display:grid!important;grid-template-columns:auto minmax(0,1fr)!important;align-items:center!important;min-width:0;gap:11px!important}
body[data-mode="lesson"][data-algebra-presentation="prealgebra-pilot"] #main #lessonCompletion .kme-completion-item>input[type="checkbox"]{width:18px!important;height:18px!important;margin:0!important}
body[data-mode="lesson"][data-algebra-presentation="prealgebra-pilot"] #main #lessonCompletion .kme-completion-jump{display:block!important;min-width:0!important;width:100%;height:100%;box-sizing:border-box;white-space:normal!important;text-align:left}
body[data-mode="lesson"][data-algebra-presentation="prealgebra-pilot"] #main #lessonCompletion :is(.kme-completion-copy,.kme-completion-label,.kme-completion-note){display:block!important;min-width:0!important;white-space:normal!important;word-break:normal!important;overflow-wrap:break-word!important}
@media(max-width:640px){body[data-mode="lesson"][data-algebra-presentation="prealgebra-pilot"] #main [data-checklist-section="pathway-support"] .a1-pathway-grid,body[data-mode="lesson"][data-algebra-presentation="prealgebra-pilot"] #main #lessonCompletion .kme-completion-list{grid-template-columns:minmax(0,1fr)!important}}

    @media(max-width:700px){#main .wrap{width:min(calc(100% - 24px),1180px)}}
   `;
   document.head.append(style);
 }
 function normalizeReset(){
   $$("strong,h2,h3").forEach(el=>{
     if(/33-second reset/i.test(el.textContent||"")){
       el.textContent="3-Minute Reset";
       const p=el.parentElement?.querySelector("p");
       if(p)p.textContent="Step away from the screen for three minutes. Rest your eyes, stretch your shoulders and hands, get a sip of water if you need one, then return ready to continue. This pause is part of the lesson—not lost time.";
     }
   });
 }
 function numericScore(raw){if(raw==null||!["number","string"].includes(typeof raw)||typeof raw==="string"&&!raw.trim())return null;const n=Number(raw);return Number.isFinite(n)&&n>=0&&n<=100?n:null}
 function inquiryStage(label){const t=String(label||"").trim().replace(/^\d+\s*[·.:\-]\s*/,"").toLowerCase();return ({"observe":"mystery","retrieve":"lesson-practice","mystery":"mystery","discover":"discover","learn":"learn","experiment":"interactive-lab","challenge":"challenge","defend":"defend","reflect & retrieve":"lesson-practice","reflect and retrieve":"lesson-practice","lesson check":"lesson-practice"})[t]||""}
 function inspectInstruction(){
  const main=$("#main")||$("main");if(!main)return {status:"no-lesson-root"};
  const stageKeys=["mystery","discover","learn","interactive-lab","challenge","defend","lesson-practice"];
  const found=new Set(),headings=[];
  for(const card of $$("article.card",main)){const key=inquiryStage(card.querySelector(".eyebrow")?.textContent);if(key)found.add(key)}
  for(const n of $$("h2,h3",main))headings.push(n.textContent.trim());
  const family=found.size?"inquiry":"standard-or-unclassified";
  const expected=family==="inquiry"?stageKeys:[];
  const indicators=[["reading",/read|concept/i],["worked-examples",/worked example/i],["guided-practice",/guided practice/i],["independent-transfer",/independent transfer/i],["error-analysis",/wrong answer|error analysis/i],["reflection",/reflect/i]];
  return {status:"diagnostic-only",lessonId:lessonId(),family,stages:expected.map(key=>({key,present:found.has(key)})),missingStages:expected.filter(key=>!found.has(key)),indicators:indicators.map(([key,re])=>({key,present:headings.some(t=>re.test(t))})),masteryScore:score(),completion:"existing-policy-unchanged"};
 }
 function algebraLegacyScore(){
   const bodyLesson=Number(document.body?.dataset?.lesson||0);
   const unitMatch=location.pathname.match(/\/unit-(\d+)\//i);
   const unit=unitMatch?String(Number(unitMatch[1])).padStart(2,"0"):"";
   if(!bodyLesson||!unit)return null;
   const keys=[
    "khaemenes-algebra1-unit"+unit+"-a3-v1",
    "khaemenes-algebra1-unit"+unit+"-progress-v1",
    "khaemenes-algebra1-unit"+unit+"-progress-v2"
   ];
   for(const key of keys){
    try{
     const x=JSON.parse(localStorage.getItem(key)||"null");
     const raw=x?.best?.["lesson-"+bodyLesson] ?? x?.lessonScores?.["lesson-"+bodyLesson] ?? x?.lessonScores?.[lessonId()];
     if(numericScore(raw)!==null)return numericScore(raw);
    }catch{}
   }
   return null;
 }
 function score(){
   if(sharedLesson()){try{return numericScore(window.KhaemenesAlgebra1MasteryAuthority?.lessonEvidence?.(Number(window.PAGE_REF.unit),Number(window.PAGE_REF.lesson),lessonId())?.best)}catch{return null}}
   const p=readProgress(),raw=p.lessonScores?.[lessonId()];
   if(numericScore(raw)!==null)return numericScore(raw);
   return algebraLegacyScore();
 }
 function itemComplete(key,mode){
   const p=ensureProgress(),id=lessonId();
   if(mode==="reviewed")return Array.isArray(p.reviewedLessons)&&p.reviewedLessons.includes(id);
   if(mode==="notes")return Boolean((p.lessonNotes?.[id]||"").trim());
   if(mode==="reflection")return Boolean(((sharedLesson()?sharedRecord()?.reflections?.[id]:p.reflections?.[id])||"").trim());
   if(mode==="evidence"){
     const d=document.querySelector('[data-checklist-section="'+CSS.escape(key)+'"]');
     const fields=d?[...d.querySelectorAll("textarea,input[type=text]")]:[];
     return fields.length>0&&fields.every(field=>String(field.value||"").trim().length>=3);
   }
   if(mode==="mastery")return Number(score())>=threshold();
   if(mode==="quick"){
     const total=window.LESSON_DATA?.quick_checks?.length||$$('[data-quick-check]').length;
     const q=p[QUICK_KEY][id]||{};
     return total>0&&Array.from({length:total},(_,i)=>q[i]===true).every(Boolean);
   }
   return p[MANUAL_KEY][id]?.[key]===true;
 }
 function existingKeys(){
   return $$("[data-checklist-section]").map(d=>d.dataset.checklistSection);
 }
 function checklistItems(){
   const keys=new Set(existingKeys());
   return sharedLesson()?sharedKeys.filter(key=>keys.has(key)).map(key=>ITEMS.find(x=>x[0]===key)):ITEMS.filter(([key])=>keys.has(key)).map(item=>unit01Rubric()&&item[0]==="quick-check"?[item[0],item[1],"manual"]:item);
 }
 function complete(){
   const items=checklistItems();
   if(unit01Rubric()&&ITEMS.some(([key])=>!items.some(x=>x[0]===key)))return false;
   if(sharedLesson()&&!sharedKeys.every(key=>items.some(x=>x[0]===key)))return false;
   if(document.body.dataset.algebraPresentation==="prealgebra-pilot"&&(window.KHAE_UNIT01||[2,3,4,5,6,7,8,9].includes(Number(window.KhaemenesAlgebra1DedicatedGateConfig?.unit)))&&!["mystery","discover","learn","reading-room","interactive-lab","challenge","defend","lesson-practice"].every(key=>items.some(x=>x[0]===key)))return false;
   return items.length>0&&items.every(([key,,mode])=>itemComplete(key,mode));
 }
 function setManual(key,value){
   const entry=unit01Rubric()?checklistItems().find(x=>x[0]===key):ITEMS.find(x=>x[0]===key);
   if(!entry||entry[2]!=="manual")return;
   const p=ensureProgress(),id=lessonId();
   p[MANUAL_KEY][id][key]=Boolean(value);
   writeProgress(p);renderChecklist();gateNext();
 }
 function jump(key){
   const d=document.querySelector('[data-checklist-section="'+CSS.escape(key)+'"]');
   if(!d)return;
   if(d.tagName==="DETAILS")d.open=true;
   d.scrollIntoView({behavior:"smooth",block:"start"});
   setTimeout(()=>d.querySelector(":scope > summary")?.focus({preventScroll:true}),350);
 }
 function renderChecklist(){
   const target=$("#lessonCompletionChecklist");if(!target)return;
   const items=checklistItems();
   target.innerHTML=items.map(([key,label,mode])=>{
     const done=itemComplete(key,mode),auto=mode!=="manual";
     const actual=key==="interactive-lab"?(document.querySelector('[data-checklist-section="interactive-lab"] > summary')?.textContent||label):label;
     return '<div class="kme-completion-item'+(done?' is-complete':'')+'">'+
       '<input type="checkbox" data-checklist-key="'+key+'" '+(done?'checked ':'')+(auto?'disabled aria-readonly="true" ':'')+'>'+
       '<button type="button" class="kme-completion-jump" data-nav-section="'+key+'"><span class="kme-completion-copy">'+
       '<span class="kme-completion-label">'+actual+'</span>'+
       '<span class="kme-completion-note">'+(auto?'Completes automatically when its activity requirement is met.':'Check when you have reviewed this section.')+'</span>'+
       '</span></button></div>';
   }).join("");
   if(unit01Rubric()&&$("#optional-three-minute-reset")){
     target.insertAdjacentHTML("beforeend",'<div class="kme-completion-item'+(unit01ResetTaken?' is-complete':'')+'"><input type="checkbox" id="unit01OptionalResetCheck" aria-label="Optional: mark 3-Minute Reset taken" '+(unit01ResetTaken?'checked':'')+'><button type="button" class="kme-completion-jump" id="unit01OptionalResetJump"><span class="kme-completion-copy"><span class="kme-completion-label">3-Minute Reset</span><span class="kme-completion-note">Optional · Rest, stretch, refocus</span></span></button></div>');
   }
   const done=items.filter(([k,,m])=>itemComplete(k,m)).length;
   const s=score(),ready=complete()&&Number(s)>=threshold()&&persistenceHealthy;
   const record=$("#unit01LessonRecord");if(record&&unit01Rubric())record.textContent="Saved best lesson score: "+(s===null?"Not yet scored":s+"%")+" · Required mastery: "+threshold()+"%.";
   const status=$("#lessonCompletionStatus");
   if(status)status.textContent=done+" of "+items.length+" sections complete · Practice mastery: "+(s===null?"not scored":s+"%")+" · "+(ready?"Ready to move forward.":(unit01Rubric()?"Complete every required box and reach ":"Complete every box and reach ")+threshold()+"% mastery to continue.")+persistenceNote();
 }
 function ensureCompletionCard(){
   if($("#lessonCompletion"))return;
   const reflection=document.querySelector('[data-checklist-section="reflection"]')?.closest("section");
   if(!reflection)return;
   const section=document.createElement("section");section.className="kme-section";section.id="lessonCompletion";
   section.innerHTML='<div class="wrap"><article class="kme-completion-card"><header class="section-head"><h2>Lesson Completion Checklist</h2><p>Complete every required section and reach at least '+threshold()+'% mastery before moving forward.</p></header><div id="lessonCompletionChecklist" class="kme-completion-list" aria-live="polite"></div><div class="kme-completion-status" id="lessonCompletionStatus" role="status"></div><nav class="lesson-nav" aria-label="Lesson navigation"></nav></article></div>';
   reflection.after(section);
   const nav=$(".lesson-nav",reflection);
   if(nav)$(".lesson-nav",section).replaceWith(nav);
 }
 function suppressLegacyNextStep(){const native=$("#lessonNextStep");if(native&&native!==$("#nextLesson")&&$("#lessonCompletion")){native.hidden=true;native.style.display="none";native.setAttribute("aria-hidden","true")}}
 function gateNext(){
   const next=$("#nextLesson");if(!next)return;
   const mastered=Number(score())>=threshold(),ready=mastered&&complete()&&persistenceHealthy,target=nextLessonTarget();
   if(target?.href){next.dataset.targetHref=target.href;next.dataset.targetTitle=target.title||"Continue";next.dataset.targetKind=target.kind||"contract"}
   const targetHref=next.dataset.targetHref||next.getAttribute("href")||"#";
   const targetTitle=next.dataset.targetTitle||"Next Lesson";
   suppressLegacyNextStep();
   if(!next.dataset.targetHref&&targetHref&&targetHref!=="#practice"&&targetHref!=="#lessonCompletion")next.dataset.targetHref=targetHref;
   next.dataset.locked=String(!ready);
   next.setAttribute("aria-disabled",String(!ready));
   if(ready){
     next.href=next.dataset.targetHref||targetHref;
     next.textContent="Next Lesson · "+targetTitle+" →";
     next.classList.remove("locked");next.classList.add("is-ready");
   }else{
     next.href="#lessonCompletion";
     next.textContent="Next Lesson · Locked until checklist + "+threshold()+"% mastery";
     next.classList.add("locked");next.classList.remove("is-ready");
   }
 }
 function observeQuickChecks(){
   document.addEventListener("click",event=>{
     const button=event.target.closest("[data-check]");
     if(!button)return;
     setTimeout(()=>{
       const i=Number(button.dataset.check);
       const f=$("#quick-feedback-"+i);if(!f)return;
       const correct=f.classList.contains("correct");
       const p=ensureProgress(),id=lessonId();p[QUICK_KEY][id][i]=correct;writeProgress(p);renderChecklist();gateNext();
     },0);
   });
 }
 function bind(){
   if(bound)return; bound=true;
   if(unit01Rubric()){
     document.addEventListener("change",e=>{if(e.target.id==="unit01OptionalResetCheck"){unit01ResetTaken=e.target.checked;e.target.closest(".kme-completion-item")?.classList.toggle("is-complete",unit01ResetTaken)}});
     document.addEventListener("click",e=>{if(e.target.closest("#unit01OptionalResetJump")){const d=$("#optional-three-minute-reset");if(d){d.open=true;d.scrollIntoView({behavior:"smooth",block:"start"});d.querySelector("summary")?.focus({preventScroll:true})}}});
     const id=lessonId(),p=ensureProgress();
     for(const [selector,field] of [["#guided","lessonNotes"],["#reflection","reflections"]]){
       const el=$(selector);if(!el)continue;el.value=typeof p[field]?.[id]==="string"?p[field][id]:"";
       el.addEventListener("input",()=>{const current=ensureProgress();if(!current[field]||typeof current[field]!=="object")current[field]={};current[field][id]=el.value;writeProgress(current);renderChecklist();gateNext()});
     }
     $("#unit01ReviewRecord")?.addEventListener("click",()=>{const current=ensureProgress();if(!Array.isArray(current.reviewedLessons))current.reviewedLessons=[];if(!current.reviewedLessons.includes(id))current.reviewedLessons.push(id);writeProgress(current);renderChecklist();gateNext()});
   }
   document.addEventListener("change",e=>{const i=e.target.closest("#lessonCompletionChecklist [data-checklist-key]");if(i)setManual(i.dataset.checklistKey,i.checked)});
   document.addEventListener("click",e=>{const b=e.target.closest("#lessonCompletionChecklist [data-nav-section]");if(b)jump(b.dataset.navSection);const pathway=e.target.closest("#main [data-a1-pathway-jump]");if(pathway&&unit01Rubric())jump(pathway.dataset.a1PathwayJump)});
   document.addEventListener("click",e=>{
     if(e.target.closest("#saveNotes,#saveReflection,#markComplete,#submitPractice,#score"))setTimeout(()=>{renderChecklist();gateNext()},20);
     const next=e.target.closest("#nextLesson");
     if(next){gateNext();}
     if(next&&next.dataset.locked==="true"){e.preventDefault();e.stopImmediatePropagation();$("#lessonCompletion")?.scrollIntoView({behavior:"smooth",block:"start"})}
   },true);
   document.addEventListener("change",e=>{
     if(e.target.closest("#questionList,#pathwaySelect,#vocabLanguage"))setTimeout(()=>{renderChecklist();gateNext()},20);
   });
   observeQuickChecks();
   document.addEventListener("input",e=>{if(e.target.matches("textarea,input[type=text]"))setTimeout(()=>{renderChecklist();gateNext()},0)},{passive:true});
   window.addEventListener("storage",()=>{renderChecklist();gateNext()});
 }
 function normalize(){
   if(sharedLesson()&&document.body.dataset.algebraSharedReady!=="true")return;
   if((window.KHAE_UNIT01||[2,3,4].includes(Number(window.KhaemenesAlgebra1DedicatedGateConfig?.unit)))&&document.body.dataset.mode==="lesson"&&document.body.dataset.algebra1LessonRender!=="ready")return;
   if(document.body?.dataset.algebra1EntryLocked==="true"||document.body?.dataset.masteryLocked==="true"||document.documentElement.dataset.mathEntryBlocked==="true")return;
   const main=$("#main")||$("main");if(main){main.classList.add("khaemenes-math-engine");main.dataset.khaemenesMathEngine=VERSION}
   if(document.body?.dataset?.mode==="lesson"&&((window.KHAE_UNIT01&&/^[1-6]$/.test(document.body.dataset.lesson))||[2,3,4,5,6,7,8,9].includes(Number(window.KhaemenesAlgebra1DedicatedGateConfig?.unit)))&&main?.querySelector("article.card"))document.body.dataset.algebraPresentation="prealgebra-pilot";
   if(document.body.dataset.algebraPresentation==="prealgebra-pilot"){
     const heading=main?.querySelector(".hero h1");
     if(heading&&!heading.dataset.courseTitle){
       const subtitle=document.createElement("p");subtitle.className="algebra-lesson-title";subtitle.textContent=heading.textContent;
       heading.textContent="Algebra I";heading.dataset.courseTitle="true";heading.after(subtitle);
     }
   }
   if(sharedLesson())document.body.dataset.algebraPresentation="prealgebra-pilot";
   if(sharedLesson()){const heading=main?.querySelector(".hero h1");if(heading&&!heading.dataset.courseTitle){const subtitle=document.createElement("p");subtitle.className="algebra-lesson-title";subtitle.textContent=heading.textContent;heading.textContent="Algebra I";heading.dataset.courseTitle="true";heading.after(subtitle)}}
   installFineTuneStyles();
   const staged=sharedLesson()?normalizeSharedLesson():normalizeStageCards();
   if(sharedLesson()&&!staged)return;
   if(!staged){
    normalizeOpening();
    $$("section").forEach(section=>{normalizeHead(section);const key=keyFor(section);if(key)collapseSection(section,key)});
   }
   normalizeReset();
   if(staged)ensureStageCompletionCard(); else ensureCompletionCard();
   renderChecklist();gateNext();bind();
   document.documentElement.dataset.khaemenesMathEngineActive=VERSION;
   registerRubric();
 }
 function observeGeneratedLesson(){
   if(observing)return;
   const main=$("#main")||$("main"); if(!main)return;
   if(main.querySelector("article.card, section .wrap"))return;
   observing=true;
   const observer=new MutationObserver(()=>{
     if(!main.querySelector("article.card, section .wrap"))return;
     observer.disconnect(); observing=false;
     requestAnimationFrame(normalize);
   });
   observer.observe(main,{childList:true,subtree:true});
   setTimeout(()=>{observer.disconnect();observing=false},3000);
 }
 const api={version:VERSION,normalize,renderChecklist,gateNext,inspectInstruction};
 window.KhaemenesAlgebra1LessonV2=Object.freeze(api);
 const start=()=>{if(document.body?.dataset.algebra1EntryLocked==="true"||document.documentElement.dataset.mathEntryBlocked==="true")return;normalize();observeGeneratedLesson();setTimeout(normalize,120);setTimeout(normalize,500)};
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start,{once:true});else start();
})();

/* Shared High School mathematics hardening layer.
   Non-destructive: verified storage, learner record, evidence authority and progression ledger. */
;(()=>{
 if(document.body?.dataset.algebra1EntryLocked==="true")return;
 if(window.KhaemenesMathHardeningLoader||document.getElementById("khaeMathHardeningLoaderScript"))return;
 const s=document.createElement("script");
 s.id="khaeMathHardeningLoaderScript";
 s.src=new URL("../../assets/math-hardening-loader-v1.js",document.currentScript?.src||location.href).href;
 s.async=false;
 s.onerror=()=>console.warn("Shared mathematics hardening layer unavailable; existing lesson behavior remains active.");
 (document.head||document.documentElement).appendChild(s);
})();
