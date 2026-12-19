// Campaign footage for The Answering Bell. Runs in a temporary browser context.
const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const base=process.env.GAME_ORIGIN||'http://127.0.0.1:3000';
const root=process.env.RELEASE_PICKUPS||'/tmp/films/release/pickups';
const proof=process.argv.includes('--proof');
const smooth=t=>t*t*(3-2*t);
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',headless:false,args:['--no-sandbox','--disable-gpu-watchdog','--ignore-gpu-blocklist','--use-gl=angle','--use-angle=gl','--disable-dev-shm-usage']});
 try{
  const p=await browser.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1});
  p.setDefaultTimeout(360000);
  p.on('pageerror',err=>console.error(err.message));
  await p.addInitScript(()=>{
   if(localStorage.getItem('fallow-crown:ledger:v3:auto'))return;
   localStorage.setItem('fallow-crown:ledger:v3:auto',JSON.stringify({version:3,updated:Date.now(),profile:{silver:412,cleared:['glassfen','ford','ferry','archive','kiln','gate','bell'],trophies:['bell']},map:'scales',where:'town',battles:{}}));
   localStorage.setItem('fallow-crown:glassfen:shrine:v2:prefs',JSON.stringify({reduce:false,quality:'high'}));
  });
  const click=async (act,id)=>{await p.locator('button[data-act="'+act+'"][data-val="'+id+'"]').first().click();await p.mouse.move(0,0)};
  const ready=async page=>{await p.waitForSelector('body[data-ready=true][data-page='+page+']');assert.equal(await p.getAttribute('body','data-act'),'II')};
  async function record(name,start,count,pose){
   const folder=path.join(root,proof?'proof/'+name:name);
   fs.mkdirSync(folder,{recursive:true});
   await p.evaluate(()=>document.fonts.ready.then(()=>Promise.all(Array.from(document.images).filter(i=>!i.loading||i.loading!=='lazy').map(i=>i.decode().catch(()=>{})))));
   for(let i=0;i<count;i++){
    if(proof&&i!==0&&i!==count-1)continue;
    const filename=path.join(folder,String(i+start).padStart(4,'0')+'.jpg');
    if(!proof&&fs.existsSync(filename)&&fs.statSync(filename).size>50000)continue;
    for(let attempt=0;;attempt++){
     try{
      await pose(smooth(i/(count-1)),start+i);
      await p.evaluate(async()=>{
       const node=document.querySelector('#realm')||document.querySelector('canvas');
       const gl=node?.getContext('webgl2');
       if(gl?.isContextLost())throw Error('Capture context lost');
       gl?.finish();
       await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())));
      });
      const jpeg=await p.screenshot({quality:93,type:'jpeg',animations:'disabled'});
      if(jpeg.length<90000)throw Error('Incomplete stage '+jpeg.length);
      fs.writeFileSync(filename,jpeg);break;
     }catch(error){if(attempt>=2||p.isClosed())throw error;console.warn('Retry',name,start+i,error.message.slice(0,104))}
    }
    if(i%12===0||i===count-1)console.log(name,i+start,new Date().toISOString());
   }
  }
  if(!process.argv.includes('--founder')){
   await p.goto(base+'/crown.html?screen=town&chapter=scales&capture=1');await ready('town');
   const town=(span,turn,n)=>p.evaluate(take=>window.ledger.world.pose(take),{span,turn,seconds:1.75+n/24});
   await record('loafbridge',0,48,(t,n)=>town(1.015-.105*t,.058-.081*t,n));
   await click('site','tavern');await ready('tavern');
   for(const [j,id] of ['smith','scout'].entries())for(const [k,act] of ['candidate','hire'].entries()){
    await click(act,id);await ready('tavern');
    await record('loafbridge',48+j*48+k*24,24,(t,n)=>town(1.005-.011*(k+t),.012*(1-k-t),n));
   }
   assert.deepEqual(await p.evaluate(()=>JSON.parse(localStorage.getItem('fallow-crown:ledger:v3:auto')).profile.party),['smith','scout']);
  }
  if(!process.argv.includes('--town')){
   await p.goto(base+'/glassfen-3d.html?panel=jobs&back=town&battle=scales&capture');
   await p.locator('button[data-cp=job][data-value=founder]').click();await p.mouse.move(0,0);
   await p.waitForFunction(()=>window.glassfen?.vm?.chapel);
   await record('founder',0,40,(t,n)=>p.evaluate(({orbit,seconds})=>{
    const f=window.glassfen;f.vm.orbit=orbit;f.time(seconds);f.paint();
   },{orbit:-.46+.91*t,seconds:2.6+n/12}));
  }
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
