const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const out=process.env.QA_DIR||'/tmp/visit-qa';
const base=(process.argv[2]||'http://127.0.0.1:3000').replace(/\/$/,'');
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,timeout:150000,
  args:['--disable-dev-shm-usage','--disable-gpu',...(process.env.QA_STILLS==='1'?['--disable-webgl']:[])]});
 try{
  const page=await browser.newPage({ignoreHTTPSErrors:process.env.QA_ALLOW_TEST_CERT==='1',viewport:{width:1487,height:1058},reducedMotion:'reduce'});
  page.setDefaultTimeout(150000);
  const errors=[];
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  page.on('response',resp=>{if(resp.status()>=400)errors.push([resp.url(),resp.status()])});
  const get=sel=>page.locator(sel);
  const opened=async()=>{
   await get('#viewer[open] img').waitFor();
   await get('#viewer img').evaluate(img=>img.decode());
   await get('#viewer .zoom').waitFor();
   const report=await page.evaluate(()=>{
    const viewer=document.querySelector('#viewer');
    const image=viewer.querySelector('img'),rect=image.getBoundingClientRect();
    const modal=viewer.getBoundingClientRect();
    return {ratio:Math.abs(rect.width/rect.height-image.naturalWidth/image.naturalHeight),
     fits:modal.left>=-1&&modal.top>=-1&&modal.right<=innerWidth+1&&modal.bottom<=innerHeight+1,
     image:image.currentSrc};
   });
   assert.ok(report.ratio<.02&&report.fits,JSON.stringify(report));
   return report.image;
  };
  const close=async()=>{await get('#viewer .dismiss').click();await get('#viewer').waitFor({state:'hidden'})};
  const snap=async name=>{
   await page.evaluate(async()=>{
    await document.fonts.ready;
    // Above-fold lazy images can remain unloaded indefinitely on a direct
    // gallery link. Wait only for the images included in this capture.
    const visible=[...document.images].filter(el=>{
     const b=el.getBoundingClientRect();
     return el.src&&b.width>0&&b.right>0&&b.left<innerWidth&&b.bottom>0&&b.top<innerHeight;
    });
    await Promise.all(visible.map(img=>img.decode().catch(()=>{})));
   });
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
   assert.equal(await get('.library .rule').evaluate(el=>el.scrollWidth-el.clientWidth),0);
   assert.equal(await get('#folio').textContent(),w>700?'01–03 / 19':'01 / 19');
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
  assert.equal(await get('#reel').count(),1);
  assert.equal(await get('#reel .item').count(),19);
  assert.equal(await get('#reel .length').count(),4);
  assert.equal(await get('.item[data-kind=Cutscene]').count(),2);
  assert.equal(await get('.item[data-kind=Gameplay]').count(),2);
  assert.equal(await get('.item[data-kind=Illustration]').count(),5);
  assert.equal(await get('.item[data-kind="Concept art"]').count(),4);
  assert.equal(await get('.item[data-kind="Map painting"]').count(),1);
  for(const [key,file] of Object.entries({world:'ledger-hd',blade:'warden-blade',ivo:'portraits-ash',cantor:'cantor-mac'})){
   const card=get('#'+key);
   await card.click();
   const image=await opened();
   assert.ok(image.endsWith('/'+file+'.jpg'),image);
   assert.equal(await get('.stage img').evaluate(i=>getComputedStyle(i).objectFit),'contain');
   await close();
   assert.equal(await card.evaluate(node=>document.activeElement===node),true);
  }
  await get('.item[data-kind=Gameplay]').last().click();
  await page.waitForFunction(()=>document.querySelector('#viewer video')?.currentTime>.08);
  assert.ok((await get('#viewer video').getAttribute('src')).endsWith('/bell.mp4'));
  await close();
  const clip=get('.item[data-kind=Cutscene]').first();
  await clip.click();await get('dialog.cinema[open]').waitFor();await get('.is-ready').waitFor();
  await get('[data-film=next]').click();await snap('replay');await get('[data-film=exit]').click();
  await get('dialog.cinema').waitFor({state:'detached'});
  await get('.item[data-kind=Illustration]').first().click();
  await opened();await snap('art');
  await get('.forward').click();assert.equal(await get('#caption').textContent(),'Candle Row');
  await get('.dismiss').click();await get('.next').click();await page.waitForFunction(()=>document.querySelector('#reel').scrollLeft>0);
  await get('.prev').click();await get('.item').first().click();
  await page.waitForFunction(()=>document.querySelector('video').currentTime>.08);
  assert.ok((await get('#viewer video').getAttribute('src')).endsWith('/combat.mp4'));
  await get('.forward').click();await get('dialog.cinema[open]').waitFor();await get('.is-ready').waitFor();
  assert.equal(await get('#viewer video').count(),0);
  await get('[data-film=exit]').click();await get('dialog.cinema').waitFor({state:'detached'});
  for(const [w,h] of [[1380,860],[390,844],[320,568],[844,390]]){
   await page.setViewportSize({width:w,height:h});
   await page.goto(base+'/visit/#vesna');
   await get('#vesna').waitFor();
   await page.waitForFunction(()=>document.querySelector('#vesna img')?.naturalWidth>0);
   await get('#vesna').click();
   assert.ok((await opened()).endsWith('/vesna-icon.jpg'));
   assert.equal(await get('#caption').textContent(),'Vesna’s Reprieve');
   await get('.zoom').click();
   assert.equal(await get('.zoom').getAttribute('aria-pressed'),'true');
   assert.ok(await get('#plate').evaluate(e=>e.scrollWidth>e.clientWidth||e.scrollHeight>e.clientHeight));
   if(w===390){
    await snap('detail-'+w);
    const box=await get('#plate').boundingBox();
    const before=await get('#plate').evaluate(e=>e.scrollLeft);
    const x=box.x+box.width*.5,y=box.y+box.height*.5;
    await page.mouse.move(x,y);await page.mouse.down();
    await page.mouse.move(x+55,y,{steps:4});await page.mouse.up();
    assert.ok(await get('#plate').evaluate(e=>e.scrollLeft)<before-20);
   }
   await page.keyboard.press('ArrowLeft');
   assert.equal(await get('#caption').textContent(),'Vesna’s Reprieve');
   await page.keyboard.press('0');await opened();
   assert.equal(await get('.zoom').getAttribute('aria-pressed'),'false');
   await page.keyboard.press('ArrowLeft');
   assert.ok((await opened()).endsWith('/warden-blade.jpg'));
   await page.keyboard.press('ArrowRight');
   assert.ok((await opened()).endsWith('/vesna-icon.jpg'));
   await close();
   await snap('gallery-'+w);
   assert.ok((await get('#folio').boundingBox()).y>=0,'Gallery arrows offscreen on '+w);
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
