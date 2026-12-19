// Reproduce a high density desktop backing store, including the display
// sizes seen on Mac. This measures the actual WebGL buffer, not CSS alone.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const out=process.env.QA_DIR||'/tmp/retina-check';
const base=(process.argv[2]||'http://127.0.0.1:3000').replace(/\/$/,'');
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:!process.env.DISPLAY,args:[
 '--disable-gpu-watchdog','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--ignore-gpu-blocklist',
 ...(process.env.DISPLAY?['--use-gl=angle','--use-angle=gl']:[])]});
 const errors=[];
 try{
  for(const game of ['glassfen','choir']){
   const p=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:2,ignoreHTTPSErrors:process.env.QA_ALLOW_TEST_CERT==='1'});
   p.setDefaultTimeout(180000);
   p.on('pageerror',err=>errors.push(err.message));
   p.on('console',e=>{if(/GL_INVALID|INVALID_FRAMEBUFFER|Shader Error/i.test(e.text()))errors.push(e.text())});
   await p.goto(base+(game==='glassfen'?'/glassfen-3d.html?capture&new=1':'/v2/?capture'));
   await p.waitForFunction(k=>!!window[k],game);
   for(const step of [0,1,2]){
    const [width,height]=step===0?[1440,900]:game==='glassfen'?[832,767]:[1024,586];
    await p.setViewportSize({width,height});
    const result=await p.evaluate(({game,step})=>{
     const app=window[game],v2=game==='choir',c=document.querySelector('canvas'),gl=c.getContext('webgl2');
     if(step===1){
      if(v2)app.send('quality');else app.send('quality','low');
     }
     if(step===2){
      if(v2){app.send('quality');app.send('close');Object.assign(app.cam,{zoom:2.7,z:3.1})}
      else{app.send('quality','high');app.vm.cam.zoom=3.12}
     }
     app.resize();if(v2)app.render();else app.paint();
     const dims=[gl.drawingBufferWidth,gl.drawingBufferHeight];
     return {dims,css:[c.clientWidth,c.clientHeight],ratio:devicePixelRatio,error:gl.getError(),lost:gl.isContextLost()};
    },{game,step});
    console.log(game,step,JSON.stringify(result));
    assert.deepEqual(result.css,[width,height]);
    if(step!==1)assert.deepEqual(result.dims,[width*2,height*2]);else assert.ok(result.dims[0]<width*2);
    assert.equal(result.error,0);assert.equal(result.lost,false);
    if(step!==1)await p.screenshot({path:out+'/'+game+'-'+step+'.jpg',quality:98,scale:'device',animations:'disabled'});
   }
   await p.close();
  }
  assert.deepEqual(errors,[]);
  console.log('Both live renderers passed native DPR 2 and quality switching.');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
