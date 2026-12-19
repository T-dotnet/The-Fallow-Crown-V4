// Actual character rigs, illuminated geometry, combat events and camera system.
// Each take uses the same deterministic timeline as the playable encounter.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const routes=require('../../qa/road-playthroughs.json');
const root=process.env.FILM_DIR||'/tmp/films';
const base=process.env.BASE||'http://127.0.0.1:3000';
const run=process.argv.slice(2);

const homecoming={
 ford:[
  {key:'alder',n:60,cam:[[[-.97,1.51,-.82],14.88,-.638,.529],[[.14,1.38,.13],9.79,-.261,.429]]},
  {key:'fire',n:57,route:'move.D5 ember.G5',event:'ember',to:'G5',hold:true}],
 ferry:[
  {key:'three',n:64,cam:[[[1.31,1.361,-1.47],7.25,.214,.285],[[-.18,1.37,-.414],14.72,.451,.542]]}],
 archive:[
  {key:'stairs',n:39,cam:[[[.11,1.721,.13],13.36,-.488,.472],[[.073,2.38,-1.86],5.91,-.165,.274]]},
  {key:'folio',n:33,route:routes.archive.party,event:'beacon',hold:true,lo:.136,hi:.891}],
 kiln:[
  {key:'coal',n:40,cam:[[[.04,2.29,-1.18],13.771,-.453,.481],[[-1.58,2.477,-1.6],9.38,-.218,.352]]},
  {key:'seal',n:56,route:routes.kiln.party,event:'beacon',to:'C2',hold:true}],
 gate:[
  {key:'wheel',n:64,route:routes.gate.party,victory:true,
   cam:[[[.27,2.18,-.494],10.68,-.51,.392],[[.04,2.26,-1.477],4.79,-.143,.209]]},
  {key:'steel',n:32,route:routes.gate.party,event:'strike',to:'E3',hold:true,lo:.07,hi:.85}],
 bell:[
  {key:'mother',n:68,party:[],cam:[[[.064,2.22,-.1],12.31,-.34,.392],[[.06,3.8,-1.535],5.916,-.082,.223]]}],
 glassfen:[
  {key:'landing',n:71,party:[],cam:[[[.031,.382,1.222],7.48,.254,.198],[[-3.73,1.16,2.02],3.382,.539,.189]]},
  {key:'shrine',n:50,party:[],cam:[[[2.71,3.137,-3.824],4.82,-.203,.107],[[.32,1.9,-1.2],12.316,-.342,.385]]}]
};
async function capture({takes=homecoming,folder='homecoming',party=['archer','mage']}={}){
 const work=path.join(root,folder,'live');
 const w=+(process.env.CAPTURE_WIDTH||1152);
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',headless:!process.env.DISPLAY,
  args:['--no-sandbox','--disable-gpu-watchdog','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--disable-backgrounding-occluded-windows','--disable-renderer-backgrounding','--ignore-gpu-blocklist',
    ...(process.env.DISPLAY?['--use-gl=angle','--use-angle=gl']:[])]});
 try{
 for(const [id,clips] of Object.entries(takes)){
  if(run.length&&!run.includes(id))continue;
  const target=(key,i)=>path.join(work,key,String(i).padStart(4,'0')+'.jpg');
  const ready=(key,i)=>fs.existsSync(target(key,i))&&fs.statSync(target(key,i)).size>32000;
  if(clips.every(({key,n})=>Array.from({length:n},(_,i)=>ready(key,i)).every(Boolean)))continue;
  const page=await browser.newPage({viewport:{width:w,height:w*9/16},deviceScaleFactor:1});
  const errors=[];
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  page.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(-800))});
  await page.goto(base+'/glassfen-3d.html?capture&new=1&battle='+id,{timeout:160000});
  await page.waitForFunction(()=>window.glassfen,null,{timeout:210000});
  await page.evaluate(async({clips,party,id})=>{
   const rules=await import('./shrine/encounter.mjs');
   const {direction,headings,timeFor,blendView,frame}=await import('./shrine/director.mjs');
   const {trade}=await import('./shrine/provisions.mjs');
   const {createProfile}=await import('./shrine/jobs.mjs');
   const {vm,stage}=window.glassfen;
   if(vm.chapter.id!==id)throw Error('Different chapter '+vm.chapter.id);
   vm.quality='high';vm.reduce=false;vm.cinema=true;glassfen.resize(true);
   const stock={};
   for(const take of clips){
    const profile=(take.party||party).reduce((p,k)=>trade(p,'hire',k),{...createProfile(),silver:280});
    let s=rules.start(profile),heads=headings(),clock=2.14;
    const shots=[];
    for(const cmd of take.route?take.route.split(' '):[]){
     const [key,to]=cmd.split('.');
     const output=rules.issue(s,key,to);
     if(!output)throw Error(take.key+' rejected '+cmd+' on '+s.turn);
     for(const event of output.events){
      shots.push({s,heads,clock,event});
      s=event.frame;clock+=timeFor(event);heads=direction(event,heads);
     }
     s=output.state;
    }
    const beat=take.event?shots.find(({event:e})=>e.kind===take.event&&(!take.to||take.to===e.to)):{s,heads,clock};
    if(!beat||take.victory&&beat.s.result!=='win')throw Error('Missing story beat '+take.key);
    stock[take.key]={...beat,take,profile};
   }
   window.shoot=({key,i})=>{
    const {take,heads,s,event,clock,profile}=stock[key];
    const t=i/(take.n-1),k=t*t*(3-2*t);
    const progress=(take.lo??0)+t*((take.hi??1)-(take.lo??0));
    const camera=take.cam&&blendView(frame(...take.cam[0]),frame(...take.cam[1]),.41*k+.59*t);
    const moment=event?clock+progress*timeFor(event):clock+i/24;
    stage.draw({...vm,heads,s,profile,inspect:'',chapel:false,trial:null,busy:true,clean:true},moment,event?{event,progress}:null,take.hold,camera);
    return stage.art.gl.domElement.toDataURL('image/jpeg',.965).split(',')[1];
   };
  },{clips,party,id});
  for(const {key,n} of clips){
   fs.mkdirSync(path.join(work,key),{recursive:true});
   const samples=[0,Math.floor(n/2),n-1];
   const list=process.env.PROOF?samples:[...new Set([...samples,...Array.from({length:n},(_,i)=>i)])];
   for(const i of list){
    if(ready(key,i))continue;
    const data=await page.evaluate(arg=>window.shoot(arg),{key,i});
    const buffer=Buffer.from(data,'base64');
    assert.ok(buffer.length>32000,'Empty frame '+key+' '+i);
    fs.writeFileSync(target(key,i),buffer);
    if(i%10===0||samples.includes(i))console.log(key,i,n,new Date().toISOString());
   }
  }
  await page.close();
  assert.deepEqual(errors,[]);
 }
 }finally{await browser.close()}
}
module.exports=capture;
if(require.main===module)capture().catch(error=>{console.error(error);process.exitCode=1});
