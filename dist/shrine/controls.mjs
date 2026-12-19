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
