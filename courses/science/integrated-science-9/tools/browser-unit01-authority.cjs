"use strict";
const {chromium}=require("playwright"),fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
(async()=>{
 const base=path.resolve(__dirname,"../../../.."),host="https://academy-test.local",course="/courses/science/integrated-science-9/",u01=course+"units/unit-01/",u02=course+"units/unit-02/";
 const browser=await chromium.launch({headless:true,args:["--no-sandbox"]});
 try{
 const ctx=await browser.newContext({acceptDownloads:true});
 await ctx.route("**/*",async route=>{
  const url=new URL(route.request().url());if(url.origin!==host)return route.abort();
  const rel=decodeURIComponent(url.pathname).replace(/^\/Khaemenes_High\.github\.io/,"").replace(/^\//,"");
  let file=path.resolve(base,rel);
  if(!file.startsWith(base+path.sep)||!fs.existsSync(file))return route.fulfill({status:404,body:""});
  if(fs.statSync(file).isDirectory())file=path.join(file,"index.html");
  if(!fs.existsSync(file)||!fs.statSync(file).isFile())return route.fulfill({status:404,body:""});
  const mime={".js":"application/javascript",".css":"text/css",".html":"text/html; charset=utf-8",".json":"application/json"}[path.extname(file)]||"application/octet-stream";
  return route.fulfill({path:file,contentType:mime});
 });
 const A="Synthetic_A",B="synthetic_a",active="khaemenes_active_learner_v1",registry="khaemenes_family_registry_v1";
 const original="khaemenes_science_u01_v1",legacy="kh_sci9_u01_learner_v1:"+A+":"+original,canonical=id=>"kh_sci9_u01_learner_v2:"+id+":"+original,root=id=>"kh_sci9_learner_v1:"+id+":khaemenes_science_integrated9_v1";
 const old=JSON.stringify({completedPages:["day09"]}),oldSession=JSON.stringify({version:1,attempts:[{id:"old-synthetic",score:12,total:15}]});
 const ready=JSON.stringify([{course_id:"integrated-science-9",route:"advance",overall_percent:90,strand_scores:{"Scientific practices":90,"Measurement":90,"Data and evidence":90}}]);
 await ctx.addInitScript(({A,B,active,registry,legacy,old,oldSession,rootA,ready})=>{
  if(!localStorage.getItem(registry)){
   localStorage.setItem(registry,JSON.stringify({learners:{[A]:{learnerId:A,nickname:"Synthetic A"},[B]:{learnerId:B,nickname:"Synthetic B"}}}));localStorage.setItem(active,JSON.stringify(A));
   localStorage.setItem(legacy,old);localStorage.setItem(legacy+"::mc::quiz",oldSession);localStorage.setItem(rootA,JSON.stringify({completedUnits:["u00","u01"],notes:{preserve:true}}));
   localStorage.setItem("khaemenes_naib_readiness_science9_v1:learner:"+encodeURIComponent(A),ready);
   localStorage.setItem("khaemenes_naib_readiness_science9_v1",ready);
  }
 },{A,B,active,registry,legacy,old,oldSession,rootA:root(A),ready});
 const page=await ctx.newPage();page.on("dialog",d=>d.accept());
 await page.goto(host+u01+"entry.html");await page.getByRole("link",{name:"Enter Official Unit 01",exact:true}).click();
 await page.waitForFunction(()=>window.KhaemenesUnit01?.canAccess());
 await page.getByRole("button",{name:"Recover legacy",exact:true}).click();
 await page.locator("dialog select").selectOption("named");
 await page.locator("dialog input[type=text]").fill(A);
 await page.getByRole("button",{name:"Check record",exact:true}).click();
 await page.locator("dialog input[type=checkbox]").check();
 const [download]=await Promise.all([page.waitForEvent("download"),page.getByRole("button",{name:"Export for review",exact:true}).click()]);
 const pkg=JSON.parse(fs.readFileSync(await download.path(),"utf8"));
 assert.equal(pkg.authority,"unsigned-review-only");assert.equal(pkg.proposedLearnerId,A);assert.equal(pkg.originalRecordRaw,old);assert.equal(pkg.originalAssessmentSessions[0].raw,oldSession);
 assert.equal(await page.evaluate(k=>localStorage.getItem(k),canonical(A)),null);
 await page.getByRole("button",{name:"Close",exact:true}).click();
 await page.goto(host+u01+"lessons/day-01.html");await page.locator('[data-page-complete="day01"]').click();
 assert.deepEqual(await page.evaluate(k=>JSON.parse(localStorage.getItem(k)).completedPages,canonical(A)),["day01"]);
 const archived=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),root(A));assert.equal(archived.unit01HistoricalReview.hadCompletionMarker,true);assert.equal(archived.completedUnits.includes("u01"),false);
 // Actual sampled form UI, response persistence, controller submission, and root sync.
 for(const [file,field,count] of [["mastery-quiz.html","quiz",15],["unit-assessment.html","assessment",25]]){
  await page.goto(host+u01+file);await page.locator("#startButton").click();
  for(let i=0;i<count;i++){await page.locator("#options input").first().check();if(i<count-1)await page.locator("#nextButton").click()}
  await page.locator("#submitButton").click();
  await page.locator("#results").waitFor({state:"visible"});
  const record=await page.evaluate(({key,field})=>JSON.parse(localStorage.getItem(key))[field],{key:canonical(A),field});
  assert.equal(record.attempts,1);assert.equal(record.total,count);
 }
 await page.goto(host+u02+"index.html");await page.waitForFunction(()=>window.KhaemenesUnit02?.prerequisiteStatus()==="historical-review");
 await page.locator("#unit01HistoricalNotice").waitFor({state:"visible"});
 const rootBeforeProvisional=await page.evaluate(k=>localStorage.getItem(k),root(A));
 assert.equal(await page.evaluate(()=>window.KhaemenesUnit02.saveState({completedPages:["day01"]})),true);
 assert.equal(await page.evaluate(()=>window.KhaemenesUnit02.masteryVerified()),false);
 assert.equal(await page.evaluate(k=>localStorage.getItem(k),root(A)),rootBeforeProvisional);
 await page.goto(host+u01+"index.html");await page.waitForFunction(()=>window.KhaemenesUnit01?.identityStable());
 const other=await ctx.newPage();await other.goto(host+u01+"entry.html");await other.evaluate(({active,B})=>localStorage.setItem(active,JSON.stringify(B)),{active,B});
 await page.waitForFunction(()=>!window.KhaemenesUnit01.identityStable());
 assert.equal(await page.evaluate(()=>window.KhaemenesUnit01.saveState({completedPages:["day10"]})),false);
 await other.goto(host+u01+"mastery-quiz.html");await other.waitForFunction(()=>window.KhaemenesUnit01&&!window.KhaemenesUnit01.canAccess());
 assert.equal(await other.evaluate(k=>localStorage.getItem(k),canonical(B)),null);
 assert.equal(await other.evaluate(k=>localStorage.getItem(k+"::mc::quiz"),canonical(B)),null);
 await other.goto(host+u02+"index.html");await other.waitForFunction(()=>window.KhaemenesUnit02?.prerequisiteStatus()==="locked");
 assert.equal(await other.evaluate(k=>localStorage.getItem(k),legacy),old);
 assert.equal(await other.evaluate(k=>localStorage.getItem(k+"::mc::quiz"),legacy),oldSession);
 console.log("PASS browser: Unit 01 entrance, historical record + assessment-session export, lesson save, full quiz and assessment journey, Unit 02 provisional access, cross-learner isolation");
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
