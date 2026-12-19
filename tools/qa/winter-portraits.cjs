// Capture directly from the same cinematography, cast and models as the player.
// Run against the local game server. QA_FILM_ALL=1 also exports every shot.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {writeFileSync,mkdirSync}=require('node:fs');
const base=process.env.BASE||'http://127.0.0.1:9044';
const all=Boolean(+process.env.QA_FILM_ALL);
const out=process.env.QA_SHOTS||'/tmp/winter-frames';
const [width,height]=(process.env.QA_SIZE||'800x450').split('x').map(Number);
const posters={'scales-out':[1,.58],'furrow-out':[1,.49],'orchard-out':[2,.49],
 'weir-out':[1,.43],'mill-out':[2,.49],'letter-out':[4,.51],'rope-out':[1,.7],
 'honey-in':[1,.53],'honey-out':[4,.45],'saltroad-in':[1,.56],'saltroad-out':[0,.31],
 'gorge-in':[3,.46],'gorge-out':[3,.36]};
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:!process.env.DISPLAY,args:[
  '--disable-gpu-watchdog','--disable-hang-monitor','--disable-dev-shm-usage','--ignore-gpu-blocklist','--enable-unsafe-swiftshader',
  ...(process.env.DISPLAY?['--use-gl=angle','--use-angle=gl']:[])]});
 const errors=[];
 mkdirSync(out,{recursive:true});
 try{
  const ids=process.argv.slice(2);
  for(const id of (ids.length?ids:Object.keys(posters))){
   const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,ignoreHTTPSErrors:true});
   page.on('pageerror',e=>errors.push([id,e.message]));
   page.on('response',r=>{if(r.status()>=400)errors.push([id,r.url(),r.status()])});
   try{
    await page.route(base+'/plate-check.html',route=>route.fulfill({contentType:'text/html',body:'<!doctype html><title>Film proof</title><canvas></canvas>'}));
    await page.goto(base+'/plate-check.html');
    const count=await page.evaluate(async id=>{
     const {reelById}=await import('/shrine/cinema-catalog.mjs');
     const {makeFilmStage}=await import('/shrine/cinema-stage.mjs');
     const reel=reelById(id),canvas=document.querySelector('canvas');
     const stage=await makeFilmStage(canvas,reel,{prefs:{quality:'high'}});
     stage.resize(innerWidth,innerHeight);
     window.finish=()=>stage.dispose();
     window.frame=(i,t)=>{
      stage.draw(reel.shots[i],t);
      const gl=canvas.getContext('webgl2');
      const url=canvas.toDataURL('image/webp',.86);
      if(gl.getError()||gl.isContextLost()||!url.startsWith('data:image/webp;'))throw Error('Failed render '+id+' '+i);
      return url.split(',')[1];
     };
     return reel.shots.length;
    },id);
    const [key,t]=posters[id]||[0,.5];
    for(let i=0;i<count;i++){
     if(!all&&key!==i)continue;
     const data=Buffer.from(await page.evaluate(([i,t])=>window.frame(i,t),[i,i===key?t:.54]),'base64');
     const extended=data.toString('ascii',12,16)==='VP8X';
     const x=extended?data.readUIntLE(24,3)+1:data.readUInt16LE(26)&16383;
     const y=extended?data.readUIntLE(27,3)+1:data.readUInt16LE(28)&16383;
     assert.equal(x,width);assert.equal(y,height);assert.ok(data.length>4500);
     if(i===key)writeFileSync(out+'/cinema-'+id+'.webp',data);
     if(all)writeFileSync(out+'/'+id+'-'+i+'.webp',data);
     console.log(id,i,data.length);
    }
    await page.evaluate(()=>window.finish());
   }catch(e){errors.push([id,e.message.slice(0,270)]);console.error(id,e.message.slice(0,270))}finally{await page.close()}
  }
 }finally{await browser.close()}
 assert.deepEqual(errors,[]);
})().catch(e=>{console.error(e);process.exitCode=1});
