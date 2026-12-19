// Run from the repository root with dist served on loopback. All animation
// samples are exact points on an accepted order, not interpolated pictures.
const fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const {width,height,paths,reel,fps,frameName}=require('./cut.cjs');
const root=process.env.CROSSING||'/tmp/films/crossing';
const url=process.env.SERVER||'http://127.0.0.1:3000';
const archive=process.env.ORIGINAL||'/tmp/glassfen-film';
const block=process.argv.slice(2);
const pass=process.env.PASS||'full';
const liveUI=process.env.LIVE_UI==='1';
const shotName=n=>path.join(root,'raw',frameName(n));
fs.mkdirSync(path.join(root,'raw'),{recursive:true});

async function session({paths}){
 const rules=await import('./shrine/encounter.mjs');
 const {reward,equip,createProfile}=await import('./shrine/jobs.mjs');
 const {direction,headings,timeFor,frame,blendView,inspection,place}=await import('./shrine/director.mjs');
 const {smooth,mix,lerp,shift}=await import('./shrine/forge.mjs');
 const {vm,stage,calculate,send,paint,time}=window.glassfen;
 const index={};
 for(const [name,orders] of Object.entries(paths)){
  const advanced=['cantor','duelist'].includes(name);
  // Wear the job unlocked by completing the recorded Crown Warden route.
  let p=advanced?equip(index.crown.won,'job',name):createProfile();
  if(advanced&&p.job!==name)throw Error('Job still locked: '+name);
  let s=rules.start(p),heads=headings(),clock=2.14;
  const events=[];
  for(const key of orders.split(' ')){
   const [action,dest]=key.split('.');
   const command=rules.issue(s,action,dest);
   if(!command)throw Error('Rejected '+name+' '+key);
   for(const event of command.events){
    events.push({s,heads,p,event,clock,action});
    s=event.frame;clock+=timeFor(event);heads=direction(event,heads);p=reward(p,event);
   }
   s=command.state;
  }
  index[name]={events,won:s.result==='win'?reward(p,{kind:'win'}):null};
 }
 const entry=cut=>{
  const [kind,to]=cut.key.split('.');
  const m=index[cut.route].events.find(t=>t.event.kind===kind&&(!to||t.event.to===to));
  if(!m)throw Error('No matching event for '+cut.name);
  return m;
 };
 const ui=['hud','review','defence','submenu','wardrobe'];
 const canvas=stage.art.gl.domElement;
 const render=window.crossing={
  prepare(cut){
   if(vm.chapel)send('leave');
   const {s,heads,p,event,clock,action}=entry(cut);
   const mode=cut.framing;
   Object.assign(vm,{s,heads,profile:p,inspect:'',chapel:false,busy:false,trial:null,review:null,selected:'',hover:'',status:'',orbit:0,reduce:false,cinema:true,clean:false});
   calculate(true);time(clock);
   // Direct seeking skips the previous spell. Register the pre-existing
   // element layer before the first sampled frame, including a resumed take.
   // The game advances ice and fire growth against its own animation clock.
   if(mode==='track'&&Object.keys(s.ice).length)stage.effects[1](s,null,1,clock-1.2,false);
   if(mode==='burning')stage.effects[1](event.frame,null,1,clock-1.2,false);
   if(mode==='wardrobe'){
    vm.profile=index.crown.won;
    vm.s=rules.start(vm.profile);
    send('jobs','job');
    const row=document.querySelector('[data-cp="job"][data-value="'+cut.name+'"]');
    if(!row||row.hasAttribute('data-locked'))throw Error('Job unavailable '+cut.name);
    row.click();
   }else if(mode==='review'){
    send('choose',action);
    if(!vm.review)send('tile',event.to);
    if(!vm.review)throw Error('Missing forecast '+action+' on '+event.to);
   }else if(mode==='submenu'||mode==='defence'){
    document.querySelector('[data-do="submenu"][data-value="'+(mode==='submenu'?'magic':'guard')+'"]').click();
   }
   document.activeElement?.blur();
   return ui.includes(mode);
  },
  sample([cut,t]){
   const {s,heads,p,event,clock}=entry(cut),mode=cut.framing;
   const now=clock+t*cut.n/24;
   const k=smooth(0,1,t),curve=.42*t+.58*k;
   if(ui.includes(mode)){
    if(mode==='wardrobe'){
     vm.orbit=.26+.43*curve;
     vm.closeZoom=1+.043*curve;
    }
    time(now);paint();
    stage.art.gl.getContext().finish();
    if(stage.art.gl.getContext().isContextLost())throw Error('The WebGL context has been lost');
    return '';
   }
   const unit={...vm,s,profile:p,heads,busy:true,clean:true,inspect:'',trial:null,chapel:false};
   let play=null,custom=null;
   if(mode==='apse'){
    const a=frame([2.62,3.21,-3.95],5.03,-.492,.166);
    const b=frame([.28,1.93,-.62],15.69,-.21,.467);
    custom=blendView(a,b,.12*t+.88*smooth(-.04,1.086,t));
   }else if(mode==='mara'){
    unit.inspect='mara';
    const pose={pos:place(s,s.at),yaw:heads.mara};
    custom=inspection(pose,'mara',16/9,-.35+curve*.54,1.715+curve*.33,-.032);
   }else if(mode==='burning'){
    unit.s=event.frame;unit.heads=direction(event,heads);
    custom=frame([1.66+.36*curve,.976,2],5.91+.86*curve,-.37+.52*curve,.308+.17*curve);
   }else if(mode==='tide'){
    play={event,progress:smooth(.082,.81,t)};
    custom=frame([-.27,.85+.44*curve,1.63],7.04+4.41*curve,-.636+.323*curve,.232+.279*curve);
   }else if(mode==='flame'){
    unit.s=event.frame;unit.heads=direction(event,heads);
    custom=frame([5.08,1.55+1.1*t,2],4.78-.74*t,-.47+.26*t,.17-.071*t);
   }else{
    play={event,progress:t};
    if(mode==='track'){
     const n=lerp(place(s,event.from),place(s,event.to),t);
     custom=frame(shift(n,0,.739),5.87-.38*curve,-.742+.73*curve,.278+.15*curve);
    }
   }
   stage.draw(unit,now,play,mode==='close',custom);
   if(stage.art.gl.getContext().isContextLost())throw Error('The WebGL context has been lost');
   return canvas.toDataURL('image/jpeg',.965).split(',')[1];
  }
 };
 return Object.fromEntries(Object.entries(index).map(([route,x])=>[route,x.events.map(e=>e.event)]));
}

