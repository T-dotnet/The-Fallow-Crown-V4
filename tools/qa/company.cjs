// Inspect the game's rigged actors side by side under one lamp and one camera.
// The 'screens' links to these frames explicitly identify them as model tests.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const out=process.env.QA_DIR||'/tmp/fg-portrait/renders';
const base=(process.argv[2]||'http://127.0.0.1:3000').replace(/\/$/,'');
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:!process.env.DISPLAY,args:[
 '--disable-gpu-watchdog','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--ignore-gpu-blocklist',
 ...(process.env.DISPLAY?['--use-gl=angle','--use-angle=gl']:[])]});
 try{
  const page=await browser.newPage({viewport:{width:1280,height:800},ignoreHTTPSErrors:process.env.QA_ALLOW_TEST_CERT==='1'});
  const errors=[];
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(-400))});
  page.on('pageerror',m=>errors.push(m.message));
  page.on('response',r=>{if(r.status()>=400)errors.push([r.status(),r.url()])});
  await page.goto(base+'/screens/',{waitUntil:'domcontentloaded'});
  const hydrated=await page.evaluate(async()=>{
   const [{makePaint},{recruit},{soldier},{animate}]=await Promise.all('lacquer companions figures motion'.split(' ').map(m=>import('/shrine/'+m+'.mjs')));
   const canvas=document.createElement('canvas'),art=await makePaint(canvas);
   const ids=['archer','mage','guard','healer','smith','scout'];
   const cast=Object.fromEntries(ids.map(id=>[id,recruit(id,art)]));cast.mara=soldier('mara',art);
   await Promise.all(Object.values(cast).map(a=>a.ready));
   art.u.sea.value=-1.52;
   window.drawTeam=({ids,d=.49,span=1.49,w=1554,h=709,at=1.125,turn=.14})=>{
    for(const a of Object.values(cast))a.root.visible=false;
    for(const [i,id] of ids.entries()){
     const a=cast[id];
     a.root.visible=true;a.root.position.set((i-(ids.length-1)/2)*d,0,0);
     a.root.rotation.y=turn;
     animate(a,.8);
    }
    art.resize(w,h,1);
    art.draw({look:[0,at,0],span,yaw:0,pitch:.055,time:.8,redraw:true});
    return canvas.toDataURL('image/jpeg',.965).split(',')[1];
   };
   return ids.map(id=>{
    let painted=0;
    cast[id].root.traverse(o=>{if(o.material?.uniforms?.visageBox?.value?.w===1)painted++});
    return painted;
   });
  });
  assert.deepEqual(hydrated,[1,1,1,1,1,1]);
  const frames={
   'portraits-ash':{ids:['mara','archer','mage'],at:1.128,span:1.598,d:.558,h:675,turn:.047},
   'portraits-reed':{ids:['healer','mara','guard'],at:1.13,span:1.578,d:.53,h:726,turn:.125},
   'portraits-mill':{ids:['scout','mara','smith'],at:1.118,span:1.54,d:.49,h:712},
   'portraits-three-quarter':{ids:['archer','mage','scout'],turn:.665,at:1.104},
   'portraits-dawn':{ids:['healer','mara','guard'],turn:.43,at:1.105},
   'portraits-company':{ids:['scout','archer','healer','mara','mage','guard','smith'],turn:.23,span:5.25,d:.714,at:.781,w:2128,h:712}
  };
  for(const [id,conf] of Object.entries(frames)){
   if(process.argv.length>3&&!process.argv.slice(3).includes(id))continue;
   const jpeg=Buffer.from(await page.evaluate(data=>drawTeam(data),conf),'base64');
   assert.ok(jpeg.length>32000,errors.join('\n'));fs.writeFileSync(out+'/'+id+'.jpg',jpeg);
   console.log(id,jpeg.length);
  }
  assert.deepEqual(errors,[]);
  console.log('Six portrait maps applied. All seven rigged actors rendered.');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
