"use strict";
const CACHE="khae-career-v20-offline-20261130";
const SCOPE=new URL(self.registration.scope);
const two=n=>String(n).padStart(2,"0");
const LOCAL=["index.html","offline.html","register-sw.js","assets/career.css","assets/career.js","assets/assessment.js","lessons/index.html","portfolio/index.html","course-map.json",
 ...Array.from({length:13},(_,i)=>Array.from({length:5},(_,j)=>"lessons/week-"+two(i+1)+"/day-"+two(j+1)+".html")).flat(),
 ...Array.from({length:13},(_,i)=>"assessments/week-"+two(i+1)+".html"),
 ...Array.from({length:3},(_,i)=>"assessments/cumulative-"+two(i+1)+".html")];
const SHARED=["../../../assets/high-school-elective-landing-contract-v1.css","../../../assets/high-department-landing-shell-v1.js","../../../assets/high-school-elective-landing-features-v1.js"];
const url=p=>new URL(p,SCOPE).href;
const allowed=new Set([...LOCAL,...SHARED].map(url));
function canonical(request){
 const u=new URL(request.url);
 if(u.origin!==SCOPE.origin)return null;
 if(u.pathname.startsWith(SCOPE.pathname)&&u.pathname.endsWith("/"))u.pathname+="index.html";
 u.search="";u.hash="";
 return allowed.has(u.href)?u.href:null;
}
self.addEventListener("install",event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 try{await cache.addAll([...allowed].map(href=>new Request(href,{cache:"reload",credentials:"same-origin"})))}
 catch(error){await caches.delete(CACHE);throw error}
})()));
self.addEventListener("activate",event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith("khae-career-")&&key!==CACHE)await caches.delete(key);
 await self.clients.claim();
})()));
self.addEventListener("fetch",event=>{
 const request=event.request;
 if(request.method!=="GET")return;
 const u=new URL(request.url),key=canonical(request);
 const inCourse=u.origin===SCOPE.origin&&u.pathname.startsWith(SCOPE.pathname);
 if(!key&&!(inCourse&&request.mode==="navigate"))return;
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  if(key){const hit=await cache.match(key);if(hit)return hit}
  try{
   const response=await fetch(request);
   if(key&&response.ok&&!response.redirected&&response.type!=="opaque"){
    try{await cache.put(key,response.clone())}catch{}
   }
   return response;
  }catch(error){
   if(request.mode==="navigate"&&inCourse){
    const fallback=await cache.match(url("offline.html"));
    if(fallback){const html=await fallback.text();return new Response(html.replace("<head>","<head><base href=\""+SCOPE.href+"\">"),{status:200,headers:{"content-type":"text/html; charset=utf-8","cache-control":"no-store"}})}
   }
   throw error;
  }
 })());
});
self.addEventListener("message",event=>{
 if(event.data?.type!=="CAREER_OFFLINE_STATUS"||!event.ports[0])return;
 event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  const present=await Promise.all([...allowed].map(key=>cache.match(key).then(Boolean)));
  event.ports[0].postMessage({version:CACHE,ready:present.every(Boolean),cached:present.filter(Boolean).length,total:allowed.size});
 })());
});
