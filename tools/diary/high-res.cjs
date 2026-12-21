// From the repo root with Playwright and a dist server running:
// DIARY_URL=http://127.0.0.1:8004 node tools/diary/high-res.cjs [--films] [glassfen ford ...]
// Run once without --films for the atlas and bestiary, once with it for the stills.
// The original plates remain in shrine/art/diary for earlier editions and fallbacks.
// Each battle needs its own document because edition.mjs binds the survey at import.
const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path');
const url=process.env.DIARY_URL||'http://127.0.0.1:8004';
const dest=process.env.DIARY_DIR||'dist/v4/diary/hd';
const portraitSize=3200,landscape={width:3840,height:2160};
// [shot index, fraction of shot]. Match the existing film stills, including
// tools/qa/aftermath.cjs and tools/qa/winter-portraits.cjs, at native density.
const stills={
 glassfen:[[4,.55],[2,.81]],ford:[[0,.7],[1,.6]],ferry:[[0,.55],[0,.17]],
 archive:[[0,.55],[2,.33]],kiln:[[0,.85],[0,.58]],gate:[[1,.85],[0,.89]],
 bell:[[2,.55],[2,.85]],scales:[[3,.55],[1,.58]],furrow:[[4,.55],[1,.49]],
 orchard:[[3,.55],[2,.49]],weir:[[0,.45],[1,.43]],mill:[[0,.8],[2,.49]],
 letter:[[0,.75],[4,.51]],rope:[[4,.5],[1,.7]],thresh:[[3,.55],[9,.9]],
 honey:[[1,.53],[4,.45]],saltroad:[[1,.56],[0,.31]],gorge:[[3,.46],[3,.36]]
};

async function paintPage({id,village,roles,reels,width,height}){
 let canvas=document.querySelector('canvas');
 function expose(){
  const ctx=canvas.getContext('webgl2');
  if(!ctx||ctx.isContextLost()||ctx.getError()||canvas.width!==width||canvas.height!==height)
   throw Error('Incomplete WebGL render: '+id+' '+canvas.width+' × '+canvas.height);
  // The list and the open page use lightweight proofs from this same frame.
  // Read straight from the drawing buffer before the compositor clears it.
  function proof(w){
   const copy=document.createElement('canvas');
   copy.width=w;copy.height=w*height/width;
   const ctx=copy.getContext('2d',{alpha:false});
   ctx.imageSmoothingQuality='high';
   ctx.drawImage(canvas,0,0,w,copy.height);
   return copy.toDataURL('image/webp',.88).split(',')[1];
  }
  return {
   full:canvas.toDataURL('image/webp',.92).split(',')[1],
   leaf:proof(roles?1152:1536),thumb:proof(roles?256:384)
  };
 }
 if(reels){
  const {reelById}=await import('/shrine/cinema-catalog.mjs');
  const {makeFilmStage}=await import('/shrine/cinema-stage.mjs');
  // A reel carries its own survey. Keep modules warm between stills but
  // release each WebGL context before loading the next location.
  window.renderPlate=async key=>{
   const reel=reelById(key),[shot,t]=reels[key];
   canvas=document.createElement('canvas');
   document.body.replaceChildren(canvas);
   const stage=await makeFilmStage(canvas,reel,{prefs:{quality:'high'}});
   try{
    stage.resize(width,height);
    stage.draw(reel.shots[shot],t);
    return expose();
   }finally{stage.dispose()}
  };
  return;
 }
 if(village){
  const {makeWorld}=await import('/shrine/world.mjs');
  const {people}=await import('/v3/settlements/river.mjs');
  const world=await makeWorld(canvas,true,'high',people);
  if(!await world.screen('town',id==='loafbridge'))throw Error('Missing town: '+id);
  window.renderPlate=()=>{world.pose({span:1,turn:0,seconds:2.36});return expose()};
  return;
 }
 const {rules,board,mapId}=await import('/v2/edition.mjs');
 if(mapId!==id)throw Error('Wrong survey: '+mapId+' for '+id);
 const {freshCompany}=await import('/v2/acts/profile.mjs');
 const state=rules.start(freshCompany());
 if(!roles){
  const {frameCourt}=await import('/v2/framing.mjs');
  const {makeScene}=await import(id==='glassfen'?'/v3/glassfen/scene.mjs':'/v2/acts/scene.mjs');
  const world=await makeScene(canvas,state);
  world.resize(width,height,1,'high');
  const view=frameCourt(width,height,{x:0,z:0,yaw:id==='glassfen'?-.36:-.28,zoom:1},
   {top:height*.04,bottom:height*.04,left:width*.055,right:width*.055});
  view.focusBand=null;
  window.renderPlate=()=>{
   world.draw({state,view,time:3,clean:true,redraw:true,lines:false,threats:false});
   return expose();
  };
  return;
 }
 const [T,F,{makePaint},{enemy},{roadIds},{winterIds}]=await Promise.all([
  import('/shrine/vendor/three.module.min.js'),import('/shrine/forge.mjs'),import('/shrine/lacquer.mjs'),
  import('/v2/glassfen/foes.mjs'),import('/shrine/road-board.mjs'),import('/shrine/winter-boards.mjs')
 ]);
 const i=['glassfen',...roadIds,...winterIds].indexOf(id);
 if(i<0)throw Error('Unknown patrol '+id);
 const art=await makePaint(canvas);
 art.stage.remove(art.water);
 art.resize(width,height,1,'high');
 art.u.night.value=.108;art.u.beacon.value=0;art.u.veil.value=0;
 const {back,paint}=medallion(art,T,F,width);
 paint(i);
 const units=Object.fromEntries(roles.map(name=>[name,enemy(art,name)]));
 if(i)(await import('/shrine/road-foes.mjs')).dressPatrol(art,units,board.raw);
 else (await import('/v3/glassfen/vigil.mjs')).vigil(art,units);
 art.illumination.field(units,{...state,units:state.units.filter(u=>u.side==='enemy'),active:null});
 await Promise.all(Object.values(units).map(a=>a.ready));
 window.renderPlate=name=>{
  const actor=units[name],animal=name==='thorn',ranger=name==='extra';
  for(const a of Object.values(units))a.root.visible=a===actor;
  actor.root.rotation.y=animal?-.545:ranger?-.4:.36;
  actor.tick(.86+i*.093);
  const h=animal?.66:ranger?1.225:1.2,span=animal?1.68:ranger?1.18:1.425,pitch=animal?.152:.087;
  back.rotation.x=-pitch;
  back.position.set(0,h-2.5*Math.sin(pitch),-2.5*Math.cos(pitch));
  back.scale.setScalar(span);
  art.draw({look:[0,h,0],span,yaw:0,pitch,time:1.42,redraw:true,focusBand:null});
  return expose();
 };
}

