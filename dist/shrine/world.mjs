import {densityChanges,villageQuality} from './resolution.mjs';
import {makePaint} from './lacquer.mjs';
import {group,add,mul,smooth,clamp} from './forge.mjs';
import {axes,blendView} from './director.mjs';

export async function makeWorld(canvas,reduce=false,quality,decorateTown){
 const art=await makePaint(canvas);
 const maps=new Map();
 let scene=null,kind='',current='',view=null,from=null,desired,first=0,token=0,prev=0;
 let pan=[0,0,0],zoom=1,dirty=false,frame=0,drawn=false;
 const single=new URLSearchParams(location.search).has('capture');
 function setStage(name){
  for(const [id,m] of maps)for(const obj of m.layers)obj.visible=id===name;
  scene=maps.get(name);kind=name;
 }
 async function screen(key,north=false){
  const next=key==='map'?'atlas':['town','tavern','market'].includes(key)?north?'loafbridge':'town':'';
  const sequence=++token;
  if(!next){setStage('');current='';view=null;return}
  if(!maps.has(next)){
   const builder=next==='atlas'?(await import('./atlas.mjs')).buildAtlas:
    next==='loafbridge'?(await import('./loafbridge.mjs')).buildTown:(await import('./reedmarket.mjs')).buildTown;
   if(sequence!==token)return;
   const layer={...art,solids:group(art.solids),actors:group(art.actors),hidden:group(art.hidden)};
   const layers=[layer.solids,layer.actors,layer.hidden];
   for(const node of layers)node.visible=false;
   // The inn and market share their town's terrain. Publish the build
   // before its backdrop downloads so a second door can reuse it.
   const base=builder(layer);
   const obj=decorateTown&&next!=='atlas'?decorateTown(layer,base,north?2:1):base;
   maps.set(next,{...obj,layers});
  }
  const stage=maps.get(next);
  try{await stage.ready}
  catch(error){
   if(maps.get(next)===stage){
    maps.delete(next);
    for(const node of stage.layers)node.removeFromParent();
   }
   throw error;
  }
  if(sequence!==token)return;
  const jump=next!==kind||!current;
  from=jump?null:view;
  setStage(next);current=key;
  if(jump){pan=[0,0,0];zoom=1;view=null}
  first=performance.now();
  size();render(first,true);
  return true;
 }
 function size(){
  if(!scene)return;
  const w=innerWidth,h=innerHeight,ratio=w/h;
  art.resize(w,h,1,current==='map'?quality:villageQuality(w,h,quality));
  const preset=scene.close?.[current]||scene.view;
  const overview=current==='map'||current==='town';
  const head=document.querySelector('.world-head')?.getBoundingClientRect()?.bottom||0;
  const footer=document.querySelector('.world-foot')?.getBoundingClientRect();
  const bottom=footer?Math.max(0,h-footer.top):0;
  const height=Math.max(.56,1-(head+bottom)/h);
  const {right,up}=axes(preset.yaw,preset.pitch);
  let span=preset.span;
  if(overview)span*=Math.max(current==='map'?.92:.951,ratio/height/(current==='map'?1.99:2.08));
  if(!overview)span*=Math.max(.931,ratio*.601);
  span/=zoom;
  const adjustY=overview?(head-bottom)*span/(2*w):0;
  const adjustX=overview?0:ratio>1.17?.197*span:0;
  const look=add(add(preset.look,mul(up,adjustY)),add(mul(right,adjustX),pan));
  desired={...preset,look,span};dirty=true;
 }
 function request(){if(!frame&&!single&&!reduce&&scene&&!document.hidden)frame=requestAnimationFrame(loop)}
 function loop(t){
  frame=0;if(!scene||document.hidden)return;
  if(dirty||t-prev>1000/(from?44:23))render(t);
  request();
 }
 function render(t,force=false,take=null){
  if(!scene||!desired)return;
  prev=t;
  if(reduce||single||t-first>640)from=null;
  view=from?blendView(from,desired,smooth(0,600,t-first)):desired;
  if(take)view={...view,span:view.span*take.span,yaw:view.yaw+take.turn};
  const seconds=take?.seconds??(single||reduce?2.36:t/1000);
  const u=art.u;
  u.climate.value=0;u.night.value=kind==='atlas'?.19:.27;u.veil.value=0;u.tide.value=0;u.sea.value=0;u.energy.value.set(0,0,0);
  u.beacon.value=0;u.flame.value.set(7,1,1);
  scene.tick?.(seconds,view,reduce);
  art.water.scale.setScalar(1.3);
  const look=innerHeight>innerWidth?add(view.look,mul(axes(view.yaw,view.pitch).toward,19)):view.look;
  art.draw({...view,look,time:seconds,moving:!!from,redraw:force||dirty||!drawn});
  if(force||dirty||from||!drawn)labels();
  drawn=true;dirty=false;request();
 }
 function labels(){
  const nodes=[...document.querySelectorAll('[data-anchor]')];
  const w=innerWidth;
  const top=(document.querySelector('.world-head')?.getBoundingClientRect()?.bottom||0)+4;
  const bottom=(document.querySelector('.world-foot')?.getBoundingClientRect()?.top||innerHeight)-5;
  for(const node of nodes){
   const target=scene.anchors[node.dataset.anchor];
   if(!target)continue;
   const [x,y]=art.project(target);
   const maxHalf=.5*node.offsetWidth+3;
   node.style.left=clamp(x,maxHalf,w-maxHalf)+'px';
   node.style.top=(current==='town'?clamp(y,top,bottom-node.offsetHeight):y)+'px';
  }
 }
 function update(){
  if(scene){size();render(performance.now(),true)}
 }
 function magnify(step=0){
  if(!step){zoom=1;pan=[0,0,0]}
  else zoom=clamp(zoom*step,.94,2.4);
  if(zoom<=1)pan=[0,0,0];
  from=null;update();
 }
 let drag=null;
 canvas.addEventListener('pointerdown',e=>{
  if(current!=='map'&&current!=='town')return;
  drag={x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);
 });
 canvas.addEventListener('pointermove',e=>{
  if(!drag||!view||zoom<=1)return;
  const {right,up}=axes(view.yaw,view.pitch);
  const dx=(drag.x-e.clientX)*view.span/innerWidth,dy=(e.clientY-drag.y)*view.span/innerWidth;
  pan=add(pan,add(mul(right,dx),mul(up,dy))).map(n=>clamp(n,-5,5));
  drag={x:e.clientX,y:e.clientY};update();
 });
 canvas.addEventListener('lostpointercapture',()=>drag=null);
 canvas.addEventListener('wheel',e=>{
  if(current!=='map'&&current!=='town')return;
  e.preventDefault();magnify(Math.exp(-clamp(e.deltaY,-200,200)*.00183));
 },{passive:false});
 document.addEventListener('visibilitychange',request);
 densityChanges(()=>{from=null;update()});
 window.addEventListener('resize',()=>{from=null;update()});
 return {...(single?{pose:take=>render(0,true,take)}:{}),screen,update,magnify,settings(p){quality=p.quality??quality;reduce=p.reduce??reduce;update()}};
}
