// Real rendered shots with the phone director, including its actual orientation,
// animation clock and framing. No replacement camera or changes to the models.
// QA_SHOTS=/tmp/focus QA_SIZE=390x844x2 node tools/qa/action-shots.cjs
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {mkdirSync,writeFileSync}=require('node:fs');
const base=process.env.BASE||'http://127.0.0.1:9044';
const out=process.env.QA_SHOTS||'/tmp/focus';
const [width,height,dpr=1]=(process.env.QA_SIZE||'390x844x1').split('x').map(Number);
const jobs=[
 {name:'manual1',key:'1:glassfen',commands:'move:E6 lightning:I6 end move:F6 parry end strike:G6',frames:{1:.52,2:.445,7:.408}},
 {name:'auto1',key:'1:glassfen',frames:{1:.52,2:.47,3:.49,4:.45}},
 {name:'auto2',key:'2:glassfen',frames:{1:.55,2:.45,4:.47}},
 {name:'festival',key:'2:feast',commands:'move:G4 sunder:F4 move:F5 steal:F4',frames:{1:.68,2:.45,4:.49}},
 {name:'defence',key:'1:feast',commands:'move:G4 bash:F4 move:F5 steal:F4',frames:{2:.45,4:.49}},
 {name:'winter',key:'2:scales',frames:{1:.5,2:.43}},
 {name:'lastkey',key:'2:lastkey',frames:{1:.49,2:.49,3:.49}}
];
async function start({commands,high}){
 await document.fonts.ready;
 const a=window.choir||window.glassfen;
 if(high&&a.vm.quality!=='high'){a.vm.quality='high';a.resize();a.paint();a.render?.()}
 const auto=!commands;
 if(window.choir){
  window.auditView=a.view();
  const draw=a.world.draw;
  a.world.draw=opts=>{window.auditView=opts.view;return draw(opts)};
  if(auto)await a.send('auto');
 }else{
  const {issue}=await import('/shrine/encounter.mjs');
  const D=await import('/shrine/director.mjs');
  const {autoOrder}=await import('/shrine/autoplay.mjs');
  let heads=a.vm.heads,s=a.vm.s,time=2.14;
  window.playOne=(command,t)=>{
   const [key,tile]=(command||'').split(':');
   const q=command?{id:key,tile}:autoOrder(s);
   const result=issue(s,q.id,q.tile);
   if(!result)throw Error('Illegal '+JSON.stringify(q));
   let shot;
   for(const e of result.events){
    const seconds=D.timeFor(e);
    if(!shot&&t){
     a.vm.s=s;a.vm.auto=auto;a.vm.heads=heads;
     a.setPlay({event:e,progress:t,seconds,auto,fast:false});
     a.time(time+seconds*t);
     const {view}=a.paint();
     shot=window.grab(view,a.stage.tacticalView(a.vm),e,a.stage.art);
    }
    time+=seconds;heads=D.direction(e,heads);s=e.frame;
   }
   s=result.state;
   return shot;
  };
 }
 window.grab=(view,base,e,art)=>{
  const gl=art.gl.getContext(),canvas=art.gl.domElement;
  const media=canvas.toDataURL('image/webp',.94).split(',')[1];
  return {media,frame:[canvas.width,canvas.height],actor:e.actor,kind:e.kind,action:e.order||e.kind,from:e.from,to:e.to,
   zoom:+(base.span/view.span).toFixed(3),yaw:+view.yaw.toFixed(3),pitch:+view.pitch.toFixed(3),gl:gl.getError()};
 };
 return {auto,first:!!window.glassfen,cinema:a.vm.cinema,coarse:matchMedia('(pointer:coarse)').matches};
}
async function advance({command,t}){
 const a=window.choir;
 if(!a)return window.playOne(command,t);
 if(command){
  const [id,tile]=command.split(':');
  a.send(id);
  if(tile&&!a.vm.pending)a.send('tile',tile);
  if(a.vm.pending)a.send('confirm');
 }
 if(!a.play)throw Error('No order '+command+' '+a.vm.message);
 let shot;
 if(t){
  a.seek(t);
  shot=window.grab(window.auditView,a.view(),a.play.event,a.world.art);
 }
 a.send('skip');
 return shot;
}
(async()=>{
 const {battleRoutes}=await import('./battle-routes.mjs');
 mkdirSync(out,{recursive:true});
 const browser=await chromium.launch({executablePath:process.env.BROWSER||'/usr/bin/chromium',
  headless:!process.env.DISPLAY,args:['--disable-gpu-watchdog','--disable-hang-monitor','--disable-dev-shm-usage',
  '--enable-unsafe-swiftshader','--ignore-gpu-blocklist',...(process.env.DISPLAY?['--use-gl=angle','--use-angle=gl']:[])]});
 const errors=[];
 try{
  for(const task of jobs){
   if(process.argv.length>2&&!process.argv.slice(2).includes(task.name))continue;
   const {name,commands,frames,key}=task,[{route}]=battleRoutes([key]);
   const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:dpr,hasTouch:true,ignoreHTTPSErrors:true});
   page.setDefaultTimeout(150000);
   page.on('pageerror',e=>errors.push([name,e.message]));
   page.on('console',e=>{if(e.type()==='error')errors.push([name,e.text().slice(0,150)])});
   try{
    await page.goto(base+route+(route.includes('?')?'&':'?')+'new=1&capture');
    await page.waitForFunction(()=>window.choir?.world||window.glassfen?.stage);
    const ready=await page.evaluate(start,{commands,high:Boolean(+process.env.QA_HIGH)});
    assert.ok(ready.cinema&&ready.coarse);
    for(let i=1;i<=Math.max(...Object.keys(frames).map(Number));i++){
     if(!ready.first&&ready.auto)await page.waitForFunction(()=>window.choir?.play);
     const shot=await page.evaluate(advance,{command:commands?.split(' ')[i-1],t:frames[i]});
     if(!frames[i])continue;
     const {media,...meta}=shot,filename=name+'-'+i+'.webp';
     console.log(JSON.stringify({filename,...meta}));
     assert.equal(meta.gl,0);
     const bytes=Buffer.from(media,'base64');
     assert.ok(bytes.length>5000);
     writeFileSync(out+'/'+filename,bytes);
     assert.ok(meta.zoom>1.05,'No close-up at '+key+' '+i);
    }
   }catch(e){console.error(name,e.message);errors.push([name,e.message])}
   finally{await page.close()}
  }
 }finally{await browser.close()}
 assert.deepEqual(errors,[]);
})().catch(e=>{console.error(e);process.exitCode=1});
