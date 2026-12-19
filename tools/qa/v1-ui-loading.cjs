// Serve dist on port 3000, then run node tools/qa/v1-ui-loading.cjs [base URL].
// QA_ALL=1 covers every district. Hold the game import until the real
// opening appears. Only the WebGL stage is substituted.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=(process.argv[2]||'http://127.0.0.1:3000').replace(/\/$/,'');
const paintings=/\/(?:atlas-\w+|first-light|ledger|flood|rescue|winter-peaks|mara|diary\/\w+)\.webp$/;
const filename=url=>url.split('/').pop();
const wide={glassfen:'first-light',ford:'flood',ferry:'rescue',archive:'ledger'};
const sizes=[[390,844,47,34,0],[844,390,0,21,44],[320,480,0,0,0],[568,267,0,16,35],[1440,900,0,0,0]];

async function layout(page){
 const device=await page.context().newCDPSession(page);
 for(const [width,height,top,bottom,side] of sizes){
  await page.setViewportSize({width,height});
  await device.send('Emulation.setSafeAreaInsetsOverride',{insets:{top,bottom,left:side,right:side}});
  const errors=await page.evaluate(({top,bottom,side})=>{
   const load=document.querySelector('#veil'),errors=[];
   if(load.clientWidth<load.scrollWidth-1||load.clientHeight<load.scrollHeight-1)errors.push('overflow');
   if(getComputedStyle(load.querySelector('#progress div')).transitionDuration!=='0s')errors.push('motion');
   for(const selector of ['small','h1','#progress','#loading']){
    const node=load.querySelector(selector),r=node.getBoundingClientRect();
    if(!r.height||r.left<side-1||r.top<top-1||r.right>innerWidth-side+1||r.bottom>innerHeight-bottom+1)errors.push(selector+' unsafe');
   }
   return errors;
  },{top,bottom,side});
  assert.deepEqual(errors,[],width+'×'+height+' '+errors.join(', '));
 }
 await device.detach();
}

