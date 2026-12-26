// Capture the model viewer for devices without a WebGL2 context.
// Give this script a local stage-diorama URL and a separate output directory.
// Review the images before copying them to dist/v4/diorama/models/stills.
const {chromium}=require('playwright');
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const sharp=require('sharp');
const [, ,root,out]=process.argv;
if(!root||!out)throw Error('Expected the packaged game URL and output directory');
const size={width:700,height:646};

async function capture(browser){
 const {roster,viewCount}=await import('../../dist/v4/diorama/models/cast.mjs');
 const page=await browser.newPage({viewport:size,deviceScaleFactor:1,reducedMotion:'reduce'});
 const issues=[];
 page.on('pageerror',e=>issues.push(e.message));
 page.on('response',r=>{if(r.status()>=400)issues.push([r.status(),r.url()])});
 page.setDefaultTimeout(180000);
 await page.goto(new URL('game/models.html',root).href);
 const court=page.locator('#court'),model=page.locator('#model');
 const ready=()=>page.waitForSelector('body[data-ready=true] #model:enabled',{state:'attached'});
 await ready();
 // The controls normally share the screen. Keep their handlers and let the
 // same resize observer and gallery camera frame the unobscured model.
 await page.addStyleTag({content:`body>header,body>footer,main>:not(canvas){visibility:hidden!important}
  body,main,#court{position:fixed!important;inset:0!important;width:100vw!important;height:100vh!important;margin:0!important;padding:0!important}`});
 await court.waitFor({state:'visible'});
 assert.deepEqual(await court.boundingBox(),{x:0,y:0,...size});
 const filter=new RegExp(process.env.FILTER||'.');
 for(const [index,{key,name}] of roster.entries())if(filter.test(key)){
  await model.selectOption(String(index),{force:true});
  await ready();
  assert.equal(await page.locator('#labels strong').textContent(),name);
  const frames=viewCount(key),hashes=new Set();
  for(let i=0;i<frames;i++){
   await court.evaluate(async(canvas,steps)=>{
    for(let j=0;j<steps;j++)canvas.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}));
    await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
    const gl=canvas.getContext('webgl2');
    if(!gl||gl.isContextLost()||gl.getError())throw Error('Invalid frame');
   },i?32/frames:0);
   const picture=await page.screenshot();
   const {channels}=await sharp(picture).stats();
   assert.ok(channels[0].stdev>12,key+' empty frame');
   const frame=await sharp(picture).resize(350,323).webp({quality:85,effort:5}).toBuffer();
   hashes.add(frame.toString('base64'));
   fs.writeFileSync(path.join(out,key+'-'+i+'.webp'),frame);
  }
  assert.equal(hashes.size,frames,key+' duplicate angle');
  console.log(key,frames);
 }
 assert.deepEqual(issues,[]);
}
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 const mesa=process.env.QA_GL==='mesa';
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM||undefined,
  env:mesa?{...process.env,LIBGL_ALWAYS_SOFTWARE:'1',EGL_PLATFORM:'surfaceless'}:process.env,
  args:mesa?['--disable-dev-shm-usage','--disable-gpu-watchdog','--enable-gpu','--ignore-gpu-blocklist','--use-gl=angle','--use-angle=gl-egl']:[]});
 try{await capture(browser)}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
