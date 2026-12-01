import {admission,validateMap,unitStates} from "./prealgebra-index2-contract.mjs";
const $=id=>document.getElementById(id);
const make=(tag,text,cls)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e};
const action=(text,href)=>{const a=make("a",text,"action");a.href=href;return a};
const contract=()=>window.KhaemenesCourseEntryContract;
let map,maps,lastSignature=null;
function read(key,profile){return profile?contract()?.readJSON(key,null,profile):null}
function show(){
 const profile=contract()?.readAcademyProfile?.()||null;
 const p=read("khaemenes-naib-readiness-profile-v1",profile),exit=read("khaemenes-prealgebra-unit00-exit-v1",profile);
 const weeks=Array.from({length:6},(_,i)=>read("khaemenes-prealgebra-unit00-week"+String(i+1).padStart(2,"0")+"-v1",profile));
 const route=admission(profile,p,exit,weeks),ready=route==="ready";
 const states=unitStates(map,maps,k=>read(k,profile),ready);
 const signature=JSON.stringify([profile?.learnerId,profile?.name,route,states]);
 if(signature===lastSignature)return;
 lastSignature=signature;
 $("learnerStatus").textContent=profile?"Selected Academy learner: "+profile.name:"No Academy learner selected.";
 const routes={learner:["Select your Academy learner","https://vervenveda.com/Khaemenes_Academy.github.io/student/","Learner Profile"],diagnostic:["Complete the readiness gateway.","diagnostic/","Begin Readiness Assessment"],corrections:["Complete the required diagnostic reasoning corrections.","diagnostic/","Open Readiness Corrections"],unit0:["Your six-week preparatory pathway is assigned.","units/unit-00/","Continue Unit 0"],"exit-review":["Existing Unit 0 exit evidence is preserved. Verify all six weeks of practice and quiz mastery and a qualifying exit attempt.","units/unit-00/assessment/exit-mastery.html","Review Unit 0 Exit Evidence"],ready:["Readiness verified. Continue your official course.","#units","Open Official Course"]};
 const [message,href,label]=routes[route];$("routeStatus").textContent=message;$("routeAction").replaceChildren(action(label,href));
 $("unitList").replaceChildren();
 for(const u of states){const d=make("details",null,"unit");const summary=make("summary","Unit "+String(u.number).padStart(2,"0")+" · "+u.title+" · "+u.weeks+" week"+(u.weeks===1?"":"s"));d.append(summary);const body=make("div",null,"unit-body");body.append(make("p",u.mastered?"Recorded mastery":u.open?"Available / reviewable":"Locked — prerequisite evidence required","notice"));if(u.open)body.append(action("Unit Overview","units/unit-"+String(u.number).padStart(2,"0")+"/"));
 for(const l of u.lessons){const row=make("div",null,"lesson-row");row.append(make("span",l.title+(l.score>=0?" · Recorded best "+l.score+"%":"")));row.append(l.accessible?action(l.score>=80?"Review Lesson":"Open Lesson",l.path):make("span","Locked","locked"));body.append(row)}
 if(u.assessmentOpen)body.append(action("Unit Mastery Check",u.assessmentPath));else body.append(make("p","Unit mastery check opens after all lesson assignments reach 80%."));
 d.append(body);$("unitList").append(d)}
 $("continueAction").replaceChildren();if(ready){const next=states.flatMap(u=>u.lessons).find(l=>l.accessible&&l.score<80);const assessment=states.find(u=>u.assessmentOpen&&!u.mastered);const candidate=states.find(u=>u.open&&!u.mastered);if(candidate&&assessment?.number===candidate.number)$("continueAction").append(action("Continue Unit Mastery",assessment.assessmentPath));else if(next)$("continueAction").append(action("Continue Learning",next.path));}
 $("officialAssessments").hidden=!ready;
 $("engineStatus").textContent="Canonical bootstrap mounted · 13 unit maps · 97 lessons · read-only preview. Weekly pacing and assessment gates remain under audit.";
}
async function boot(){try{
 const engine=window.KhaemenesMathEngine;if(!engine)throw Error("Canonical Mathematics bootstrap unavailable");
 const mounted=engine.mount({level:"high-school",courseId:"math-prealgebra",evidenceMode:"course-navigation",masteryAuthority:"existing-course-runtime"});
 if(!mounted.ok||engine.audit().roots!==1)throw Error("Canonical engine ownership failed");
 if(!contract()?.readAcademyProfile)throw Error("Academy learner contract unavailable");
 const get=async path=>{const r=await fetch(path,{cache:"no-store"});if(!r.ok)throw Error(path+" HTTP "+r.status);return r.json()};
 map=await get("course-map-v2.json");if(map.units?.length!==13||map.units.some((u,i)=>u.path!=="units/unit-"+String(i+1).padStart(2,"0")+"/"))throw Error("Unexpected course topology");
 maps=await Promise.all(map.units.map(u=>get(u.path+"unit-map.json")));
 if(!validateMap(map,maps))throw Error("Curriculum map validation failed");
 show();window.addEventListener("pageshow",show);window.addEventListener("storage",e=>{if(e.key===null||/^khaemenes_(active_learner|family_registry)|^khaemenes-(naib|prealgebra)-/.test(e.key))show()});window.addEventListener("focus",show);
}catch(e){$("engineStatus").textContent="Preview unavailable: "+e.message+". No progress was modified.";console.error(e)}}
boot();
