import path from "node:path";

// One pre-existing explicitly wired clean-shell pilot. Legacy native-loader
// layouts are not clean-shell acceptance or authorization of a full rollout.
export const ALGEBRA2_PILOT="units/unit-01/lessons/u01-l01.html";
const adapter="algebra2-math-lesson-v2-adapter.js";
const native="assets/lesson-tools.js";
const cleanMarker=/\bdata-clean-math-shell\s*=\s*["']true["']/gi;
export function validateAlgebra2Lesson(rel,html,version){
 const issues=[];
 const scripts=[...html.matchAll(/<script\b[^>]*\bsrc\s*=\s*["']([^"']+)["'][^>]*>/gi)].map(m=>m[1]);
 const resolve=src=>path.posix.normalize(path.posix.join(path.posix.dirname(rel),src.split(/[?#]/)[0]));
 const refs=scripts.filter(src=>src.includes(adapter));
 const isPilot=rel===ALGEBRA2_PILOT;
 const check=(ok,message)=>{if(!ok)issues.push(rel+": "+message)};
 const route=rel.match(/^units\/unit-(0[1-9]|1[0-3])\/lessons\/(u\d{2}-l\d{2})\.html$/);
 const ids=[...html.matchAll(/(?:\bdata-lesson-id\s*=|document\.body\.dataset\.lessonId\s*=)\s*["'](u\d{2}-l\d{2})["']/g)].map(m=>m[1]);
 check(route&&route[2].startsWith("u"+route[1]+"-")&&ids.length>0&&ids.every(id=>id===route[2]),"route and declared lesson ID must match the native loader guard");
 check(scripts.filter(src=>resolve(src)===native).length===1,"requires exactly one native lesson-tools.js");
 check(scripts.filter(src=>resolve(src)==="../../shared/course-entry-contract.js").length===1,"requires exactly one Academy course-entry contract");
 check([...html.matchAll(cleanMarker)].length===(isPilot?1:0),"clean-shell marker outside the explicit pilot contract or missing from pilot");
 check(refs.length===(isPilot?1:0),"explicit Algebra II adapter must remain limited to the existing pilot");
 if(isPilot)check(refs.length===1&&resolve(refs[0])==="assets/"+adapter&&refs[0].endsWith("?v="+version),"pilot adapter must target the canonical asset and exact engine version");
 return issues;
}
export function validateAlgebra2Runtime(loader,worker,version){
 const token=adapter+"?v="+version;
 const issues=[];
 if(!loader.includes('new URL("'+token+'",adapterSource)'))issues.push("Algebra II native loader has stale or missing adapter token");
 for(const key of ["./assets/"+token,"./assets/lesson-tools.js?v=20261130-clean","./assets/algebra2-unit01-depth-companion-v1.js?v=20261130-clean","./"+ALGEBRA2_PILOT]){
  if(!worker.includes('"'+key+'"'))issues.push("Algebra II release cache missing "+key);
 }
 return issues;
}
