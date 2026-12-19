// The Last Key · Captain Veyra. The director owns root, including the
// translation along the charge lane. Every local pose is a function of the
// supplied time and action fraction, so scrubbing never leaves a stale pose.
import * as T from './vendor/three.module.min.js';
import {TAU,sin,cos,add,sub,mul,unit,cross,clamp,smooth,METAL} from './forge.mjs';
import {LEATHER} from './materials.mjs';
import {sides,joint,carve,flutter,anchor,leaf,light,hide} from './foreshore-veyra-craft.mjs';
import {charger} from './foreshore-veyra-horse.mjs';
import {portrait} from './foreshore-veyra-portrait.mjs';
import {cuirass,seated,bracer,sleeve,fist,imperialKey,mantle,pennant} from './foreshore-veyra-regalia.mjs';

const down=new T.Vector3(0,-1,0);
function aim(mesh,a,b,length){
 const v=new T.Vector3(...sub(b,a));
 mesh.position.set(...a);
 mesh.scale.y=v.length()/length;
 mesh.quaternion.setFromUnitVectors(down,v.normalize());
}
// Treat the fist on the key and the fist on the reins as constraints.
// Solve each elbow in the plane selected by its guide, even mid-thrust.
function bend(shoulder,wrist,guide){
 const offset=sub(wrist,shoulder),axis=unit(offset),d=Math.hypot(...offset);
 const l=.271,r=.252,k=(l*l-r*r+d*d)/(2*d);
 const pole=unit(cross(axis,cross(sub(guide,shoulder),axis)));
 return add(add(shoulder,mul(axis,k)),mul(pole,Math.sqrt(Math.max(0,l*l-k*k))));
}
function arm(parent,paint,s){
 const key=s>0,shoulder=[s*.184,.441,0];
 const upper=carve(parent,paint,'Lamellar spaulder',m=>sleeve(m,s));
 const lower=carve(parent,paint,'Enamelled bracer',bracer);
 const grip=joint(parent,key?'Spear hand':'Rein hand');
 carve(grip,paint,'Grip',m=>fist(m,s));
 function tick(t,force,thrust,loss){
  const guide=key?[.321+.052*thrust,.224-.024*loss,.004+.112*thrust]:
   [-.313,.222+.019*force,.079-.084*force];
  const hand=key?[.531-.049*thrust,.374+.014*cos(2.4*t)+.038*force-.061*thrust-.172*loss,.121+.309*thrust]:
   [-.193,.177+.013*sin(2.8*t)+.02*force,.335-.057*force];
  grip.position.set(...hand);
  if(key)grip.rotation.set(-.428+.023*sin(t*2.21)+.604*force+1.228*thrust+1.421*loss,0,-.047+.124*force);
  else grip.rotation.set(.16-.21*force,.217,.42);
  const wrist=anchor(grip,parent,[0,-.013,-.054]);
  const elbow=bend(shoulder,wrist,guide);
  aim(upper,shoulder,elbow,.265);
  aim(lower,elbow,wrist,.222);
 }
 return {grip,tick};
}
// Reins conform to a moving bit, pass around the neck and meet in one fist.
// The material strips and studs are baked in strap coordinates (u,h,depth).
function bridle(frame,paint,s){
 const n=24;
 const mesh=carve(frame,paint,'Gilded rein',m=>{
  const rows=[-.014,-.01,.01,.014];
  for(let i=0;i<n;i++)for(let j=0;j<3;j++){
   const u=i/n,v=(i+1)/n,a=rows[j],b=rows[j+1];
   m.quad([u,a,0],[v,a,0],[v,b,0],[u,b,0],j===1?hide:leaf,j===1?LEATHER:METAL);
  }
  for(let i=1;i<8;i++){
   const u=i/9;
   m.quad([u-.011,0,.003],[u,-.008,.003],[u+.011,0,.003],[u,.008,.003],light,METAL);
  }
 });
 const {position,normal}=mesh.geometry.attributes;
 const template=position.array.slice();
 position.setUsage(T.DynamicDrawUsage);
 normal.setUsage(T.DynamicDrawUsage);
 mesh.geometry.boundingSphere=new T.Sphere(new T.Vector3(0,1.684,.6),1);
 return (start,end,force)=>{
  const yz=start[2]-.255;
  const path=new T.CatmullRomCurve3([
   new T.Vector3(...start),
   new T.Vector3(s*.183,start[1]+.01,start[2]-.089),
   new T.Vector3(s*.241,start[1]+.077+.017*force,yz),
   new T.Vector3(s*.258,end[1]-.015,Math.min(.429,end[2]+.138)),
   new T.Vector3(s*.195,end[1]+.004,end[2]+.025),
   new T.Vector3(...end)
  ]);
  const points=path.getPoints(n);
  for(let i=0;i<template.length;i+=3){
   const u=template[i]*n,k=Math.min(n-1,Math.floor(u)),f=u-k;
   const a=points[k],b=points[k+1],dx=b.x-a.x,dz=b.z-a.z;
   const length=Math.hypot(dx,dz)||1,nx=-dz*s/length,nz=dx*s/length;
   position.setXYZ(i/3,a.x+f*dx+nx*template[i+2],a.y+f*(b.y-a.y)+template[i+1],a.z+f*dz+nz*template[i+2]);
   normal.setXYZ(i/3,nx,0,nz);
  }
  position.needsUpdate=normal.needsUpdate=true;
 };
}
export function veyra(art){
 const root=joint(art.actors,'Captain Veyra · The Last Key');
 const paint=art.paint,horse=charger(root,paint),frame=horse.frame;
 const saddle=joint(frame,'Seat',[0,1.584,-.108]);
 carve(saddle,paint,'Stirrups and riding skirts',seated);
 const torso=joint(saddle,'Captain');
 carve(torso,paint,'Blue lamellar and keys of office',cuirass);
 const gaze=portrait(torso,paint);
 const [right,left]=sides.map(s=>arm(torso,paint,s));
 const key=carve(left.grip,paint,'The Last Key',imperialKey);
 const silk=carve(saddle,paint,'Split pennant',pennant);
 const flag=flutter(silk,(x,y,z)=>-z/.843);
 const cape=carve(torso,paint,'Carmine mantle',mantle);
 const billow=flutter(cape,(x,y,z)=>-(z+.16)*.79);
 const reins=sides.map(s=>bridle(frame,paint,s));
 let lastTime,lastCharge,lastLoss;
 function tick(time,reduce=false,state={}){
  const t=reduce?2.4:time;
  const p=clamp(state.progress??0);
  const boss=state.action==='boss'&&!reduce;
  const force=boss?smooth(.012,.258,p)*(1-smooth(.748,.995,p)):0;
  const thrust=boss?smooth(.268,.487,p)*(1-smooth(.627,.923,p)):0;
  const stride=TAU*(p*2.85-.17);
  const loss=state.result==='win'?(state.action==='win'&&!reduce?smooth(0,.79,p):1):0;
  // A fixed reduced-motion pose does not need another cloth upload.
  const charge=boss?p:0;
  if(t===lastTime&&charge===lastCharge&&loss===lastLoss)return;
  lastTime=t;lastCharge=charge;lastLoss=loss;
  horse.tick(t,force,stride,loss);
  const bob=.029*force*cos(stride*2);
  saddle.position.y=1.584+.005*sin(t*2.6)+bob;
  torso.rotation.set(.014+.029*sin(2.68*t)+.239*force+.099*thrust+.309*loss,
   .248+.029*cos(1.167*t)-.337*thrust,.017*sin(1.702*t)-.054*force,'YXZ');
  gaze(t,force,loss);
  right.tick(t,force,thrust,loss);left.tick(t,force,thrust,loss);
  key.rotation.y=.691+.793*thrust+.343*loss;
  silk.position.set(...anchor(left.grip,saddle,[0,.36,0]));
  silk.rotation.y=-.419*thrust-.31*loss;
  flag(5.71*t,.81+.54*force,.068,.078,1.33,.238*loss);
  billow(3.819*t,.872+.36*force,.12,.167,.743,.853*loss);
  for(let i=0;i<2;i++){
   const s=sides[i];
   reins[i](horse.reins(s),anchor(right.grip,frame,[0,.013*s,.012]),force);
  }
 }
 tick(0);
 return {root,tick};
}
