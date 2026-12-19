// Render the actual campaign film shots. QA_SHOTS receives full three-shot proofs.
// POSTERS=1 also writes the six 800×450 reduced-motion fallback paintings.
const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const frames={
 glassfen:[2,.81],ford:[1,.60],ferry:[0,.17],archive:[2,.33],kiln:[0,.58],gate:[0,.89]
};
const base=process.env.BASE||'http://127.0.0.1:9044';
const out=process.env.QA_SHOTS;
if(out)fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.BROWSER||'/usr/bin/chromium',
  headless:!process.env.DISPLAY,args:['--disable-gpu-watchdog','--disable-hang-monitor',
   '--disable-dev-shm-usage','--enable-unsafe-swiftshader','--ignore-gpu-blocklist',
   '--use-gl=angle',process.env.DISPLAY?'--use-angle=gl':'--use-angle=swiftshader']});
 try{
  const page=await browser.newPage({viewport:{width:1600,height:900}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())});
  await page.route('**/film-qa',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><body style="margin:0"></body>'}));
  await page.goto(base+'/film-qa');
  for(const [id,[select,phase]] of Object.entries(frames)){
   if(process.argv[2]&&!process.argv.slice(2).includes(id))continue;
   await page.evaluate(async id=>{
    const {reelById}=await import('/shrine/cinema-catalog.mjs');
    const {makeFilmStage}=await import('/shrine/cinema-stage.mjs');
    const c=document.createElement('canvas');document.body.replaceChildren(c);
    window.reel=reelById(id+'-out');
    window.stage=await makeFilmStage(c,reel,{prefs:{quality:'high'}});
    stage.resize(1600,900);
   },id);
   for(let index=0;index<3;index++){
    const result=await page.evaluate(({index,t})=>{
     const c=document.querySelector('canvas'),gl=c.getContext('webgl2');
     stage.draw(reel.shots[index],t);
     const small=document.createElement('canvas');small.width=800;small.height=450;
     const ctx=small.getContext('2d');
     ctx.imageSmoothingQuality='high';ctx.drawImage(c,0,0,800,450);
     return {large:c.toDataURL('image/webp',.89),small:small.toDataURL('image/webp',.91),
      err:gl.getError(),lost:gl.isContextLost(),width:c.width,height:c.height};
    },{index,t:select===index?phase:.53});
    assert.equal(result.err,0);assert.equal(result.lost,false);
    const bytes=Buffer.from(result.small.split(',')[1],'base64');
    assert.ok(bytes.length>3000);
    if(out)fs.writeFileSync(path.join(out,id+'-'+index+'.webp'),Buffer.from(result.large.split(',')[1],'base64'));
    if(index===select&&process.env.POSTERS==='1')fs.writeFileSync(
     path.resolve(__dirname,'../../dist/shrine/art/cinema-'+id+'-out.webp'),bytes);
    console.log(id,index,result.width,result.height,bytes.length);
   }
   await page.evaluate(()=>stage.dispose());
  }
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
