// Render every branch with a fresh company, both seals, and all 48 skills.
// The campaign lives in a disposable, local-only Chromium context.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
const base=new URL(process.env.BASE||'http://127.0.0.1:9044');
assert.ok(['localhost','127.0.0.1','[::1]'].includes(base.hostname));
const b=await chromium.launch({executablePath:process.env.BROWSER||'/usr/bin/chromium',args:['--disable-webgl','--disable-gpu','--disable-dev-shm-usage']});
try{
 const p=await b.newPage({hasTouch:true,isMobile:true,viewport:{width:390,height:844}});
 let count=0;const errors=[];
 p.setDefaultTimeout(55000);p.on('pageerror',e=>errors.push(e.message));
 const start=base.origin+'/varda/?v=2&screen=jobs&battle=feast';
 await p.goto(start);await p.waitForSelector('[data-arm-paths]');await p.evaluate(()=>document.fonts.ready);
 for(const state of ['fresh','seals','trained']){
  if(state!=='fresh'){
   await p.evaluate(async which=>{
    const {openCampaign}=await import('/varda/save.mjs');
    const {jobs,restoreCompany}=await import('/varda/gear.mjs');
    const c=openCampaign('?v=2&screen=jobs&battle=feast');
    const data={...c.profile,cleared:['thresh','bell'],trophies:['thresh','bell']};
    if(which==='trained'){
      data.xp=Object.fromEntries(jobs.map(j=>[j.id,750]));
      data.jp=Object.fromEntries(jobs.map(j=>[j.id,342]));
      data.learned=jobs.flatMap(j=>j.skills.map(s=>s.id));
    }
    const profile=restoreCompany(data,which==='trained'?['feast','cistern']:[]);
    if(!c.writeBattle(null,profile,which==='trained'))throw Error('Could not save local fixture');
   },state);
   await p.reload();await p.waitForSelector('[data-arm-paths]');await p.evaluate(()=>document.fonts.ready);
  }
  const roster=await p.locator('template[data-index="job"]').evaluate(el=>JSON.parse(el.dataset.paths).roster);
  assert.equal(roster.length,16);
  assert.equal(roster.filter(row=>row.open).length,({fresh:1,seals:2,trained:16})[state]);
  assert.equal(roster.reduce((n,row)=>n+row.skills.filter(s=>s.trained).length,0),state==='trained'?48:0);
  await p.locator('[data-arm-paths]').tap();
  for(const [w,h] of [[320,480],[344,640],[390,844],[568,267],[640,360],[720,300],[812,375],[1024,768],[1440,900],[2560,1440]]){
    await p.setViewportSize({width:w,height:h});
    const r=await p.evaluate(()=>{
     const problems=[],modal=document.querySelector('.arm-paths'),native=modal.querySelector('select');
     for(let i=0;i<16;i++){
       native.value=''+i;native.dispatchEvent(new Event('change',{bubbles:true}));
       const area=modal.querySelector('article'),choice=area.querySelector('h3').textContent;
       for(const el of modal.querySelectorAll('button,article,footer,.path-hero,article li,article p,h3,h4,.path-level,.path-amount')){
        if(!el.clientWidth)continue;
        const box=el.getBoundingClientRect();
        if(el.scrollWidth>el.clientWidth+2||box.left< -1||box.right>innerWidth+1)problems.push([choice,el.tagName,el.textContent.slice(0,30),el.clientWidth,el.scrollWidth]);
        if(el.matches('button')&&box.height<40)problems.push([choice,'tap',el.innerText.slice(0,20),box.height]);
       }
       if(area.scrollTop!==0)problems.push([choice,'scroll',area.scrollTop]);
     }
     return problems;
    });
    count+=16;if(r.length)errors.push([state,w,r.length,r.slice(0,6)]);
  }
  await p.keyboard.press('Escape');
 }
 assert.deepEqual(errors,[]);
 console.log(count,'branch pages across three profiles, all 16 jobs and ten layouts.');
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
