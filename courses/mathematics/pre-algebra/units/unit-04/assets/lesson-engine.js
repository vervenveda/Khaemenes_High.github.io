(()=>{"use strict";function installReadableFloor(){if(document.getElementById("prealgebra-readable-floor-v1"))return;const s=document.createElement("style");s.id="prealgebra-readable-floor-v1";s.textContent='html:root:root body{font-size:18px!important}html:root:root body :is(p,li,label,a,button,input,select,textarea,td,th,legend,small,.brand-copy strong,.brand-copy small,.notice,.feedback,.option,.pathway-panel){font-size:16px!important;line-height:1.55}';document.head.appendChild(s)}installReadableFloor();
const MIN=80,scriptEl=document.currentScript,coreSrc=new URL("../../../assets/prealgebra-lesson-engine-core-v2.js",scriptEl?.src||location.href).href,map=window.UNIT_MAP_FALLBACK,lesson=window.LESSON_DATA;
const pad=n=>String(n).padStart(2,"0"),unitNo=Number(map?.unit?.number)||Number(location.pathname.match(/unit-(\d+)/)?.[1])||0;
function read(k){try{return JSON.parse(localStorage.getItem(k)||"null")}catch{return null}}
const percentOrZero=v=>typeof v==="number"&&Number.isFinite(v)&&v>=0&&v<=100?v:0;
function bestFromResult(r){if(!r||typeof r!=="object")return 0;const attempts=Array.isArray(r.attempts)?r.attempts:[];return Math.max(percentOrZero(r.best_percent),percentOrZero(r.percent),percentOrZero(r.latest_percent),...attempts.map(a=>percentOrZero(a?.percent)))}
function unitMastered(n){const prefix=`khaemenes-prealgebra-u${pad(n)}-mastery-v`;for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k?.startsWith(prefix)&&bestFromResult(read(k))>=MIN)return true}return false}
function lessonProgress(){return read(map?.unit?.progress_key)||{}}
function lessonBest(p,id){return Math.max(percentOrZero(p?.lessonBestScores?.[id]),percentOrZero(p?.lessonScores?.[id]))}
function gate(){if(unitNo>1&&!unitMastered(unitNo-1))return{ok:false,title:`Unit ${unitNo} locked`,message:`Unit ${unitNo-1} requires at least 80% mastery before Unit ${unitNo} begins.`,href:new URL(`../../unit-${pad(unitNo-1)}/`,location.href).href,label:`Return to Unit ${unitNo-1}`};const list=map?.lessons||[],idx=list.findIndex(x=>x.id===lesson?.id);if(idx>0){const p=lessonProgress(),prior=list.slice(0,idx).find(l=>lessonBest(p,l.id)<MIN);if(prior)return{ok:false,title:`Lesson ${lesson?.number||idx+1} locked`,message:`${prior.title} requires at least 80% mastery before this lesson begins.`,href:new URL(prior.file.split("/").pop(),location.href).href,label:`Return to ${prior.title}`}}return{ok:true}}
function block(g){document.documentElement.dataset.prealgebraLessonAdmission="blocked";location.replace(new URL("../../../",location.href).href)}

function loadWorkflow(){if(document.querySelector('script[data-prealgebra-workflow="v1"]'))return;const workflow=document.createElement("script");workflow.src=new URL("../../../assets/prealgebra-workflow-adapter-v1.js",scriptEl?.src||location.href).href;workflow.async=false;workflow.dataset.prealgebraWorkflow="v1";workflow.onerror=()=>console.error("Pre-Algebra shared lesson workflow could not load.");document.head.appendChild(workflow)}
function loadAnswerDraft(){if(document.querySelector('script[data-prealgebra-answer-draft="v1"]'))return;const helper=document.createElement("script");helper.src=new URL("../../../assets/prealgebra-answer-draft-v1.js",scriptEl?.src||location.href).href;helper.async=false;helper.dataset.prealgebraAnswerDraft="v1";helper.onerror=()=>console.warn("Pre-Algebra unscored answer recovery unavailable; ordinary lessons and scores remain usable.");document.head.appendChild(helper)}
function startCore(){const g=gate();if(!g.ok){if(document.body)block(g);else addEventListener("DOMContentLoaded",()=>block(g),{once:true});return}const core=document.createElement("script");core.src=coreSrc;core.async=false;core.onload=()=>{loadWorkflow();loadAnswerDraft()};core.onerror=()=>console.error("Pre-Algebra lesson engine core could not load.");document.head.appendChild(core)}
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
