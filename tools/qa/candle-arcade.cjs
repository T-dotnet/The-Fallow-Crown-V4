// Live 3D town checks. Exercise the entire visible shop sign, not just its centre.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {mkdirSync}=require('node:fs');
const root=process.env.BASE||'http://127.0.0.1:9044';
const out=process.env.QA_SHOTS;
if(out)mkdirSync(out,{recursive:true});
const cases=[[2,390,844,2],[2,1440,900,1],[1,844,390,1],[1,320,568,1],[2,568,320,1]];
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:!process.env.DISPLAY,args:[
  '--disable-gpu-watchdog','--disable-hang-monitor','--disable-dev-shm-usage','--ignore-gpu-blocklist','--enable-unsafe-swiftshader',
  ...(process.env.DISPLAY?['--use-gl=angle','--use-angle=gl']:[])]});
 const errors=[];
 try{
  for(const [v,width,height,dpr] of cases){
   if(process.argv.length>2&&!process.argv.slice(2).includes(String(width)))continue;
   const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:dpr,hasTouch:width<900,reducedMotion:'reduce',ignoreHTTPSErrors:true});
   page.on('pageerror',e=>errors.push([width,e.message]));
   page.on('response',r=>{if(r.status()>=400)errors.push([width,r.url(),r.status()])});
   page.setDefaultTimeout(150000);
   try{
    await page.goto(root+'/varda/?v='+v+'&screen=town&battle=feast');
    await page.locator('.arcade[data-relief=ready]').waitFor();
    await page.evaluate(()=>document.fonts.ready);
    for(const phase of ['normal','in','reset']){
     if(phase!=='normal'){
      if(width!==390&&width!==844)break;
      await page.locator('[data-lens='+phase+']').tap();
      await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))));
     }
     const result=await page.evaluate(()=>{
      const canvas=document.querySelector('.mn-island'),gl=canvas.getContext('webgl2');
      const problems=[];
      const shops=[...document.querySelectorAll('[data-shop]')];
      for(const el of [...shops,...document.querySelectorAll('[data-lens]')]){
       const r=el.getBoundingClientRect();
       if(!r.width&&!el.dataset.shop)continue;
       if(r.x<-.5||r.y<-.5||r.right>innerWidth+.5||r.bottom>innerHeight+.5)problems.push('bounds '+el.outerHTML.slice(0,65));
       if(r.width<37||r.height<37)problems.push('size '+el.outerHTML.slice(0,65));
       for(const f of [.25,.5,.75])if(!el.contains(document.elementFromPoint(r.left+r.width*f,r.top+r.height/2))){
        problems.push('obstructed '+(el.dataset.shop||el.dataset.lens));break;
       }
      }
      return {shops:shops.map(el=>el.dataset.shop),resolution:[canvas.width,canvas.height],gl:gl.getError(),problems};
     });
     console.log(JSON.stringify({v,width,height,phase,...result}));
     if(result.gl||result.shops.length!==4||result.problems.length)errors.push([width,phase,result]);
     if(out)await page.screenshot({path:out+'/town-'+v+'-'+width+'-'+phase+'.jpg',quality:95});
    }
   }catch(e){errors.push([width,e.message.slice(0,245)])}finally{await page.close()}
  }
 }finally{await browser.close()}
 assert.deepEqual(errors,[]);
})().catch(e=>{console.error(e);process.exitCode=1});
