// Capture clean, reproducible frames for the non-WebGL player and art QA.
// The renderer, cameras, aspect compensation and time are those of the game.
const {chromium}=require('playwright');
const {mkdirSync,writeFileSync}=require('node:fs');
const assert=require('node:assert/strict');
const out=process.env.QA_SHOTS||'/tmp/fallow-prologue';
const [w,h]=String(process.env.QA_SIZE||'1728x972').split('x').map(Number);
const models={map:['lesson',7.42],lock:['sluice',91.26],alarm:['bell',107.65],east:['crossing',165.45]};
const targets=process.argv.length>2?process.argv.slice(2):Object.keys(models);
const base=process.env.BASE||'http://127.0.0.1:9044';
mkdirSync(out,{recursive:true});
(async()=>{
 const errors=[];
 const browser=await chromium.launch({executablePath:process.env.BROWSER||'/usr/bin/chromium',headless:!process.env.DISPLAY,
  args:['--disable-gpu-watchdog','--disable-hang-monitor','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--ignore-gpu-blocklist',
   ...(process.env.DISPLAY?['--use-gl=angle','--use-angle=gl']:[])]});
 try{
  const page=await browser.newPage({viewport:{width:w,height:h},ignoreHTTPSErrors:true});
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error'||m.text().includes('INVALID_OPERATION'))errors.push(m.text().slice(0,300))});
  await page.route('**/prologue/proof.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><canvas></canvas>'}));
  await page.goto(base+'/prologue/proof.html');
  await page.evaluate(async()=>{
   const T=await import('/shrine/vendor/three.module.min.js');
   window.renderer=new T.WebGLRenderer({canvas:document.querySelector('canvas'),antialias:true,preserveDrawingBuffer:true});
   renderer.outputColorSpace=T.SRGBColorSpace;
   renderer.setSize(innerWidth,innerHeight,false);
  });
  for(const target of targets){
   const [tag,override]=target.split(':');
   const [id,at]=models[tag]||['panels',Number(tag)];
   const time=override?Number(override):at;
   assert.ok(Number.isFinite(time));
   const frame=await page.evaluate(async({id,time})=>{
    const {place}=await import('./chronicle.mjs');
    const scene=place(time);
    if(window.previous!==id){
     window.board?.dispose();
     window.board=(await import('./'+id+'.mjs'))[id]();
     await board.ready;window.previous=id;
    }
    if(id==='panels')await board.prepare(scene.shot);
    board.tick(time,innerWidth/innerHeight,false);
    renderer.render(board.scene,board.camera);
    return [renderer.domElement.toDataURL('image/webp',.92),renderer.info.render.calls,
     renderer.info.render.triangles,renderer.getContext().getError()];
   },{id,time});
   assert.equal(frame[3],0);
   assert.match(frame[0],/^data:image\/webp/);
   writeFileSync(out+'/'+target.replace(':','-')+'.webp',Buffer.from(frame[0].split(',')[1],'base64'));
   console.log(id,time,...frame.slice(1));
  }
  await page.evaluate(()=>{window.board?.dispose();renderer.dispose()});
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
