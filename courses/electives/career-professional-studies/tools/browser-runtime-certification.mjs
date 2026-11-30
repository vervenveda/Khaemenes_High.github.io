#!/usr/bin/env node
import {createServer} from "node:http";
import {readFile,stat} from "node:fs/promises";
import {extname,join,normalize} from "node:path";
import {chromium} from "playwright";

const root=process.cwd();
const mime={".html":"text/html; charset=utf-8",".js":"text/javascript; charset=utf-8",".css":"text/css; charset=utf-8",".json":"application/json; charset=utf-8",".webmanifest":"application/manifest+json"};
const server=createServer(async(req,res)=>{
  try{
    const url=new URL(req.url,"http://127.0.0.1");
    let rel=decodeURIComponent(url.pathname).replace(/^\/+/, "");
    if(!rel)rel="index.html";
    let file=normalize(join(root,rel));
    if(!file.startsWith(root)){res.writeHead(403);return res.end("forbidden");}
    try{if((await stat(file)).isDirectory())file=join(file,"index.html");}catch{}
    const body=await readFile(file);
    res.writeHead(200,{"content-type":mime[extname(file).toLowerCase()]||"application/octet-stream","cache-control":"no-store","service-worker-allowed":"/"});
    res.end(body);
  }catch{res.writeHead(404);res.end("not found");}
});
await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
const {port}=server.address();
const base=`http://127.0.0.1:${port}/courses/electives/career-professional-studies/`;

const browser=await chromium.launch({headless:true});
const context=await browser.newContext({acceptDownloads:true});
const failures=[];
const page=await context.newPage();
const pageErrors=[];
page.on("pageerror",err=>pageErrors.push(err.message));

await page.goto(base,{waitUntil:"domcontentloaded"});
await page.waitForLoadState("load");
await page.waitForFunction(async()=>!!(await navigator.serviceWorker.getRegistration()));
const registration=await page.evaluate(async()=>{const r=await navigator.serviceWorker.getRegistration();return r?{scope:r.scope,active:!!r.active}:null});
if(!registration||!registration.scope.includes("/courses/electives/career-professional-studies/"))failures.push("Course service worker was not registered at course scope");

for(let week=1;week<=13;week++){
  for(let day=1;day<=5;day++){
    const path=`lessons/week-${String(week).padStart(2,"0")}/day-${String(day).padStart(2,"0")}.html`;
    const response=await page.goto(base+path,{waitUntil:"domcontentloaded",timeout:30000});
    if(!response||response.status()!==200){failures.push("HTTP failure "+path);continue}
    if(await page.locator("main").count()!==1)failures.push("Missing main landmark "+path);
    if(await page.locator("[data-career-draft]").count()<4)failures.push("Insufficient learner evidence fields "+path);
    if(!(await page.locator("body").getAttribute("data-lesson-id")))failures.push("Missing lesson identity "+path);
  }
}

await page.goto(base+"offline.html",{waitUntil:"load"});
await page.evaluate(()=>{
  localStorage.setItem("khaemenes_family_registry_v1",JSON.stringify({learners:{careerTest:{learnerId:"careerTest"}}}));
  localStorage.setItem("khaemenes_active_learner_v1",JSON.stringify("careerTest"));
});
await page.goto(base+"lessons/week-01/day-01.html",{waitUntil:"load"});
const firstDraft=page.locator("[data-career-draft]").first();
await firstDraft.fill("Learner-scoped Career runtime evidence");
await page.waitForFunction(()=>Object.keys(localStorage).some(k=>k.includes("khae-career-v1:careerTest:w01-d01")));
await page.reload({waitUntil:"domcontentloaded"});
if(await firstDraft.inputValue()!=="Learner-scoped Career runtime evidence")failures.push("Learner-scoped draft did not restore after reload");
withDownload: {
  try{
    const [download]=await Promise.all([
      page.waitForEvent("download",{timeout:10000}),
      page.locator("[data-export]").click()
    ]);
    if(!download.suggestedFilename().endsWith(".json"))failures.push("Lesson export did not create JSON");
  }catch{failures.push("Lesson export did not trigger a Chromium download")}
}

