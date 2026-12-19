// Exercise the actual player including permission recovery, paused seeks,
// chapter controls, swapping theatre sets, and native ended → opening.
const assert=require('node:assert/strict');
const {mkdirSync}=require('node:fs');
const {chromium}=require('playwright');
const [width,height,dpr=1]=(process.env.QA_SIZE||'1280x720').split('x').map(Number);
const base=process.env.BASE||'http://127.0.0.1:9044';
const out=process.env.QA_SHOTS||'/tmp/fallow-player';
const gl=!!process.env.DISPLAY;
const edition=process.env.EDITION||'2';
const captures=process.argv.slice(2).map(Number);
mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({headless:!gl,executablePath:process.env.BROWSER||'/usr/bin/chromium',
  args:['--autoplay-policy=user-gesture-required','--disable-gpu-watchdog','--disable-hang-monitor','--disable-dev-shm-usage',
   ...(gl?['--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--disable-gpu-rasterization']:['--disable-gpu','--disable-webgl'])]});
 try{
  const errors=[];
  const ctx=await browser.newContext({viewport:{width,height},deviceScaleFactor:dpr,
   hasTouch:width<=900,isMobile:width<=900,ignoreHTTPSErrors:true});
  const page=await ctx.newPage();
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error'||m.text().includes('INVALID_OPERATION'))errors.push(m.text().slice(0,300))});
  page.setDefaultTimeout(gl?125000:30000);
  const click=sel=>width<=900?page.tap(sel):page.click(sel);
  async function capture(filename){
   const problem=await page.evaluate(()=>{
    const controls=[...document.querySelectorAll(document.querySelector('dialog#chapters[open]')?'#chapters button':'dialog.cinema button,dialog.cinema blockquote,.cine-head h2,input')];
    const rects=controls.filter(c=>c.getClientRects().length&&getComputedStyle(c).visibility==='visible')
     .map(c=>[c.id||c.tagName,c.getBoundingClientRect()]);
    return rects.filter(([id,r])=>r.left< -1||r.right>innerWidth+1||r.top< -1||r.bottom>innerHeight+1).map(([id])=>id);
   });
   await page.screenshot({path:out+'/'+filename+'.jpg',type:'jpeg',quality:90});
   assert.deepEqual(problem,[],filename+' offscreen '+problem.join());
  }
  const timer=page.locator('input');
  const seek=async at=>{
   await timer.evaluate((input,t)=>{input.value=t;input.dispatchEvent(new Event('input',{bubbles:true}))},at);
   await page.waitForFunction(async t=>{
    const {place}=await import('/prologue/chronicle.mjs');
    const state=place(t);
    return document.querySelector('dialog.cinema').dataset.shot===state.shot.id&&
     document.querySelector('blockquote').textContent===(state.cue?.line||'');
   },at);
   await page.waitForSelector('.cine-picture[data-medium="'+(gl?'3d':'plate')+'"]');
   await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))));
  };
  await page.goto(base+'/prologue/?v='+edition);
  await page.waitForSelector('dialog.cinema.has-prompt, dialog.cinema.is-ready');
  if(await page.isVisible('#listen')){
   await capture('00-consent');await click('#listen');
  }
  await page.waitForSelector('dialog.cinema.is-ready');
  await click('#pause');
  await page.waitForSelector('dialog.cinema.is-paused');
  assert.equal(await page.isVisible('#recover'),false);
  assert.equal(await page.locator('#sound').getAttribute('aria-pressed'),'true');
  await click('#sound');assert.equal(await page.locator('#sound').getAttribute('aria-pressed'),'false');
  await click('#sound');assert.equal(await page.locator('#sound').getAttribute('aria-pressed'),'true');
  console.log('Controls OK',edition,width,height,gl?'theatre':'plates');
  const times=captures.length?captures:[7.27,19.99,55,73,90,96,107,118.5,136,149,162,7.6,52,117.98];
  for(const t of times){
   await seek(t);await capture(String(t).padStart(6,'0'));
   console.log(t,await page.locator('#title').textContent(),await page.locator('blockquote').textContent());
  }
  await seek(26);await click('#prev');
  await page.waitForFunction(()=>Math.abs(document.querySelector('input').value-18.58)<.02);
  await click('#next');await page.waitForFunction(()=>Math.abs(document.querySelector('input').value-41.34)<.02);
  await click('#index');assert.equal(await page.locator('#chapters li button').count(),7);
  await page.screenshot({path:out+'/chapters.jpg',type:'jpeg',quality:86});
  await click('#chapters li:nth-child(6) button');
  await page.waitForSelector('dialog.cinema[data-shot="ana"]:not(.is-paused)');
  await click('#pause');
  await seek(168.1);
  await click('#pause');
  const destination=edition==='1'?'/crown.html?screen=intro&chapter=glassfen':'/v2/scene/?battle=glassfen&when=in';
  await page.waitForURL(base+destination);
  assert.equal(await page.evaluate(v=>localStorage.getItem('fallow.prologue.seen.'+v),edition),'1');
  assert.deepEqual(errors,[]);
  console.log('Reached Glassfen opening in edition',edition);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
