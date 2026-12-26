// Serve a stage-diorama build, then run with Playwright and the game root.
// Use --stills for a phone with WebGL disabled. QA_DIR saves reference views.
const {chromium}=require('playwright');
const {mkdirSync}=require('node:fs');
const assert=require('node:assert/strict');
const base=new URL(process.argv[2]||'http://127.0.0.1:8050/');
const flat=process.argv.includes('--stills'),touch=flat||process.argv.includes('--phone'),mesa=!flat&&process.env.QA_GL==='mesa';
const out=process.env.QA_DIR;
const game=path=>new URL('game/'+path,base).href;

async function check(browser){
 const {roster,viewCount}=await import('../../dist/v4/diorama/models/cast.mjs');
 const viewport=touch?{width:390,height:844}:{width:1024,height:720};
 const page=await browser.newPage({viewport,hasTouch:touch,isMobile:touch,reducedMotion:'reduce'});
 page.setDefaultTimeout(120000);
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,300))});
 page.on('response',r=>{if(!r.ok()&&r.status()>=400)errors.push(r.status()+' '+r.url())});
 const el=id=>page.locator('#'+id);
 const click=id=>touch?el(id).tap():el(id).click();
 const shot=async key=>{
  if(out)await page.screenshot({path:out+'/'+key+'.png'});
 };
 const ready=()=>page.waitForSelector('body[data-ready=true] #model:enabled');
 const saves=()=>page.evaluate(()=>JSON.stringify(Object.keys(localStorage).sort().map(k=>[k,localStorage.getItem(k)])));
 await page.goto(game('menu.html'));
 await page.waitForSelector('#folio:not([inert]) #enemy-models');
 assert.equal(await el('enemy-models').getAttribute('href'),game('models.html'));
 const link=await el('enemy-models').boundingBox();
 assert.ok(link.height<=64&&link.width<=240,'Title link should fit beside the sound control');
 await shot('title');
 // Start with another paint preference to catch unintended writes from
 // the study. The page belongs to this test's isolated browser context.
 await page.evaluate(()=>localStorage.setItem('fallow.v5.graphics','v4b'));
 const before=await saves();
 await click('enemy-models');
 await ready();
 assert.equal(await el('model').locator('option').count(),roster.length);
 assert.equal(await el('flat').isVisible(),flat);
 assert.equal(await el('court').isVisible(),!flat);
 await click('previous');
 await ready();
 assert.equal(await el('model').inputValue(),String(roster.length-1));
 await click('next');
 await ready();
 assert.equal(await el('model').inputValue(),'0');
 for(const [index,{key,name}] of roster.entries()){
  await el('model').selectOption(String(index));
  await ready();
  assert.equal(await el('labels').locator('strong').textContent(),name);
  assert.equal(page.url(),game('models.html?model='+key));
  if(flat){
   assert.ok(await el('mesh').isHidden());
   const count=viewCount(key);
   assert.equal(await el('spin').isVisible(),count>1);
   for(let i=0;i<count;i++){
    if(i)await el('flat').press('ArrowRight');
    await page.waitForFunction(id=>document.querySelector('#flat').dataset.key===id,key+i);
    const width=await el('flat').evaluate(async image=>{await image.decode();return image.naturalWidth});
    assert.ok(width>0,key+' view '+i);
   }
   await click('reset');
  }else{
   assert.match(await el('labels').innerText(),/[1-9][\d,]* triangles · V5 paint/);
   assert.equal(await el('court').evaluate(c=>c.getContext('webgl2').getError()),0,name);
  }
  if(['weir','briar','ferry','thorn','candle','sentry','kennel','bell','beetle','rook'].includes(key))await shot(key);
  assert.ok(await el('status').isHidden(),name);
  assert.deepEqual(errors,[]);
 }
 await page.goto(game('models.html?model=weir'));
 await ready();
 assert.equal(await el('labels').locator('strong').innerText(),'Rime Wolf');
 await click('closer');
 await click('reset');
 if(!flat){
  const press=label=>page.getByRole('button',{name:label,exact:true}).click();
  await press('Head');await shot('head');
  await press('Legs');await click('mesh');await shot('legs');
  assert.equal(await el('mesh').getAttribute('aria-pressed'),'true');
  await click('mesh');await press('V4b');
  assert.match(await el('labels').innerText(),/V4b paint/);
  await press('V5');
  for(const action of ['Move','Attack']){
   await press(action);
   assert.equal(await el('play').textContent(),'Pause');
   await el('court').press('Space');
   assert.equal(await el('play').textContent(),'Play');
  }
 }
 await click('spin');
 assert.equal(await el('spin').getAttribute('aria-pressed'),'true');
 await el(flat?'flat':'court').press('0');
 assert.equal(await el('spin').getAttribute('aria-pressed'),'false');
 assert.equal(await saves(),before);
 await click('menu');
 await page.waitForURL(game('menu.html'));
 await page.waitForSelector('#folio:not([inert]) #enemy-models');
 assert.deepEqual(errors,[]);
 console.log(roster.length+' enemies, '+(flat?'all fallback angles':'WebGL 2 poses and paint')+', deep links, saves and return to title passed');
}
(async()=>{
 if(out)mkdirSync(out,{recursive:true});
 const graphics=flat?['--disable-webgl']:mesa?
  ['--enable-gpu','--ignore-gpu-blocklist','--use-gl=angle','--use-angle=gl-egl']:
  ['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'];
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,
  env:mesa?{...process.env,LIBGL_ALWAYS_SOFTWARE:'1',EGL_PLATFORM:'surfaceless'}:undefined,
  args:['--disable-dev-shm-usage','--disable-gpu-watchdog',...graphics]});
 try{await check(browser)}finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
