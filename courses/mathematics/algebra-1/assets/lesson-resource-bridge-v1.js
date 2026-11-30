/* Algebra I lesson presentation: shared, reversible, no course-state mutations. */
(()=>{
  if(document.getElementById('algebra1-lesson-readable-style'))return;
  const style=document.createElement('style');
  style.id='algebra1-lesson-readable-style';
  style.textContent=`
html:root:root body .hero .eyebrow{font-size:clamp(26px,3.8vw,44px)!important;line-height:1.2!important;letter-spacing:.02em!important;text-transform:none!important;max-width:950px;margin:0 auto 14px}
html:root:root body .hero h1{font-size:clamp(26px,3vw,33px)!important;line-height:1.3!important;letter-spacing:0!important;max-width:950px;margin:12px auto 18px}
html:root:root body .hero .lead{font-size:clamp(18px,2vw,24px)!important;line-height:1.5!important;max-width:850px;margin-inline:auto}
html:root:root body .hero{padding-block:clamp(42px,6vw,72px) clamp(32px,4vw,56px)}
html:root:root body main .block{padding-block:clamp(30px,4vw,54px)}
html:root:root body main .card{line-height:1.72}
html:root:root body main .card p,html:root:root body main .question,html:root:root body main .option{font-size:clamp(16px,1.3vw,18px)!important;line-height:1.7}
html:root:root body main .card h2{font-size:clamp(23px,2.5vw,30px)!important;line-height:1.32!important}
html:root:root body main .card h3{font-size:clamp(20px,2vw,25px)!important;line-height:1.4!important}
html:root:root body main .card .eyebrow{font-size:13px!important;line-height:1.5!important;letter-spacing:.08em!important}
@media(max-width:700px){html:root:root body .hero .eyebrow{font-size:clamp(26px,7vw,36px)!important}html:root:root body .hero .lead{font-size:18px!important}html:root:root body .hero{padding-block:36px}html:root:root body main .card{padding:clamp(16px,4vw,22px)}}
@media print{html:root:root body .hero{padding-block:12px!important}html:root:root body .hero .eyebrow{font-size:23px!important}html:root:root body main .block{padding-block:12px!important}}
`;
  (document.head||document.documentElement).appendChild(style);
})();
(()=>{'use strict';function id(){const u=(location.pathname.match(/unit-(\d+)/)||[])[1],n=(document.body?.dataset?.lesson)||(location.pathname.match(/lesson-(\d+)/)||[])[1];if(!u||!n)return null;return `u${String(Number(u)).padStart(2,'0')}-l${String(Number(n)).padStart(2,'0')}`}function render(){const key=id(),map=window.KhaemenesAlgebra1LessonResources?.entries,rec=key&&map?.[key],main=document.getElementById('main');if(!rec||!main||document.body.dataset.algebra1EntryLocked==='true'||document.body.dataset.masteryLocked==='true'||((window.KHAE_UNIT01||[2,3,4].includes(Number(window.KhaemenesAlgebra1DedicatedGateConfig?.unit)))&&document.body.dataset.mode==='lesson'&&document.body.dataset.algebra1LessonRender!=='ready')||document.getElementById('a1LessonResourceBridge'))return;const host=main.querySelector('.block .wrap')||main;const s=document.createElement('section');s.id='a1LessonResourceBridge';s.className='block';s.innerHTML=`<div class="wrap"><article class="card full"><p class="eyebrow">Applied Connection · ${key}</p><h2>Connect this lesson to a real mathematical product</h2><p>${rec.application_prompt}</p><div class="nav">${rec.project?`<a class="btn primary" href="${rec.project}?from=${encodeURIComponent(key)}">Open Unit Project · ${rec.project_title}</a>`:''}${rec.lab?`<a class="btn" href="${rec.lab}">Open Related Local Lab</a>`:''}</div><details><summary>Choose a readiness pathway</summary><p><strong>Foundation:</strong> ${rec.pathways.Foundation}</p><p><strong>Core:</strong> ${rec.pathways.Core}</p><p><strong>Extended:</strong> ${rec.pathways.Extended}</p></details><p class="lead" style="font-size:.95rem">Games and video companions are intentionally not fabricated here. They can be attached later through the same lesson ID without changing the lesson or project paths.</p></article></div>`;main.appendChild(s)}function boot(){render();/* Unit-specific lesson engine owns #main; do not observe its mutations. */}document.addEventListener('khaemenes-algebra1-unit02-ready',render,{once:true});document.addEventListener('khaemenes-algebra1-unit03-ready',render,{once:true});document.addEventListener('khaemenes-algebra1-unit04-ready',render,{once:true});document.readyState==='loading'?document.addEventListener('DOMContentLoaded',boot,{once:true}):boot();})();
/* Shared Learn → Practice → Submit → Mastery → Review workflow. */
(()=>{
 const bridgeScript=document.currentScript;
 function load(){
  if(document.getElementById("algebra1WorkflowAdapterV1"))return;
  const s=document.createElement("script");s.id="algebra1WorkflowAdapterV1";s.src=new URL("algebra1-workflow-adapter-v1.js",bridgeScript?.src||location.href).href;s.async=false;document.head.appendChild(s);
 }
 document.readyState==="loading"?document.addEventListener("DOMContentLoaded",load,{once:true}):load();
})();
;(()=>{if(document.querySelector('script[data-khae-video-companion]'))return;const s=document.createElement('script');s.src=new URL('../../assets/video-companion-v1.js',document.currentScript?.src||location.href).href;s.dataset.khaeVideoCompanion='1';document.head.appendChild(s)})();

