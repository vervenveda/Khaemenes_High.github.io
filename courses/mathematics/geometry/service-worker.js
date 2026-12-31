"use strict";
// Applied Mission Studio v1.7.0 · compact pop-out evidence recovery.
const CACHE="khaemenes-geometry-v22-engine-pilot-parity-20261231";
const CACHE_PREFIX="khaemenes-geometry-";
const CORE=["../../shared/course-entry-contract.js","../../shared/learner-scope-v1.js",
 "../assets/math-course-shell-v1.js","../assets/math-learning-tools-v2.js","../assets/math-progress-contract-v1.js","../assets/math-compatibility-v1.js","./course-map-v2.json",
 "../assets/applied-mission-studio-v1.js",
 "../../shared/course-entry-contract.js","../../shared/math-entry-gate.js",
 "./","./index.html","./offline.html","./assets/styles.css","./assets/app.js","./assets/question-bank.js","./assets/diagnostic-bank-v2.js","./assets/assessment-engine.js","./assets/lesson-tools.js","./assets/lesson-tools.js?v=20261130-geometry-pilot","./assets/geometry-math-lesson-v2-adapter.js?v=2.3.0","./assets/geometry-workflow-adapter-v1.js","./assets/geometry-dark-dashboard-v1.css","../assets/course-lesson-workflow-v1.js","../assets/course-lesson-workflow-v1.css","../assets/math-dashboard-parity-v1.css","../assets/math-student-journey-v1.js","../assets/math-student-journey-v1.css","./video-map.json","../assets/video-companion-v1.js","./assets/unit-progress.js","./course-data.js","./course-map.json","./manifest.webmanifest","./diagnostic/","./assessments/",
 "./assets/geometry-archaemenes-upgrade.js","./assets/strict-course-progression.js","./assets/unit-index-gates.js","./assets/unit-mastery-source-v2.js","./assets/unit-mastery-source-v3.js","./assets/unit-assessment-engine-v3.js",
 "./assets/original-resources/index.json","./assets/original-resources/cpctc-proof-flow-map.svg","./assets/original-resources/circle-equation-coordinate-map.svg","./assets/original-resources/pyramid-cone-volume-map.svg","./assets/original-resources/sphere-surface-volume-map.svg",
 "./assessments/index.html","./assessments/administration-guide.html","./assessments/assessment-map.json","./assessments/weekly-mastery.html","./assessments/midterm.html","./assessments/final.html",
 "./assessments/assets/exam-depth-v2.js","./assessments/assets/weekly-mastery-engine-v2.js",
 "./assessments/assets/weekly-mastery-v2-01-03.js","./assessments/assets/weekly-mastery-v2-04-06.js","./assessments/assets/weekly-mastery-v2-07-09.js","./assessments/assets/weekly-mastery-v2-10-12.js","./assessments/assets/weekly-mastery-v2-13-15.js","./assessments/assets/weekly-mastery-v2-16-18.js","./assessments/assets/weekly-mastery-v2-19-21.js","./assessments/assets/weekly-mastery-v2-22-24.js","./assessments/assets/weekly-mastery-v2-25-27.js","./assessments/assets/weekly-mastery-v2-28-30.js","./assessments/assets/weekly-mastery-v2-31-33.js","./assessments/assets/weekly-mastery-v2-34-36.js",
 "./records/course-completion-certificate.html","./records/record-engine-v2.js",
 "./units/unit-01/index.html","./units/unit-01/assessment/mastery-check.html","./units/unit-02/index.html","./units/unit-02/assessment/mastery-check.html","./units/unit-03/index.html","./units/unit-03/assessment/mastery-check.html","./units/unit-04/index.html","./units/unit-04/assessment/mastery-check.html","./units/unit-05/index.html","./units/unit-05/assessment/mastery-check.html","./units/unit-06/index.html","./units/unit-06/assessment/mastery-check.html","./units/unit-07/index.html","./units/unit-07/assessment/mastery-check.html","./units/unit-08/index.html","./units/unit-08/assessment/mastery-check.html","./units/unit-09/index.html","./units/unit-09/assessment/mastery-check.html","./units/unit-10/index.html","./units/unit-10/assessment/mastery-check.html","./units/unit-11/index.html","./units/unit-11/assessment/mastery-check.html","./units/unit-12/index.html","./units/unit-12/assessment/mastery-check.html","./units/unit-13/index.html","./units/unit-13/assessment/mastery-check.html",

 "./units/unit-01/lessons/u01-l01.html",
 "./units/unit-01/lessons/u01-l02.html",
 "./units/unit-01/lessons/u01-l03.html",
 "./units/unit-01/lessons/u01-l04.html",
 "./units/unit-01/lessons/u01-l05.html",
 "./units/unit-01/lessons/u01-l06.html",
 "./units/unit-02/lessons/u02-l01.html",
 "./units/unit-02/lessons/u02-l02.html",
 "./units/unit-02/lessons/u02-l03.html",
 "./units/unit-02/lessons/u02-l04.html",
 "./units/unit-02/lessons/u02-l05.html",
 "./units/unit-02/lessons/u02-l06.html",
 "./units/unit-02/lessons/u02-l07.html",
 "./units/unit-03/lessons/u03-l01.html",
 "./units/unit-03/lessons/u03-l02.html",
 "./units/unit-03/lessons/u03-l03.html",
 "./units/unit-03/lessons/u03-l04.html",
 "./units/unit-03/lessons/u03-l05.html",
 "./units/unit-03/lessons/u03-l06.html",
 "./units/unit-03/lessons/u03-l07.html",
 "./units/unit-04/lessons/u04-l01.html",
 "./units/unit-04/lessons/u04-l02.html",
 "./units/unit-04/lessons/u04-l03.html",
 "./units/unit-04/lessons/u04-l04.html",
 "./units/unit-04/lessons/u04-l05.html",
 "./units/unit-04/lessons/u04-l06.html",
 "./units/unit-05/lessons/u05-l01.html",
 "./units/unit-05/lessons/u05-l02.html",
 "./units/unit-05/lessons/u05-l03.html",
 "./units/unit-05/lessons/u05-l04.html",
 "./units/unit-05/lessons/u05-l05.html",
 "./units/unit-05/lessons/u05-l06.html",
 "./units/unit-05/lessons/u05-l07.html",
 "./units/unit-06/lessons/u06-l01.html",
 "./units/unit-06/lessons/u06-l02.html",
 "./units/unit-06/lessons/u06-l03.html",
 "./units/unit-06/lessons/u06-l04.html",
 "./units/unit-06/lessons/u06-l05.html",
 "./units/unit-06/lessons/u06-l06.html",
 "./units/unit-06/lessons/u06-l07.html",
 "./units/unit-06/lessons/u06-l08.html",
 "./units/unit-07/lessons/u07-l01.html",
 "./units/unit-07/lessons/u07-l02.html",
 "./units/unit-07/lessons/u07-l03.html",
 "./units/unit-07/lessons/u07-l04.html",
 "./units/unit-07/lessons/u07-l05.html",
 "./units/unit-07/lessons/u07-l06.html",
 "./units/unit-07/lessons/u07-l07.html",
 "./units/unit-08/lessons/u08-l01.html",
 "./units/unit-08/lessons/u08-l02.html",
 "./units/unit-08/lessons/u08-l03.html",
 "./units/unit-08/lessons/u08-l04.html",
 "./units/unit-08/lessons/u08-l05.html",
 "./units/unit-08/lessons/u08-l06.html",
 "./units/unit-08/lessons/u08-l07.html",
 "./units/unit-08/lessons/u08-l08.html",
 "./units/unit-09/lessons/u09-l01.html",
 "./units/unit-09/lessons/u09-l02.html",
 "./units/unit-09/lessons/u09-l03.html",
 "./units/unit-09/lessons/u09-l04.html",
 "./units/unit-09/lessons/u09-l05.html",
 "./units/unit-09/lessons/u09-l06.html",
 "./units/unit-09/lessons/u09-l07.html",
 "./units/unit-10/lessons/u10-l01.html",
 "./units/unit-10/lessons/u10-l02.html",
 "./units/unit-10/lessons/u10-l03.html",
 "./units/unit-10/lessons/u10-l04.html",
 "./units/unit-10/lessons/u10-l05.html",
 "./units/unit-10/lessons/u10-l06.html",
 "./units/unit-10/lessons/u10-l07.html",
 "./units/unit-11/lessons/u11-l01.html",
 "./units/unit-11/lessons/u11-l02.html",
 "./units/unit-11/lessons/u11-l03.html",
 "./units/unit-11/lessons/u11-l04.html",
 "./units/unit-11/lessons/u11-l05.html",
 "./units/unit-11/lessons/u11-l06.html",
 "./units/unit-11/lessons/u11-l07.html",
 "./units/unit-12/lessons/u12-l01.html",
 "./units/unit-12/lessons/u12-l02.html",
 "./units/unit-12/lessons/u12-l03.html",
 "./units/unit-12/lessons/u12-l04.html",
 "./units/unit-12/lessons/u12-l05.html",
 "./units/unit-12/lessons/u12-l06.html",
 "./units/unit-12/lessons/u12-l07.html",
 "./units/unit-13/lessons/u13-l01.html",
 "./units/unit-13/lessons/u13-l02.html",
 "./units/unit-13/lessons/u13-l03.html",
 "./units/unit-13/lessons/u13-l04.html",
 "./units/unit-13/lessons/u13-l05.html",
 "./units/unit-13/lessons/u13-l06.html",
 "./units/unit-01/practice/core.html",
 "./units/unit-01/practice/extended.html",
 "./units/unit-01/practice/foundation.html",
 "./units/unit-02/practice/core.html",
 "./units/unit-02/practice/extended.html",
 "./units/unit-02/practice/foundation.html",
 "./units/unit-03/practice/core.html",
 "./units/unit-03/practice/extended.html",
 "./units/unit-03/practice/foundation.html",
 "./units/unit-04/practice/core.html",
 "./units/unit-04/practice/extended.html",
 "./units/unit-04/practice/foundation.html",
 "./units/unit-05/practice/core.html",
 "./units/unit-05/practice/extended.html",
 "./units/unit-05/practice/foundation.html",
 "./units/unit-06/practice/core.html",
 "./units/unit-06/practice/extended.html",
 "./units/unit-06/practice/foundation.html",
 "./units/unit-07/practice/core.html",
 "./units/unit-07/practice/extended.html",
 "./units/unit-07/practice/foundation.html",
 "./units/unit-08/practice/core.html",
 "./units/unit-08/practice/extended.html",
 "./units/unit-08/practice/foundation.html",
 "./units/unit-09/practice/core.html",
 "./units/unit-09/practice/extended.html",
 "./units/unit-09/practice/foundation.html",
 "./units/unit-10/practice/core.html",
 "./units/unit-10/practice/extended.html",
 "./units/unit-10/practice/foundation.html",
 "./units/unit-11/practice/core.html",
 "./units/unit-11/practice/extended.html",
 "./units/unit-11/practice/foundation.html",
 "./units/unit-12/practice/core.html",
 "./units/unit-12/practice/extended.html",
 "./units/unit-12/practice/foundation.html",
 "./units/unit-13/practice/core.html",
 "./units/unit-13/practice/extended.html",
 "./units/unit-13/practice/foundation.html",
 "./units/unit-01/projects/01-project.html",
 "./units/unit-02/projects/02-project.html",
 "./units/unit-03/projects/03-project.html",
 "./units/unit-04/projects/04-project.html",
 "./units/unit-05/projects/05-project.html",
 "./units/unit-06/projects/06-project.html",
 "./units/unit-07/projects/07-project.html",
 "./units/unit-08/projects/08-project.html",
 "./units/unit-09/projects/09-project.html",
 "./units/unit-10/projects/10-project.html",
 "./units/unit-11/projects/11-project.html",
 "./units/unit-12/projects/12-project.html",
 "./units/unit-13/projects/13-project.html",];
