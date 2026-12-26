// In units of road travelled. The same contacts are sampled on a fast
// replay and on a paused frame. A half stride at either end brings the
// four feet back to the standing marks without a slide into place.
import {clamp,cos,sin,mix,smooth,PI} from '../../../shrine/forge.mjs';
import {wheel} from '../../../v2/effects-runner.mjs';

export function trot(travel,steps,cadence,footing,root){
 const points=footing?.points?.length>1?footing.points:null;
 const n=points?points.length-1:steps||1;
 const beats=Math.max(3,2*Math.round(n*cadence)-1);
 const distance=clamp(travel,0,n),phase=distance*beats/n;
 const beat=Math.round(phase),a=Math.max(0,beat-1),b=Math.min(beats,beat+1);
 const u=clamp((phase-Math.max(0,beat-.5))/((beat===0||beat===beats)?.5:1));
 const swing=smooth(0,1,u);
 const angles=points?.slice(1).map(([x,,z],i)=>Math.atan2(x-points[i][0],z-points[i][2]));
 const heightAt=d=>{
  const i=Math.min(n-1,Math.floor(d)),v=d-i;
  const y=points[i][1],h=points[i+1][1]-y;
  return y+h*(Math.abs(h)>.29?smooth(h>0?0:.42,h>0?.58:1,v):v);
 };
 // Position a hoof in the frame of the road at touchdown, then express
 // that fixed point in the animal's moving frame. On a tight turn keep
 // the inside foot on its own side of the chest.
 function mark(j,x,rest,run){
  const d=j*n/beats,z=j===0||j===beats?rest:run;
  if(!points)return {x,y:0,z:z+d-distance};
  const i=Math.min(n-1,Math.floor(d)),v=d-i;
  const p=points[i].map((q,k)=>mix(q,points[i+1][k],v));
  const {yaw}=wheel(p,points,angles,footing.facing??angles[0],d,footing.arrival);
  const dx=(p[0]-root.position.x)/root.scale.x,dz=(p[2]-root.position.z)/root.scale.z;
  const theta=root.rotation.y,turn=yaw-theta;
  const h=x*cos(turn)+z*sin(turn)+dx*cos(theta)-dz*sin(theta);
  const reach=z*cos(turn)-x*sin(turn)+dx*sin(theta)+dz*cos(theta);
  return {x:clamp(h,x-.082,x+.082),y:(heightAt(d)-root.position.y)/root.scale.y,z:clamp(reach,z-.22,z+.22)};
 }
 function foot(side,fore,x,rest,run,lift){
  const planted=(side===(fore?1:-1))===(beat%2===0);
  const p=mark(planted?beat:a,x,rest,run);
  if(planted)return {...p,lift:0,toe:0};
  const q=mark(b,x,rest,run);
  const arc=sin(PI*u)**2;
  return {x:mix(p.x,q.x,swing),y:mix(p.y,q.y,swing),z:mix(p.z,q.z,swing),
   lift:arc*lift,toe:arc*(.18+.23*cos(PI*u))};
 }
 const slope=points?heightAt(Math.max(0,distance-.27))-heightAt(Math.min(n,distance+.27)):0;
 return {foot,slope,phase};
}
