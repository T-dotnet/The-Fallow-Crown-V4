// Real draws at UHD and 5K in a fresh 2× browser. Only the center sample
// is read back, to avoid encoding an entire display for a pass/fail test.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=(process.argv[2]||'http://127.0.0.1:3000').replace(/\/$/,'');
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:!process.env.DISPLAY,args:[
 '--disable-gpu-watchdog','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--ignore-gpu-blocklist',
 ...(process.env.DISPLAY?['--use-gl=angle','--use-angle=gl']:[])]});
 const errors=[];
 try{
  for(const [path,key] of [['/glassfen-3d.html?capture&new=1','glassfen'],['/v2/?capture','choir'],['/crown.html?screen=town&capture','realm']]){
   const page=await browser.newPage({viewport:{width:1920,height:1080},deviceScaleFactor:2,ignoreHTTPSErrors:process.env.QA_ALLOW_TEST_CERT==='1'});
   page.setDefaultTimeout(280000);
   page.on('pageerror',err=>errors.push(err.message));
   page.on('console',e=>{if(/GL_INVALID|INVALID_FRAMEBUFFER|Shader Error/i.test(e.text()))errors.push(e.text())});
   await page.goto(base+path,{waitUntil:'domcontentloaded'});
   await page.waitForFunction(()=>document.body.dataset.ready==='true');
   for(const [width,height] of [[1920,1080],[2560,1440]]){
    await page.setViewportSize({width,height});
    await page.waitForFunction(({key,width})=>document.querySelector(key==='realm'?'#realm':'canvas').width===2*width,{key,width});
    const result=await page.evaluate(key=>{
     const c=document.querySelector(key==='realm'?'#realm':'canvas'),gl=c.getContext('webgl2');
     const app=window[key];
     if(key==='glassfen')app.paint();else if(key==='choir')app.render();
     let sample;
     if(key!=='realm'){
      const data=new Uint8Array(4*20*20);
      gl.readPixels(Math.floor(c.width/2),Math.floor(c.height/2),20,20,gl.RGBA,gl.UNSIGNED_BYTE,data);
      sample=new Set(data).size;
     }
     return {dims:[gl.drawingBufferWidth,gl.drawingBufferHeight],mode:key==='glassfen'?app.vm.quality:key==='choir'?app.vm.high?'high':'balanced':'town',sample,error:gl.getError(),lost:gl.isContextLost()};
    },key);
    console.log(key,JSON.stringify(result));
    assert.deepEqual(result.dims,[width*2,height*2]);
    assert.ok(key==='realm'||result.sample>10);
    assert.ok(key==='realm'||result.mode==='high');
    assert.equal(result.error,0);assert.equal(result.lost,false);
   }
   await page.close();
  }
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