// Exercise actual cross-tab learner switching, not merely a synthetic storage event.
const control=await context.newPage();
await control.goto(base+"offline.html",{waitUntil:"domcontentloaded"});
await control.evaluate(()=>{
  const registry=JSON.parse(localStorage.getItem("khaemenes_family_registry_v1"));
  registry.learners.careerOther={learnerId:"careerOther"};
  localStorage.setItem("khaemenes_family_registry_v1",JSON.stringify(registry));
  localStorage.setItem("khaemenes_active_learner_v1",JSON.stringify("careerOther"));
});
await page.locator("#careerSessionReopen").waitFor({state:"visible"});
if(await firstDraft.inputValue()!=="" || !(await firstDraft.isDisabled()))failures.push("Stale lesson exposes prior learner draft");
if(!(await page.locator("[data-export]").isDisabled()))failures.push("Stale lesson permits export");
if(!(await page.locator("[data-print]").isDisabled()))failures.push("Stale lesson permits print");
if(!(await page.locator("[data-complete]").isDisabled()))failures.push("Stale lesson permits completion");
await page.locator("#careerSessionReopen").click();
await page.waitForFunction(()=>!document.getElementById("careerSessionReopen") && !document.querySelector("[data-career-draft]").disabled);
if(await firstDraft.inputValue()!=="")failures.push("Second learner inherited first learner draft");
await firstDraft.fill("Second learner evidence");
const isolated=await page.evaluate(()=>({
  first:localStorage.getItem("khae-career-v1:careerTest:w01-d01:retrieval"),
  second:localStorage.getItem("khae-career-v1:careerOther:w01-d01:retrieval")
}));
if(isolated.first!=="Learner-scoped Career runtime evidence"||isolated.second!=="Second learner evidence")failures.push("Learner draft isolation failed");
await page.goto(base+"assessments/week-01.html",{waitUntil:"domcontentloaded"});
await page.locator("#assessmentRoot input[type=radio]").first().check();
await control.evaluate(()=>localStorage.setItem("khaemenes_active_learner_v1",JSON.stringify("careerTest")));
await page.locator("#careerSessionReopen").waitFor({state:"visible"});
if(await page.locator("#assessmentRoot input:checked").count())failures.push("Stale assessment retains selected answers");
if(!(await page.locator("#assessmentRoot button[type=submit]").isDisabled()))failures.push("Stale assessment permits scoring");
await control.close();
await page.goto(base+"lessons/week-01/day-01.html",{waitUntil:"domcontentloaded"});
if(await firstDraft.inputValue()!=="Learner-scoped Career runtime evidence")failures.push("Original learner draft did not recover after switch");

const assessmentPaths=[
 ...Array.from({length:13},(_,i)=>`assessments/week-${String(i+1).padStart(2,"0")}.html`),
 ...Array.from({length:3},(_,i)=>`assessments/cumulative-${String(i+1).padStart(2,"0")}.html`)
];
for(const path of assessmentPaths){
  const before=pageErrors.length;
  const response=await page.goto(base+path,{waitUntil:"domcontentloaded",timeout:30000});
  if(!response||response.status()!==200){failures.push("Assessment HTTP failure "+path);continue}
  await page.locator("#assessmentRoot form").waitFor({state:"visible",timeout:10000}).catch(()=>{});
  const questions=await page.locator("#assessmentRoot form > section").count();
  const expected=path.includes("cumulative")?20:10;
  if(questions!==expected)failures.push("Assessment failed to render exact question count "+path);
  const formIds=await page.locator("#assessmentRoot form > section").evaluateAll(cards=>cards.map(c=>c.querySelector("input").name));
  if(new Set(formIds).size!==expected)failures.push("Duplicate questions in "+path);
  if(pageErrors.length>before)failures.push("Assessment page error "+path+": "+pageErrors.slice(before).join(" | "));
}

