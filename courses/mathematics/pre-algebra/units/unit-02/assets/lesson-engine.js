(()=>{"use strict";
const MIN=80,scriptEl=document.currentScript,coreSrc=new URL("../../../assets/prealgebra-lesson-engine-core-v2.js",scriptEl?.src||location.href).href,map=window.UNIT_MAP_FALLBACK,lesson=window.LESSON_DATA;
const pad=n=>String(n).padStart(2,"0"),unitNo=Number(map?.unit?.number)||Number(location.pathname.match(/unit-(\d+)/)?.[1])||0;
const SKILL_FOCUS={l01:"signed-contexts",l02:"opposites-absolute-value",l03:"integer-order",l04:"integer-addition",l05:"integer-subtraction",l06:"integer-products-quotients",l07:"integer-division",l08:"coordinate-integer-applications"};
const COMPANIONS={
 l01:{game:"integer-compass",sharedGame:"integer-compass",gameMode:"prealgebra",video:{id:"R9MuFLGOJro",title:"Signed Integers",alignment:"core",note:"Core-aligned companion: reinforces positive and negative integers, signed quantities, and number-line meaning."}},
 l02:{game:"opposite-mirror",sharedGame:"opposite-mirror",gameMode:"prealgebra",video:{id:"q4iUbeN7xV4",title:"Opposites and Absolute Value",alignment:"core",note:"Core-aligned companion: reinforces opposite integers, distance from zero, and absolute value."}},
 l03:{game:"integer-rank",sharedGame:"integer-rank",gameMode:"prealgebra",video:{id:"RSJOTBJlKNA",title:"The Number Line",alignment:"core",note:"Core-aligned companion: reinforces integer placement, ordering, comparison, and number-line reasoning."}},
 l04:{game:"integer-sum-lab",sharedGame:"integer-sum-lab",gameMode:"prealgebra",video:{id:"3LUTYhmltQY",title:"Adding Integers Using a Number Line",alignment:"core",note:"Core-aligned companion: reinforces integer addition through directional movement on a number line."}},
 l05:{game:"opposite-shift",sharedGame:"opposite-shift",gameMode:"prealgebra"},
 l06:{game:"sign-forge",sharedGame:"sign-forge",gameMode:"prealgebra",video:{id:"K9aN_GoATqI",title:"Multiplying Integers — Positive and Negative Numbers",alignment:"core",note:"Core-aligned companion: reinforces multiplication sign rules and products of positive and negative integers."}},
 l07:{game:"dividing-integers",sharedGame:"dividing-integers",gameMode:"prealgebra",video:{id:"oUJkA7dlaUI",title:"Dividing Integers — Negative & Positive Numbers",alignment:"core",note:"Core-aligned companion: reinforces integer division sign rules and quotient reasoning."}},
 l08:{game:"coordinated-mission-control",sharedGame:"coordinated-mission-control",gameMode:"prealgebra",video:{id:"xXU8SS1BQUk",title:"Integers and the Coordinate Plane",alignment:"core",note:"Core-aligned companion: reinforces ordered pairs, signed coordinates, quadrants, and coordinate-plane applications."}}
};
function read(k){try{return JSON.parse(localStorage.getItem(k)||"null")}catch{return null}}
const percentOrZero=v=>typeof v==="number"&&Number.isFinite(v)&&v>=0&&v<=100?v:0;
function bestFromResult(r){if(!r||typeof r!=="object")return 0;const attempts=Array.isArray(r.attempts)?r.attempts:[];return Math.max(percentOrZero(r.best_percent),percentOrZero(r.percent),percentOrZero(r.latest_percent),...attempts.map(a=>percentOrZero(a?.percent)))}
function unitMastered(n){const prefix=`khaemenes-prealgebra-u${pad(n)}-mastery-v`;for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k?.startsWith(prefix)&&bestFromResult(read(k))>=MIN)return true}return false}
function lessonProgress(){return read(map?.unit?.progress_key)||{}}
function lessonBest(p,id){return Math.max(percentOrZero(p?.lessonBestScores?.[id]),percentOrZero(p?.lessonScores?.[id]))}
function gate(){if(unitNo>1&&!unitMastered(unitNo-1))return{ok:false,title:`Unit ${unitNo} locked`,message:`Unit ${unitNo-1} requires at least 80% mastery before Unit ${unitNo} begins.`,href:new URL(`../../unit-${pad(unitNo-1)}/`,location.href).href,label:`Return to Unit ${unitNo-1}`};const list=map?.lessons||[],idx=list.findIndex(x=>x.id===lesson?.id);if(idx>0){const p=lessonProgress(),prior=list.slice(0,idx).find(l=>lessonBest(p,l.id)<MIN);if(prior)return{ok:false,title:`Lesson ${lesson?.number||idx+1} locked`,message:`${prior.title} requires at least 80% mastery before this lesson begins.`,href:new URL(prior.file.split("/").pop(),location.href).href,label:`Return to ${prior.title}`}}return{ok:true}}
function block(g){document.documentElement.dataset.prealgebraLessonAdmission="blocked";location.replace(new URL("../../../",location.href).href)}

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
function syncCompanions(){const c=COMPANIONS[lesson?.id];if(!c)return;if(c.game){const gameURL=c.sharedGame?new URL(`../../../../assets/learning-games/${c.sharedGame}/index.html?course=${encodeURIComponent(c.gameMode||"prealgebra")}&unit=${pad(unitNo)}&lesson=${pad(lesson?.number||0)}&mode=${encodeURIComponent(c.gameMode||"prealgebra")}`,location.href).href:new URL(`../../../../assets/learning-games/${c.game}/index.html?course=prealgebra`,location.href).href;mountProminentLessonGame(gameURL,c);document.querySelectorAll('a[href*="learning-games"]').forEach(a=>{if(!a.href.includes("/assets/learning-games/"))a.href=gameURL;a.removeAttribute("aria-disabled")});document.querySelectorAll('iframe[src*="learning-games"]').forEach(f=>{if(!f.src.includes("/assets/learning-games/"))f.src=gameURL})}if(!c.video||c.video.placement_enabled!==true||c.video.certification?.student_release_approved!==true||document.getElementById("lessonVideoCompanion"))return;const anchor=document.getElementById("reading")||document.getElementById("learn")||document.getElementById("concept-guide");if(!anchor)return;const section=document.createElement("section");section.id="lessonVideoCompanion";section.setAttribute("aria-labelledby","lessonVideoTitle");section.innerHTML=`<div class="wrap"><div class="section-head"><p class="eyebrow">Video companion · Core aligned</p><h2 id="lessonVideoTitle">${c.video.title}</h2><p class="help-text">${c.video.note}</p></div><article class="card lesson-main"><div style="position:relative;width:100%;aspect-ratio:16/9;overflow:hidden;border-radius:7px;background:#000"><iframe src="https://www.youtube-nocookie.com/embed/${c.video.id}" title="${c.video.title.replace(/"/g,"&quot;")}" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen style="position:absolute;inset:0;width:100%;height:100%;border:0"></iframe></div><p class="help-text" style="margin-top:14px">Video is optional and does not affect mastery scoring. Continue with the lesson reading, interactive work, game, and practice.</p></article></div>`;anchor.insertAdjacentElement("afterend",section)}
function normalizeActionLanguage(){const submit=document.getElementById("submitPractice"),review=document.getElementById("markComplete");if(submit){submit.textContent="Submit Assignment";submit.setAttribute("aria-label","Submit Assignment for scoring")}if(review){const reviewed=(lessonProgress().reviewedLessons||[]).includes(lesson?.id);review.textContent=reviewed?"Remove Lesson Review":"Save Lesson Review";review.setAttribute("aria-label",reviewed?"Remove lesson review mark":"Save lesson review mark")}}
function afterCoreLoad(){syncCompanions();normalizeActionLanguage();document.getElementById("markComplete")?.addEventListener("click",()=>setTimeout(normalizeActionLanguage,0));loadWorkflow()}
function loadWorkflow(){if(document.querySelector('script[data-prealgebra-workflow="v1"]'))return;const workflow=document.createElement("script");workflow.src=new URL("../../../assets/prealgebra-workflow-adapter-v1.js",scriptEl?.src||location.href).href;workflow.async=false;workflow.dataset.prealgebraWorkflow="v1";workflow.onerror=()=>console.error("Pre-Algebra shared lesson workflow could not load.");document.head.appendChild(workflow)}
function loadAnswerDraft(){if(document.querySelector('script[data-prealgebra-answer-draft="v1"]'))return;const helper=document.createElement("script");helper.src=new URL("../../../assets/prealgebra-answer-draft-v1.js",scriptEl?.src||location.href).href;helper.async=false;helper.dataset.prealgebraAnswerDraft="v1";helper.onerror=()=>console.warn("Pre-Algebra unscored answer recovery unavailable; ordinary lessons and scores remain usable.");document.head.appendChild(helper)}
function startCore(){const g=gate();if(!g.ok){if(document.body)block(g);else addEventListener("DOMContentLoaded",()=>block(g),{once:true});return}const core=document.createElement("script");core.src=coreSrc;core.async=false;core.onload=()=>{afterCoreLoad();loadAnswerDraft()};core.onerror=()=>console.error("Pre-Algebra lesson engine core could not load.");document.head.appendChild(core)}
const studentNav=document.createElement("script");studentNav.src=new URL("../../../assets/prealgebra-student-navigation.js",scriptEl?.src||location.href).href;studentNav.async=false;studentNav.onload=startCore;studentNav.onerror=()=>{console.error("Pre-Algebra student navigation helper could not load.");startCore()};document.head.appendChild(studentNav);
})();


/* Universal lesson-aware Learning Tools toolbar. Navigation/support only. */
;(()=>{
 if(/\/pre-algebra\/units\/unit-\d{2}\/lessons\/[^/]+\.html$/i.test(location.pathname))return; // Canonical presentation adapter owns official lesson tools.
 if(document.getElementById("vnvClassToolsLessonLoader")||window.VNVClassToolsToolbar||document.querySelector('script[src*="vnv-class-tools-toolbar.js"]'))return;
 const script=document.createElement("script");
 script.id="vnvClassToolsLessonLoader";
 script.src="https://vervenveda.com/assets/vnv-class-tools-toolbar.js?v=1.6.1";
 script.defer=true;
 script.dataset.vnvClassTools="lesson-aware";
 script.onerror=()=>console.warn("Learning Tools toolbar unavailable; lesson content remains usable.");
 (document.head||document.documentElement).appendChild(script);
})();
