import {clamp} from './forge.mjs';

const arrows={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};

// Navigate in projected screen space. A rotated board or a higher terrace
// can put the next square on the other side of a world-space axis.
export function arrowTarget(choices,origin,key,project,reviewing=false){
 const direction=arrows[key];
 if(!direction)return '';
 const [u,v]=direction,[x,y]=project(origin);
 let best='',nearest='',cost=Infinity,distance=Infinity;
 for(const id of Object.keys(choices)){
  if(id===origin)continue;
  const [a,b]=project(id),dx=a-x,dy=b-y;
  const forward=dx*u+dy*v,side=Math.abs(dx*v-dy*u);
  const gap=Math.hypot(dx,dy);
  if(gap<distance){nearest=id;distance=gap}
  if(forward<=1e-5)continue;
  const score=gap+side*1.5;
  if(score<cost){best=id;cost=score}
 }
 // A first arrow can enter a sparse spell or attack selection. Stop at
 // its edge once a target is selected. Never return the same tile twice.
 return best||(reviewing?'':nearest);
}

// Ease discrete controls only. Pointer motion, reduced motion and captures
// use the requested pose immediately.
export function cameraFrame(from,to,fraction){
 if(fraction>=1)return to;
 if(fraction<=0)return from;
 const t=fraction*fraction*(3-2*fraction);
 const yaw=to.yaw-from.yaw;
 return {...to,
  yaw:from.yaw+Math.atan2(Math.sin(yaw),Math.cos(yaw))*t,
  tilt:from.tilt+(to.tilt-from.tilt)*t,
  zoom:from.zoom*(to.zoom/from.zoom)**t,
  pan:from.pan.map((n,i)=>n+(to.pan[i]-n)*t)};
}

// Keep a drag responsive on a full board. At portrait magnification,
// reduce the angle per pixel for a precise adjustment around a fighter.
export function turnRate(zoom){
 return .008/Math.sqrt(Math.max(1,zoom));
}

// A mouse wheel may send line or page units. Trackpads tend to send both
// axes together, even when the player is deliberately scrolling sideways.
export function wheelStep(event,height){
 const unit=event.deltaMode===1?16:event.deltaMode===2?height:1;
 const x=event.deltaX*unit,y=event.deltaY*unit;
 if(Math.abs(x)>Math.abs(y)*1.25)return {orbit:clamp(x,-140,140),ratio:1};
 return {orbit:0,ratio:Math.exp(-clamp(y,-260,260)*.00186)};
}

// A floating HP caption can cover a legal tile. Keep the centre of the
// caption tappable and let a tap through its edge preview the tile. That
// overlap must never count as the second tap that commits a move.
export function captionPick(labels,x,y,hit,choices){
 let covered=false;
 for(const label of labels){
  const dx=Math.abs(x-Math.round(label.x)),dy=Math.abs(y-Math.round(label.y));
  if(dx>label.w/2||dy>label.h/2)continue;
  covered=true;
  if(hit?.at&&choices[hit.id]&&Math.hypot(dx,dy)>Math.min(label.h*.33,Math.max(1,hit.gap*.45)))continue;
  return {id:label.node.dataset.unit,covered};
 }
 return {id:'',covered};
}

// Pointer capture on the canvas cannot see a second finger on a button.
// Observe both surfaces before either can deliver a command. Two contacts
// on the board still go to the existing pan and pinch controls.
export function bindOrderPresses(root,canvas,vm,cancel){
 const doc=root.ownerDocument,view=doc.defaultView;
 const held=new Map(),suppressed=new WeakSet();
 const button=e=>e.target.closest?.('#hud button[data-do],#skip');
 const drifted=(p,e)=>Math.hypot(p.x-e.clientX,p.y-e.clientY)>p.limit;
 function stale(p){
  // Stop Auto is deliberately available across the entire animation.
  if(p.node?.dataset.do==='auto')return p.auto!==vm.auto;
  if(p.node?.id==='skip')return !vm.busy;
  return p.s!==vm.s||p.mode!==vm.mode||p.review!==vm.review||p.busy!==vm.busy;
 }
 root.addEventListener('pointerdown',e=>{
  const node=button(e);
  if(!node&&e.target!==canvas)return;
  if(node)suppressed.delete(node);
  const p={node,x:e.clientX,y:e.clientY,limit:e.pointerType==='touch'?9:5,
   s:vm.s,mode:vm.mode,review:vm.review,busy:vm.busy,auto:vm.auto,blocked:false};
  if(held.size&&(node||[...held.values()].some(q=>q.node||q.blocked))){
   for(const q of held.values())q.blocked=true;
   p.blocked=true;cancel();
  }
  held.set(e.pointerId,p);
 },true);
 view.addEventListener('pointermove',e=>{
  const p=held.get(e.pointerId);
  if(p?.node&&drifted(p,e))p.blocked=true;
 },true);
 function release(e){
  const p=held.get(e.pointerId);
  if(!p)return;
  held.delete(e.pointerId);
  const blocked=p.blocked||e.type!=='pointerup'||stale(p);
  if(p.node){
   if(blocked||drifted(p,e))suppressed.add(p.node);
  }else if(blocked)cancel();
 }
 for(const name of ['pointerup','pointercancel','lostpointercapture'])view.addEventListener(name,release,true);
 root.addEventListener('click',e=>{
  // Native keyboard and assistive-technology clicks have detail zero.
  if(e.detail!==0&&suppressed.has(button(e))){e.preventDefault();e.stopImmediatePropagation()}
 },true);
 function stop(){
  for(const p of held.values())if(p.node)suppressed.add(p.node);
  held.clear();cancel();
 }
 view.addEventListener('blur',stop);
 view.addEventListener('resize',stop);
 doc.addEventListener('visibilitychange',stop);
 return {blocked:id=>!!held.get(id)?.blocked,get active(){return !!held.size}};
}
