"use strict";
const {chromium}=require("playwright"),fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
(async()=>{
 const root=path.resolve(__dirname,".."),host="https://academy-test.local",prefix="/Khaemenes_High.github.io/courses/mathematics/";
 const browser=await chromium.launch({headless:true});
 try{
  for(const [course,lesson,clean] of [["geometry","u01-l01",true],["algebra-2","u01-l01",true],["algebra-2","u01-l02",false]]){
   const ctx=await browser.newContext({serviceWorkers:"block"});
   try{
    await ctx.route("**/*",async route=>{
     const url=new URL(route.request().url());if(url.origin!==host)return route.abort();
     const rel=decodeURIComponent(url.pathname).replace(/^\/Khaemenes_High\.github\.io/,"").replace(/^\//,"");
     let file=path.resolve(root,rel);
     if(!file.startsWith(root+path.sep)||!fs.existsSync(file))return route.fulfill({status:404,body:""});
     if(fs.statSync(file).isDirectory())file=path.join(file,"index.html");
     if(!fs.existsSync(file)||!fs.statSync(file).isFile())return route.fulfill({status:404,body:""});
     const mime={".js":"application/javascript",".css":"text/css",".html":"text/html; charset=utf-8",".json":"application/json"}[path.extname(file)]||"application/octet-stream";
     return route.fulfill({path:file,contentType:mime});
    });
    await ctx.addInitScript(({lesson,course})=>{
     const learner="Synthetic_A";
     localStorage.setItem("khaemenes_family_registry_v1",JSON.stringify({learners:{[learner]:{learnerId:learner,nickname:"Synthetic A"}}}));
     localStorage.setItem("khaemenes_active_learner_v1",JSON.stringify(learner));
     if(course==="algebra-2"&&lesson==="u01-l02")localStorage.setItem("khaemenes-algebra2-lesson-progress-v1:learner:"+learner,JSON.stringify({"u01-l01":{attempts:[{score:80}],bestScore:80,score:80,mastery:true,complete:true}}));
    },{lesson,course});
    const page=await ctx.newPage();
    const requests=[];
    const adapter=course==="geometry"?"geometry-math-lesson-v2-adapter.js":"algebra2-math-lesson-v2-adapter.js";
    page.on("request",r=>{if(new URL(r.url()).pathname.endsWith("/"+adapter))requests.push(r.url())});
    await page.goto(host+prefix+course+"/units/unit-01/lessons/"+lesson+".html",{waitUntil:"domcontentloaded"});
    await page.waitForFunction(course=>{
     const geometry=course==="geometry";
     const engine=geometry?window.KhaemenesGeometryLessonV2:window.KhaemenesAlgebra2LessonV2;
     return engine?.version==="2.3.0"&&document.documentElement.dataset.khaemenesMathEngineActive==="2.3.0"&&
      document.body.dataset[geometry?"geometryLessonRender":"algebra2LessonRender"]==="ready"&&
      !!document.getElementById(geometry?"lessonMasteryScore":"lessonEvidenceRubric");
    },course,{timeout:25000});
    assert.equal(await page.evaluate(()=>document.body.dataset.lessonId),lesson);
    assert.equal(await page.evaluate(()=>document.body.dataset.cleanMathShell==="true"),clean);
    assert.equal(await page.locator('script[src*="'+adapter+'"]').count(),1);
    assert.deepEqual(requests,[host+prefix+course+"/assets/"+adapter+"?v=2.3.0"]);
    if(course==="algebra-2"){
     await page.waitForFunction(()=>document.querySelectorAll("#algebra2LessonCompletionList [data-algebra2-check]").length>0);
     assert.equal(await page.locator("#lessonEvidenceRubric select").count(),5);
     if(clean){
      assert.equal(await page.locator("#algebra2LessonCompletionList [data-algebra2-check]").count(),16);
      assert.equal(await page.locator("#lessonNextStep a.primary").getAttribute("aria-disabled"),"true");
     }
    }
    console.log("PASS "+course+" "+lesson+" adapter loaded exactly once at 2.3.0; native mastery controls initialized");
   }finally{await ctx.close()}
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
