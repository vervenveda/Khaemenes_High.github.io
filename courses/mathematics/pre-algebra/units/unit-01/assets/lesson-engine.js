(()=>{"use strict";
const scriptEl=document.currentScript,map=window.UNIT_MAP_FALLBACK;if(!map?.unit)return;const KEY=map.unit.progress_key,MIN=80,NAIB_KEY="khaemenes-naib-readiness-profile-v1",EXIT_KEY="khaemenes-prealgebra-unit00-exit-v1",nativeSet=Storage.prototype.setItem;let internal=false;
const COMPANIONS={
 l01:{game:"number-family",sharedGame:"number-family",gameMode:"prealgebra",gameUnit:"01",gameLesson:"01",video:{id:"WxXZaP8Y8pI",title:"Types of Numbers — Natural, Whole, Integers, Rational, Irrational, Real & Imaginary",alignment:"core",note:"Core-aligned companion: reinforces natural, whole, integer, rational, irrational, and real-number classification; imaginary numbers appear only as an extension beyond the lesson's core objectives."}},
 l02:{game:"factors-and-multiples",sharedGame:"factors-and-multiples",gameMode:"prealgebra",gameUnit:"01",gameLesson:"02",video:{id:"1qPfLkOEuYY",title:"Multiples vs. Factors — What are Multiples and Factors?",alignment:"core",note:"Core-aligned companion: reinforces factor pairs, multiples, common multiples, and the distinction between factors and multiples."}},
 l03:{game:"prime-spy-composite",sharedGame:"prime-spy-composite",gameMode:"prealgebra",gameUnit:"01",gameLesson:"03",video:{id:"WZWKJG9fxnU",title:"Divisibility, Prime Numbers, and Prime Factorization",alignment:"core",note:"Core-aligned companion: reinforces divisibility rules, prime and composite numbers, factor trees, and prime factorization."}},
 l04:{game:"gcf-lcm-challenge",secondaryGame:"group-or-cycle",sharedGame:"gcf-lcm-challenge",gameMode:"prealgebra",gameUnit:"01",gameLesson:"04",video:{id:"3n7aQ88kLI4",title:"How to Find the GCF and LCM from Prime Factors and Factor Trees",alignment:"core",note:"Core-aligned companion: reinforces prime-factor methods for finding GCF and LCM and connects directly to grouping and synchronization problems."}},
 l05:{game:"operation-stepper",sharedGame:"operation-stepper",gameMode:"prealgebra",gameUnit:"01",gameLesson:"05",video:{id:"saTBf8AO4Ok",title:"Order of Operations — Made Easy!",alignment:"core",note:"Core-aligned companion: reinforces grouping symbols, exponents, multiplication/division, and addition/subtraction in the correct evaluation order."}},
 l06:{game:"estimate-defender",sharedGame:"estimate-defender",gameMode:"prealgebra",gameUnit:"01",gameLesson:"06",video:{id:"IAJDI52kmiU",title:"Estimate the Quotient Using Compatible Numbers",alignment:"core",note:"Aligned support for Lesson 6's estimation work: demonstrates compatible-number reasoning for quotient estimates. Use alongside the lesson's broader work on sums, differences, products, quotients, magnitude, and reasonableness."}}
};
function parse(v){try{return JSON.parse(v)}catch{return null}}function resultBest(r){if(!r||typeof r!=="object")return 0;const attempts=Array.isArray(r.attempts)?r.attempts:[];return Math.max(Number(r.best_percent)||0,Number(r.percent)||0,Number(r.latest_percent)||0,...attempts.map(a=>Number(a?.percent)||0))}
function entrance(){
 const owner=window.KhaemenesCourseEntryContract?.readAcademyProfile?.()?.learnerId;
 const diagnostic=new URL("../../../diagnostic/",location.href).href;
 if(!owner)return{ok:false,title:"Select an Academy learner",message:"Select an Academy learner before opening official Pre-Algebra lessons.",href:"https://vervenveda.com/Khaemenes_Academy.github.io/student/",label:"Open Learner Profile"};
 const p=parse(localStorage.getItem(NAIB_KEY)||"null");
 if(!p||p.learner_id!==owner||p.course_id!=="math-prealgebra"||p.course_code!=="KH-MATH-PA"||p.assessment_id!=="KH-MATH-PA-READINESS-GATEWAY"||!Number.isFinite(p.overall_percent)||p.overall_percent<0||p.overall_percent>100||!p.strand_scores||typeof p.strand_scores!=="object")return{ok:false,title:"Pre-Algebra placement assessment required",message:"This learner needs a valid Pre-Algebra readiness result before Official Unit 1.",href:diagnostic,label:"Open Pre-Algebra Placement Assessment"};
 const ids=["number-foundations","rational-proportional","algebraic-reasoning"];
 const score=id=>{const x=p.strand_scores[id],v=typeof x==="number"?x:x?.percent;return Number.isFinite(v)&&v>=0&&v<=100?v:null};
 if(["advance","advance_with_targeted_refresh"].includes(p.route)&&p.overall_percent>=MIN&&ids.every(id=>score(id)!==null&&score(id)>=MIN))return{ok:true};
 if(p.route==="unit_0_refresher"){const x=parse(localStorage.getItem(EXIT_KEY)||"null");if(p.correction_status==="complete"&&x?.passed===true&&Number.isFinite(x.best_percent)&&x.best_percent>=MIN&&x.best_percent<=100)return{ok:true};return{ok:false,title:"Unit 0 exit mastery required",message:"Complete Unit 0 corrections and its 80% exit mastery before Official Unit 1.",href:new URL("../../unit-00/",location.href).href,label:"Return to Unit 0"}}
 return{ok:false,title:"Pre-Algebra placement assessment required",message:"The readiness score or essential prerequisite strands have not met the direct-entry threshold.",href:diagnostic,label:"Open Pre-Algebra Placement Assessment"}
}
function normalize(p,prior){if(!p||typeof p!=="object")return p;p.reviewedLessons=Array.isArray(p.reviewedLessons)?p.reviewedLessons:[];p.lessonScores=p.lessonScores&&typeof p.lessonScores==="object"?p.lessonScores:{};p.lessonBestScores=p.lessonBestScores&&typeof p.lessonBestScores==="object"?p.lessonBestScores:{};p.lessonLatestScores=p.lessonLatestScores&&typeof p.lessonLatestScores==="object"?p.lessonLatestScores:{};p.lessonAttempts=p.lessonAttempts&&typeof p.lessonAttempts==="object"?p.lessonAttempts:{};const oldBest=prior?.lessonBestScores||{},oldLatest=prior?.lessonLatestScores||prior?.lessonScores||{};Object.entries(p.lessonScores).forEach(([id,val])=>{const latest=Number(val);if(!Number.isFinite(latest))return;const oldL=Number(oldLatest[id]),oldB=Number(oldBest[id])||0;p.lessonLatestScores[id]=latest;p.lessonBestScores[id]=Math.max(oldB,latest);if(!Number.isFinite(oldL)||oldL!==latest){p.lessonAttempts[id]=Array.isArray(p.lessonAttempts[id])?p.lessonAttempts[id]:[];p.lessonAttempts[id].push({percent:latest,at:new Date().toISOString()})}p.lessonScores[id]=p.lessonBestScores[id]});const priorCompleted=Array.isArray(p.completedLessons)?p.completedLessons:[];priorCompleted.forEach(id=>{if(Number(p.lessonBestScores[id])<MIN&&!p.reviewedLessons.includes(id))p.reviewedLessons.push(id)});p.completedLessons=Object.entries(p.lessonBestScores).filter(([,s])=>Number(s)>=MIN).map(([id])=>id);return p}
Storage.prototype.setItem=function(k,v){if(k!==KEY||internal)return nativeSet.call(this,k,v);const prior=parse(localStorage.getItem(KEY)||"null"),next=normalize(parse(v),prior);if(!next)return nativeSet.call(this,k,v);internal=true;try{return nativeSet.call(this,k,JSON.stringify(next))}finally{internal=false}};
function current(){const p=parse(localStorage.getItem(KEY)||"null")||{};return normalize(p,p)}function bestFor(id){const p=current();return Math.max(Number(p.lessonBestScores?.[id])||0,Number(p.lessonScores?.[id])||0)}function lessonBest(){return bestFor(window.LESSON_DATA?.id)}function lessonLatest(){const p=current();return Number(p.lessonLatestScores?.[window.LESSON_DATA?.id])}
function sequence(){const lesson=window.LESSON_DATA,list=map.lessons||[],i=list.findIndex(x=>x.id===lesson?.id);if(i>0&&bestFor(list[i-1].id)<MIN)return{ok:false,title:`Lesson ${lesson?.number||i+1} locked`,message:`${list[i-1].title} requires at least 80% mastery before this lesson begins.`,href:new URL(list[i-1].file.split("/").pop(),location.href).href,label:`Return to ${list[i-1].title}`};return{ok:true}}
function block(g){
 if(document.getElementById("academyUnit1Gate"))return;
 const style=document.createElement("style");
 style.id="academyUnit1GateStyles";
 style.textContent=`
/* Khaemenes Academy mastery gate: shared by Unit 01 lessons 01–06.
   Presentation only; NAIB/Unit 0/mastery checks remain in the engine. */
html:root:root body #academyUnit1Gate{
 position:fixed!important;inset:0!important;z-index:2147483000!important;
 display:grid!important;place-items:center!important;overflow:auto!important;
 padding:clamp(18px,4vw,48px)!important;
 background:#f4f0e7!important;
 -webkit-backdrop-filter:none!important;backdrop-filter:none!important;
 color:#27302d!important;font:400 18px/1.7 "Brandon Grotesque",Nunito,Arial,sans-serif!important;
}
html:root:root body #academyUnit1Gate article{
 box-sizing:border-box!important;width:min(100%,760px)!important;
 max-height:calc(100dvh - 36px)!important;overflow-y:auto!important;
 padding:clamp(28px,5vw,55px)!important;
 border:2px solid #b8995c!important;border-radius:7px!important;
 background:#fffdf8!important;color:#27302d!important;
 box-shadow:0 12px 38px rgba(32,39,36,.18)!important;text-align:center!important;
}
html:root:root body #academyUnit1Gate .academy-gate-eyebrow{
 margin:0 0 14px!important;color:#76592e!important;
 font:400 clamp(23px,3vw,33px)/1.3 Cinzel,Georgia,serif!important;
}
html:root:root body #academyUnit1Gate h1{
 margin:0 0 22px!important;color:#27302d!important;
 font:400 clamp(29px,4vw,44px)/1.25 Cinzel,Georgia,serif!important;
}
html:root:root body #academyUnit1Gate .academy-gate-message{
 margin:0 auto 22px!important;max-width:600px!important;
 color:#27302d!important;font:400 18px/1.75 Nunito,Arial,sans-serif!important;
}
html:root:root body #academyUnit1Gate a{
 display:inline-flex!important;align-items:center!important;justify-content:center!important;
 min-height:50px!important;max-width:100%!important;margin-top:8px!important;
 padding:12px 23px!important;border:1px solid #b8995c!important;
 border-radius:7px!important;background:#202724!important;
 color:#fff8e9!important;-webkit-text-fill-color:#fff8e9!important;
 text-decoration:none!important;font:400 16px/1.5 Nunito,Arial,sans-serif!important;
}
html:root:root body #academyUnit1Gate a:is(:hover,:focus-visible){
 background:#34463c!important;color:#fff8e9!important;-webkit-text-fill-color:#fff8e9!important;
 outline:3px solid #b8995c!important;outline-offset:3px!important;
}
@media(prefers-reduced-motion:reduce){#academyUnit1Gate{backdrop-filter:none!important}}
@media print{#academyUnit1Gate{display:none!important}}
`;
 document.head.appendChild(style);
 const d=document.createElement("div");
 d.id="academyUnit1Gate";d.setAttribute("role","dialog");d.setAttribute("aria-modal","true");
 d.setAttribute("aria-labelledby","academyUnit1GateTitle");
 d.setAttribute("aria-describedby","academyUnit1GateDescription");
 const card=document.createElement("article");
 const eyebrow=document.createElement("p");eyebrow.className="academy-gate-eyebrow";eyebrow.textContent="Khaemenes Academy · Mastery Gate";
 const title=document.createElement("h1");title.id="academyUnit1GateTitle";title.textContent=g.title;
 const message=document.createElement("p");message.id="academyUnit1GateDescription";message.className="academy-gate-message";message.textContent=g.message;
 const link=document.createElement("a");link.href=g.href;link.textContent=g.label;
 card.append(eyebrow,title,message,link);d.append(card);document.body.appendChild(d);
 document.documentElement.dataset.prealgebraLessonAdmission="blocked";
 for(const node of document.body.children){if(node!==d&&node.tagName!=="SCRIPT"){node.inert=true;node.hidden=true;}}

 link.focus({preventScroll:true});
}
function mountProminentLessonGame(url,c){
 if(!url)return;
 const data=window.LESSON_DATA||{};
 const info=(map?.lessons||[]).find(x=>x.id===data.id||Number(x.number)===Number(data.number));
 const options={url,game:c.game,title:c.gameTitle||c.game.replace(/-/g," "),
 focus:(info?.objectives||data.objectives||[])[0]||info?.title||data.title||"lesson skill",
 extra:c.secondaryGame?new URL("../../../../assets/learning-games/"+c.secondaryGame+"/index.html?course=prealgebra&unit=01&lesson=04",location.href).href:null};
 const show=()=>window.KhaemenesPreAlgebraGameSpotlight?.mount(options);
 if(window.KhaemenesPreAlgebraGameSpotlight){show();return;}
 const file=document.createElement("script");
 file.src=new URL("../../../assets/prealgebra-game-spotlight-v1.js",scriptEl?.src||location.href).href;
 file.async=false;file.onload=show;document.head.appendChild(file);
}
function syncCompanions(){const lesson=window.LESSON_DATA,c=COMPANIONS[lesson?.id];if(!c)return;if(c.game){const gameURL=c.sharedGame?new URL(`../../../../assets/learning-games/${c.sharedGame}/index.html?course=${encodeURIComponent(c.gameMode||"prealgebra")}&unit=${encodeURIComponent(c.gameUnit||"01")}&lesson=${encodeURIComponent(c.gameLesson||lesson?.number||lesson?.id||"")}`,location.href).href:new URL(`../../../../assets/learning-games/${c.game}/index.html?course=prealgebra`,location.href).href;mountProminentLessonGame(gameURL,c);document.querySelectorAll('a[href*="learning-games"]').forEach(a=>{if(!a.href.includes("/assets/learning-games/"))a.href=gameURL;a.removeAttribute("aria-disabled")})}if(!c.video||c.video.placement_enabled!==true||c.video.certification?.student_release_approved!==true||document.getElementById("lessonVideoCompanion"))return;const anchor=document.getElementById("reading")||document.getElementById("learn");if(!anchor)return;const section=document.createElement("section");section.id="lessonVideoCompanion";section.setAttribute("aria-labelledby","lessonVideoTitle");section.innerHTML=`<div class="wrap"><div class="section-head"><p class="eyebrow">Video companion · ${c.video.alignment==="core"?"Core aligned":"Optional enrichment"}</p><h2 id="lessonVideoTitle">${c.video.title}</h2><p class="help-text">${c.video.note}</p></div><article class="card lesson-main"><div style="position:relative;width:100%;aspect-ratio:16/9;overflow:hidden;border-radius:7px;background:#000"><iframe src="https://www.youtube-nocookie.com/embed/${c.video.id}" title="${c.video.title.replace(/"/g,"&quot;")}" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen style="position:absolute;inset:0;width:100%;height:100%;border:0"></iframe></div><p class="help-text" style="margin-top:14px">Video is optional and does not affect mastery scoring. Continue with the lesson reading, interactive work, game, and practice.</p></article></div>`;anchor.insertAdjacentElement("afterend",section)}
function normalizeActionLanguage(){const submit=document.getElementById("submitPractice"),review=document.getElementById("markComplete");if(submit){submit.textContent="Submit Assignment";submit.setAttribute("aria-label","Submit Assignment for scoring")}if(review){const reviewed=current().reviewedLessons?.includes(window.LESSON_DATA?.id);review.textContent=reviewed?"Remove Lesson Review":"Save Lesson Review";review.setAttribute("aria-label",reviewed?"Remove lesson review mark":"Save lesson review mark")}}
function patchUI(){const lesson=window.LESSON_DATA,lessons=map.lessons||[],i=lessons.findIndex(x=>x.id===lesson?.id),next=lessons[i+1],best=lessonBest(),latest=lessonLatest(),status=document.getElementById("lessonStatus"),link=document.getElementById("nextLesson");syncCompanions();normalizeActionLanguage();if(status)status.textContent=Number.isFinite(latest)?`Latest practice: ${latest}% · Best demonstrated mastery: ${best}% · ${best>=MIN?"Mastered":"80% required"}`:`Best demonstrated mastery: ${best}% · ${best>=MIN?"Mastered":"80% required"}`;if(link){if(best<MIN){link.href="#practice";link.setAttribute("aria-disabled","true");link.dataset.locked="true";link.textContent=`Locked · ${MIN}% lesson mastery required`;link.onclick=e=>{e.preventDefault();document.getElementById("scoreMessage")?.scrollIntoView({behavior:"smooth",block:"center"})}}else{link.removeAttribute("aria-disabled");delete link.dataset.locked;link.onclick=null;if(next){link.href=next.file.split("/").pop();link.textContent=`${next.title} →`}else{link.href="../practice/core.html";link.textContent="Core Practice →"}}}const msg=document.getElementById("scoreMessage");if(msg&&Number.isFinite(latest)&&/Score:/.test(msg.textContent)&&!/Best demonstrated mastery/.test(msg.textContent))msg.textContent+=` Best demonstrated mastery: ${best}%.`}
function loadWorkroom(){if(document.querySelector('script[data-unit1-workroom]'))return;const workroom=document.createElement("script");workroom.dataset.unit1Workroom="true";workroom.src=new URL("student-workroom.js",scriptEl?.src||location.href).href;workroom.async=false;workroom.onerror=()=>console.error("Unit 1 student workroom could not load.");document.head.appendChild(workroom)}
function loadWorkflow(){if(document.querySelector('script[data-prealgebra-workflow="v1"]'))return;const workflow=document.createElement("script");workflow.src=new URL("../../../assets/prealgebra-workflow-adapter-v1.js",scriptEl?.src||location.href).href;workflow.async=false;workflow.dataset.prealgebraWorkflow="v1";workflow.onerror=()=>console.error("Pre-Algebra shared lesson workflow could not load.");document.head.appendChild(workflow)}
function startCore(){const g1=entrance(),g2=g1.ok?sequence():g1;if(!g2.ok){if(document.body)block(g2);else addEventListener("DOMContentLoaded",()=>block(g2),{once:true});return}document.documentElement.dataset.prealgebraLessonAdmission="allowed";const core=document.createElement("script");core.src=new URL("lesson-engine-core.js",scriptEl?.src||location.href).href;core.async=false;core.onload=()=>{patchUI();document.getElementById("submitPractice")?.addEventListener("click",()=>setTimeout(patchUI,0));document.getElementById("markComplete")?.addEventListener("click",()=>setTimeout(patchUI,0));window.addEventListener("storage",e=>{if(e.key===KEY)patchUI()});loadWorkroom();loadWorkflow()};core.onerror=()=>{
 console.error("Unit 1 lesson core could not load.");
 const show=()=>{
  if(document.getElementById("prealgebraLessonRecovery"))return;
  const notice=document.createElement("section");
  notice.id="prealgebraLessonRecovery";
  notice.setAttribute("role","alert");
  notice.style.cssText="max-width:800px;margin:36px auto;padding:24px;border:1px solid #b48b45;border-radius:7px;background:#10243b;color:#f4ead1;text-align:center";
  const heading=document.createElement("h2");heading.textContent="This lesson could not finish loading.";
  const details=document.createElement("p");details.textContent="Your saved progress has not been reset. Retry the lesson when the connection is available.";
  const retry=document.createElement("button");retry.type="button";retry.textContent="Retry lesson";retry.style.cssText="padding:11px 16px;margin:8px;border-radius:7px";
  retry.addEventListener("click",()=>location.reload());
  const home=document.createElement("a");home.href="../index.html";home.textContent="Unit 01 Home";home.style.cssText="color:#f4ead1;text-decoration:underline;margin:8px";
  notice.append(heading,details,retry,home);
  (document.getElementById("main")||document.body).prepend(notice);
 };
 if(document.body)show();else addEventListener("DOMContentLoaded",show,{once:true});
};document.head.appendChild(core)}
const studentNav=document.createElement("script");studentNav.src=new URL("../../../assets/prealgebra-student-navigation.js",scriptEl?.src||location.href).href;studentNav.async=false;studentNav.onload=startCore;studentNav.onerror=()=>{console.error("Pre-Algebra student navigation helper could not load.");startCore()};document.head.appendChild(studentNav);
})();

/* Universal lesson-aware Learning Tools toolbar. Navigation/support only. */
;(()=>{
 if(document.getElementById("vnvClassToolsLessonLoader")||window.VNVClassToolsToolbar)return;
 const script=document.createElement("script");
 script.id="vnvClassToolsLessonLoader";
 script.src="https://vervenveda.com/assets/vnv-class-tools-toolbar.js?v=1.5.0";
 script.defer=true;
 script.dataset.vnvClassTools="lesson-aware";
 script.onerror=()=>console.warn("Learning Tools toolbar unavailable; lesson content remains usable.");
 (document.head||document.documentElement).appendChild(script);
})();
