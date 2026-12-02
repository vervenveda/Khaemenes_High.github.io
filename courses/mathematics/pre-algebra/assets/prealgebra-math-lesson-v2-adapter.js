/* Khaemenes Academy · Pre-Algebra Mathematics Engine v2.2.1 adapter
 * Canonical course-wide lesson-shell normalizer.
 * Preserves lesson curriculum, specialized labs, question banks, learner-record keys and scoring.
 */
(()=>{"use strict";
 if(window.KhaemenesPreAlgebraLessonV2)return;
 let bound=false;
 const rubricSource=document.currentScript?.src||location.href;
 function registerRubric(){
  const report=()=>window.KhaemenesMathRubric?.register("pre-algebra","pre-algebra-lesson-v2",()=>({lessonId:lessonId(),family:"standard",keys:[...document.querySelectorAll("[data-checklist-section]")].map(n=>n.dataset.checklistSection)}));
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
  ["reading-room","Reading Room","manual"],
  ["interactive-lab","Interactive Lab","manual"],
  ["quick-check","Quick Check","quick"],
  ["worked-examples","Worked Examples","manual"],
  ["pathway-support","Pathway Support","manual"],
  ["vocabulary-bridge","Vocabulary Bridge","manual"],
  ["global-application","Global Application","manual"],
  ["guided-notes","Guided Notes","notes"],
  ["lesson-practice","Lesson Practice","mastery"],
  ["reflection","Reflection","reflection"]
 ];
 const $=(s,r=document)=>r.querySelector(s);
 const $$=(s,r=document)=>[...r.querySelectorAll(s)];
 const lessonId=()=>window.LESSON_DATA?.id||document.body?.dataset?.lessonId||location.pathname.split("/").pop()?.replace(/\.html$/,"")||"lesson";
 const threshold=()=>Number(window.LESSON_DATA?.mastery_threshold||80);
 const progressKey=()=>{
   if(window.UNIT_MAP_FALLBACK?.unit?.progress_key)return window.UNIT_MAP_FALLBACK.unit.progress_key;
   const unit=location.pathname.match(/\/unit-(\d+)\//i)?.[1];
   return unit?"khaemenes-prealgebra-unit"+String(Number(unit)).padStart(2,"0")+"-lesson-shell-v2":"khaemenes-prealgebra-unit-progress-v2";
 };
 const readProgress=()=>{try{return JSON.parse(localStorage.getItem(progressKey())||"{}")||{}}catch{return {}}};
 const writeProgress=p=>{try{const raw=JSON.stringify(p),key=progressKey();localStorage.setItem(key,raw);return localStorage.getItem(key)===raw}catch{return false}};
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
 function normalizeReset(){
   $$("strong,h2,h3").forEach(el=>{
     if(/33-second reset/i.test(el.textContent||"")){
       el.textContent="3-Minute Reset";
       const p=el.parentElement?.querySelector("p");
       if(p)p.textContent="Step away from the screen for three minutes. Rest your eyes, stretch your shoulders and hands, get a sip of water if you need one, then return ready to continue. This pause is part of the lesson—not lost time.";
     }
   });
 }
 function identify(label){const t=String(label||"").trim().toLowerCase();if(/learning goals|warm.up/.test(t))return "learning-goals-warmup";if(/your lesson record/.test(t))return "lesson-record";if(/concept development|concept study guide/.test(t))return "concept-development";if(/reading room/.test(t))return "reading-room";if(/quick check/.test(t))return "quick-check";if(/worked example/.test(t))return "worked-examples";if(/pathway support/.test(t))return "pathway-support";if(/vocabulary/.test(t))return "vocabulary-bridge";if(/global application/.test(t))return "global-application";if(/guided notes/.test(t))return "guided-notes";if(/lesson practice/.test(t))return "lesson-practice";if(/reflection/.test(t))return "reflection";if(/explorer|interactive|laboratory|\blab\b/.test(t))return "interactive-lab";return ""}
 function numericScore(raw){if(raw===null||raw===undefined||typeof raw==="boolean"||(typeof raw==="string"&&!raw.trim())||!["string","number"].includes(typeof raw))return null;const n=Number(raw);return Number.isFinite(n)&&n>=0&&n<=100?n:null}
 function inspectInstruction(){
   const main=$("#main")||$("main");if(!main)return {status:"no-lesson-root",sections:[]};
   const found=new Map();
   const add=(key,node)=>{if(!key)return;const list=found.get(key)||new Set();list.add(node);found.set(key,list)};
   for(const node of $$("details.kme-lesson-accordion",main))add(node.dataset.checklistSection||identify(node.querySelector(":scope > summary")?.textContent),node);
   for(const node of $$("section",main)){
     if(node.closest("details.kme-lesson-accordion")||node.querySelector("details.kme-lesson-accordion"))continue;
     add(identify(headingText(node)),node);
   }
   const expected=[...ITEMS.map(([key,label])=>[key,label]),["concept-development","Concept Development"]];
   return {status:"diagnostic-only",lessonId:lessonId(),sections:expected.map(([key,label])=>({key,label,present:found.has(key),count:found.get(key)?.size||0})),missing:expected.filter(([key])=>!found.has(key)).map(([key])=>key),masteryScore:score(),completion:"existing-policy-unchanged"};
 }
 function score(){
   const p=readProgress(),id=lessonId();
   const scores=[p.lessonBestScores?.[id],p.lessonScores?.[id]].filter(v=>typeof v==="number"&&Number.isFinite(v)&&v>=0&&v<=100);
   return scores.length?Math.max(...scores):null;
 }
 function itemComplete(key,mode){
   const p=ensureProgress(),id=lessonId();
   if(mode==="reviewed")return Array.isArray(p.reviewedLessons)&&p.reviewedLessons.includes(id);
   if(mode==="notes")return Boolean((p.lessonNotes?.[id]||"").trim());
   if(mode==="reflection")return Boolean((p.reflections?.[id]||"").trim());
   if(mode==="mastery")return Number(score())>=threshold();
   if(mode==="quick"){
     const total=window.LESSON_DATA?.quick_checks?.length||$$('[data-quick-check]').length;
     const q=p[QUICK_KEY][id]||{};
     return total>0&&Array.from({length:total},(_,i)=>q[i]===true).every(Boolean);
   }
   const manual=p[MANUAL_KEY][id]||{};
   // Unit 01 used the historical number-family-explorer key before the common lab label.
   return manual[key]===true||(key==="interactive-lab"&&!Object.hasOwn(manual,key)&&Number(window.UNIT_MAP_FALLBACK?.unit?.number)===1&&manual["number-family-explorer"]===true);
 }
 function existingKeys(){
   return $$("[data-checklist-section]").map(d=>d.dataset.checklistSection);
 }
 function checklistItems(){
   const keys=new Set(existingKeys());
   return ITEMS.filter(([key])=>keys.has(key));
 }
 function complete(){
   const items=checklistItems();
   return items.length>0&&items.every(([key,,mode])=>itemComplete(key,mode));
 }
 async function setManual(key,value){
   const entry=ITEMS.find(x=>x[0]===key);
   if(!entry||entry[2]!=="manual")return;
   const id=lessonId(),unit=Number(window.UNIT_MAP_FALLBACK?.unit?.number),bridge=window.KhaemenesPreAlgebraWriterBridge;
   if(bridge?.active(unit,id)){try{await bridge.patch(unit,id,"sectionChecks",{[key]:Boolean(value)});}catch(error){console.warn("Checklist evidence not verified",error);const msg=document.getElementById("scoreMessage");if(msg)msg.textContent="Checklist update could not be verified. Retry before continuing.";}renderChecklist();gateNext();return;}
   const p=ensureProgress();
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
 // One course-owned presentation for authored pathways; selection remains with the instructional core.
 function renderPathwayCards(selected){
   const tabs=$("#pathwayTabs"),panel=$("#pathwayPanel"),select=$("#pathwaySelect"),data=window.LESSON_DATA?.pathways;
   if(!tabs||!tabs.closest('[data-checklist-section="pathway-support"]')||!data)return false;
   const names=["Foundation","Core","Extended"];
   if(!names.every(name=>typeof data[name]==="string"&&data[name].trim()))return false;
   const current=names.includes(selected)?selected:names.includes(select?.value)?select.value:"Core";
   const definitions=[
     ["Foundation",data.Foundation,[["reading-room","Reading Room"],["worked-examples","Worked Examples"]]],
     ["Core",data.Core,[["lesson-practice","Lesson Practice"]]],
     ["Extended",data.Extended,[["global-application","Global Application"],["guided-notes","Guided Notes"]]],
     ["Mastery Preparation","Review the quick check, revisit practice and explain what you learned. Complete every required lesson section and reach the existing mastery threshold before advancing.",[["quick-check","Quick Check"],["lesson-practice","Review Practice"],["reflection","Reflection"]]]
   ];
   const prior=document.activeElement?.dataset?.pathway;
   tabs.classList.add("kme-active-pathways");
   const cards=definitions.map(([name,description,actions])=>{
     const article=document.createElement("article");article.className="card kme-pathway-card";
     const heading=document.createElement("h3");heading.textContent=name;
     const text=document.createElement("p");text.textContent=description;
     const controls=document.createElement("div");controls.className="kme-pathway-actions";
     if(names.includes(name)){
       const choose=document.createElement("button");choose.type="button";choose.className="btn pathway-tab";choose.dataset.pathway=name;choose.setAttribute("aria-pressed",String(current===name));choose.textContent=current===name?"Selected pathway":"Select "+name;controls.append(choose);
     }
     for(const [key,label] of actions){
       const target=document.querySelector('[data-checklist-section="'+key+'"]');
       if(!target)continue;
       const button=document.createElement("button");button.type="button";button.className="btn";button.dataset.pathwayJump=key;button.textContent=label;controls.append(button);
     }
     article.append(heading,text,controls);return article;
   });
   tabs.replaceChildren(...cards);
   if(panel)panel.hidden=true;
   if(prior)tabs.querySelector('[data-pathway="'+CSS.escape(prior)+'"]')?.focus({preventScroll:true});
   return true;
 }
 function syncVocabularyCards(){
   const body=$("#vocabBody"),table=body?.closest("table"),wrap=table?.closest(".table-scroll"),section=wrap?.closest('[data-checklist-section="vocabulary-bridge"]');
   if(!section||!wrap||!section.closest('main[data-engine-owner="canonical"]'))return;
   const rows=[...body.rows];
   let stack=section.querySelector(".kme-vocabulary-stack");
   if(!rows.length||rows.some(row=>row.cells.length!==3)){if(stack)stack.remove();wrap.hidden=false;return;}
   if(!stack){stack=document.createElement("dl");stack.className="kme-vocabulary-stack";wrap.after(stack);}
   const label=$("#languageHeading")?.textContent||"Translation",lang=$("#vocabLanguage")?.value||"es";
   stack.replaceChildren(...rows.map(row=>{
     const card=document.createElement("div");card.className="kme-vocabulary-card";
     const term=document.createElement("dt");term.className="kme-vocabulary-term";term.textContent=row.cells[0].textContent;
     const translation=document.createElement("dd");translation.className="kme-vocabulary-translation";
     const word=document.createElement("span");word.lang=lang;word.dir="auto";word.textContent=row.cells[1].textContent;
     translation.append(document.createTextNode(label+": "),word);
     const definition=document.createElement("dd");definition.className="kme-vocabulary-definition";definition.textContent=row.cells[2].textContent;
     card.append(term,translation,definition);return card;
   }));
   wrap.hidden=true;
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
   const done=items.filter(([k,,m])=>itemComplete(k,m)).length;
   const s=score(),ready=complete()&&Number(s)>=threshold();
   const status=$("#lessonCompletionStatus");
   if(status)status.textContent=done+" of "+items.length+" sections complete · Practice mastery: "+(s===null?"not scored":s+"%")+" · "+(ready?"Ready to move forward.":"Complete every box and reach "+threshold()+"% mastery to continue.");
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
 function gateNext(){
   const next=$("#nextLesson");if(!next)return false;
   const map=window.UNIT_MAP_FALLBACK,lesson=window.LESSON_DATA;
   const list=map?.lessons||[],index=list.findIndex(l=>l.id===lesson?.id),target=list[index+1];
   const file=target?.file,validTarget=index>=0&&(target?typeof file==="string"&&/^lessons\/[a-z0-9-]+\.html$/.test(file):true);
   const targetHref=validTarget?(target?file.split("/").pop():"../practice/core.html"):"";
   const targetTitle=target?.title||"Core Practice";
   const ready=Boolean(validTarget&&Number(score())>=threshold()&&complete()&&window.KhaemenesPreAlgebraPersistence?.verified?.()!==false);
   next.dataset.targetHref=targetHref;next.dataset.targetTitle=targetTitle;
   next.dataset.locked=String(!ready);
   next.setAttribute("aria-disabled",String(!ready));
   next.onclick=null;
   if(ready){
     next.href=targetHref;
     next.textContent="Next Lesson · "+targetTitle+" →";
     next.classList.remove("locked");next.classList.add("is-ready");
     next.setAttribute("aria-label","Next Lesson: "+targetTitle);
   }else{
     next.href="#lessonCompletion";
     next.textContent="Next Lesson · Locked until checklist + "+threshold()+"% mastery";
     next.classList.add("locked");next.classList.remove("is-ready");
     next.setAttribute("aria-label","Next Lesson locked. Complete the checklist and reach "+threshold()+"% mastery.");
   }
   return ready;
 }
 function bind(){
   if(bound)return; bound=true;
   document.addEventListener("change",e=>{const i=e.target.closest("#lessonCompletionChecklist [data-checklist-key]");if(i)setManual(i.dataset.checklistKey,i.checked)});
   document.addEventListener("click",e=>{const b=e.target.closest("#lessonCompletionChecklist [data-nav-section]");if(b)jump(b.dataset.navSection);const pathway=e.target.closest("#pathwayTabs [data-pathway-jump]");if(pathway)jump(pathway.dataset.pathwayJump)});
   document.addEventListener("click",e=>{
     if(e.target.closest("#saveNotes,#saveReflection,#markComplete,#submitPractice"))setTimeout(()=>{renderChecklist();gateNext()},20);
     const next=e.target.closest("#nextLesson");
     if(next&&!gateNext()){e.preventDefault();e.stopImmediatePropagation();$("#lessonCompletion")?.scrollIntoView({behavior:"smooth",block:"start"})}
   },true);
   document.addEventListener("change",e=>{
     if(e.target.closest("#questionList,#pathwaySelect,#vocabLanguage"))setTimeout(()=>{renderChecklist();gateNext()},20);
   });
   window.addEventListener("storage",()=>{renderChecklist();gateNext()});
 }
 function installReadabilityFloor(){
   if($("#khaemenesPreAlgebraFineTune"))return;
   const style=document.createElement("style");
   style.id="khaemenesPreAlgebraFineTune";
   style.textContent=`
/* Course-owned lesson headings; do not style shared VNV chrome. */
.khaemenes-math-engine :is(.card-title,.section-head h2,.lesson-section>h2,.visual-card>h2,.kme-completion-card h2,.kme-geometry-completion h2,.kme-algebra2-completion h2){text-align:center}

    html:root:root body{font-size:16px!important;line-height:1.68!important}
    html:root:root body :is(p,li,label,button,input,select,textarea,summary,.feedback,.notice){font-size:max(16px,1em)!important}\n    html:root:root body :is(.eyebrow,.kicker,.dialog-eyebrow,.dialog-kicker,.worksheet-kicker){font-size:16px!important;line-height:1.35!important;letter-spacing:.12em!important}\n    #main{max-width:100%;overflow-x:clip}
    #main .wrap{width:min(calc(100% - 33px),1180px);margin-inline:auto}
    #main #khaeAppliedConnection{box-sizing:border-box;width:min(100%,1180px);max-width:100%;margin:16px auto;padding:24px;text-align:center;min-width:0}
    #main #khaeAppliedConnection :is(p,h3){max-width:760px;margin-inline:auto;text-align:center;overflow-wrap:anywhere}
    #main #khaeAppliedConnection .actions{justify-content:center}
    .actions,.side-actions,.kme-field-actions,.kme-practice-actions{display:flex;flex-wrap:wrap;gap:11px!important;align-items:center}
    .actions .btn,.side-actions .btn,.kme-field-actions .btn,.kme-practice-actions .btn{margin:0!important}
    /* Pathway Support: one responsive grid, existing selection and navigation. */
    #pathwayTabs.kme-active-pathways{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:14px;align-items:stretch}
    #pathwayTabs.kme-active-pathways>.kme-pathway-card{display:flex;flex-direction:column;min-width:0;text-align:center}
    #pathwayTabs .kme-pathway-actions{display:grid;grid-template-columns:minmax(0,1fr);gap:7px;margin-top:auto;padding-top:12px}
    #pathwayTabs .kme-pathway-actions .btn{width:100%;min-width:0;white-space:normal;box-sizing:border-box;margin:0!important}
    #pathwayTabs .kme-pathway-actions [aria-pressed="true"]{outline:2px solid currentColor;outline-offset:-4px}
    #pathwayPanel[hidden]{display:none!important}
    @media(max-width:640px){#pathwayTabs.kme-active-pathways{grid-template-columns:minmax(0,1fr)!important}}
/* Vocabulary Bridge: separate full-width term cards, scoped to the lesson. */
#main :is(#vocabulary,[data-checklist-section="vocabulary-bridge"]) .kme-vocabulary-stack{display:grid!important;grid-template-columns:minmax(0,1fr)!important;gap:14px;margin:0;padding:0;min-width:0}
#main :is(#vocabulary,[data-checklist-section="vocabulary-bridge"]) .kme-vocabulary-card{box-sizing:border-box;width:100%;min-width:0;padding:16px;border:1px solid #bfb5a2;border-radius:7px;background:#fffdf5;color:#243038;text-align:left;overflow-wrap:break-word}
html:root:root body #main .kme-vocabulary-card .kme-vocabulary-term{font-size:18px!important;font-weight:444!important;line-height:1.4;margin:0 0 8px;text-align:left;color:#243038}
html:root:root body #main .kme-vocabulary-card :is(.kme-vocabulary-definition,.kme-vocabulary-translation){font-size:16px!important;font-weight:400!important;line-height:1.55;margin:0;text-align:left;color:#243038}
#main .kme-vocabulary-translation{padding-bottom:7px}
#main [data-checklist-section="vocabulary-bridge"] .table-scroll[hidden]{display:none!important}
    /* Checklist-only layout: keep the checkbox separate from flexible text. */
    #lessonCompletion .kme-completion-list{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;align-items:stretch;gap:14px}
    #lessonCompletion .kme-completion-item{display:grid!important;grid-template-columns:auto minmax(0,1fr)!important;align-items:center!important;min-width:0;gap:11px}
    #lessonCompletion .kme-completion-item>input[type="checkbox"]{width:18px!important;height:18px!important;margin:0!important}
    #lessonCompletion .kme-completion-jump{display:block!important;min-width:0!important;width:100%;height:100%;box-sizing:border-box;text-align:left;white-space:normal!important}
    #lessonCompletion :is(.kme-completion-copy,.kme-completion-label,.kme-completion-note){display:block!important;min-width:0!important;white-space:normal!important;word-break:normal!important;overflow-wrap:break-word!important}
    @media(max-width:640px){#lessonCompletion .kme-completion-list{grid-template-columns:minmax(0,1fr)!important}}
    textarea{min-height:180px;padding:14px!important}
    html:root body #vnvClassToolsToolbar[data-vnv-class-tools-config="prealgebra-canonical-lesson"] #vnvClassToolsToggle{box-sizing:border-box!important;width:72px!important;height:44px!important;min-height:44px!important;padding:4px!important;border-radius:7px!important;font-size:16px!important}
    html:root body #vnvClassToolsToolbar[data-vnv-class-tools-config="prealgebra-canonical-lesson"] .vct-grid{grid-template-columns:repeat(3,minmax(0,1fr))}
    body:has(#prealgebraCanonicalChrome) > .header-actions[hidden],body:has(#vnvClassToolsToolbar) > .header-actions[data-prealgebra-shell-controls]{display:none!important}
    body:has(#prealgebraCanonicalChrome) > .header-actions[data-prealgebra-shell-controls]:not([hidden]){justify-content:center;flex-wrap:wrap}
    body:has(#prealgebraCanonicalChrome) > footer.footer{background:#243038!important;color:#fff8e9!important;text-align:center!important;padding:24px 16px!important}
    body:has(#prealgebraCanonicalChrome) > footer.footer .footer-inner{justify-content:center!important;align-items:center!important;flex-wrap:wrap;text-align:center!important}
    body:has(#prealgebraCanonicalChrome) > footer.footer :is(span,p,a){font-size:14px!important;color:#fff8e9!important;line-height:1.5!important}
    @media(max-width:700px){#main .wrap{width:min(calc(100% - 24px),1180px)}}
   `;
   document.head.append(style);
 }

 /* Canonical shell integration: only the official lesson routes; never the inspection iframe. */
 let shellPromise=null;
 function syncCanonicalShell(){
   const match=location.pathname.match(/\/pre-algebra\/units\/unit-(\d{2})\/lessons\/[^/]+\.html$/i);
   if(!match||window.top!==window||document.getElementById("mathLessonChrome")||document.documentElement.dataset.prealgebraLessonAdmission==="blocked")return;
   if(shellPromise)return shellPromise;
   const blocked=()=>document.documentElement.dataset.prealgebraLessonAdmission==="blocked";
   const asset="https://vervenveda.com/assets/";
   function load(url,ready){
     if(ready?.())return Promise.resolve();
     const target=new URL(url,location.href);
     const existing=[...document.scripts].find(s=>{try{return new URL(s.src,location.href).pathname===target.pathname}catch{return false}});
     if(existing){return ready&&!ready()?Promise.reject(Error("Existing script did not expose its API: "+target.pathname)):Promise.resolve();}
     return new Promise((resolve,reject)=>{const script=document.createElement("script");script.src=url;script.async=false;script.onload=()=>ready&&!ready()?reject(Error("Missing API: "+target.pathname)):resolve();script.onerror=()=>reject(Error("Unavailable: "+target.pathname));document.head.append(script)});
   }
   const move=(id,anchor)=>{const el=document.getElementById(id);if(el&&(el.parentNode!==anchor.parentNode||el.nextSibling!==anchor))anchor.parentNode.insertBefore(el,anchor);return el};
   shellPromise=(async()=>{
     const lesson=window.LESSON_DATA,map=window.UNIT_MAP_FALLBACK,main=document.getElementById("main");
     const number=Number(lesson?.number);if(!main||!map?.unit||!Number.isInteger(number)||number<1)return;
     const unit="unit-"+match[1],lessonId="lesson-"+String(number).padStart(2,"0");
     if(Number(map.unit.number)!==Number(match[1]))return;
     await load(asset+"khaemenes-math-engine-v1.js?v=1.0.1",()=>!!window.KhaemenesMathEngine);
     if(blocked())return;
     if(!main.hasAttribute("data-khaemenes-math-engine"))main.setAttribute("data-khaemenes-math-engine","");
     const mounted=window.KhaemenesMathEngine.mount({level:"high-school",courseId:"pre-algebra",unitId:unit,lessonId,evidenceMode:"procedural",assessmentMode:false,closedBook:false,tools:["calculator","notepad","whiteboard","number-line"],resources:["worksheet","game"],masteryAuthority:match[1]==="01"?"unit-01-core":"prealgebra-core-v2"});
     if(!mounted.ok)throw Error("Canonical engine ownership unavailable");
     await load(asset+"vnv-333-ticker.js",()=>!!window.VNV333Ticker);
     await load(asset+"vnv-ticker-autopopulate.js",()=>!!window.VNV_TICKER);
     await load(asset+"vnv-header-autopopulate.js?v=2.2.0",()=>!!window.VNV_HEADER);
     if(blocked())return;
     const anchor=document.createElement("div");anchor.id="prealgebraCanonicalChrome";anchor.hidden=true;document.body.prepend(anchor);
     window.VNV333Ticker.mount();move("vnv333NetworkTicker",anchor);
     if(!document.getElementById("vnvTickerAutoPopulate"))window.VNV_TICKER.autoPopulate({label:"Pre-Algebra · Unit "+match[1]+" · Lesson "+String(number).padStart(2,"0"),max:14,before:"#prealgebraCanonicalChrome"});
     move("vnvTickerAutoPopulate",anchor);
     const legacy=document.querySelector("body > header.site-header");
     const header=window.VNV_HEADER.mount({title:"Khaemenes Academy",subtitle:"Pre-Algebra",icon:"K",home:"https://vervenveda.com/",actions:[],replaceLegacy:false});
     if(!header||header.id!=="vnvHeaderAutoPopulate")throw Error("Canonical header unavailable");
     move("vnvHeaderAutoPopulate",anchor);
     // Retain the original controls and their event bindings for the existing navigation engine.
     // They are invoked by the canonical Tools dock instead of showing a second header.
     if(legacy){const controls=legacy.querySelector(".header-actions");if(controls){controls.hidden=true;controls.dataset.i18nIgnore="";controls.dataset.prealgebraShellControls="";anchor.after(controls);}legacy.remove();}
     let translationHealthy=true;
     for(const url of [asset+"khaemenes-campus-phrases.js",asset+"khaemenes-interlingual-core.js","https://vervenveda.com/Khaemenes_Linguistics.github.io/assets/khaemenes-translator-loader.js?v=1.1.1"]){try{await load(url)}catch(error){translationHealthy=false;console.warn("Optional translation dependency:",error.message)}}
     try{await load(asset+"vnv-language.js?v=20261124-header-slot",()=>!!window.VNVLanguage)}catch(error){translationHealthy=false;console.warn("Lesson translator unavailable:",error.message)}
     if(blocked())return;
     const language=document.getElementById("vnv-language-switch"),slot=header.querySelector("[data-vnv-language-slot]");
     if(language&&slot&&language.parentNode!==slot)slot.append(language);
     const rail=document.getElementById("vnv-language-rail");if(rail&&!rail.children.length)rail.remove();
     const clickControl=id=>document.getElementById(id)?.click();
     window.KhaemenesClassToolsConfigV1={id:"prealgebra-canonical-lesson",match:()=>true,toggleLabel:"Tools",ariaLabel:"Mathematics learning tools",tools:[
       {type:"lesson-games",label:"Games"},{type:"materials",label:"Materials"},{type:"action",label:"Notes",action:"notes"},{type:"link",label:"Calculator",href:"https://vervenveda.github.io/proresource_hub.github.io/Protools/Khaemenes_Scientific_Calculator/"},
       {type:"action",label:"Translate",action:"translate"},{type:"action",label:"Theme",action:"theme"},{type:"action",label:"Pin Class",action:"pin"},{type:"action",label:"Student",action:"student"},{type:"action",label:"Mentor",action:"mentor"},
       {type:"link",label:"Unit",href:"../#lessons"},{type:"link",label:"Course",href:"../../../"},{type:"help",label:"Help"}],
       actions:{notes:()=>{const el=document.getElementById("guidedNotes")||document.getElementById("lessonNotes")||document.getElementById("reflection")||document.querySelector('[data-checklist-section="guided-notes"]');if(el){const details=el.closest("details");if(details)details.open=true;el.scrollIntoView({block:"center"});el.focus?.();}},translate:()=>slot?.querySelector("select,button")?.focus(),theme:()=>clickControl("themeToggle"),pin:({button})=>{clickControl("pinPreAlgebraClass");const original=document.getElementById("pinPreAlgebraClass");if(original)button.setAttribute("aria-pressed",original.getAttribute("aria-pressed")||"false");},student:()=>{const a=document.getElementById("studentHomeButton");if(a)a.click();else location.href="/Khaemenes_High.github.io/grades/grade-09/student-profile/";},mentor:()=>{const a=document.getElementById("mentorHelpButton");if(a)a.click();else location.href="/Khaemenes_High.github.io/mentor/";}},
       materials:{title:"Learning Materials",intro:"Resources matched to this lesson."},help:{title:"Mathematics Tools",paragraphs:["These tools support the existing lesson. They do not alter mastery or assessment rules."]}};
     const loaded=await Promise.allSettled([load(asset+"vnv-class-tools-toolbar.js?v=1.6.1",()=>!!window.VNVClassToolsToolbar),load(asset+"vnv-ecosystem-toolbar.js")]);
     if(blocked())return;
     const complete=()=>["vnv333NetworkTicker","vnvTickerAutoPopulate","vnvHeaderAutoPopulate","vnvClassToolsToolbar","vnvEcosystemUtilityDock"].every(id=>document.querySelectorAll("#"+id).length===1)&&document.querySelectorAll("#vnvHeaderAutoPopulate [data-vnv-language-slot] #vnv-language-switch").length===1;
     const healthy=translationHealthy&&loaded.every(r=>r.status==="fulfilled");
     const verify=()=>{if(blocked())return;const ok=healthy&&complete();document.documentElement.dataset.prealgebraCanonicalShell=ok?"mounted":"incomplete";const controls=document.querySelector("body > .header-actions[data-prealgebra-shell-controls]");if(controls&&!document.getElementById("vnvClassToolsToolbar"))controls.hidden=false;};
     document.documentElement.dataset.prealgebraCanonicalShell=healthy?"connected":"incomplete";
     window.dispatchEvent(new CustomEvent("khaemenes-high-chrome-ready"));
     if(healthy&&complete())verify();else setTimeout(verify,18000); // one bounded diagnostic, not an observer
   })().catch(error=>{document.documentElement.dataset.prealgebraCanonicalShell="incomplete";console.warn("Pre-Algebra canonical shell:",error.message)});
   return shellPromise;
 }

 function normalize(){
   if(document.documentElement.dataset.prealgebraLessonAdmission==="blocked"||document.getElementById("academyUnit1Gate"))return;
   const main=$("#main")||$("main");if(main){main.classList.add("khaemenes-math-engine");main.dataset.khaemenesMathEngine=VERSION}
   installReadabilityFloor();
   normalizeOpening();
   // Normalize legacy sections without restructuring the approved prebuilt accordions.
   $$("section",main||document).forEach(section=>{
     if(section.closest("details.kme-lesson-accordion")||$("details.kme-lesson-accordion",section))return;
     normalizeHead(section);const key=keyFor(section);if(key)collapseSection(section,key);
   });
   // Use the existing rubric label resolver to identify already-authored sections.
   $$("details.kme-lesson-accordion",main||document).forEach(detail=>{
     if(detail.dataset.checklistSection)return;
     const key=identify(detail.querySelector(":scope > summary")?.textContent);
     if(ITEMS.some(([id])=>id===key))detail.dataset.checklistSection=key;
   });
   normalizeReset();
   ensureCompletionCard();
   renderPathwayCards();
   syncVocabularyCards();
   renderChecklist();gateNext();bind();
   document.documentElement.dataset.khaemenesMathEngineActive=VERSION;
   registerRubric();
 }
 const api={version:VERSION,normalize,renderChecklist,renderPathwayCards,syncVocabularyCards,gateNext,inspectInstruction};
 window.KhaemenesPreAlgebraLessonV2=Object.freeze(api);
 const boot=()=>{syncCanonicalShell();normalize()};
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot,{once:true});else boot();
})();

/* Shared High School mathematics hardening layer.
   Non-destructive: verified storage, learner record, evidence authority and progression ledger. */
;(()=>{
 if(window.KhaemenesMathHardeningLoader||document.getElementById("khaeMathHardeningLoaderScript"))return;
 const s=document.createElement("script");
 s.id="khaeMathHardeningLoaderScript";
 s.src=new URL("../../assets/math-hardening-loader-v1.js",document.currentScript?.src||location.href).href;
 s.async=false;
 s.onerror=()=>console.warn("Shared mathematics hardening layer unavailable; existing lesson behavior remains active.");
 (document.head||document.documentElement).appendChild(s);
})();
