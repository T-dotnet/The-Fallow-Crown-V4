// Run separately from the no-WebGL Company checks. This exercises the actual
// 3D model and its costume without touching a player's campaign.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const root=process.argv[2]||'http://127.0.0.1:8050/';
const mesa=process.env.QA_GL==='mesa';
(async()=>{
 const browser=await chromium.launch({
  executablePath:process.env.CHROMIUM||undefined,
  env:mesa?{...process.env,LIBGL_ALWAYS_SOFTWARE:'1',EGL_PLATFORM:'surfaceless'}:undefined,
  args:mesa?['--disable-dev-shm-usage','--disable-gpu-watchdog','--enable-gpu','--ignore-gpu-blocklist','--use-gl=angle','--use-angle=gl-egl']
   :['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']
 });
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
  page.setDefaultTimeout(Number(process.env.QA_TIMEOUT)||180000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const click=sel=>page.locator(sel).click();
  const outfit=()=>page.evaluate(()=>{
   const {world,camp}=window.study;
   const rig=world.prepare('mara');
   return [rig.fitting.job,camp.profile.training.job,rig.root.visible];
  });
  const url=new URL('game/company.html?study=1&tab=jobs&capture=1#mara',root);
  await page.goto(url.href,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.study?.world||document.body.dataset.view==='unavailable');
  assert.equal(await page.locator('body').getAttribute('data-view'),'relief','WebGL required for outfit checks');
  assert.ok(await page.locator('#realm').evaluate(canvas=>!canvas.getContext('webgl2').isContextLost()));
  assert.deepEqual(await outfit(),['warden','warden',true]);
  await click('.j-tile[data-val=duelist]');
  assert.deepEqual(await outfit(),['duelist','warden',true]);
  await click('.c-inspect');
  assert.equal(await page.locator('.c-sheet').count(),0);
  await page.keyboard.press('ArrowLeft');
  assert.deepEqual(await outfit(),['cantor','warden',true]);
  await page.setViewportSize({width:844,height:390});
  await click('[data-act=reset]');
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('.j-summary h3').textContent(),'Vesper Cantor');
  await click('[data-act=commit]');
  assert.deepEqual(await outfit(),['cantor','cantor',true]);
  await click('.j-tile[data-val=duelist]');
  await click('[data-act=tab][data-val=skills]');
  assert.deepEqual(await outfit(),['cantor','cantor',true]);
  assert.deepEqual(errors,[]);
  console.log('3D outfit, full view, keyboard, rotate screen, equip and discard passed');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
