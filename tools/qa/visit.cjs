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
   if([1487,390,320,844].includes(w)){
    await page.evaluate(()=>document.querySelector('#story').scrollIntoView({block:'end'}));
    await snap('story-'+w);
    assert.equal(await get('.prologue').getAttribute('href'),'demo.html');
    assert.equal(await get('.chapter').evaluate(el=>el.scrollWidth-el.clientWidth),0);
    const members=get('[data-companion]');
    assert.equal(await members.count(),6);
    await get('#company').scrollIntoViewIfNeeded();
    for(let i=0;i<6;i++){
     const choice=members.nth(i);await choice.click();
     assert.equal(await choice.getAttribute('aria-pressed'),'true');
     assert.equal((await choice.getAttribute('aria-label')).split(',')[0],await get('.entry h3').textContent());
     await get('.gilding img').evaluate(i=>i.decode());
     assert.equal(await get('#company').evaluate(el=>el.scrollWidth-el.clientWidth),0);
    }
    await members.nth(5).press('ArrowRight');
    assert.equal(await get('.entry h3').textContent(),'Ivo Ash');
    await get('#company').scrollIntoViewIfNeeded();
    await snap('company-'+w);
    await page.evaluate(()=>scrollTo(0,0));
   }
  }
  await get('#wish').click();await page.reload();await get('.item').first().waitFor();
  assert.equal(await get('#wish').getAttribute('aria-pressed'),'true');
  await get('#wish').click();assert.equal(await get('#wish').getAttribute('aria-pressed'),'false');
  await get('#watch').click();await get('video').waitFor();
  await page.waitForFunction(()=>document.querySelector('video').currentTime>.08);
  await page.keyboard.press('Escape');
  assert.equal(await get('header nav, a[href*="crown"], a[href*="v2"], a[href*="screens/"]').count(),0);
  assert.equal(await get('a.play').getAttribute('href'),'demo.html');
  assert.equal(await get('.item[data-kind=Cutscene]').count(),2);
  assert.equal(await get('.item[data-kind=Gameplay]').count(),2);
  const clip=get('.item[data-kind=Cutscene]').first();
  await clip.click();await get('dialog.cinema[open]').waitFor();await get('.is-ready').waitFor();
  await get('[data-film=next]').click();await snap('replay');await get('[data-film=exit]').click();
  await get('dialog.cinema').waitFor({state:'detached'});
  await get('.item[data-kind=Illustration]').first().click();
  await get('#viewer img').waitFor();await snap('art');
  await get('.forward').click();assert.equal(await get('#caption').textContent(),'Candle Row');
  await get('.dismiss').click();await get('.next').click();await page.waitForFunction(()=>document.querySelector('#reel').scrollLeft>0);
  await get('.prev').click();await get('.item').first().click();
  await page.waitForFunction(()=>document.querySelector('video').currentTime>.08);
  await get('.forward').click();await get('dialog.cinema[open]').waitFor();await get('.is-ready').waitFor();
  assert.equal(await get('#viewer video').count(),0);
  await get('[data-film=exit]').click();await get('dialog.cinema').waitFor({state:'detached'});
  for(const [w,h] of [[1380,860],[390,844],[320,568],[844,390]]){
   await page.setViewportSize({width:w,height:h});
   await page.goto(base+'/visit/#vesna');
   await get('#vesna').waitFor();
   await page.waitForFunction(()=>document.querySelector('#vesna img')?.naturalWidth>0);
   await get('#vesna').click();await get('#viewer').waitFor();
   assert.equal(await get('#caption').textContent(),'Vesna’s Reprieve');
   await get('.dismiss').click();
   await snap('gallery-'+w);
  }
  for(const id of ['bell-in','thresh-in']){
   await page.goto(base+'/visit/#cutscenes/'+id);
   await get('dialog.cinema[open]').waitFor();await get('.is-ready').waitFor();
   await get('[data-film=exit]').click();await get('dialog.cinema').waitFor({state:'detached'});
  }
  assert.deepEqual(errors,[]);
  console.log('passed layouts, tap targets, wishlist and reload, played trailer, gameplay, cutscene and gallery');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