const NEVER_CACHE=/(?:^|\/)(?:teacher|teacher-keys)(?:\/|$)/i;
function shouldNeverCache(url){return NEVER_CACHE.test(url.pathname)}


const VIDEO_FILES=["../assets/video-library/transversal-angles-khan.json","../assets/video-library/slope-formula.json","../assets/video-library/scale-drawings-khan.json","../assets/video-library/pythagorean-mathantics.json","../assets/video-library/area-mathantics.json","../assets/video-library/surface-area-nets-khan.json","../assets/video-library/geometry-two-column-proof-khan.json","../assets/video-library/geometric-transformations-organic.json","../assets/video-library/right-triangle-trig-organic.json","../assets/video-library/circles-geometry-organic.json","../assets/video-library/triangular-prism-volume-organic.json","../assets/video-library/angle-bisector-construction-khan.json","../assets/video-library/triangle-congruence-organic.json","../assets/video-library/similar-triangles-organic.json","../assets/video-library/circle-tangent-secant-organic.json","../assets/video-library/circle-tangent-angle-theorems-organic.json","../assets/video-library/triangle-centers-organic.json","../assets/video-library/circle-central-inscribed-overview-organic.json","../assets/video-library/circle-power-theorems-organic.json","../assets/video-library/solid-cross-sections-emath.json","../assets/video-library/hl-postulate-organic.json","../assets/video-library/circle-standard-equation-khan.json","../assets/video-library/volume-pyramid-organic.json","../assets/video-library/volume-cone-organic.json","../assets/video-library/volume-sphere-organic.json","../assets/video-library/cpctc-proofs-organic.json","../assets/video-library/3d-volume-scaling-khan.json"];

