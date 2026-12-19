// Run from the repository root with Playwright, Chromium, and a local dist server.
// Each frame is sought on the exact same resolver/camera/rig clock as live play.
const fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const {execFileSync}=require('node:child_process');
const [out='/tmp/glassfen-film',base='http://127.0.0.1:3000',format='combat']=process.argv.slice(2);
const fps=+(process.env.FPS||24),width=+(process.env.WIDTH||1152),height=Math.round(width/16)*9;
const boss=format==='bell';
const stages=boss?{
 fight:'move.F7 counter end move.E6 lightning.F5 end move.D4 strike.C4 end move.E2 strike.F2 end strike.F2 move.D3 end move.E3 lightning.I4 end move.E2 lightning.I4 end move.E3 strike.F3 end strike.F3 move.E2 end move.E3 strike.F3'
}:{
 fight:'move.E6 lightning.I6 end move.F6 parry end strike.G6 move.I6 end move.J7 dodge end move.K6 beacon',
 frost:'move.D6 dodge end move.F6 parry end strike.G6 end lightning.G6 end frost.G6 move.I6 end',
 fire:'move.E6 ember.H6 end frost.H6 move.F6 end',
 counter:'move.E6 lightning.I6 end move.F6 counter end move.I6 parry end move.J7 counter end move.K6 beacon'
};
const reel=boss?[
 ['ui','move.F7',1.45],['fight','move',.87],['fight','counter',2.24,true],
 ['ui','lightning.F5',1.06],['fight','lightning.F5',2.11,false],['fight','incense',2.16,true],
 ['fight','strike.C4',1.93,true],['fight','toll',2.19,false],['fight','strike.F2.2',2.04,true],
 ['fight','lightning.I4.2',2.45,true],['fight','judgment',2.36,false],
 ['fight','strike.F3.3',2.17,true],['fight','ruin',3.65,false]
]:[
 ['ui','move.E6',1.18],['fight','move',1.26,false],
 ['ui','lightning.I6',.81],['fight','lightning',2.24,false],
 ['fight','parry',1.69,true],['fight','strike',2.42,true],
 ['fire','ember',1.76,true],['frost','frost',1.94,true],
 ['fight','charge',1.52,true],['counter','counter',2.23,true],
 ['fight','beacon',2.33,true]
];
const pad=n=>String(n).padStart(6,'0');
fs.mkdirSync(out,{recursive:true});
const targetFile=n=>path.join(out,pad(n)+'.jpg');
(async()=>{
 const headless=!process.env.DISPLAY||process.env.CAPTURE_SWIFT==='1';
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',headless,
 args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--disable-backgrounding-occluded-windows','--disable-renderer-backgrounding',
 ...(headless?[]:['--ignore-gpu-blocklist','--use-gl=angle','--use-angle=gl'])]});
 let p=await b.newPage({viewport:{width,height},deviceScaleFactor:1});
 try{
  const log=[];p.on('pageerror',m=>{console.error(m);log.push(m.message)});
  p.on('console',m=>{if(m.type()==='error')console.error(m.text())});
  await p.goto(base+'/glassfen-3d.html?capture&new=1'+(boss?'&battle=bell':''));
  await p.waitForFunction(()=>window.glassfen,null,{timeout:85000});
  const tracks=await p.evaluate(async stages=>{
   const {start,issue}=await import('./shrine/encounter.mjs'),{direction,headings,timeFor}=await import('./shrine/director.mjs');
   const {vm,stage}=glassfen;
   const byName=window.tracks={};
   for(const [name,route] of Object.entries(stages)){
    let s=structuredClone(vm.s),heads=headings(),clock=2.14;
    const track=byName[name]=[];
    for(const cmd of route.split(' ')){
     const [k,id]=cmd.split('.');
     const result=issue(s,k,id);
     if(!result)throw new Error('Rejected '+cmd+' on '+name);
     for(const event of result.events){
      track.push({s,heads,event,clock});s=event.frame;clock+=timeFor(event);heads=direction(event,heads);
     }
     s=result.state;
    }
   }
   window.shoot=([key,index,t,hold])=>{
    const {s,heads,event,clock}=byName[key][index];
    stage.draw({...vm,s,heads,busy:true,inspect:'',clean:true},clock+t*timeFor(event),{event,progress:t},hold);
    return stage.art.gl.domElement.toDataURL('image/jpeg',.965).split(',')[1];
   };
   return Object.fromEntries(Object.entries(byName).map(([k,arr])=>[k,arr.map(({event})=>event)]));
  },stages);
  let frame=0;const audio=[];
  for(const [name,key,seconds,hold=false] of reel){
   const count=Math.round(seconds*fps);
   const [kind,target,seq='1']=key.split('.');
   let occurrence=0;
   const id=tracks[name]?.findIndex(e=>e.kind===kind&&(!target||target===e.to)&&++occurrence===+seq),event=tracks[name]?.[id];
   const offset=frame/fps;
   console.log(frame,name,key,offset.toFixed(2),new Date().toISOString());
   if(name==='ui'){
    await p.evaluate(key=>{
     const {vm,send,paint}=glassfen;
     const [k,id]=key.split('.');
     const {s,heads}=tracks.fight.find(q=>q.event.kind===k);
     vm.s=s;vm.heads=heads;vm.selected='';vm.review=null;vm.busy=false;
     glassfen.calculate(true);send('choose',k);send('tile',id);paint();
    },key);
    const still=await p.screenshot({quality:96,type:'jpeg'});
    for(let i=0;i<count;i++)fs.writeFileSync(targetFile(frame++),still);
    audio.push({key:'select',time:offset+.04},{key:'confirm',time:offset+seconds-.13});
   }else{
    if(!event)throw new Error('Missing event '+key);
    audio.push({...event,time:offset,duration:count/fps});
    for(let i=0;i<count;i++){
     if(!fs.existsSync(targetFile(frame))){
      const data=await p.evaluate(opts=>shoot(opts),[name,id,i/(count-1),hold]);
      if(data.length<4500)throw new Error('Empty frame '+frame);
      fs.writeFileSync(targetFile(frame),Buffer.from(data,'base64'));
     }
     if(log.length)throw Error(log.join(' '));
     frame++;
    }
   }
   fs.writeFileSync(path.join(out,'events.json'),JSON.stringify(audio));
  }
  const ff=(...args)=>execFileSync('ffmpeg',['-hide_banner','-v','error','-y',...args],{stdio:'inherit'});
  const wav=path.join(out,'sound.wav');
  execFileSync('python3',['-B',path.join(__dirname,'score/mix.py'),path.join(out,'events.json'),String(frame/fps),wav,'--offset','29'],{stdio:'inherit'});
  ff('-framerate',String(fps),'-i',path.join(out,'%06d.jpg'),'-i',wav,'-frames:v',String(frame),'-c:v','libx264','-vf','hqdn3d=1.5:1.5:2:2','-preset','fast','-threads','2','-crf','22','-maxrate','4500k','-bufsize','7500k','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k','-movflags','+faststart',path.join(out,format+'.mp4'));
  console.log('Finished',frame,frame/fps);
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
