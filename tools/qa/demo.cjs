// Follow the same controls a visitor gets. No capture hooks or campaign writes.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const out=process.env.QA_DIR||'/tmp/demo-proof';
const base=(process.argv[2]||'http://127.0.0.1:3000').replace(/\/$/,'');
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:!process.env.DISPLAY,args:[
 '--disable-gpu-watchdog','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--ignore-gpu-blocklist',
 ...(process.env.DISPLAY?['--use-gl=angle','--use-angle=gl']:[])]});
 const errors=[];
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,ignoreHTTPSErrors:process.env.QA_ALLOW_TEST_CERT==='1',reducedMotion:'reduce'});
  page.setDefaultTimeout(90000);
  page.on('pageerror',err=>{errors.push(err.message);console.error(err.message)});
  page.on('response',resp=>{if(resp.status()>=400)errors.push([resp.url(),resp.status()])});
  const get=sel=>page.locator(sel),tap=async sel=>get(sel).first().tap();
  const shot=async label=>page.screenshot({path:out+'/'+label+'.jpg',quality:94});
  const snapshot=()=>page.evaluate(()=>JSON.stringify({...localStorage}));
  await page.goto(base+'/visit/');await get('#reel .item').first().waitFor();
  await page.evaluate(async()=>{
   const {freshBook,createVault}=await import('/shrine/vault.mjs');
   const book={...freshBook(),where:'tavern',map:'mill'};
   createVault().put(book);createVault().put(book,'2');
   localStorage.setItem('fallow-crown:glassfen:shrine:v2:prefs','{"sound":false,"cinema":true}');
  });
  const before=await snapshot();
  await tap('a.play');await get('body[data-ready=true]').waitFor();
  assert.match(page.url(),/\/demo(\.html)?$/);
  await shot('demo-intro');
  await tap('.bh-title');
  assert.equal(await get('dialog[open] [data-order=book]').count(),1);
  assert.equal(await get('dialog[open] [data-order=book]').first().getAttribute('data-id'),'visit');
  assert.equal(await get('.bh-hire, a[href*="screens"], [data-id=map], [data-id=load]').count(),0);
  await tap('[data-order=fast]');await tap('[data-order=close]');
  assert.equal(await snapshot(),before);
  console.log('Mini-site demo opened without reading the active chapter or changing preferences.');
  await page.goto(base+'/demo.html?battle=thresh&screen=title&new=1&panel=jobs&back=town&capture=1');
  await get('body[data-ready=true]').waitFor();
  assert.equal(await page.evaluate(()=>typeof window.glassfen),'undefined');
  assert.match(await get('.bh-title').textContent(),/Glassfen/);
  const win='move.E6 lightning.I6 end move.F6 parry end strike.G6 move.I6 end move.J7 dodge end move.K6 beacon';
  for(const order of win.split(' ')){
   const [key,to]=order.split('.');
   const status=await page.evaluate(({key,to})=>{
    const touch=selector=>{
     const node=document.querySelector(selector);
     if(!node||node.disabled||!node.getClientRects().length)throw Error(key+' could not tap '+selector);
     node.click();
    };
    if(key==='end')touch('[data-do=end]');
    else{
     const group=key==='lightning'?'magic':['dodge','parry'].includes(key)?'guard':'';
     if(group)touch('[data-do=submenu][data-value="'+group+'"]');
     touch('[data-do=choose][data-value="'+key+'"]');
     if(to){
      touch('[data-do=targets]');
      touch('[data-order=tile][data-id="'+to+'"]');
     }
     touch('[data-do=confirm]');
    }
    const playing=!document.getElementById('cinematic').hidden;
    if(playing)document.querySelector('#skip').click();
    return {playing,ready:document.querySelector('#cinematic').hidden};
   },{key,to});
   assert.ok(status.ready);
   if(order==='parry')await page.setViewportSize({width:844,height:390});
   if(order==='dodge')await page.setViewportSize({width:390,height:844});
   console.log(order,status);
  }
  await get('dialog[open][data-outcome=win]').waitFor();await shot('demo-win');
  assert.equal(await get('[data-order=continue], [data-id=map], [data-do=book], [data-id=load]').count(),0);
  assert.equal(await snapshot(),before);
  await tap('[data-order=restart]');await get('[data-do=targets]').first().waitFor();
  await tap('.bh-title');await tap('[data-order=book][data-id=visit]');
  await get('#reel').waitFor();
  assert.match(page.url(),/\/visit\/$/);
  assert.equal(await snapshot(),before);
  assert.deepEqual(errors,[]);
  console.log('First battle won, replay and site exit work. No save, diary or preference changes.');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
