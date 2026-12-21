// Serve dist with python3 tools/serve-v4.py, then node tools/qa/visit-v4.cjs [origin].
// Set QA_DIR for screenshots, CHROMIUM for a different H.264-capable binary.
// Use QA_WISHLIST=1 only on a test server with FALLOW_WISHLIST_DB set to a scratch DB.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {chromium}=require('playwright');
const site=new URL('/v4/visit/',process.argv[2]||'http://127.0.0.1:8004');
const {QA_DIR,CHROMIUM}=process.env;
if(QA_DIR)fs.mkdirSync(QA_DIR,{recursive:true});

async function visit(browser,phone){
 const viewport=phone?{width:390,height:844}:{width:1440,height:900};
 const page=await browser.newPage({viewport,isMobile:phone,hasTouch:phone,reducedMotion:'reduce'});
 const errors=[];
 page.setDefaultTimeout(45000);
 page.on('pageerror',e=>errors.push(e.message));
 page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())});
 const get=selector=>page.locator(selector);
 const click=selector=>phone?get(selector).tap():get(selector).click();
 const href=selector=>get(selector).evaluate(a=>a.href);
 const shot=async name=>{
  if(!QA_DIR)return;
  await page.screenshot({path:path.join(QA_DIR,name+'-'+viewport.width+'.png'),animations:'disabled'});
 };
 async function fits(selector,size=viewport){
  await get(selector).waitFor();
  const box=await get(selector).boundingBox();
  assert.ok(box.x>=-1&&box.y>=-1&&box.x+box.width<=size.width+1&&box.y+box.height<=size.height+1,
   selector+' outside '+JSON.stringify(size)+' '+JSON.stringify(box));
 }
 async function close(id,escape){
  if(escape)await page.keyboard.press('Escape');
  else await click(id+' .close');
  await get(id).waitFor({state:'hidden'});
 }
 async function section(hash){
  const link='header nav a[href="'+hash+'"]';
  assert.equal(await get(link).count(),1);
  await click(link);
  await page.waitForFunction(id=>{
   const r=document.querySelector(id).getBoundingClientRect();
   return r.top<innerHeight&&r.bottom>0;
  },hash);
 }

 await page.goto(site.href);
 await page.evaluate(()=>document.fonts.ready);
 assert.match(await page.title(),/The Fallow Crown.*V4/);
 assert.equal(await get('a[href="/v4/"],a[href="/v4/glassfen/"],#play').count(),0);
 for(const size of phone?[{width:320,height:568},{width:568,height:320},{width:844,height:390},viewport]:[viewport]){
  await page.setViewportSize(size);
  for(const id of ['#wishlist','#watch','#sound'])await fits(id,size);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0);
 }
 await shot('hero');
 await click('#wishlist');
 await fits('#signup[open]');
 await fits('#email');
 await fits('#signup [type="submit"]');
 await shot('signup');
 await get('#email').fill('incomplete');
 await click('#signup [type="submit"]');
 assert.equal(await get('#email').evaluate(input=>input.validity.valid),false);
 if(process.env.QA_WISHLIST==='1'){
  await get('#email').fill(phone?'mara@example.org':'Mara@example.org');
  await click('#signup [type="submit"]');
  await fits('#joined');
  await shot('joined');
  await click('#joined button');
 }else await close('#signup',true);
 await get('#signup').waitFor({state:'hidden'});

 for(const playing of [true,false]){
  await click('#sound');
  await page.waitForFunction(on=>{
   const audio=document.querySelector('audio');
   return audio&&document.querySelector('#sound').getAttribute('aria-pressed')===String(on)
    &&(on?!audio.paused&&!audio.muted&&audio.currentTime>0:audio.paused||audio.muted);
  },playing);
 }
 await click('#watch');
 await fits('dialog#film[open]');
 await page.waitForFunction(()=>document.querySelector('#film video').currentTime>.1);
 const video=get('#film video');
 const target=await video.evaluate(v=>{
  v.pause();
  v.currentTime=v.duration/2;
  return v.duration/2;
 });
 await page.waitForFunction(t=>{
  const v=document.querySelector('#film video');
  return v.paused&&!v.seeking&&v.readyState>=2&&v.videoWidth>0&&Math.abs(v.currentTime-t)<.2;
 },target);
 await shot('film');
 await video.evaluate(v=>v.play());
 await page.waitForFunction(t=>document.querySelector('#film video').currentTime>t+.1,target);
 await close('#film',phone);
 // The native dialog queues its close event after it leaves the top layer.
 await page.waitForFunction(()=>document.querySelector('#film video').paused);

 await section('#story');
 assert.equal(await href('#story a'),new URL('#gallery',site).href);
 await shot('story');
 await section('#company');
 const portraits=get('#company .portraits a'),heroes=new Set();
 assert.equal(await portraits.count(),5);
 await shot('company');
 for(let i=0;i<5;i++){
  const link=portraits.nth(i);
  await link.click();
  await fits('dialog#profile[open]');
  assert.ok((await get('#profile h2').innerText()).trim());
  const model=new URL(await href('#model'));
  assert.equal(model.origin+model.pathname,new URL('/v4/show/',site).href);
  const hero=model.searchParams.get('hero');
  assert.ok(hero);
  const fallback=await link.evaluate(a=>new URL(a.href).searchParams.get('hero'));
  if(fallback)assert.equal(hero,fallback);
  heroes.add(hero);
  if(!i)await shot('profile');
  await close('#profile',i%2===0);
 }
 assert.equal(heroes.size,5);

 await section('#gallery');
 assert.equal(await get('#gallery .prints a').count(),8);
 const visible=get('#gallery .prints a:visible');
 assert.equal(await visible.count(),phone?1:3);
 const first=await visible.first().getAttribute('href');
 await shot('gallery');
 await click('#gallery .next');
 assert.notEqual(await visible.first().getAttribute('href'),first);
 await click('#gallery .prev');
 assert.equal(await visible.first().getAttribute('href'),first);
 await visible.first().click();
 await fits('dialog#viewer[open]');
 const image=()=>get('#viewer img').evaluate(async img=>{await img.decode();return img.src});
 const original=await image();
 assert.equal(await href('#viewer a'),new URL('/v4/gallery/',site).href);
 await shot('viewer');
 await click('#viewer .next');
 const second=await image();
 assert.notEqual(second,original);
 await click('#viewer .prev');
 assert.equal(await image(),original);
 await page.keyboard.press('ArrowRight');
 assert.equal(await image(),second);
 await click('#viewer .next');
 await fits('#viewer video');
 await page.waitForFunction(()=>document.querySelector('#viewer video').currentTime>0.15);
 await shot('ice');
 await click('#viewer .prev');
 assert.ok(await get('#viewer video').evaluate(v=>v.paused));
 assert.equal(await image(),second);
 await page.keyboard.press('ArrowLeft');
 assert.equal(await image(),original);
 await close('#viewer',!phone);
 await click('footer [data-wishlist]');
 await fits('#signup[open]');
 assert.equal(await get('#email').inputValue(),'');
 await close('#signup',true);
 for(const link of await get('#gallery .prints a').all()){
  const img=link.locator('img');
  await img.evaluate(async el=>{el.loading='eager';await el.decode()});
 }
 assert.deepEqual(errors,[]);
 await page.close();
 console.log(viewport.width+'px passed wishlist, navigation, music, trailer, profiles, gallery and Ice Spirit replay');
}

(async()=>{
 const browser=await chromium.launch({args:['--disable-gpu'],timeout:90000,...(CHROMIUM?{executablePath:CHROMIUM}:{channel:'chrome'})});
 try{
  await visit(browser,false);
  await visit(browser,true);
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
