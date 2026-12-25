// What a camera can see of a castle. The view is orthographic, so one ray
// from each part of a figure toward the lens tells whether a wall, a tower
// or the edge of a terrace stands in the way.
import {sin,cos,clamp} from '../shrine/forge.mjs';

const walls=['walk','tower','keep','hall','great','belfry'];
// Shins, waist and head. A hidden head matters most.
const body=[[.4,.2],[.95,.35],[1.5,.45]];
const step=.2;
export function sightline(board){
 const {width,height}=board,top=[];
 let roof=0;
 for(const c of board.cells){
  const y=c.y+(walls.includes(c.zone)?.42:0);
  top[c.row*width+c.col]=y;roof=Math.max(roof,y);
 }
 const masses=board.dungeon.masses||[];
 for(const [,,,y] of masses)roof=Math.max(roof,y);
 const tile=(x,z)=>{
  const col=Math.round(x+(width-1)/2),row=Math.round(z+(height-1)/2);
  return col<0||row<0||col>=width||row>=height?-1:row*width+col;
 };
 function clear(x,y,z,dx,dy,dz,own){
  for(let k=step;;k+=step){
   const h=y+dy*k;
   if(h>roof)return true;
   const px=x+dx*k,pz=z+dz*k,at=tile(px,pz);
   if(at!==own&&at>=0&&top[at]>h)return false;
   for(const [mx,mz,r,t] of masses)if(t>h&&Math.hypot(px-mx,pz-mz)<r)return false;
   if(k>40)return true;
  }
 }
 // The hidden share of the figures, from 0 to 1. A target counts for more.
 return (subjects,yaw,pitch)=>{
  const dx=sin(yaw)*cos(pitch),dy=Math.max(.05,sin(pitch)),dz=cos(yaw)*cos(pitch);
  let lost=0,all=0;
  for(const {feet:[x,y,z],priority} of subjects){
   const own=tile(x,z),w=priority?1.4:1;
   for(const [h,share] of body){all+=w*share;if(!clear(x,y+h,z,dx,dy,dz,own))lost+=w*share}
  }
  return all?clamp(lost/all):0;
 };
}
