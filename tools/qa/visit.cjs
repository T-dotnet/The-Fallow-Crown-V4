const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const out=process.env.QA_DIR||'/tmp/visit-qa';
const base=(process.argv[2]||'http://127.0.0.1:3000').replace(/\/$/,'');
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--disable-dev-shm-usage','--disable-gpu']});
 try{
  const page=await browser.newPage({ignoreHTTPSErrors:process.env.QA_ALLOW_TEST_CERT==='1',viewport:{width:1487,height:1058},reducedMotion:'reduce'});
  page.setDefaultTimeout(75000);
  const errors=[];
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  page.on('response',resp=>{if(resp.status()>=400)errors.push([resp.url(),resp.status()])});
  const get=sel=>page.locator(sel);
  const snap=async name=>{
   await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].filter(el=>el.offsetWidth>0&&el.getBoundingClientRect().left<innerWidth).map(img=>img.decode().catch(()=>{})))});
   await page.screenshot({path:out+'/'+name+'.jpg',quality:94,animations:'disabled'});
  };
  await page.goto(base+'/visit/');await get('.item').first().waitFor();
  for(const [w,h] of [[1487,1058],[1280,720],[390,844],[320,568],[768,1024],[844,390],[412,915]]){
   await page.setViewportSize({width:w,height:h});
   await snap('home-'+w);
   const report=await page.evaluate(()=>[document.documentElement.scrollWidth-innerWidth,...[...document.querySelectorAll('header a,.actions button')].map(e=>{
    const r=e.getBoundingClientRect();return e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
   })]);
   console.log(w,report);assert.equal(report[0],0);assert.ok(report.slice(1).every(Boolean));
  }
  await get('#wish').click();await page.reload();await get('.item').first().waitFor();
  assert.equal(await get('#wish').getAttribute('aria-pressed'),'true');
  await get('#wish').click();assert.equal(await get('#wish').getAttribute('aria-pressed'),'false');
  await get('#watch').click();await get('video').waitFor();
  await page.waitForFunction(()=>document.querySelector('video').currentTime>.08);
  await page.keyboard.press('Escape');
  await get('nav a[data-shelf="cutscenes"]').click();await snap('cutscenes');
  assert.equal(await get('.item').count(),17);await get('.item').first().click();
  await get('dialog.cinema[open]').waitFor();await get('.is-ready').waitFor();
  await get('[data-film=next]').click();await snap('replay');await get('[data-film=exit]').click();
  await get('dialog.cinema').waitFor({state:'detached'});
  await page.evaluate(()=>scrollTo(0,0));await get('nav a[data-shelf="art"]').click();await get('.item').first().click();
  await get('#viewer img').waitFor();await snap('art');
  await get('.forward').click();assert.equal(await get('#caption').textContent(),'Candle Row');
  await get('.dismiss').click();await get('.next').click();await page.waitForFunction(()=>document.querySelector('#reel').scrollLeft>0);
  await get('.prev').click();await get('nav a[data-shelf="gameplay"]').click();await get('.item').first().click();
  await page.waitForFunction(()=>document.querySelector('video').currentTime>.08);await get('.dismiss').click();
  for(const [w,h] of [[1380,860],[390,844],[320,568],[844,390]]){
   await page.setViewportSize({width:w,height:h});
   await page.goto(base+'/visit/#vesna');
   await get('#vesna .summon').waitFor();
   await page.waitForFunction(()=>document.querySelector('.vision img').naturalWidth>0);
   await get('#vesna').evaluate(el=>el.scrollIntoView({block:'center'}));
   await snap('vesna-'+w);
   const fit=await page.evaluate(()=>{
    const box=document.querySelector('.summon-link').getBoundingClientRect();
    const x=box.x+box.width*.5,y=box.y+box.height*.5;
    return document.documentElement.scrollWidth<=innerWidth&&!!document.elementFromPoint(x,y)?.closest('.summon');
   });
   assert.ok(fit,'Vesna call to action '+w+'px');
   await get('.summon-link').click();
   await page.waitForURL(/\/screens\/#vesna$/);
   await get('#vesna').waitFor();
   await page.waitForFunction(()=>document.querySelector('#vesna + p + figure img')?.naturalWidth>0);
   const title=await get('#vesna').textContent();assert.equal(title,'Vesna’s Reprieve');
   const y=await get('#vesna').evaluate(el=>el.getBoundingClientRect().top);
   assert.ok(y>=-2&&y<h*.25,'wrong anchor '+w+' top '+y);
  }
  console.log('Vesna’s summon gallery linked on portrait and landscape screens.');
  assert.deepEqual(errors,[]);
  console.log('passed layouts, tap targets, wishlist and reload, played trailer, gameplay, cutscene and gallery');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