(async()=>{
 const headless=!process.env.DISPLAY;
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',headless,args:[
  '--no-sandbox','--disable-gpu-watchdog','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--disable-backgrounding-occluded-windows','--disable-renderer-backgrounding',
  ...(headless?[]:['--ignore-gpu-blocklist','--use-gl=angle','--use-angle=gl'])]});
 try{
  const p=await browser.newPage({viewport:{width,height},deviceScaleFactor:1});
  const errors=[];
  p.on('framenavigated',frame=>{if(frame===p.mainFrame())console.log('Page',frame.url())});
  p.on('pageerror',err=>{errors.push(err.message);console.error(err.message)});
  p.on('console',m=>{if(m.type()==='error')console.error(m.text())});
  await p.goto(url+'/glassfen-3d.html?capture&new=1',{timeout:360000});
  await p.waitForFunction(()=>window.glassfen,null,{timeout:360000});
  const events=await p.evaluate(session,{paths});
  fs.writeFileSync(path.join(root,'events.json'),JSON.stringify(events));
  const strides=pass==='layers'?[2,1]:[1];
  for(const stride of strides){
   for(const cut of reel){
   if(!cut.route||block.length&&!block.includes(cut.name))continue;
   const old=cut.original!=null&&!process.env.FRESH&&fs.existsSync(path.join(archive,frameName(cut.original+cut.n-1)));
   const frames=Array.from({length:cut.n},(_,i)=>i);
   const isUI=['hud','review','defence','submenu','wardrobe'].includes(cut.framing);
   const single=!liveUI&&isUI&&cut.framing!=='wardrobe';
   const sample=single?[0]:pass==='proof'?[0,Math.floor(cut.n*.45),cut.n-1]:frames;
   const list=sample.filter(i=>((process.env.OVERWRITE&&stride===strides[0])||!fs.existsSync(shotName(cut.start+i)))&&
    (pass==='proof'||i%Number(isUI?process.env.UI_EVERY||stride:old?1:process.env.WORLD_EVERY||stride)===0));
   if(!list.length)continue;
   console.log(new Date().toISOString(),cut.name,list.length,old?'archive':'render');
   if(!old)await p.evaluate(c=>crossing.prepare(c),cut);
   let count=0;
   for(const i of list){
    const file=shotName(cut.start+i);
    if(old){
     fs.copyFileSync(path.join(archive,frameName(cut.original+i)),file);
    }else{
     const data=await p.evaluate(args=>crossing.sample(args),[cut,i/(cut.n-1)]);
     const raw=data?Buffer.from(data,'base64'):await p.screenshot({type:'jpeg',quality:96,timeout:360000});
     if(errors.length||raw.length<5000)throw Error(errors.join('\n')||'Empty frame '+file);
     fs.writeFileSync(file,raw);
     if(++count%8===0)console.log(new Date().toISOString(),cut.name,count+'/'+list.length);
    }
   }
  }
   console.log('Captured',pass,stride,new Date().toISOString());
  }
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
