"use strict";
(() => {
  const MARKER="/courses/science/integrated-science-9/";
  const path=window.location.pathname,at=path.indexOf(MARKER);
  const courseBase=at>=0?path.slice(0,at+MARKER.length):new URL("../../",window.location.href).pathname;
  const url=relative=>courseBase+relative;
  const contract=window.KhaemenesCourseEntryContract,profile=contract?.readAcademyProfile?.();
  const id=profile?.learnerId, stable=()=>!!id&&contract.readAcademyProfile()?.learnerId===id&&contract.identityRaw()===JSON.stringify(id);
  const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}};
  const scoped=(key,fallback)=>stable()?read(contract.scopedKey(key,profile),fallback):fallback;
  const destination=(title,message,route,label)=>({allow:false,title,message,destination:url(route),label});
  function decision(){
    if(!stable())return {allow:false,title:"Select an Academy learner",message:"Reopen the Science 9 entrance from the active Student Profile.",destination:"https://vervenveda.com/Khaemenes_High.github.io/grades/grade-09/student-profile/",label:"Student Profile"};
    const u=read("kh_sci9_u01_learner_v2:"+encodeURIComponent(id)+":khaemenes_science_u01_v1",{});
    if(Array.isArray(u.completedPages)&&u.completedPages.length||u.helicopter?.complete||u.dataset?.complete||u.design?.submitted||u.reflection?.complete||u.quiz?.attempts>0||u.assessment?.attempts>0||u.verification?.reviewedAt)return {allow:true,source:"existing_unit_progress",pathway:"existing",message:"Existing Academy Unit 01 progress remains accessible."};
    const foundation=scoped("khaemenes_science_foundations_v1",{})?.readiness;
    if(foundation?.route==="advance"&&foundation?.status==="mastered")return {allow:true,source:"science_foundations",pathway:"supported_42_week",message:"Science Foundations mastery recorded."};
    const history=scoped("khaemenes_naib_readiness_science9_v1",[]),diagnostic=contract.latest(history);
    if(contract.isReady(history,["Scientific practices","Measurement","Data and evidence"],"integrated-science-9"))return {allow:true,source:"readiness_gateway",pathway:"core_36_week",message:"Science 9 readiness gateway cleared."};
    if(diagnostic?.route==="unit_0_refresher")return destination("Science Foundations comes first","Complete the supported Science Foundations pathway and mastery gateway.","foundations/","Open Science Foundations");
    if(foundation&&foundation.route!=="advance")return destination("Finish the Foundations mastery gateway","Complete targeted corrections or reassessment.","foundations/mastery-assessment.html","Return to Mastery Gateway");
    return destination("Begin with the Science 9 Readiness Gateway","Complete the readiness diagnostic for the active Academy learner.","diagnostic/readiness-diagnostic.html","Take Readiness Diagnostic");
  }
  window.KhaemenesScience9Unit01Entry=Object.freeze({decision,allowed:()=>decision().allow});
  function mountGate(d){
    if(document.querySelector(".readiness-gate"))return;
    document.documentElement.dataset.readinessGate="locked";
    const style=document.createElement("style");
    style.id="unit01EntryGateStyles";
    style.textContent=`body.readiness-locked{overflow:hidden}.readiness-gate{position:fixed;inset:0;z-index:99999;display:grid;place-items:center;padding:22px;background:rgba(4,12,18,.96);backdrop-filter:blur(12px)}.readiness-gate-card{width:min(720px,100%);padding:30px;border:1px solid rgba(255,255,255,.24);border-radius:11px;background:#07131d;color:#f4f7f8;box-shadow:0 24px 70px rgba(0,0,0,.45);text-align:center}.readiness-gate-card h1{color:#fff;font-size:clamp(32px,5vw,50px)}.readiness-gate-card p{max-width:620px;margin-inline:auto;line-height:1.75}.readiness-gate-actions{display:flex;justify-content:center;flex-wrap:wrap;gap:11px;margin-top:22px}.readiness-gate-actions a{min-height:46px;display:inline-flex;align-items:center;justify-content:center;padding:10px 16px;border:1px solid #8aa0ad;border-radius:7px;color:#fff;text-decoration:none}.readiness-gate-actions a.primary{background:#355f78;border-color:#6f99ae}.readiness-gate-note{font-size:.9rem;opacity:.8}`;
    document.head.append(style);
    document.body.classList.add("readiness-locked");
    const gate=document.createElement("div");
    gate.className="readiness-gate";
    gate.setAttribute("role","dialog");
    gate.setAttribute("aria-modal","true");
    gate.setAttribute("aria-labelledby","readinessGateTitle");
    gate.innerHTML=`<section class="readiness-gate-card"><p class="eyebrow">NAIB · Science 9 Entry Check</p><h1 id="readinessGateTitle">${d.title}</h1><p>${d.message}</p><p class="readiness-gate-note">This gateway supports placement and does not erase prior course-completion records or legitimate Unit 01 progress.</p><div class="readiness-gate-actions"><a class="primary" href="${d.destination}">Open Recommended Path</a><a href="${url("")}">Science 9 Home</a></div></section>`;
    document.body.append(gate);
    if(stable()&&window.KhaemenesScienceU01Scope){const recovery=document.createElement("button");recovery.type="button";recovery.textContent="Export historical evidence for review";recovery.onclick=()=>window.KhaemenesScienceU01Scope.recoverLegacy();gate.querySelector(".readiness-gate-actions").append(recovery);}
    gate.querySelector("a")?.focus();
  }

  function run(){
    const d=decision();
    window.KhaemenesScience9EntryDecision=d;
    if(d.allow){document.documentElement.dataset.readinessGate="open";return;}
    mountGate(d);
  }

  if(path.endsWith("/entry.html"))return;
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",run,{once:true});
  else run();
})();