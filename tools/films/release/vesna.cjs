// Capture the Bellfounder's performance through the real command queue.
// The native 5.8-second take runs at 24 fps. Set PROOF=1 for keyframes.
const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');

async function vesna(){
 const dir=path.join(process.env.FILM_DIR||'/tmp/films','release','live','vesna');
 const width=+(process.env.CAPTURE_WIDTH||1152),height=width*9/16;
 const base=process.env.BASE||'http://127.0.0.1:3000';
 const browser=await chromium.launch({
  executablePath:process.env.CHROMIUM||'/usr/bin/chromium',headless:!process.env.DISPLAY,
  args:['--disable-dev-shm-usage','--no-sandbox','--disable-gpu-watchdog','--enable-unsafe-swiftshader',
    '--disable-backgrounding-occluded-windows','--disable-renderer-backgrounding','--ignore-gpu-blocklist',
    ...(process.env.DISPLAY?['--use-gl=angle','--use-angle=gl']:[])]
 });
 try{
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1});
  const errors=[];
  page.on('pageerror',err=>errors.push(err.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(-800))});
  await page.goto(base+'/glassfen-3d.html?capture&new=1&battle=scales',{timeout:160000});
  await page.waitForFunction(()=>window.glassfen,null,{timeout:210000});
  const n=await page.evaluate(async({width,height})=>{
   const {start}=await import('./shrine/encounter.mjs');
   const {createProfile,reward,equip}=await import('./shrine/jobs.mjs');
   const {trade}=await import('./shrine/provisions.mjs');
   const app=window.glassfen,{vm,stage}=app;
   const founder=equip(reward(createProfile(),{kind:'win',boss:true}),'job','founder');
   vm.profile=['smith','scout'].reduce((p,k)=>trade(p,'hire',k),founder);
   vm.s=start(vm.profile);
   await stage.prepareAllies(vm.s);
   vm.reduce=false;vm.cinema=true;vm.fast=false;vm.quality='high';vm.inspect='';vm.chapel=false;
   app.calculate(true);app.resize(true);
   app.send('choose','move');app.send('tile','H9');app.send('confirm');app.skip();
   if(vm.s.at!=='H9')throw Error('The caller did not reach H9');
   app.send('choose','vesna');app.send('confirm');
   const beat=app.play();
   if(beat?.event.kind!=='vesna'||beat.event.damage.length!==3)throw Error('Vesna did not answer');
   stage.resize(width,height,1);
   const length=Math.round(beat.seconds*24);
   window.frame=i=>{
    beat.progress=i/(length-1);
    app.time(1.62+beat.progress*beat.seconds);app.paint();
    return stage.art.gl.domElement.toDataURL('image/jpeg',.951).split(',')[1];
   };
   return length;
  },{width,height});
  assert.equal(n,139);
  fs.mkdirSync(dir,{recursive:true});
  const keys=[14,31,49,61,64,100,115];
  const frames=process.env.PROOF?keys:[...new Set([...keys,...Array.from({length:n},(_,i)=>i)])];
  for(const i of frames){
   const file=path.join(dir,String(i).padStart(4,'0')+'.jpg');
   if(fs.existsSync(file)&&fs.statSync(file).size>32000)continue;
   const raw=await page.evaluate(i=>window.frame(i),i);
   assert.deepEqual(errors,[]);
   const buffer=Buffer.from(raw,'base64');
   assert.ok(buffer.length>32000,'Empty frame '+i);
   fs.writeFileSync(file,buffer);
   if(i%10===0||keys.includes(i))console.log('vesna',i,n,new Date().toISOString());
  }
  await page.evaluate(()=>{
   glassfen.skip();glassfen.paint();
   const {s,busy}=glassfen.vm;
   if(!s.ward||s.charge.vesna||busy)throw Error('Play did not resume after the summon');
  });
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
}
vesna().catch(error=>{console.error(error);process.exitCode=1});
