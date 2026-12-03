import { test, expect } from '@playwright/test';
const base = process.env.DEPARTMENT_BASE || 'http://127.0.0.1:4173/Khaemenes_High.github.io/';
const departments = ['mathematics','science','social-studies','language-arts'];
const url = d => new URL('courses/'+d+'/',base).href;
async function open(page,d){
  await page.goto(url(d),{waitUntil:'domcontentloaded'});
  await expect(page.locator('main h1')).toBeVisible();
}
for(const d of departments){
 test(d+' — accordion toggles, anchors and unique IDs',async({page})=>{
  await open(page,d);
  const details=page.locator('main details');
  for(let i=0;i<await details.count();i++){
   const item=details.nth(i), summary=item.locator(':scope > summary');
   if(await item.evaluate(e=>e.open))await summary.click();
   await summary.click(); await expect(item).toHaveJSProperty('open',true);
   await summary.click(); await expect(item).toHaveJSProperty('open',false);
  }
  const result=await page.evaluate(()=>{
   const ids=[...document.querySelectorAll('main [id]')].map(e=>e.id);
   const anchors=[...document.querySelectorAll('main a[href^="#"]')].map(a=>a.getAttribute('href').slice(1)).filter(Boolean);
   return {duplicates:ids.filter((x,i)=>ids.indexOf(x)!==i),missing:anchors.filter(x=>!document.getElementById(x))};
  });
  expect(result).toEqual({duplicates:[],missing:[]});
  for(const link of await page.locator('main :is(.department-shortcuts,.quick-nav) a[href^="#"]').all()){
   const hash=await link.getAttribute('href');await link.click();
   await expect(page.locator(hash)).toBeVisible();
  }
 });
 test(d+' — responsive and footer geometry',async({page})=>{
  for(const width of [1440,768,390]){
   await page.setViewportSize({width,height:900});await open(page,d);
   const geometry=await page.evaluate(()=>({scroll:document.documentElement.scrollWidth,viewport:innerWidth,footer:document.querySelector('footer').getBoundingClientRect().bottom+scrollY,height:document.documentElement.scrollHeight}));
   expect(geometry.scroll).toBeLessThanOrEqual(geometry.viewport+2);
   expect(Math.abs(geometry.height-geometry.footer)).toBeLessThanOrEqual(4);
  }
 });
}
for(const [d,attr] of [['science','data-science-dialog'],['social-studies','data-dialog'],['language-arts','data-ela-dialog']]){
 test(d+' — every grade dialog opens and closes',async({page})=>{
  await open(page,d);
  const buttons=page.locator('button['+attr+']');await expect(buttons).toHaveCount(4);
  for(const button of await buttons.all()){
   const id=await button.getAttribute(attr);const dialog=page.locator('#'+id);
   await button.click();await expect(dialog).toHaveJSProperty('open',true);
   await expect(dialog.locator('a').first()).toBeVisible();
   await dialog.getByRole('button',{name:'Close',exact:true}).click();
   await expect(dialog).toHaveJSProperty('open',false);
   await button.click();await page.keyboard.press('Escape');await expect(dialog).toHaveJSProperty('open',false);
  }
 });
}
test('mathematics — catalog filters and isolated profile pin persistence',async({page})=>{
 await open(page,'mathematics');
 const cards=page.locator('.catalog-card');await expect(cards).toHaveCount(12);
 await page.locator('#courseCategory').selectOption('core');
 await expect(cards.filter({visible:true})).toHaveCount(3);
 await page.locator('#courseCategory').selectOption('all');
 await page.locator('#courseSearch').fill('zzzz-no-match');await expect(cards.filter({visible:true})).toHaveCount(0);
 await page.locator('#courseSearch').fill('');
 await page.locator('#liveOnly').check();await expect(cards.filter({visible:true})).toHaveCount(6);
 const pin=page.locator('button.pin-course[data-course-id="pre-algebra"]');
 await expect(pin).toHaveAttribute('aria-pressed','false');await pin.click();await expect(pin).toHaveAttribute('aria-pressed','true');
 await page.reload({waitUntil:'domcontentloaded'});await expect(pin).toHaveAttribute('aria-pressed','true');await pin.click();await expect(pin).toHaveAttribute('aria-pressed','false');
});
test('mathematics — all eight activity launchers and close paths',async({page})=>{
 // Intercept iframe documents only: verifies launch wiring, not remote app behavior.
 await page.route('**/*',async route=>{const req=route.request();if(req.isNavigationRequest()&&req.frame().parentFrame())await route.fulfill({contentType:'text/html',body:'<title>Isolated activity fixture</title>'});else await route.continue();});
 await open(page,'mathematics');const launchers=page.locator('button[data-launch-url]');await expect(launchers).toHaveCount(8);
 for(const button of await launchers.all()){
  const target=await button.getAttribute('data-launch-url');await button.click();await expect(page.locator('#activityDialog')).toHaveJSProperty('open',true);
  await expect(page.locator('#activityFrame')).toHaveAttribute('src',target);
  await expect(page.locator('#activityExternal')).toHaveAttribute('href',target);
  await page.locator('#activityClose').click();await expect(page.locator('#activityDialog')).toHaveJSProperty('open',false);
  await expect(page.locator('#activityFrame')).toHaveAttribute('src','about:blank');
 }
});
test('science — extension action contrast including hover',async({page})=>{
 await open(page,'science');const actions=page.locator('#science-extensions .extension-card-action');await expect(actions).toHaveCount(4);
 for(const action of await actions.all()){
  for(const hover of [false,true]){
   if(hover)await action.hover();
   const style=await action.evaluate(e=>({color:getComputedStyle(e).color,fill:getComputedStyle(e).webkitTextFillColor,bg:getComputedStyle(e).backgroundColor}));
   expect(style).toEqual({color:'rgb(255, 248, 233)',fill:'rgb(255, 248, 233)',bg:'rgb(36, 48, 56)'});
  }
 }
});
for(const d of departments){
 test(d+' — canonical chrome and toolbar actions',async({page})=>{
  await open(page,d);
  for(const id of ['vnv333NetworkTicker','vnvTickerAutoPopulate','vnvHeaderAutoPopulate','vnvClassToolsToolbar','vnvEcosystemUtilityDock'])await expect(page.locator('#'+id)).toHaveCount(1,{timeout:30000});
  await expect(page.locator('#vnvHeaderAutoPopulate [data-vnv-language-slot] #vnv-language-switch')).toHaveCount(1,{timeout:30000});
  const toggle=page.locator('#vnvClassToolsToggle');await toggle.click();
  const tools=page.locator('#vnvClassToolsPanel .vct-tool');await expect(tools).toHaveCount(6);
  for(const link of await page.locator('#vnvClassToolsPanel a.vct-tool').all()){
   const href=await link.getAttribute('href');expect(href).toBeTruthy();
   const target=new URL(href,page.url());
   if(target.pathname===new URL(page.url()).pathname&&target.hash)await expect(page.locator(target.hash)).toHaveCount(1);
  }
  const translate=page.locator('#vnvClassToolsPanel [data-vct-action="translate"]');await translate.click();
  await expect(page.locator('#vnvHeaderAutoPopulate #vnv-language-switch')).toHaveCount(1);
 });
}
