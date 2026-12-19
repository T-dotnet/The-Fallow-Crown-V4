// Compare the optional atlas renderer and the actual original image in one
// deterministic game session. No camera, combat or campaign changes.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const out=process.env.QA_DIR||'/tmp/atlas-density',base=process.argv[2]||'http://127.0.0.1:3000';
const quick=!!process.env.QA_QUICK;
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',headless:!process.env.DISPLAY,args:[
 '--disable-gpu-watchdog','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--ignore-gpu-blocklist',
 ...(process.env.DISPLAY?['--use-gl=angle','--use-angle=gl']:[])]});
 const errors=[];
 try{
  for(const [w,h,dpr,chapter] of [[816,757,2,'glassfen'],[931,656,2,'glassfen'],[1920,1080,2,'glassfen'],[2560,1440,2,'scales'],[1440,900,1,'scales']]){
   const page=await browser.newPage({viewport:{width:w,height:h},deviceScaleFactor:dpr,ignoreHTTPSErrors:process.env.QA_ALLOW_TEST_CERT==='1'});
   page.setDefaultTimeout(180000);
   page.on('pageerror',err=>{errors.push(err.message);console.error(err.message)});
   page.on('console',e=>{if(/GL_INVALID|INVALID_FRAMEBUFFER|Shader Error|original painted atlas|WebGL: INVALID|^ERROR:/i.test(e.text())){errors.push(e.text());console.error(e.text())}});
   page.on('response',r=>{if(r.status()>=400&&!r.url().includes('favicon'))console.warn(r.status(),r.url())});
   await page.goto(base+'/crown.html?screen=map&chapter='+chapter+'&capture=1');
   await page.waitForSelector('#engraving:visible');
   await page.waitForFunction(()=>!document.body.classList.contains('loading'));
   await page.evaluate(()=>document.fonts.ready);
   const get=()=>page.evaluate(()=>{
    const canvas=document.querySelector('#engraving'),image=document.querySelector('#painted'),box=image.getBoundingClientRect();
    const gl=canvas.getContext('webgl2');
    return [gl.drawingBufferWidth,gl.drawingBufferHeight,gl.getError(),Math.round(box.width*devicePixelRatio),canvas.nextElementSibling?.width,Math.round(box.x),Math.round(box.y)];
   });
   assert.equal(await page.getByRole('button',{name:'3D map',exact:true}).count(),0);
   assert.equal(await page.locator('.map-zoom button').count(),2);
   if(chapter==='glassfen'){
    await page.waitForFunction(()=>document.querySelectorAll('#atlas-plates img').length>=2&&[...document.querySelectorAll('#atlas-plates img')].every(e=>e.naturalWidth>1300&&e.style.opacity==='1'));
   }
   const meta=await get();
   console.log(chapter,w,meta);
   assert.equal(meta[0],w*dpr);assert.equal(meta[2],0);
   const cap=name=>page.screenshot({path:out+'/'+chapter+'-'+w+'-'+name+'.png',timeout:180000});
   await cap('detail');
   await page.locator('#engraving,#atlas-plates').evaluateAll(elements=>elements.forEach(e=>e.style.visibility='hidden'));
   await cap('original');
   await page.locator('#engraving,#atlas-plates').evaluateAll(elements=>elements.forEach(e=>e.style.visibility=''));
   await page.mouse.move(w*.48,h*.5);await page.mouse.wheel(0,-130);
   await page.waitForFunction(old=>Math.round(document.querySelector('#painted').getBoundingClientRect().width*devicePixelRatio)>old||document.querySelector('#painted').getBoundingClientRect().width>=innerWidth*3.1,meta[3]);
   await page.waitForSelector('#engraving:visible');
   const close=await get();assert.ok(close[3]>meta[3]||close[3]/meta[3]>.999);
   await page.mouse.move(w*.48,h*.5);await page.mouse.down();await page.mouse.move(w*.24,h*.32,{steps:5});await page.mouse.up();
   await page.waitForSelector('#engraving:visible');
   const pan=await get();assert.ok(pan[5]<close[5]||pan[6]<close[6]);
   await page.locator('.map-zoom [data-act="north"]').click();
   await page.waitForSelector('#engraving:visible');
   const all=await get();assert.equal(await page.locator('#atlas-plates').isVisible(),false);assert.ok(all[3]<close[3]);assert.equal(all[2],0);
   if(w===816){
    await page.setViewportSize({width:1152,height:680});await page.waitForFunction(()=>document.querySelector('#engraving').width===2304);
    await page.locator('.map-zoom [data-act="focus"]').click();
    await page.waitForSelector('#engraving:visible');
    await page.locator('.atlas .quay').click();
    await page.waitForFunction(()=>document.querySelector('#engraving').width===1);
   }
   await page.close();
   if(quick)break;
  }
 }finally{await browser.close()}
 assert.deepEqual(errors,[]);
 console.log('Atlas density, pan, zoom, resize, clearing and WebGL passed.');
})().catch(err=>{console.error(err);process.exitCode=1});