const MISSION_OFFLINE_RELEASE="ams-v1.7.0-recovery-popout-r1-20261015";
const MISSION_CRITICAL=["./","./index.html","./offline.html","../assets/applied-mission-studio-v1.js","./units/unit-01/projects/01-project.html","./units/unit-02/projects/02-project.html","./units/unit-03/projects/03-project.html","./units/unit-04/projects/04-project.html","./units/unit-05/projects/05-project.html","./units/unit-06/projects/06-project.html","./units/unit-07/projects/07-project.html","./units/unit-08/projects/08-project.html","./units/unit-09/projects/09-project.html","./units/unit-10/projects/10-project.html","./units/unit-11/projects/11-project.html","./units/unit-12/projects/12-project.html","./units/unit-13/projects/13-project.html"];
async function installMissionCritical(){
  const cache=await caches.open(CACHE);
  try{await cache.addAll(MISSION_CRITICAL.map(file=>new Request(file,{cache:"reload"})))}
  catch(error){await caches.delete(CACHE);throw error}
}
self.addEventListener("install",event=>{event.waitUntil((async()=>{await installMissionCritical();const cache=await caches.open(CACHE),extras=[...new Set([...CORE,...VIDEO_FILES])].filter(file=>!MISSION_CRITICAL.includes(file));await Promise.allSettled(extras.map(file=>cache.add(new Request(file,{cache:"reload"}))));await self.skipWaiting()})())});
async function purgeSensitiveCacheEntries(){const cache=await caches.open(CACHE);const requests=await cache.keys();await Promise.all(requests.filter(request=>shouldNeverCache(new URL(request.url))).map(request=>cache.delete(request)))}
self.addEventListener("activate",event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith(CACHE_PREFIX)&&key!==CACHE).map(key=>caches.delete(key)))).then(purgeSensitiveCacheEntries).then(()=>self.clients.claim()))});
function mutableRuntimeRequest(request,url){
 const path=url.pathname.toLowerCase();
 return request.destination==="script"||
   request.destination==="style"||
   path.endsWith(".json")||
   path.includes("/courses/shared/")||
   path.includes("/courses/mathematics/assets/")||
   path.endsWith("/assets/vnv-dual-ticker-v1.js");
}
async function networkFirst(request){
 try{
   const response=await fetch(new Request(request,{cache:"no-store"}));
   if(response?.ok){
     const copy=response.clone();
     const cache=await caches.open(CACHE);
     await cache.put(request,copy);
   }
   return response;
 }catch(error){
   const cached=await matchReleaseCache(request);
   if(cached)return cached;
   throw error;
 }
}
self.addEventListener("fetch",event=>{
 if(event.request.method!=="GET")return;
 const url=new URL(event.request.url); if(url.origin!==location.origin)return;
 if(shouldNeverCache(url)){
   event.respondWith(fetch(event.request,{cache:"no-store"}));
   return;
 }
 if(event.request.mode==="navigate"){
   event.respondWith(networkFirst(event.request).catch(()=>matchReleaseCache("./index.html").then(hit=>hit||matchReleaseCache("./offline.html"))));
   return;
 }
 if(mutableRuntimeRequest(event.request,url)){
   event.respondWith(networkFirst(event.request));
   return;
 }
 event.respondWith(matchReleaseCache(event.request).then(hit=>{
   if(hit)return hit;
   return networkFirst(event.request).catch(()=>matchReleaseCache("./offline.html"));
 }));
});

function matchReleaseCache(request){return caches.open(CACHE).then(cache=>cache.match(request));}