/* Optional Algebra I canonical games, vocabulary and printable evidence. */
;(()=>{
 const source=document.currentScript;
 if(!source?.src||document.getElementById("a1CanonicalLessonToolsLoader"))return;
 const script=document.createElement("script");
 script.id="a1CanonicalLessonToolsLoader";
 script.src=new URL("algebra1-lesson-companions-v1.js",source.src).href;
 script.onerror=()=>console.warn("Optional Algebra I lesson tools failed to load; course content is unaffected.");
 document.head.append(script);
})();

;(()=>{if(document.body?.dataset.canonicalAlgebraPilot==="true")return;const s=document.createElement("script");s.src=new URL("learning-tools-menu-v1.js",document.currentScript?.src||location.href).href;s.defer=true;document.head.append(s)})();

/* Visible recovery instead of an empty screen if the lesson bootstrap fails. */
;(()=>{if(!/\/algebra-1\/units\/unit-\d+\//.test(location.pathname))return;const check=()=>{const main=document.getElementById("main");if(!main||main.children.length||main.textContent.trim())return;const section=document.createElement("section");section.className="hero";section.innerHTML='<div class="wrap"><h1>Lesson could not open</h1><p class="lead">The lesson engine did not produce content. Refresh once, then use the course directory or report this page for repair. No assessment work has been graded by this message.</p><div class="nav"><a class="btn primary" href="../../../index.html#units">Return to Algebra I units</a><button class="btn" type="button" onclick="location.reload()">Retry this lesson</button></div></div>';main.appendChild(section)};if(document.readyState==="complete")setTimeout(check,2000);else window.addEventListener("load",()=>setTimeout(check,2000),{once:true})})();


/* Grade 9 Algebra I · mount the universal lesson-aware Learning Tools toolbar. */
;(()=>{
 if(document.body?.dataset.canonicalAlgebraPilot==="true"||document.getElementById("vnvClassToolsLessonLoader")||window.VNVClassToolsToolbar||document.querySelector('script[src*="vnv-class-tools-toolbar.js"]'))return;
 const script=document.createElement("script");
 script.id="vnvClassToolsLessonLoader";
 script.src="https://vervenveda.com/assets/vnv-class-tools-toolbar.js?v=1.5.0";
 script.defer=true;
 script.dataset.vnvClassTools="lesson-aware";
 script.onerror=()=>console.warn("Learning Tools toolbar unavailable; lesson content remains fully usable.");
 (document.head||document.documentElement).appendChild(script);
})();


/* Shared High School mathematics hardening layer. */
;(()=>{
 if(window.KhaemenesMathHardeningLoader||document.getElementById("khaeMathHardeningLoaderScript"))return;
 const s=document.createElement("script");
 s.id="khaeMathHardeningLoaderScript";
 s.src=new URL("../../assets/math-hardening-loader-v1.js",document.currentScript?.src||location.href).href;
 s.async=false;
 s.onerror=()=>console.warn("Shared mathematics hardening layer unavailable; existing course behavior remains active.");
 (document.head||document.documentElement).appendChild(s);
})();
