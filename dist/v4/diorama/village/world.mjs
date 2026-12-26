import {cadence as frameCadence} from '../../../shrine/frame-cadence.mjs';
// The village as a model on a table you can walk around. Drag turns it, a
// pinch or the wheel zooms, and a drag while close moves along the quays.
import {densityChanges,villageQuality} from '../../../shrine/resolution.mjs';
import {makePaint} from '../../../shrine/lacquer.mjs';
import {group,add,mul,smooth,clamp} from '../../../shrine/forge.mjs';
import {axes,blendView} from '../../../shrine/director.mjs';
import {prepass} from '../prepass.mjs';
import {dress} from './stage.mjs';
const homeTurn={yaw:0,pitch:0};
export async function makeWorld(canvas,reduce=false,quality,decorate){
 const art=await makePaint(canvas);
 const maps=new Map(),params=new URLSearchParams(location.search),single=params.has('capture');
 let scene=null,place='',room='',view=null,desired=null,from=null,began=0,length=1,token=0;
 let turn={...homeTurn},pan=[0,0,0],zoom=1,dirty=true,frame=0,depth;
 async function screen(key,north=false){
  const next=north?'loafbridge':'reedmarket',mine=++token;
  if(!maps.has(next)){
   const {buildTown}=await import(north?'../../../shrine/loafbridge.mjs':'../../../shrine/reedmarket.mjs');
   if(mine!==token)return false;
   const layer={...art,solids:group(art.solids),actors:group(art.actors),hidden:group(art.hidden)};
   const layers=[layer.solids,layer.actors,layer.hidden];
   for(const g of layers)g.visible=false;
   const built=decorate(layer,buildTown(layer),north?2:1);
   const stage={...dress(art,next,built),layers};stage.show(false);maps.set(next,stage);
  }
  const stage=maps.get(next);
  try{await stage.ready}catch(error){console.warn('The painted distance did not load.',error)}
  if(mine!==token)return false;
  const jump=place!==next;
  if(jump){for(const [id,m] of maps){for(const g of m.layers)g.visible=id===next;if(id!==next)m.show(false)}stage.show(true)}
  scene=stage;place=next;
  const was=view;room=key;turn={...homeTurn};pan=[0,0,0];zoom=1;
  size();
  // Come in from the side the first time; glide between the rooms after.
  if(jump&&!reduce&&!single){from={...desired,yaw:desired.yaw+.42,pitch:desired.pitch+.10,span:desired.span*1.22};length=1500}
  else{from=jump||reduce||single?null:was;length=820}
  began=performance.now();render(began);
  return true;
 }
 function size(){
  if(!scene)return;
  const w=innerWidth,h=innerHeight,ratio=w/h;
  art.resize(w,h,1,villageQuality(w,h,quality));
  const overview=room==='town',preset=overview?scene.view:scene.close[room]||scene.view;
  const head=document.querySelector('.v-head')?.getBoundingClientRect().bottom||0;
  const dock=document.querySelector('.v-dock')?.getBoundingClientRect(),sheet=document.querySelector('.v-sheet')?.getBoundingClientRect();
  const wide=sheet&&sheet.width<w*.72;
  const bottom=overview&&dock?h-dock.top:sheet&&!wide?h-sheet.top:0,side=wide?w-sheet.left:0;
  const yaw=preset.yaw+turn.yaw,pitch=clamp(preset.pitch+turn.pitch,.2,.86);
  const {right,up}=axes(yaw,pitch);
  const boxW=w-side,boxH=Math.max(h*.32,h-head-bottom);
  // The case and its tallest roof have to fit the clear part of the page.
  const span=(overview?Math.max(preset.span*w/boxW*(ratio<1?.99:1),10.4*w/boxH):Math.max(preset.span*.98*w/boxW,5.9*w/boxH))/zoom;
  const look=add(add(add(preset.look,mul(up,(head-bottom)*span/(2*w))),mul(right,side*span/(2*w))),pan);
  desired={look,span,yaw,pitch};dirty=true;
 }
 function render(now,take){
  if(!scene||!desired)return;
  const t=from?clamp((now-began)/length):1;
  if(t>=1)from=null;
  view=take?.view?{...desired,...take.view}:from?blendView(from,desired,1-(1-t)**3):desired;
  const time=take?.seconds??(single||reduce?2.36:now/1000),{u}=art;
  u.climate.value=0;u.night.value=.27;u.veil.value=0;u.tide.value=0;u.sea.value=0;u.energy.value.set(0,0,0);u.beacon.value=0;u.flame.value.set(7,1,1);
  scene.tick?.(time,view,reduce);
  u.night.value*=.45;u.beacon.value*=.4;
  if(!depth)depth=prepass(art);
  art.water.scale.setScalar(1.3);
  // A shallow lens: sharp on the quays, soft at the islets and the hills.
  const close=smooth(12,6,view.span),radius=take?.radius??(room==='town'?1.6+3.4*close:3.6);
  const focus=take?.focus??(view.look[2]*Math.cos(view.yaw)+view.look[0]*Math.sin(view.yaw)+.4);
  art.draw({...view,look:innerHeight>innerWidth?add(view.look,mul(axes(view.yaw,view.pitch).toward,14)):view.look,time,moving:!!from,redraw:dirty||!!take,
   focusBand:{plane:[0,1,focus,room==='town'?4.7-2.6*close:1.9],feather:3.6,radius,guards:[]}});
  signs();dirty=false;request();
 }
 function request(){if(!frame&&!single&&scene&&!document.hidden&&(!reduce||from||dirty))frame=requestAnimationFrame(loop)}
 const frameDue=frameCadence();
 function loop(now){
  frame=0;if(!scene||document.hidden)return;
  if(frameDue(now,dirty||from,30))render(now);
  request();
 }
 // Project the shop fronts with the moving camera. Keep the signs on
 // screen even if the player zooms in until a building is out of frame.
 let fronts=[];
 function signs(){
  fronts=[];
  const nodes=[...document.querySelectorAll('[data-anchor]')];if(!nodes.length)return;
  const lens=document.querySelector('.v-lens')?.getBoundingClientRect();
  const top=(document.querySelector('.v-head')?.getBoundingClientRect().bottom||0)+6,bottom=(document.querySelector('.v-dock')?.getBoundingClientRect().top||innerHeight)-8;
  const spots=nodes.map(node=>{
   const p=scene.anchors[node.dataset.anchor],[x,y]=art.project([p[0],p[1]-.55,p[2]+1.35]),half=node.offsetWidth/2+5;
   const [cx,cy]=art.project([p[0],p[1]+1.05,p[2]-.7]);
   const scale=innerWidth/view.span;
   fronts.push({node,cx,cy,rx:Math.max(23,scale*1.95),ry:Math.max(22,scale*1.5)});
   return {node,x:clamp(x,half,innerWidth-half),y:clamp(y,top,bottom-node.offsetHeight),half};
  }).sort((a,b)=>a.x-b.x);
  const [a,b]=spots;
  if(b){const short=a.half+b.half-(b.x-a.x);if(short>0){a.x=clamp(a.x-short/2,a.half,innerWidth-2*b.half-a.half);b.x=a.x+a.half+b.half}}
  for(const s of spots){
   if(lens&&s.x+s.half>lens.left&&s.y<lens.bottom&&s.y+s.node.offsetHeight>lens.top){
    if(lens.bottom+6+s.node.offsetHeight<=bottom)s.y=lens.bottom+6;
    else if(lens.left-s.half>=s.half)s.x=lens.left-s.half;
   }
   s.node.style.transform='translate('+Math.round(s.x)+'px,'+Math.round(s.y)+'px) translateX(-50%)';
  }
 }
 function door(e){
  if(room!=='town'||!view||document.body.dataset.view!=='relief')return;
  let hit,best=1;
  for(const {node,cx,cy,rx,ry} of fronts){
   const d=((e.clientX-cx)/rx)**2+((e.clientY-cy)/ry)**2;
   if(d<best){best=d;hit=node}
  }
  return hit;
 }
 function update(){if(scene){size();render(performance.now())}}
 function magnify(step=0){
  if(!step){zoom=1;pan=[0,0,0];turn={...homeTurn}}
  else zoom=clamp(zoom*step,.9,3);
  if(zoom<=1.02)pan=[0,0,0];
  if(!reduce&&!single&&view){from=view;began=performance.now();length=320}
  size();render(performance.now());
 }
 const fingers=new Map();let spread=0,tap;
 const point=e=>{
  const next=e&&door(e);
  canvas.style.cursor=next?'pointer':'';
  for(const {node} of fronts)node.classList.toggle('pointed',node===next);
 };
 canvas.addEventListener('pointerleave',()=>point(null));
 const gap=()=>{const [a,b]=fingers.values();return b?Math.hypot(a.x-b.x,a.y-b.y):0};
 canvas.addEventListener('pointerdown',e=>{
  if(room!=='town')return;
  tap=!fingers.size&&e.button===0?{id:e.pointerId,x:e.clientX,y:e.clientY,node:door(e)}:null;
  fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});canvas.setPointerCapture(e.pointerId);spread=gap();
 });
 canvas.addEventListener('pointermove',e=>{
  const old=fingers.get(e.pointerId);
  if(!old||!view){if(!fingers.size&&e.pointerType!=='touch')point(e);return}
  if(tap&&Math.hypot(e.clientX-tap.x,e.clientY-tap.y)<7)return;
  tap=null;point(null);
  const dx=e.clientX-old.x,dy=e.clientY-old.y;
  fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});from=null;
  const now=gap();
  if(now&&spread){zoom=clamp(zoom*now/spread,.9,3);spread=now;if(zoom<=1.02)pan=[0,0,0]}
  else if(zoom>1.25&&!e.shiftKey&&!(e.buttons&2)){
   const {right,up}=axes(view.yaw,view.pitch),k=view.span/innerWidth;
   pan=add(pan,add(mul(right,-dx*k),mul(up,dy*k))).map(n=>clamp(n,-6,6));
  }else turn={yaw:clamp(turn.yaw-dx*.0042,-.72,.72),pitch:clamp(turn.pitch+dy*.0030,-.16,.34)};
  size();request();
 });
 for(const end of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(end,e=>{
  const enter=end==='pointerup'&&tap?.id===e.pointerId&&tap.node&&tap.node===door(e)&&
   Math.hypot(e.clientX-tap.x,e.clientY-tap.y)<7;
  if(fingers.delete(e.pointerId)){tap=null;spread=gap();point(null)}
  if(enter)door(e).click();
 });
 canvas.addEventListener('contextmenu',e=>e.preventDefault());
 canvas.addEventListener('wheel',e=>{if(room!=='town')return;e.preventDefault();from=null;zoom=clamp(zoom*Math.exp(-clamp(e.deltaY,-200,200)*.0018),.9,3);if(zoom<=1.02)pan=[0,0,0];size();request()},{passive:false});
 document.addEventListener('visibilitychange',request);
 densityChanges(()=>{from=null;update()});
 addEventListener('resize',()=>{from=null;update()});
 return {screen,update,magnify,turn(dx){turn.yaw=clamp(turn.yaw+dx,-.72,.72);if(!reduce&&view){from=view;began=performance.now();length=260}size();render(performance.now())},
  pose:take=>render(performance.now(),take),settings(p){reduce=p.reduce??reduce;quality=p.quality??quality;update()}};
}
