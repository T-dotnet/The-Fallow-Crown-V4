const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const out=(process.env.QA_DIR||'/tmp/fg-fullqa')+'/';
const base=(process.argv[2]||'http://127.0.0.1:3200').replace(/\/$/,'');
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--disable-dev-shm-usage','--disable-gpu','--disable-webgl','--disable-3d-apis','--renderer-process-limit=1']});
 try{
 const page=await browser.newPage({ignoreHTTPSErrors:process.env.QA_ALLOW_TEST_CERT==='1',viewport:{width:1366,height:840},reducedMotion:'reduce'});
 page.setDefaultTimeout(90000);
 const errors=[];
 page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
 page.on('response',resp=>{if(resp.status()>=400)errors.push([resp.url(),resp.status()])});
 const go=async query=>{await page.goto(base+'/crown.html?screen=diary'+query);await page.locator('.di-contents').waitFor()};
 const size=async(w,h)=>page.setViewportSize({width:w,height:h});
 const snap=async file=>{
  await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].filter(el=>el.offsetWidth>0&&el.getBoundingClientRect().top<innerHeight&&el.getBoundingClientRect().bottom>0).map(img=>img.decode().catch(()=>{})))});
  await page.screenshot({path:out+'live-'+file+'.png',animations:'disabled'});
 };
 const get=selector=>page.locator(selector);
 const click=async (action,key)=>get('[data-d="'+action+'"]'+(key===undefined?'':'[data-key="'+key+'"]')).first().click();
 const value=selector=>get(selector).first().textContent();
 const image=async()=>await get('.di-picture img').evaluate(img=>img.src);
 await go('&edition=complete');
 await snap('cover');assert.equal(await value('.di-progress strong'),'107');
 for(const [section,count] of Object.entries({cutscenes:37,enemies:48,bosses:2,biomes:20})){
  assert.equal(await value('[data-key="'+section+'"] .di-num strong'),String(count));
 }
 await click('section','cutscenes');await click('open','bell-out');await snap('bell');
 await click('pin');await click('replay');await get('dialog.cinema[open]').waitFor();
 assert.equal(await get('dialog.cinema').getAttribute('data-film-id'),'bell-out');
 await page.keyboard.press('Escape');await get('dialog.cinema').waitFor({state:'detached'});
 assert.equal(await value('.di-entry h2'),'A Single Breath');
 await page.keyboard.press('ArrowRight');assert.equal(await value('.di-entry h2'),'The Weight of a Loaf');
 await click('section','bosses');await click('open','thresh-boss');await snap('boss');
 await click('more');await click('part',3);await snap('parts');
 assert.match(await value('.di-chart p'),/17 HP/);
 await click('related','thresh-out');assert.equal(await value('.di-entry h2'),'Under My Name');
 await click('section','enemies');await click('search');
 await get('input[type="search"]').fill('Gall Archer');assert.equal(await get('.di-row').count(),1);
 await click('open','orchard-extra');await snap('hunter');
 await click('search');await get('select[data-d="act"]').selectOption('2');
 assert.equal(await get('.di-row').count(),30);
 await click('open','weir-thorn');
 await click('enlarge');await click('zoom');await page.keyboard.press('Escape');
 assert.equal(await get('dialog.di-glass[open]').count(),0);
 await click('back');await click('pinned');assert.equal(await get('.di-row').count(),1);
 assert.equal(await value('.di-entry h2'),'A Single Breath');
 assert.equal(await page.evaluate(()=>localStorage.length),0);
 await click('back');await click('back');
 await get('[data-page=title]').waitFor();assert(!page.url().includes('edition'));
 await get('[data-act=go][data-val=diary]').click();await get('.di-contents').waitFor();
 assert.equal(await value('.di-progress strong'),'0');
 assert.equal(await page.evaluate(()=>localStorage.length),0);
 await click('section','bosses');await click('open','thresh-boss');
 assert.equal(await get('.di-picture').count(),0);
 console.log('passed integration, 107 entries + no campaign save after replay and exit, browser navigation');
 await go('&edition=complete');await size(568,320);await snap('small');await click('section','cutscenes');await click('open','thresh-out');await snap('smallfilm');
 await size(390,844);await snap('mobilefilm');await click('back');await click('section','enemies');await snap('mobilelist');await click('open','ford-mire');await snap('mobilefoe');
 await size(844,390);await snap('widefoe');
 await page.keyboard.press('Escape');await page.keyboard.press('Escape');
 await click('pocket');await snap('widepocket');await click('token','3');await click('enlarge-cover');await click('close');
 assert.deepEqual(errors,[]);
 console.log('passed responsive controls and no failed network requests');
 }finally {await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
