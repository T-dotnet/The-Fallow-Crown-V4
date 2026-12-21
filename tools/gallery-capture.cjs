// With tools/serve-v4.py --port 8014, set NODE_PATH to a Playwright install and run
// node tools/gallery-capture.cjs [optional entry IDs] to refresh gallery stills.
const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path');
const origin=process.env.FALLOW_PREVIEW||'http://127.0.0.1:8014';
const output=path.join(__dirname,'../dist/v4/gallery/previews');
(async()=>{
 const {fields,summons}=await import('../dist/v4/gallery/world.mjs');
 const {heroes}=await import('../dist/v2/show/rehearsal.mjs');
 const all=[...fields.map(f=>[f.id,{id:f.id,battle:f.battle}]),
  ...summons.map(s=>['summon-'+s.id,{id:s.id,summon:1}]),
  ...heroes.map(h=>['hero-'+h.id,{id:h.id,hero:1}])];
 const ids=process.argv.slice(2);
 const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu','--use-angle=metal']});
 fs.mkdirSync(output,{recursive:true});
 try{
  for(const [key,params] of all){
   if(ids.length&&!ids.includes(key))continue;
   const page=await browser.newPage({viewport:{width:1280,height:800}});
   page.on('console',m=>{if(m.type()==='error')console.error(key,m.text().slice(0,230))});
   page.on('pageerror',e=>console.error(key,e.message));
   try{
    await page.goto(origin+'/v4/gallery/stage.html?'+new URLSearchParams({...params,capture:1}),{waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>window.galleryFrame||document.querySelector('p')?.textContent.includes('Unable'),null,{timeout:35000});
    const url=await page.evaluate(()=>window.galleryFrame());
    const buf=Buffer.from(url.split(',')[1],'base64');
    if(buf.length<7000||!url.startsWith('data:image/webp'))throw Error('Empty gallery frame');
    fs.writeFileSync(path.join(output,key+'.webp'),buf);
    console.log(key,buf.length);
   }catch(err){process.exitCode=1;console.error(key,err.message)}
   finally{await page.close()}
  }
 }finally{await browser.close()}
})();
