// High School student-facing learner toolbar coverage audit (read-only).
import fs from "node:fs";
import path from "node:path";
import {isStudentFacing,toolbarStatus} from "./student-toolbar-policy.mjs";

const root=process.cwd(),records=[];
function walk(dir){
  for(const item of fs.readdirSync(dir,{withFileTypes:true})){
    if(item.name===".git"||item.name==="node_modules")continue;
    const p=path.join(dir,item.name);
    if(item.isDirectory()){walk(p);continue}
    if(!item.name.endsWith(".html"))continue;
    const rel=path.relative(root,p).replaceAll(path.sep,"/");
    const html=fs.readFileSync(p,"utf8");
    const studentFacing=isStudentFacing(rel,html);
    records.push({page:rel,course:rel.split("/").slice(0,3).join("/"),studentFacing,status:studentFacing?toolbarStatus(html,rel):"excluded"});
  }
}
// Guard exact exceptional surfaces against accidental reclassification.
const inspectionPaths=Array.from({length:6},(_,i)=>"courses/mathematics/algebra-1/units/unit-01/inspection/lesson-0"+(i+1)+"-blueprint.html");
for(const file of inspectionPaths){
  if(!fs.existsSync(file))continue; // removal of a retired specimen is permitted
  const html=fs.readFileSync(file,"utf8");
  if(isStudentFacing(file,html))throw new Error("Inspection boundary changed: "+file);
  if(!isStudentFacing(file,html.replace("Blueprint inspection only","Active lesson")))throw new Error("Inspection exclusion must not hide an active lesson: "+file);
}
const alias="courses/electives/fine-arts-visual-studio/index.html";
if(fs.existsSync(alias)){
  const html=fs.readFileSync(alias,"utf8");
  if(isStudentFacing(alias,html)||!isStudentFacing(alias,html.replace('http-equiv="refresh"','data-disabled-refresh="true"')))throw new Error("Fine Arts redirect boundary changed");
  for(const dest of ["courses/electives/art-101/index.html","courses/electives/art-201/index.html"]){
    const src=fs.readFileSync(dest,"utf8");
    if(!isStudentFacing(dest,src)||toolbarStatus(src,dest)==="uncovered")throw new Error("Art destination must retain toolbar coverage: "+dest);
  }
}
const offline="courses/electives/career-professional-studies/offline.html";
if(fs.existsSync(offline)){
  const html=fs.readFileSync(offline,"utf8");
  if(isStudentFacing(offline,html)||!isStudentFacing(offline,html.replace("Career Studies · Offline","Career Studies · Course")))throw new Error("Offline recovery boundary changed");
  for(const dest of ["lessons/index.html","portfolio/index.html","index.html"]){
    const file=path.posix.join(path.posix.dirname(offline),dest),src=fs.readFileSync(file,"utf8");
    if(!isStudentFacing(file,src)||toolbarStatus(src,file)==="uncovered")throw new Error("Offline recovery destination must retain toolbar coverage: "+file);
  }
}
walk(root);

const totals={direct:0,shared:0,uncovered:0,excluded:0};
for(const item of records)totals[item.status]=(totals[item.status]||0)+1;
const student=records.filter(x=>x.studentFacing);
const gaps=student.filter(x=>x.status==="uncovered");
const byCourse={};
for(const p of gaps)(byCourse[p.course]??=[]).push(p.page);

const report={
  totalHtml:records.length,
  studentFacingTotal:student.length,
  excludedNonStudent:totals.excluded,
  totals:{direct:totals.direct,shared:totals.shared,uncovered:totals.uncovered},
  uncoveredByCourse:Object.fromEntries(Object.entries(byCourse).sort((a,b)=>b[1].length-a[1].length).map(([key,paths])=>[key,{count:paths.length,samples:paths.slice(0,12)}])),
  uncoveredStudentFacingPages:gaps.map(x=>x.page)
};
fs.mkdirSync("reports",{recursive:true});
fs.writeFileSync("reports/student-toolbar-coverage.json",JSON.stringify(report,null,2)+"\n");
console.log(JSON.stringify({
  totalHtml:report.totalHtml,
  studentFacingTotal:report.studentFacingTotal,
  excludedNonStudent:report.excludedNonStudent,
  totals:report.totals,
  uncoveredCourses:Object.keys(byCourse).length,
  largestGaps:Object.entries(report.uncoveredByCourse).slice(0,16).map(([course,v])=>({course,count:v.count}))
},null,2));
if(process.env.REQUIRE_FULL_TOOLBAR_COVERAGE==="1"&&gaps.length){
  console.error("FAIL: "+gaps.length+" student-facing High School page(s) lack the canonical learner rail.");
  process.exitCode=1;
}else if(!gaps.length){
  console.log("PASS: every classified student-facing High School HTML page has a direct or shared learner rail path.");
}