async function test(browser,chapter,mode='normal'){
 const {id,title,location,act,contract}=chapter;
 const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 page.setDefaultTimeout(65000);
 const errors=[],requested=[];
 const jobs=mode==='jobs',demo=mode==='demo',battle=!jobs&&!demo;
 const painting=(jobs?'mara':demo?'ledger':wide[id]||(act===2&&!contract?'atlas-'+id:id))+'.webp';
 const name=jobs?'Jobs & gear':title;
 const expected=mode==='fallback'?[painting,id+'.webp']:[painting];
 let start,finish;
 const importing=new Promise(resolve=>{start=resolve});
 const downloading=new Promise(resolve=>{finish=resolve});
 page.on('pageerror',error=>errors.push(error.message));
 page.on('console',event=>{
  if(event.type()==='error'&&!event.text().startsWith('Failed to load resource'))errors.push(event.text());
 });
 page.on('request',request=>{if(paintings.test(request.url()))requested.push(filename(request.url()))});
 try{
  await page.route('**/shrine/main.mjs',async route=>{
   await importing;
   await route.continue();
  });
  await page.route('**/shrine/theatre.mjs',route=>route.fulfill({
   contentType:'text/javascript',
   body:`export function makeStage(canvas,progress){
    const origin=()=>[0,0,0];
    const track=()=>[document.querySelector('#progress').getAttribute('aria-valuenow'),document.querySelector('#loading').textContent];
    window.stages=[track()];
    progress(.46);window.stages.push(track());
    progress(.78);window.stages.push(track());
    return {resize(){},prepareAllies(){window.stages.push(track())},art:{project:origin},giant:{anchor:origin},draw({s}){
     const ids=['mara',...s.foes.map(v=>v.id),...s.allies.map(v=>v.id)];
     return {view:{yaw:0,pitch:.5,span:10,look:origin()},poses:Object.fromEntries(ids.map(id=>[id,{pos:origin()}]))};
    }};
   }`
  }));
  await page.route(paintings,async route=>{
   if(mode==='missing'||mode==='fallback'&&filename(route.request().url())===painting)return route.abort('failed');
   if(mode==='stall')await downloading;
   await route.continue();
  });
  const path=demo?'/demo.html':'/glassfen-3d.html?capture=1'+(id==='glassfen'?'':'&battle='+id)+(jobs?'&panel=jobs&from=weir&back=town':'');
  const [request]=await Promise.all([
   page.waitForRequest(request=>paintings.test(request.url())),
   page.goto(base+path,{waitUntil:'commit'})
  ]);
  await page.locator('#veil:not([data-pending])').waitFor();
  assert.equal(await page.locator('#veil h1').textContent(),name);
  const checkHeading=async()=>{
   const small=await page.locator('#veil small').textContent();
   assert.equal(small.replace(/\s+/g,' ').trim(),demo?'First encounter ✦ Demo':jobs?'Mara Venn':
    act===2?'Act II ✦ '+(contract?'Tavern contract':'The Price of Bread'):'Act I ✦ The Flood Ledger');
  };
  await checkHeading();
  assert.equal(await page.title(),demo?'The Fallow Crown · Glassfen demo':jobs?'Jobs & gear · The Fallow Crown':'The Fallow Crown · '+title);
  if(battle){
   assert.equal(await page.locator('#loading').textContent(),location);
   assert.equal(await page.locator('#progress').getAttribute('aria-valuenow'),'1');
   if(mode==='missing')await page.waitForFunction(()=>!document.querySelector('.battle-paint'));
   else if(mode!=='stall'){
    if(mode==='fallback')await page.waitForFunction(()=>document.querySelector('#veil[data-folio] .battle-paint'));
    await page.evaluate(async()=>{
     await document.fonts.ready;
     await document.querySelector('.battle-paint').decode();
    });
    const src=await page.locator('.battle-paint').getAttribute('src');
    assert.equal(filename(src),expected.at(-1));
   }
   await layout(page);
  }else{
   const background=await page.locator('#veil').evaluate(el=>getComputedStyle(el).backgroundImage);
   assert.ok(background.includes('/'+painting),background);
   assert.equal(await page.locator('.battle-paint').count(),0);
   if(jobs)assert.equal(await page.locator('#rescue').getAttribute('href'),'./crown.html?screen=town&chapter=weir');
  }
  // A slow image must still be outstanding when the playable HUD appears.
  assert.deepEqual(requested,expected);
  start();
  await page.waitForFunction(()=>document.body.dataset.ready==='true'||!document.querySelector('#rescue').hidden);
  assert.equal(await page.locator('#rescue').isVisible(),false,errors.join('\n')||await page.locator('#loading').textContent());
  if(!demo)assert.equal(await page.evaluate(()=>window.glassfen?.vm.chapter.id),id);
  if(!jobs)assert.ok(await page.locator('#hud').isVisible());
  if(battle){
   await checkHeading();
   assert.deepEqual(await page.evaluate(()=>window.stages),[
    ['3',location],['4','Gathering the company'],['5','Kindling the lamps'],['6','Raising the standard']
   ]);
   assert.equal(await page.locator('#progress').getAttribute('aria-valuenow'),'7');
   assert.equal(await page.locator('#loading').textContent(),'Ready');
  }
  finish();
  const response=await request.response();
  if(['missing','fallback'].includes(mode))assert.equal(response,null);
  else{
   assert.equal(response?.status(),200);
   assert.ok((await response.body()).length>0);
  }
  assert.deepEqual(requested,expected);
  assert.deepEqual(errors,[]);
  console.log(id,painting,mode,'ready');
 }finally{
  start();finish();
  await page.close();
 }
}

(async()=>{
 const {chapters}=await import('../../dist/shrine/chronicle.mjs');
 const {northernChapters}=await import('../../dist/shrine/winter-story.mjs');
 const all=[...chapters,...northernChapters];
 const chapter=id=>all.find(c=>c.id===id);
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',headless:true,
  args:['--disable-dev-shm-usage','--disable-gpu','--disable-webgl','--renderer-process-limit=1']});
 try{
  for(const c of process.env.QA_ALL==='1'?all:['glassfen','bell','scales','saltroad'].map(chapter))await test(browser,c);
  for(const [id,mode] of [['thresh','stall'],['gorge','missing'],['letter','fallback'],['weir','jobs'],['glassfen','demo']])await test(browser,chapter(id),mode);
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
