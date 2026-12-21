// A theatre with a fresh deployment. No progress module or saved orders.
import {fields,summons} from './world.mjs';
const q=new URLSearchParams(location.search),id=q.get('id'),canvas=document.querySelector('canvas');
const data=document.documentElement.dataset, capture=q.has('capture');
const state={turn:0,zoom:1,time:0};
let width,height,draw,resize,play=false,duration=0,raf,then;
const send=(event,detail={})=>{if(parent!==window)parent.postMessage({event,...detail},location.origin)};
function render(){
 if(innerWidth!==width||innerHeight!==height){
  width=innerWidth;height=innerHeight;
  resize(width,height);
 }
 draw();
}
function tick(t){
 if(!play)return;
 const dt=then?Math.min(.08,(t-then)/1000):0;
 then=t;state.time+=dt;
 if(duration&&state.time>=duration){play=false;send('ended');state.time=duration}
 render();
 if(play)raf=requestAnimationFrame(tick);
}
async function field(f){
 if(f.encounter)data.encounter=f.encounter;
 if(f.heroic)data.heroic='true';
 if(q.get('battle')!==f.battle)throw Error('Battlefield mismatch');
 const {rules,mapId}=await import('../../v2/edition.mjs');
 if(mapId!==f.battle)throw Error('Unknown battlefield');
 const {frameCourt}=await import('../../v2/framing.mjs');
 const scenes={glassfen:'../../v3/glassfen/scene.mjs',campaign:'../../v2/acts/scene.mjs',
  varda:'../../varda/scene.mjs',lantern:'../../lantern/scene.mjs','':'../../v2/scene.mjs'};
 const {makeScene}=await import(scenes[f.encounter]);
 const profile=f.encounter==='campaign'||f.encounter==='glassfen'?(await import('../../v2/acts/profile.mjs')).freshCompany():undefined;
 const initial=rules.start(profile);
 const world=await makeScene(canvas,initial);
 const yaw=f.battle==='glassfen'?-.36:-.28;
 resize=(w,h)=>world.resize(w,h,1,capture?'high':'auto');
 draw=()=>{
  const cam={x:0,z:0,yaw:yaw+state.turn,zoom:state.zoom};
  const view=frameCourt(width,height,cam,{top:height*.04,bottom:height*.04,left:width*.055,right:width*.055});
  view.focusBand={plane:[0,1,0,3.6],tilt:.12,feather:5,radius:3.8,guards:[]};
  world.draw({state:initial,view,time:3+state.time,clean:true,redraw:true,lines:false,threats:false});
 };
}
async function summon(){
 if(!summons.some(s=>s.id===id))throw Error('Unknown summon');
 data.gallery='summons';data.encounter='lantern';
 const mod=await import('../../v3/summons/stage.mjs');
 const theatre=await mod.makeStage(canvas);
 resize=theatre.resize;
 duration=mod.duration(id);
 state.time=duration*mod.still(id);
 draw=()=>theatre.draw(id,state.time/duration);
}
async function hero(){
 const {subject,readOptions,seconds}=await import('../../v2/show/rehearsal.mjs');
 if(!subject(id))throw Error('Unknown hero');
 const {createStage}=await import('../../v2/show/stage.mjs');
 const {makePaint}=await import('../../shrine/lacquer.mjs');
 const art=await makePaint(canvas),stage=createStage(art);
 const pose=readOptions('?hero='+id+'&action=strike');
 await stage.prepare(pose.hero).ready;
 duration=seconds(pose.hero,pose.action);
 resize=(w,h)=>art.resize(w,h,1,'high');
 draw=()=>{
  const view=stage.frame({...pose,width,height,turn:state.turn,zoom:state.zoom,t:state.time/duration});
  art.draw({...view,redraw:true});
 };
}
async function load(){
 if(q.has('summon'))await summon();
 else if(q.has('hero'))await hero();
 else await field(fields.find(f=>f.id===id));
 render();
 document.querySelector('p').remove();
 if(capture){window.galleryFrame=()=>{render();return canvas.toDataURL('image/webp',.87)};return}
 send('ready',{duration});
 addEventListener('resize',render);
 addEventListener('message',e=>{
  if(e.origin!==location.origin||e.source!==parent)return;
  const action=e.data?.action;
  if(action==='play'){
   play=!play;
   if(play){
    if(duration)state.time=0;
    then=0;raf=requestAnimationFrame(tick);
   }else cancelAnimationFrame(raf);
   send('playing',{play});
  }else if(action==='reset'){
   state.turn=0;state.zoom=1;render();
  }else if(action==='zoom'){
   state.zoom=Math.min(3,Math.max(.8,state.zoom*e.data.ratio));render();
  }
 });
 if(!q.has('summon')){
  let start;
  canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);start=[e.clientX,state.turn]};
  canvas.onpointermove=e=>{
   if(start){state.turn=start[1]+(e.clientX-start[0])*5/width;render()}
  };
  canvas.onlostpointercapture=()=>{start=null};
 }
 addEventListener('keydown',e=>{if(e.key==='Escape')send('close')});
}
load().catch(err=>{
 console.error(err);document.querySelector('p').textContent='Unable to load the 3D view.';
 send('failed');
});
