// Serve dist on port 3000, then run node tools/qa/v1-ui-loading.cjs [base URL].
// Hold the game import until the real page shows its route-specific painting.
// Only the WebGL renderer is substituted. Mount, HUD and asset requests are real.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=(process.argv[2]||'http://127.0.0.1:3000').replace(/\/$/,'');
const paintings=/\/(ledger|winter-peaks)\.webp$/;
const filename=url=>url.split('/').pop();
const cases=[
 ['','Glassfen','ledger.webp'],
 ['bell','The Drowned Bell','ledger.webp'],
 ['scales','The Winter Scales','winter-peaks.webp'],
 ['thresh','The Gilded Thresher','winter-peaks.webp','stall'],
 ['gorge','The Night Watch','winter-peaks.webp','missing'],
];

async function test(browser,[id,title,painting,mode='normal']){
 const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,reducedMotion:'reduce'});
 page.setDefaultTimeout(45000);
 const errors=[],requested=[];
 let start,finish;
 const importing=new Promise(resolve=>{start=resolve});
 const downloading=new Promise(resolve=>{finish=resolve});
 page.on('pageerror',error=>errors.push(error.message));
 page.on('request',request=>{if(paintings.test(request.url()))requested.push(filename(request.url()))});
 try{
  await page.route('**/shrine/main.mjs',async route=>{
   await importing;
   await route.continue();
  });
  await page.route('**/shrine/theatre.mjs',route=>route.fulfill({
   contentType:'text/javascript',
   body:`export function makeStage(){
    const origin=()=>[0,0,0];
    return {resize(){},art:{project:origin},giant:{anchor:origin},draw({s}){
     const ids=['mara',...s.foes.map(v=>v.id),...s.allies.map(v=>v.id)];
     return {poses:Object.fromEntries(ids.map(id=>[id,{pos:origin()}]))};
    }};
   }`
  }));
  await page.route(paintings,async route=>{
   if(mode==='missing')return route.abort('failed');
   if(mode==='stall')await downloading;
   await route.continue();
  });
  const [request]=await Promise.all([
   page.waitForRequest(request=>paintings.test(request.url())),
   page.goto(base+'/glassfen-3d.html?capture=1'+(id?'&battle='+id:''),{waitUntil:'commit'})
  ]);
  await page.locator('#veil:not([data-pending])').waitFor();
  await page.waitForFunction(()=>getComputedStyle(document.querySelector('#veil')).backgroundImage.includes('.webp'));
  assert.equal(await page.locator('#veil h1').innerText(),title);
  assert.match(await page.locator('#veil small').innerText(),painting==='ledger.webp'?/^Act I\b/i:/^Act II\b/i);
  assert.equal(await page.title(),'The Fallow Crown · '+title);
  const background=await page.locator('#veil').evaluate(el=>getComputedStyle(el).backgroundImage);
  assert.ok(background.includes('/'+painting),background);
  // A slow image must still be outstanding when the playable HUD appears.
  assert.deepEqual(requested,[painting]);
  start();
  await page.waitForFunction(()=>window.glassfen||!document.querySelector('#rescue').hidden);
  assert.equal(await page.evaluate(()=>window.glassfen?.vm.chapter.id),id||'glassfen');
  assert.ok(await page.locator('#hud').isVisible());
  assert.equal(await page.locator('#rescue').isVisible(),false);
  finish();
  const response=await request.response();
  if(mode==='missing')assert.equal(response,null);
  else{
   assert.equal(response?.status(),200);
   assert.ok((await response.body()).length>0);
  }
  assert.deepEqual(requested,[painting]);
  assert.deepEqual(errors,[]);
  console.log(id||'glassfen',painting,mode,'ready');
 }finally{
  start();finish();
  await page.close();
 }
}

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',headless:true,
  args:['--disable-dev-shm-usage','--disable-gpu','--disable-webgl','--renderer-process-limit=1']});
 try{
  for(const entry of cases)await test(browser,entry);
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
