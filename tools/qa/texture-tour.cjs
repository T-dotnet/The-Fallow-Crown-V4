// Exercise actual game routes and WebGL programs with independent save stores.
// Usage: QA_SHOTS=/tmp/frames node tools/qa/texture-tour.cjs [1:ford 2:choir ...]
// BASE points at the production deployment or a local server for dist.
// Use QA_SIZE=1920x1080x2 for Retina, QA_TOUCH=1 for mobile, QA_HIGH=1 to
// exercise High on touch devices and QA_WEBP=91 to record WebP from Chromium.
const {chromium}=require('playwright');
const {mkdirSync,writeFileSync}=require('node:fs');
const assert=require('node:assert/strict');
const base=process.env.BASE||'http://127.0.0.1:9044';
const [width,height,dpr=1]=(process.env.QA_SIZE||'1280x720x1').split('x').map(Number);
const touch=Boolean(+process.env.QA_TOUCH);
const high=Boolean(+process.env.QA_HIGH);
const webp=+process.env.QA_WEBP||0;
const out=process.env.QA_SHOTS;
if(out)mkdirSync(out,{recursive:true});
const all=[];
function register(edition,id,route){
 all.push({key:edition+':'+id,id,edition,route:route+(route.includes('?')?'&':'?')+'capture&new=1'});
}
(async()=>{
 const {winterChapters}=await import('../../dist/shrine/winter-index.mjs');
 const {roadIds}=await import('../../dist/shrine/road-board.mjs');
 const {ids}=await import('../../dist/varda/maps.mjs');
 const {campaignIds}=await import('../../dist/v2/acts/boards.mjs');
 register(2,'choir','/v2/');
 for(const id of ['glassfen',...roadIds,'bell',...winterChapters]){
  register(1,id,'/glassfen-3d.html?battle='+id);
  if(id!=='glassfen')assert.ok(campaignIds.includes(id),id+' missing in V2');
  register(2,id,id==='glassfen'?'/v2/glassfen/?journey=1':'/v2/acts/battle.html?battle='+id);
 }
 for(const id of ids)for(const v of [1,2])register(v,id,'/varda/?v='+v+'&screen=battle&battle='+id);
 const filter=process.argv.slice(2),tour=filter.length?filter.map(k=>all.find(x=>x.key===k)):all;
 assert.ok(tour.length&&tour.every(Boolean),'Unknown or empty tour');
 console.log('Checking',tour.length,'encounters at',width,height,dpr,'touch',touch);
 const failures=[];
 const browser=await chromium.launch({executablePath:process.env.BROWSER||'/usr/bin/chromium',
  headless:!process.env.DISPLAY,args:['--disable-gpu-watchdog','--disable-hang-monitor','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--ignore-gpu-blocklist',
   ...(process.env.DISPLAY?['--use-gl=angle','--use-angle=gl']:[])]});
 try{
  for(const {key,id,edition,route} of tour){
   const t=Date.now();
   const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:dpr,hasTouch:touch,ignoreHTTPSErrors:true});
   const errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   page.on('response',r=>{if(r.status()>=400)errors.push([r.status(),r.url()])});
   page.on('console',m=>{if(m.type()==='error'||/VALIDATE_STATUS|INVALID_OPERATION|shader failed/i.test(m.text()))errors.push(m.text().slice(0,320))});
   page.setDefaultTimeout(240000);
   try{
    await page.goto(base+route,{waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>window.choir?.world||window.glassfen?.stage||document.querySelector('#rescue:not([hidden]),#load > div:not(#rescue) > button')?.getClientRects().length);
    const info=await page.evaluate(async high=>{
     const g=window.glassfen,app=window.choir||g;
     if(!app)throw Error(document.body.innerText.slice(0,230));
     await document.fonts.ready;
     if(high&&app.vm.quality!=='high'){
      app.vm.quality='high';app.resize();
      if(g)app.paint();else app.render();
     }
     const art=(app.world||app.stage).art,gl=art.gl.getContext(),u=art.u;
     const size=k=>[u[k].value?.image?.width,u[k].value?.image?.height];
     const which=g?(await import('/shrine/board.mjs')).mapId:(await import('/v2/edition.mjs')).mapId;
     return {which,quality:app.vm.quality,frame:[gl.drawingBufferWidth,gl.drawingBufferHeight],tier:+u.detailTier.value.toFixed(3),
      relief:u.engraving.value,etched:size('cuts')[0],paint:size('atlas'),face:size('faceMap'),
      warden:size('enemyMap'),icon:size('queenMap'),aniso:u.atlas.value.anisotropy,
      triangles:art.gl.info.render.triangles,error:gl.getError(),contextLost:gl.isContextLost()};
    },high);
    assert.equal(info.which,id);
    assert.equal(info.error,0);
    assert.ok(!info.contextLost);
    assert.ok(info.frame[0]>=width&&info.frame[1]>=height);
    assert.ok(info.paint[0]>=1536&&info.paint[1]>=1024);
    assert.ok(info.warden[0]&&info.face[0]&&info.icon[0]);
    if(!touch){
     assert.ok(info.tier>0&&info.relief);
     if(width*dpr<=5120&&height*dpr<=2880&&dpr<=3)assert.deepEqual(info.frame,[Math.round(width*dpr),Math.round(height*dpr)]);
     assert.ok(info.etched>=(info.frame[0]*info.frame[1]>=2800000?2048:1024));
    }else if(high&&dpr>=2){
     assert.ok(info.tier>0&&info.relief);
     assert.equal(info.etched,512);
    }else if(info.tier>=.285&&info.frame[0]/width>=1.49){
     assert.ok(info.relief&&info.etched>=256);
    }
    if(out&&webp){
     const cdp=await page.context().newCDPSession(page);
     const {data}=await cdp.send('Page.captureScreenshot',{format:'webp',quality:webp,fromSurface:true,
      captureBeyondViewport:true,clip:{x:0,y:0,width,height,scale:dpr}});
     const bytes=Buffer.from(data,'base64'),extended=bytes.toString('ascii',12,16)==='VP8X';
     const pixels=extended?[bytes.readUIntLE(24,3)+1,bytes.readUIntLE(27,3)+1]:
      [bytes.readUInt16LE(26)&16383,bytes.readUInt16LE(28)&16383];
     assert.deepEqual(pixels,[Math.round(width*dpr),Math.round(height*dpr)],'Screenshot resolution');
     writeFileSync(out+'/'+edition+'-'+id+'.webp',bytes);
    }else if(out)await page.screenshot({path:out+'/'+edition+'-'+id+'.jpg',quality:+process.env.QA_JPEG||89});
    assert.deepEqual(errors,[]);
    console.log(JSON.stringify({key,...info,seconds:Math.round((Date.now()-t)/100)/10}));
   }catch(error){
    failures.push(key);console.error(key,error.message.slice(0,480),JSON.stringify(errors).slice(0,410));
   }finally{await page.close()}
  }
 }finally{await browser.close()}
 console.log(tour.length-failures.length,'passed. Failures',failures);
 assert.deepEqual(failures,[]);
})().catch(e=>{console.error(e);process.exitCode=1});
