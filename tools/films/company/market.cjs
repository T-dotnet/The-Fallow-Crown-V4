// Live Reedmarket and Dry Boot footage. The profile starts with 100 silver.
const {work,base}=require('./game.cjs');
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const headless=!process.env.DISPLAY,stills=path.join(work,'hud'),quay=path.join(work,'quay');
for(const dir of [stills,quay])fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',headless,
 args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--disable-backgrounding-occluded-windows','--disable-renderer-backgrounding',
 ...(headless?[]:['--ignore-gpu-blocklist','--use-gl=angle','--use-angle=gl'])]});
 try{
  const p=await browser.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1});
  const errors=[],taps={};
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  p.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(-800))});
  await p.goto(base+'/crown.html?screen=town&capture',{timeout:120000});
  const ready=async()=>{
   await p.waitForFunction(()=>document.body.dataset.ready==='true',null,{timeout:160000});
   await p.evaluate(async()=>{await document.fonts.ready;await Promise.all(Array.from(document.images).filter(m=>m.src).map(m=>m.decode()))});
   // Let the transient purchase notice finish before photographing the
   // deployed ribbon and silver balance. The game dismisses its own toast.
   await p.waitForFunction(()=>document.querySelector('#notice')?.hidden!==false,null,{timeout:30000});
   if(await p.evaluate(()=>document.body.classList.contains('no-map')))throw Error('Missing 3D town');
  };
  await ready();
  if(process.argv[2]!=='quay'){
   const balance=async(silver,party)=>assert.deepEqual(await p.evaluate(()=>{
    const {silver,party}=window.ledger.book.profile;
    return {silver,party};
   }),{silver,party});
   const take=async(name,selector)=>{
    if(selector)taps[name]=await p.evaluate(selector=>{
     const node=document.querySelector(selector);
     if(!node||node.disabled)throw Error(selector);
     const {x,y,width,height}=node.getBoundingClientRect();
     return [x+.5*width,y+.5*height];
    },selector);
    await p.screenshot({path:path.join(stills,name+'.jpg'),quality:98,timeout:90000});
    console.log(name,taps[name]||'');
    if(selector){
     await p.evaluate(selector=>document.querySelector(selector).click(),selector);
     await ready();
    }
   };
   await balance(100,[]);
   await take('market','[data-act="site"][data-val="tavern"]');
   await take('ivo','[data-act="hire"][data-val="archer"]');
   await balance(62,['archer']);
   await take('ivo-joined','[data-act="candidate"][data-val="healer"]');
   await take('ana','[data-act="hire"][data-val="healer"]');
   await balance(20,['archer','healer']);
   await take('ana-joined');
   fs.writeFileSync(path.join(stills,'taps.json'),JSON.stringify(taps));
  }
  if(process.argv[2]!=='ui'){
   await p.evaluate(async()=>{
    const {makePaint}=await import('./shrine/lacquer.mjs');
    const {buildTown,townView,tavernView}=await import('./shrine/reedmarket.mjs');
    const {blendView}=await import('./shrine/director.mjs');
    const canvas=document.createElement('canvas'),art=await makePaint(canvas);
    const town=buildTown(art);await town.ready;
    art.resize(1280,720,1);art.water.scale.setScalar(1.3);
    window.quayFrame=(k)=>{
     const time=2.1+3*k;
     const view=blendView(townView,tavernView,.855*k*k*(3-2*k));
     town.tick(time,view,false);
     art.draw({...view,time,moving:true,redraw:true});
     return canvas.toDataURL('image/jpeg',.974).split(',')[1];
    };
   });
   for(let i=0;i<72;i++){
    const file=path.join(quay,String(i).padStart(4,'0')+'.jpg');
    if(fs.existsSync(file))continue;
    const bytes=Buffer.from(await p.evaluate(k=>window.quayFrame(k),i/71),'base64');
    assert.ok(bytes.length>5000,'Empty Reedmarket frame '+i);
    fs.writeFileSync(file,bytes);
    if(i%12===0)console.log('Reedmarket',i+1,new Date().toISOString());
   }
  }
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