async function capture(browser,id,{village,roles,reels}){
 const size=roles?{width:portraitSize,height:portraitSize}:reels?{width:2880,height:1620}:landscape;
 const page=await browser.newPage({viewport:size});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 page.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
 try{
  await page.addInitScript({path:require.resolve('./medallion.js')});
  await page.route('**/diary/capture.html?*',r=>r.fulfill({contentType:'text/html',body:
   '<!doctype html><html data-edition="v3" data-illumination="v4" data-campaign="true" data-encounter="'+(id==='glassfen'?'glassfen':'campaign')+
   '"><link rel="icon" href="data:,"><style>canvas{width:100vw;height:100vh}</style><canvas id="'+(village?'realm':'court')+'"></canvas></html>'}));
  await page.goto(url+'/v4/diary/capture.html?capture&battle='+id);
  await page.evaluate(paintPage,{id,village,roles,reels,...size});
  for(const role of reels?Object.keys(reels):roles||[null]){
   const name=(reels?'cinema-'+role:id+(role?'-'+role:''))+'.webp';
   const prints=await page.evaluate(role=>window.renderPlate(role),role);
   if(errors.length)throw Error(name+': '+errors.join('\n').slice(0,1400));
   for(const [tier,data] of Object.entries(prints)){
    const bytes=Buffer.from(data,'base64');
    if(bytes.length<2000||bytes.toString('ascii',8,12)!=='WEBP')throw Error('Invalid capture '+name);
    fs.writeFileSync(path.join(dest,tier==='full'?'':tier,name),bytes);
   }
   console.log(name,size.width+'×'+size.height);
  }
 }finally{await page.close()}
}

(async()=>{
 const {catalogue}=await import('../../dist/shrine/diary-pages.mjs');
 const pages=catalogue(),places=pages.filter(p=>p.section==='biomes');
 const films=process.argv.includes('--films');
 const ids=process.argv.slice(2).filter(arg=>arg!=='--films');
 for(const id of ids)if(!places.some(p=>p.id===id))throw Error('Unknown location: '+id);
 for(const folder of ['leaf','thumb'])fs.mkdirSync(path.join(dest,folder),{recursive:true});
 const browser=await chromium.launch({channel:'chromium',headless:true,
  args:['--enable-gpu','--ignore-gpu-blocklist','--disable-gpu-watchdog',
   process.platform==='darwin'?'--use-angle=metal':'--enable-unsafe-swiftshader']});
 try{
  const reels={};
  for(const {id,kind} of places){
   if(ids.length&&!ids.includes(id))continue;
   if(films){
    if(kind!=='Village'){
     reels[id+'-in']=stills[id][0];
     reels[id+'-out']=stills[id][1];
    }
    continue;
   }
   const roles=pages.filter(p=>p.section==='enemies'&&p.battle===id).map(p=>p.id.slice(id.length+1));
   if(roles.length)await capture(browser,id,{roles});
   await capture(browser,id,{village:kind==='Village'});
  }
  if(films)await capture(browser,'cinema',{reels});
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
