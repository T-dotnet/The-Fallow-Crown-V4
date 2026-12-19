// Run with Playwright, Chromium and dist served on BASE. Calls the normal game
// resolver, stage, clock, camera and rigs for every frame. No simulated HUD.
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {execFileSync}=require('node:child_process');
const root=process.env.FILM_DIR||'/tmp/films',work=path.join(root,'company');
const base=process.env.BASE||'http://127.0.0.1:3000';
const fps=24,width=1280,height=720;
const target=(name,i)=>path.join(work,name,String(i).padStart(4,'0')+'.jpg');
async function session(bell,record){
 const headless=!process.env.DISPLAY;
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',headless,
 args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--disable-backgrounding-occluded-windows','--disable-renderer-backgrounding',
 ...(headless?[]:['--ignore-gpu-blocklist','--use-gl=angle','--use-angle=gl'])]});
 try{
  const p=await browser.newPage({viewport:{width,height},deviceScaleFactor:1});
  const errors=[];
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  p.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(-800))});
  await p.goto(base+'/glassfen-3d.html?capture&new=1'+(bell?'&battle=bell':''),{timeout:120000});
  await p.waitForFunction(()=>window.glassfen,null,{timeout:160000});
  await p.evaluate(async()=>{
   const rules=await import('./shrine/encounter.mjs');
   const {direction,headings,timeFor,resetView}=await import('./shrine/director.mjs');
   const {trade}=await import('./shrine/provisions.mjs');
   const {vm,stage}=glassfen;
   vm.quality='high';vm.cinema=true;vm.reduce=false;glassfen.resize(true);
   const stock=structuredClone(vm.profile),store={};
   function reset(party){
    vm.profile=party.reduce((profile,id)=>trade(profile,'hire',id),stock);
    if(vm.profile.party.join()!==party.join())throw Error('Recruitment failed for '+party.join());
    vm.s=rules.start(vm.profile);
    vm.heads=headings();vm.selected='';vm.hover='';vm.review=null;vm.inspect='';vm.busy=false;
    vm.cam=resetView(innerWidth,innerHeight);
    glassfen.calculate(true);
   }
   window.orderTrack=({name,party,route})=>{
    reset(party);
    let s=vm.s,heads=vm.heads,clock=2.14;
    const shots=store[name]=[];
    for(const order of route.trim().split(/\s+/)){
     const [kind,to]=order.split('.');
     const result=rules.issue(s,kind,to);
     if(!result)throw new Error(name+' rejected '+order+' on '+s.turn);
     for(const event of result.events){
      shots.push({s,heads,clock,event,profile:vm.profile});
      s=event.frame;clock+=timeFor(event);heads=direction(event,heads);
     }
     s=result.state;
    }
    return shots.map(({event})=>({actor:event.actor,to:event.to,kind:event.kind,seconds:timeFor(event)}));
   };
   window.drawShot=({name,index,progress,hold=false})=>{
    const {s,heads,event,clock,profile}=store[name][index];
    stage.draw({...vm,profile,s,heads,busy:true,inspect:'',clean:true},clock+progress*timeFor(event),{event,progress},hold);
    return stage.art.gl.domElement.toDataURL('image/jpeg',.973).split(',')[1];
   };
   window.previewShot=({name,index,command})=>{
    const {s,heads,profile,clock}=store[name][index];
    Object.assign(vm,{profile,s,heads,busy:false,inspect:'',clean:false,selected:'',review:null});
    glassfen.calculate(true);
    if(command){
     const [kind,to]=command.split('.');
     glassfen.send('choose',kind);
     if(!vm.review&&to)glassfen.send('tile',to);
     if(!vm.review)throw Error('Missing forecast '+command);
    }
    glassfen.time(clock);glassfen.paint();
   };
  });
  await record(p);assert.deepEqual(errors,[]);
 }finally{await browser.close()}
}
async function capture(p,{name,party,route,actor,kind,frames,hold=false,begin=0,end=1}){
 const events=await p.evaluate(data=>window.orderTrack(data),{name,party,route});
 const index=events.findIndex(e=>e.actor===actor&&e.kind===kind);
 assert.ok(index>=0,name+' event missing');
 const count=frames||Math.round(fps*events[index].seconds);
 const dir=path.join(work,name);fs.mkdirSync(dir,{recursive:true});
 fs.writeFileSync(path.join(dir,'shots.json'),JSON.stringify({name,route,party,index,events,count,begin,end,hold},null,2));
 for(let i=0;i<count;i++){
  const file=target(name,i);
  if(fs.existsSync(file)&&fs.statSync(file).size>5000)continue;
  const progress=begin+(end-begin)*i/(count-1);
  const bytes=await p.evaluate(data=>window.drawShot(data),{name,index,progress,hold});
  const buffer=Buffer.from(bytes,'base64');
  assert.ok(buffer.length>5000,'Empty frame '+i);
  fs.writeFileSync(file,buffer);
  if(i%8===0||i===count-1)console.log(name,i+1,'of',count,new Date().toISOString());
 }
}
async function oath(){
 await session(false,p=>capture(p,{name:'oath',party:['guard','healer'],route:'art-guard.B6',actor:'guard',kind:'sanctuary',frames:123}));
 // A silent, ungraded master. The companion trailer has a distinct score.
 execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-threads','2','-framerate','24','-i',path.join(work,'oath','%04d.jpg'),
  '-vf','scale=1280:720:in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p,setparams=range=tv:color_primaries=bt709:color_trc=bt709:colorspace=bt709','-pix_fmt','yuv420p',
  '-c:v','libx264','-threads','2','-preset','fast','-crf','15','-g','24','-movflags','+faststart',
  '-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-an',path.join(root,'oath-raw.mp4')]);
}
module.exports={session,capture,work,root,base,target};
if(require.main===module)oath().catch(e=>{console.error(e);process.exitCode=1});
