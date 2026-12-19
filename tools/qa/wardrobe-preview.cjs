// BASE=http://127.0.0.1:9044 node tools/qa/wardrobe-preview.cjs
// QA_SHOTS and a display also capture the full 3D preview on phone and desktop.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const base=process.env.BASE||'http://127.0.0.1:9044';
const out=process.env.QA_SHOTS,gl=!!process.env.DISPLAY;
if(out)fs.mkdirSync(out,{recursive:true});

(async()=>{
 const {jobs,fittingHref}=await import('../cinema/dressing/portraits.mjs');
 assert.equal(jobs.length,14);
 const b=await chromium.launch({headless:!gl,executablePath:process.env.BROWSER||'/usr/bin/chromium',args:[
  '--disable-gpu-watchdog','--disable-dev-shm-usage','--ignore-gpu-blocklist',
  ...(gl?['--use-gl=angle','--use-angle=gl']:['--disable-webgl','--disable-gpu'])]});
 const errors=[];
 try{
  for(const [w,h] of [[390,844],[1440,960]]){
   const page=await b.newPage({viewport:{width:w,height:h},hasTouch:w===390,isMobile:w===390,ignoreHTTPSErrors:true});
   page.on('pageerror',e=>errors.push(e.message));
   page.setDefaultTimeout(gl?120000:20000);
   const changes=()=>page.evaluate(()=>JSON.stringify(Object.entries(localStorage).filter(([k])=>/profile|ledger|lantern|varda/.test(k))));
   let n=0;
   for(const [i,j] of jobs.entries()){
    if(gl&&!['corsair','regent'].includes(j.id))continue;
    const url=new URL(fittingHref(j));
    const path=url.pathname+url.search;
    if(n===0||j.id==='regent'){
     await page.goto(base+path);
     await page.waitForSelector('.arm-job[data-ref="j0"][aria-pressed="true"]');
    }
    const before=await changes();
    if(j.id==='regent'||n===0){
     await page.goto('about:blank');
    }
    await page.goto(base+path+url.hash);
    const choice=page.locator('.arm-job[data-ref="j'+i+'"][aria-pressed="true"]');
    await choice.waitFor();
    assert.equal(await page.locator('.arm-job[data-equipped]').getAttribute('data-ref'),'j0');
    assert.ok((await choice.getAttribute('aria-label')).startsWith(j.name),j.id);
    const trial=j.id==='regent'?'.roll h2':'#detail h2';
    assert.equal(await page.locator(trial).first().textContent(),j.name);
    if(gl){
     await page.waitForSelector('figure[data-scene="ready"]');
     await page.evaluate(()=>document.fonts.ready);
     await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>r())))));
    }
    if(out&&['corsair','regent'].includes(j.id))await page.screenshot({path:out+'/'+j.id+'-'+w+'.jpg',quality:94});
    assert.equal(await changes(),before,'fitting must not edit a journal or equip '+j.id);
    n++;
   }
   console.log(w,n,'direct fitting links, selections and saves verified');
   await page.close();
  }
  assert.deepEqual(errors,[]);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
