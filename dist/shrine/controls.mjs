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
 const t=1-(1-clamp(fraction))**3;
 const yaw=to.yaw-from.yaw;
 return {...to,
  yaw:from.yaw+Math.atan2(Math.sin(yaw),Math.cos(yaw))*t,
  tilt:from.tilt+(to.tilt-from.tilt)*t,
  zoom:from.zoom*(to.zoom/from.zoom)**t,
  pan:from.pan.map((n,i)=>n+(to.pan[i]-n)*t)};
}
