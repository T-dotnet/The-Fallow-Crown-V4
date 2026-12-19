// Exercise the real controls and saves, including when no 3D context is
// available. Set QA_SHOTS for review images. DISPLAY also checks the V1 field.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {mkdirSync}=require('node:fs');
const base=process.env.BASE||'http://127.0.0.1:9044';
const out=process.env.QA_SHOTS,gl=!!process.env.DISPLAY;
const routes={
 v2:'/v2/jobs/?battle=glassfen&back=town',
 v1:'/glassfen-3d.html?panel=jobs&back=map&from=glassfen',
 city:'/varda/?v=2&screen=jobs&battle=feast',
 kiln:'/lantern/?v=1&screen=jobs&battle=kiln',
 ferry:'/lantern/?v=2&screen=jobs&battle=mooring'
};
const list=process.argv.length>2?process.argv.slice(2):Object.keys(routes).filter(id=>id!=='v1'||gl);
if(out)mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({headless:!gl,executablePath:process.env.BROWSER||'/usr/bin/chromium',args:[
 '--disable-gpu-watchdog','--disable-dev-shm-usage','--disable-hang-monitor','--ignore-gpu-blocklist',
 ...(gl?['--use-gl=angle','--use-angle=gl','--enable-unsafe-swiftshader']:['--disable-webgl','--disable-gpu'])]});
 try{
  for(const id of list){
   const errors=[];
   const page=await browser.newPage({hasTouch:true,viewport:{width:1280,height:850},ignoreHTTPSErrors:true,reducedMotion:'reduce'});
   page.setDefaultTimeout(gl?130000:24000);
   page.on('pageerror',e=>errors.push(e.message));
   const pick='[data-arm-paths]',modal='dialog.arm-paths[open]';
   const snap=async label=>{if(out)await page.screenshot({path:out+'/'+id+'-'+label+'.jpg',quality:88})};
   const $=s=>page.locator(s);
   const tap=s=>$(s).tap();
   const control=async i=>{
    if(await $('.path-picker').isVisible())await $('.path-picker select').selectOption(String(i));
    else await tap('[data-view="'+i+'"]');
   };
   const same=async()=>page.evaluate(()=>JSON.stringify(Object.fromEntries(Object.entries(localStorage).filter(([k])=>/profile|ledger|lantern|varda/.test(k)))));
   await page.goto(base+routes[id]+(id==='v2'?'&tab=paths':''));
   await $(pick).waitFor();
   if(id==='v2'){
    await $(modal).waitFor();
    await tap('[data-close-paths]');
    await $(modal).waitFor({state:'detached'});
   }
   await page.evaluate(()=>document.fonts.ready);
   const initial=await same();
   await tap(pick);await $(modal).waitFor();
   assert.equal(await $('.path-paper [data-view]').count(),16);
   assert.equal(await $('.path-paper select option').count(),16);
   const cases=gl?[[1280,850],[390,844]]:[[1440,950],[390,844],[320,480],[568,267],[844,390],[1024,768],[1920,1080]];
   for(const [width,height] of cases){
    await page.setViewportSize({width,height});
    await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
    for(const k of [0,11,14]){
     await control(k);
     if(k===11){
      assert.equal(await $('.path-paper article ol li').count(),3);
      assert.match(await $('.path-paper article').innerText(),/Crown Warden/i);
      assert.equal(await $('.path-paper article h3').textContent(),'Quay Corsair');
      if([390,1440,1280,568].includes(width))await snap(width);
      const firstStepVisible=await page.evaluate(()=>{
       const step=document.querySelector('.path-paper article ol li');
       return step.getBoundingClientRect().bottom<=document.querySelector('.path-paper footer').getBoundingClientRect().top+1;
      });
      assert.ok(firstStepVisible,id+' '+width+'x'+height+' first prerequisite gets clipped');
     }
     if(k===14){
      assert.equal(await $('.path-paper article h3').textContent(),'Secret job 1');
      assert.equal(await $('.path-paper [data-preview]').isVisible(),false);
     }
     const issues=await page.evaluate(()=>{
      const issues=[];
      for(const e of document.querySelectorAll('.arm-paths :is(.path-paper,article,header,footer,button,nav,.path-hero,h2,h3,.path-picker),.arm-bar')){
       if(!e.clientWidth)continue;
       const r=e.getBoundingClientRect();
       if(r.x< -1||r.right>innerWidth+1||e.scrollWidth>e.clientWidth+2)
        issues.push([e.className||e.tagName,e.textContent.slice(0,22),Math.floor(r.x),Math.ceil(r.right),e.clientWidth,e.scrollWidth]);
       if(e.matches('footer,header')&&(r.bottom>innerHeight+1||r.y< -1))issues.push('vertical '+e.tagName);
      }
      return issues;
     });
     assert.deepEqual(issues,[],id+' '+width+' '+k+JSON.stringify(issues));
    }
   }
   await control(11);await tap('button[data-visit="6"]');
   assert.equal(await $('.path-paper article h3').textContent(),'Fen Ranger');
   await tap('button[data-return]');
   assert.equal(await $('.path-paper article h3').textContent(),'Quay Corsair');
   await tap('[data-preview]');await $(modal).waitFor({state:'detached'});
   await $('.arm-job[data-ref=j11][aria-pressed=true]').waitFor();
   await tap(pick);await page.keyboard.press('Escape');
   await $(modal).waitFor({state:'detached'});
   assert.ok(await $(pick).isVisible());
   assert.equal(await same(),initial);
   assert.deepEqual(errors,[]);
   console.log(id,cases.length,'layouts, preview, branches, Escape, no save changes');
   await page.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