await page.goto(base+"assessments/week-01.html",{waitUntil:"domcontentloaded"});
const initial=await page.locator("#assessmentRoot form > section").evaluateAll(cards=>cards.map(c=>c.querySelector("input").name));
await page.locator("#assessmentRoot button[type=submit]").click();
if(!/Answer all questions/.test(await page.locator("#assessmentStatus").innerText()))failures.push("Incomplete assessment was not blocked");
await page.evaluate(()=>{
  const cfg=window.CAREER_ASSESSMENT;
  for(const card of document.querySelectorAll("#assessmentRoot form > section")){
    const id=card.querySelector("input").name;
    const q=cfg.questions[Number(id.slice(1))-1];
    card.querySelector('input[value="'+q[2]+'"]').checked=true;
  }
});
await page.locator("#assessmentRoot button[type=submit]").click();
await page.getByRole("button",{name:"Open another form",exact:true}).waitFor({state:"visible"});
const result=await page.evaluate(()=>JSON.parse(localStorage.getItem("khae-career-assessment-v1:careerTest:week-01")||"null"));
if(result?.score!==100||result?.verified!==false||result?.questionIds?.length!==10)failures.push("Scored form record is incomplete");
await page.getByRole("button",{name:"Open another form",exact:true}).click();
await page.waitForFunction(()=>!!document.querySelector("#assessmentRoot button[type=submit]:not([disabled])"));
const next=await page.locator("#assessmentRoot form > section").evaluateAll(cards=>cards.map(c=>c.querySelector("input").name));
if(next.filter(id=>!initial.includes(id)).length<4-1)failures.push("Parallel form did not maximize available unseen items");
// Fail a second form, persist the correction gate across reload, then preserve all attempts.
await page.evaluate(()=>{
 const cfg=window.CAREER_ASSESSMENT;
 for(const card of document.querySelectorAll("#assessmentRoot form > section")){
  const q=cfg.questions[Number(card.querySelector("input").name.slice(1))-1];
  card.querySelector('input[value="'+((q[2]+1)%4)+'"]').checked=true;
 }
});
await page.locator("#assessmentRoot button[type=submit]").click();
await page.locator("#careerCorrection").waitFor({state:"visible"});
if(await page.locator("[data-career-retake]").count())failures.push("Failed form bypasses correction");
await page.reload({waitUntil:"domcontentloaded"});
await page.locator("#careerCorrection").waitFor({state:"visible"});
if(!(await page.locator("#assessmentRoot button[type=submit]").isDisabled()))failures.push("Reload bypasses correction gate");
await page.getByRole("button",{name:"Save correction and unlock retake"}).click();
if(await page.locator("[data-career-retake]").count())failures.push("Empty correction bypasses gate");
for(const field of await page.locator("#careerCorrection textarea").all())await field.fill("I reviewed the course example and corrected the reasoning using supporting evidence.");
await page.getByRole("button",{name:"Save correction and unlock retake"}).click();
await page.getByRole("button",{name:"Open another form",exact:true}).waitFor({state:"visible"});
const history=await page.evaluate(()=>JSON.parse(localStorage.getItem("khae-career-assessment-v1:careerTest:week-01")));
if(history.history?.length!==2||history.history[0].score!==100||history.history[1].score!==0||history.best!==100||!history.history[1].correction?.entries.length)failures.push("Longitudinal record or correction persistence failed");
await page.getByRole("button",{name:"Open another form",exact:true}).click();
await page.waitForFunction(()=>!!document.querySelector("#assessmentRoot button[type=submit]:not([disabled])"));
if(await page.locator("#careerCorrection").count())failures.push("Saved correction failed to unlock retake");
await page.goto(base+"portfolio/",{waitUntil:"domcontentloaded"});
if(await page.locator("[data-career-draft]").count()<2)failures.push("Portfolio defense lacks expected evidence fields");
if(!/32\/40/.test(await page.locator("body").innerText()))failures.push("Portfolio defense lost 80% evaluator mastery target");

await page.goto(base+"offline.html",{waitUntil:"domcontentloaded"});
if(!/Previously visited cached lessons may still be available/i.test(await page.locator("body").innerText()))failures.push("Offline fallback contract missing");

await context.close();await browser.close();await new Promise(resolve=>server.close(resolve));
if(failures.length){console.error(failures.map(x=>"FAIL: "+x).join("\n"));process.exit(1)}
console.log("PASS: Career & Professional Studies renders all 65 lessons, 16 mastery surfaces, learner-scoped draft recovery/export and cross-tab isolation, portfolio defense, and commissioned offline registration in Chromium.");
