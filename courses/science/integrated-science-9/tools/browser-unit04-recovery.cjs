const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
(async()=>{const base=path.resolve(__dirname,'../../../..'),host='https://academy-test.local',entry='/courses/science/integrated-science-9/units/unit-04/index.html',origin=host+entry;
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 try{const context=await browser.newContext({acceptDownloads:true});await context.route('**/*',async route=>{
  const u=new URL(route.request().url());if(u.origin!==host)return route.abort();
  const rel=decodeURIComponent(u.pathname).replace(/^\/Khaemenes_High\.github\.io/,'').replace(/^\//,''),file=path.join(base,rel);if(!file.startsWith(base+'/')||!fs.existsSync(file)||!fs.statSync(file).isFile())return route.fulfill({status:404,body:''});
  const mime={'.js':'application/javascript','.html':'text/html; charset=utf-8','.css':'text/css','.json':'application/json'}[path.extname(file)]||'application/octet-stream';return route.fulfill({path:file,contentType:mime});
 });
 const a='Student_A',b='student_a',legacy='kh_sci9_u04_learner_v1:student_a:khaemenes_science_u04_v1',canon=id=>'kh_sci9_u04_learner_v2:'+id+':khaemenes_science_u04_v1',root=id=>'kh_sci9_learner_v1:'+id+':khaemenes_science_integrated9_v1',receipt=id=>'kh_sci9_u04_review_v1:'+id;
 const old=JSON.stringify({completedPages:['day15']});
 await context.addInitScript(({a,b,legacy,old,rootA})=>{if(!localStorage.getItem('khaemenes_family_registry_v1')){localStorage.setItem('khaemenes_family_registry_v1',JSON.stringify({learners:{[a]:{learnerId:a,name:'Synthetic A'},[b]:{learnerId:b,name:'Synthetic B'}}}));localStorage.setItem('khaemenes_active_learner_v1',JSON.stringify(a));localStorage.setItem(legacy,old);localStorage.setItem(rootA,JSON.stringify({completedUnits:['u03','u04']}));}},{a,b,legacy,old,rootA:root(a)});
 const page=await context.newPage();page.on('dialog',d=>d.accept());await page.goto(origin);await page.getByRole('button',{name:'Recover legacy'}).click();await page.locator('dialog select').selectOption('named');await page.locator('dialog input[type=text]').fill('student_a');await page.getByRole('button',{name:'Check record'}).click();await page.locator('dialog input[type=checkbox]').check();const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Export for review'}).click()]);
 const f=await download.path(),pkg=JSON.parse(fs.readFileSync(f,'utf8'));assert.equal(pkg.authority,'unsigned-review-only');assert.equal(pkg.proposedLearnerId,a);assert.equal(pkg.originalRecord.completedPages[0],'day15');
 assert.equal(await page.evaluate(k=>JSON.parse(localStorage.getItem(k)).receipts[0].status,receipt(a)),'pending-review');assert.equal(await page.evaluate(k=>localStorage.getItem(k),canon(a)),null);
 await page.getByRole('button',{name:'Close',exact:true}).click();assert.equal(await page.evaluate(()=>window.KhaemenesUnit04.saveState({completedPages:['day01']})),true);
 const result=await page.evaluate(({r,l,k})=>({root:JSON.parse(localStorage.getItem(r)),legacy:localStorage.getItem(l),canonical:JSON.parse(localStorage.getItem(k))}),{r:root(a),l:legacy,k:canon(a)});
 assert.equal(result.root.unit04HistoricalReview.previousCompletionMarker,true);assert.equal(result.root.completedUnits.includes('u04'),false);assert.equal(result.legacy,old);assert.deepEqual(result.canonical.completedPages,['day01']);
 const second=await context.newPage();await second.goto(origin);await second.evaluate(b=>localStorage.setItem('khaemenes_active_learner_v1',JSON.stringify(b)),b);
 await page.waitForFunction(()=>!window.KhaemenesUnit04.identityStable());assert.equal(await page.evaluate(()=>window.KhaemenesUnit04.saveState({completedPages:['day02']})),false);assert.equal(await page.evaluate(k=>localStorage.getItem(k),canon(b)),null);assert.equal(await page.evaluate(k=>localStorage.getItem(k),receipt(b)),null);
 // Exercise the actual portfolio stylesheet, not just CSS text or a fixture.
 const portfolio=await context.newPage();
 await portfolio.setViewportSize({width:255,height:740});
 await portfolio.goto(host+'/courses/science/integrated-science-9/science-evidence-portfolio.html');
 await portfolio.locator('#portfolioImport').waitFor({state:'visible'});
 await portfolio.waitForFunction(()=>!document.getElementById('portfolioImport').disabled);
 const layout=await portfolio.evaluate(()=>{const file=document.getElementById('portfolioImport'),area=document.querySelector('.portfolio-workspace');return {viewport:innerWidth,documentWidth:document.documentElement.scrollWidth,fileRight:file.getBoundingClientRect().right,areaRight:area.getBoundingClientRect().right,font:parseFloat(getComputedStyle(file).fontSize),max: getComputedStyle(file).maxWidth,columns:getComputedStyle(document.querySelector('.toolbar')).gridTemplateColumns}});
 assert(layout.documentWidth<=layout.viewport+1,JSON.stringify(layout));
 assert(layout.fileRight<=layout.areaRight+1,JSON.stringify(layout));
 assert(layout.font>=16,"backup input remains readable");
 assert.equal(layout.max,"100%","file input constrained to workspace");
 assert.equal(layout.columns.split(" ").length,1,"portfolio toolbar collapses at 255px");
 console.log("PASS Chromium: 255px actual portfolio document has no horizontal overflow, readable backup control, and one-column toolbar");
 console.log('PASS Chromium: actual Unit 04 page dialog, synthetic legacy export, receipt, root marker archive, canonical save, separate-tab identity switch, stale save rejection.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
