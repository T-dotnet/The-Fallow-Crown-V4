const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const out=process.env.QA_DIR||'/tmp/chronicles-proof';
const base=(process.argv[2]||'http://127.0.0.1:3000').replace(/\/$/,'');
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--disable-dev-shm-usage','--disable-gpu']});
 try{
  const page=await browser.newPage({viewport:{width:1366,height:840},hasTouch:true,ignoreHTTPSErrors:process.env.QA_ALLOW_TEST_CERT==='1',reducedMotion:'reduce'});
  page.setDefaultTimeout(75000);
  const errors=[];
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  page.on('response',resp=>{if(resp.status()>=400)errors.push([resp.url(),resp.status()])});
  const get=sel=>page.locator(sel),tap=async s=>get(s).first().tap();
  const shot=async label=>{
   await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].filter(el=>el.offsetWidth>0).map(img=>img.decode()))});
   await page.screenshot({path:out+'/'+label+'.jpg',quality:94,animations:'disabled'});
  };
  await page.goto(base+'/crown.html');await get('.cover nav').waitFor();
  assert.equal(await get('.cover-foot, .cover [data-act="volume"], .cover [data-act="challenge"], .cover [data-val="story"]').count(),0);
  await shot('menu');
  const before=await page.evaluate(()=>JSON.stringify({...localStorage}));
  await tap('.diary-link');await get('.di-contents').waitFor();await shot('diary');
  const total=await get('.di-progress').textContent();
  await tap('[data-d=chronicles]');
  for(const [w,h] of [[1366,840],[390,844],[320,568],[844,390],[568,320]]){
   await page.setViewportSize({width:w,height:h});
   for(const i of [0,1,2,3,4]){
    await tap('[data-d=chronicles][data-key="'+i+'"]');
    assert.equal(await get('.di-era[aria-pressed=true]').textContent(),['I','II','III','IV','V'][i]);
    if(i===2)await shot('chronicles-'+w);
    assert.ok(await get('.di-chronicles h3').textContent());
    assert.equal(await get('.di-progress').textContent(),total);
    assert.equal(await get('.di-chronicles').evaluate(e=>e.scrollWidth-e.clientWidth),0);
   }
   await page.keyboard.press('ArrowRight');assert.equal(await get('.di-era[aria-pressed=true]').textContent(),'I');
   await tap('.di-back');await shot('contents-'+w);
   await tap('[data-d=chronicles]');
   console.log(w,h,'all five acts');
  }
  await tap('.di-back');await tap('.di-back');await get('.cover nav').waitFor();
  assert.equal(await page.evaluate(()=>JSON.stringify({...localStorage})),before);
  await page.goto(base+'/crown.html?screen=diary&edition=complete');await get('.di-contents').waitFor();
  await tap('[data-d=chronicles]');await tap('.di-era[data-key="4"]');await tap('.di-back');
  assert.match(await get('.di-progress').textContent(),/100\s*\/\s*100/);
  assert.deepEqual(errors,[]);
  console.log('Chronicles in both editions, progress preserved.');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
