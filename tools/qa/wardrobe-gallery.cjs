// Serve the staged cinema directory. No interaction with a campaign save.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const base=process.env.BASE||'http://127.0.0.1:9178';
const out=process.env.QA_SHOTS;
if(out)fs.mkdirSync(out,{recursive:true});
(async()=>{
 const {jobs,fittingHref}=await import('../cinema/dressing/portraits.mjs');
 const b=await chromium.launch({executablePath:process.env.BROWSER||'/usr/bin/chromium',args:['--disable-gpu','--disable-dev-shm-usage']});
 const errors=[];
 const captures=[];
 try{
  const page=await b.newPage({hasTouch:true,isMobile:true,viewport:{width:390,height:844},ignoreHTTPSErrors:true});
  page.setDefaultTimeout(18000);
  page.on('pageerror',e=>errors.push(e.message));
  page.on('response',r=>{if(!r.ok()&&r.status()!==304)errors.push(r.url())});
  const $=s=>page.locator(s);
  const tap=s=>$(s).tap();
  const settle=async()=>page.evaluate(async()=>{
   await document.fonts.ready;
   await Promise.all([...document.querySelectorAll('img[src]')].map(im=>im.decode()));
   await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
  });
  const shot=async name=>{
   if(out){
    await settle();
    await page.screenshot({path:out+'/'+name+'.jpg',quality:86});
   }
  };
  await page.goto(base+'/dressing/#jobs/warden');
  await $('#jobs[aria-current]').waitFor();
  const every=jobs.map(j=>({id:j.id,name:j.name,href:fittingHref(j)}));
  for(const [i,job] of every.entries()){
   await $('#minis a').nth(i).tap();
   await page.waitForFunction(name=>document.querySelector('figure h2').textContent===name,job.name);
   assert.equal(await $('#play').getAttribute('href'),job.href);
   await tap('#skills');
   assert.equal(await $('.leaf .try').getAttribute('href'),job.href);
   assert.equal(await $('.leaf h3').textContent(),job.name);
   assert.equal(await $('.leaf .guide-cost').count(),3);
   assert.doesNotMatch(await $('.leaf').innerText(),/undefined|NaN|\b0 Focus\b/);
   await page.keyboard.press('Escape');
   await $('#guide').waitFor({state:'hidden'});
  }
  const shared='jobs/warden/corsair/skills';
  await page.goto(base+'/dressing/#'+shared);
  await $('#guide[open]').waitFor();
  await page.reload();
  await page.keyboard.press('ArrowRight');
  assert.equal(await page.evaluate(()=>location.hash),'#'+shared);
  await $('#guide[open]').waitFor();
  assert.equal(await $('.leaf .try').nth(1).getAttribute('href'),every.find(j=>j.id==='corsair').href);
  await page.keyboard.press('Escape');
  await page.waitForFunction(()=>location.hash==='#jobs/warden/corsair');
  await tap('#pair');
  await tap('#company');
  await $('#skills').waitFor({state:'hidden'});
  assert.equal(await $('#play').getAttribute('href'),fittingHref(null));
  assert.equal(await $('#minis a').count(),9);
  await tap('#jobs');
  for(const [w,h] of [[390,844],[320,480],[375,660],[430,932],[568,267],[660,360],[740,466],[768,1024],[844,390],[1070,970],[1440,900],[2560,1440]]){
   await page.setViewportSize({width:w,height:h});
   for(const pair of [false,true]){
    const id=pair?'jobs/founder/censer':'jobs/regent';
    await page.goto(base+'/dressing/#'+id);
    await page.waitForFunction(n=>document.querySelectorAll('figure:not([hidden])').length===n,pair?2:1);
    await page.evaluate(()=>scrollTo(0,0));
    await settle();
    const check=async kind=>page.evaluate(kind=>{
     const issues=[];
     if(kind==='dialog'){
      const cover=document.querySelector('#guide').getBoundingClientRect(),paper=document.querySelector('.binding').getBoundingClientRect();
      if(Math.abs(cover.height-paper.height-10)>1)issues.push(['binding',cover.height,paper.height]);
     }
     const subjects=kind==='dialog'?'.binding,.guide-top,.guide-top button,.sheets,.leaf,.leaf>*':'.controls,.tabs a,#skills,#pair,footer';
     if(document.documentElement.scrollWidth>innerWidth+2)issues.push('page width '+document.documentElement.scrollWidth+' > '+innerWidth);
     for(const e of document.querySelectorAll(subjects)){
      const r=e.getBoundingClientRect();
      if(!r.width)continue;
      if(r.left< -1||r.right>innerWidth+1||e.scrollWidth>e.clientWidth+2)issues.push([e.tagName,e.className,r.x,r.right,e.scrollWidth,e.clientWidth]);
      if(e.matches('button,.tabs a')){
       const t=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
       if(!e.contains(t)||r.height<43)issues.push(['target',e.id,r.height,t?.outerHTML.slice(0,40)]);
      }
     }
     return issues;
    },kind);
    const inspect=async type=>{
     const issues=await check(type);
     if(issues.length)errors.push([w,h,pair,type,issues]);
    };
    await inspect('base');
    if([390,320,568,1440].includes(w))await shot('shelf-'+w+'-'+pair);
    await tap('#skills');
    await $('#guide[open]').waitFor();
    await settle();
    assert.equal(await $('.leaf').count(),pair?2:1);
    await inspect('dialog');
    if([390,320,568,844,1440].includes(w))await shot('guide-'+w+'-'+pair);
    await page.evaluate(()=>{const s=document.querySelector('.sheets');s.scrollTop=s.scrollHeight});
    if(pair){
     assert.equal(await $('.leaf .try').nth(1).getAttribute('href'),every.find(j=>j.id==='censer').href);
     if([320,390,1440].includes(w))await shot('end-'+w);
    }
    await tap('.guide-top button');
    await $('#guide').waitFor({state:'hidden'});
    assert.equal(await page.evaluate(()=>document.activeElement.id),'skills');
    captures.push(id);
   }
  }
  console.log('Checked',every.length,'jobs,',captures.length,'gallery and skill layouts.');
  assert.deepEqual(errors,[]);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
