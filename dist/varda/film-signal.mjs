// From the bridge Lida recognises Ana at the edge of the eastern dome.
// The linen hangs from two wrist targets in the medic's chest space.
import * as T from '../shrine/vendor/three.module.min.js';
import {Forge,shift,sin,smooth,mix,PI,CLOTH} from '../shrine/forge.mjs';
import {animate} from '../shrine/motion.mjs';
import {handAt} from '../shrine/cinema-cast.mjs';
import {recruit} from './cast.mjs';

export async function roofSignal(art,centre){
 const ana=recruit('healer',art);
 await ana.ready;
 ana.root.name='Ana · the last sheet';
 ana.root.position.set(...shift(centre,-.812,1.967,.799));
 ana.root.rotation.y=-.741;
 ana.sword.visible=false;ana.root.visible=false;
 const m=new Forge(),cols=24,rows=28;
 for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
  const u=i/cols,v=j/rows;
  const d=Math.hypot((u-.57)*1.16,v-.526)+.04*sin(31*u+v*9)+.027*sin(v*47-i);
  const dye=d<.238?'7c1717':d<.353?'a12f21':d<.397?'c6724d':
   i===0||j===rows-1||i===cols-1?'d9b993':'fff5dc';
  m.quad([u,v,0],[u,v+1/rows,0],[u+1/cols,v+1/rows,0],[u+1/cols,v,0],dye,CLOTH);
 }
 const sheet=m.bake(ana.torso,art.paint),g=sheet.geometry,{position,normal}=g.attributes;
 sheet.name='The ward signal';
 position.setUsage(T.DynamicDrawUsage);normal.setUsage(T.DynamicDrawUsage);
 g.boundingSphere=new T.Sphere(new T.Vector3(0,-.12,.33),1.14);
 return (visible,time,t)=>{
  ana.root.visible=visible;
  if(!visible)return;
  animate(ana,time);
  const raise=smooth(.056,.516,t),height=mix(.175,.417,raise),width=mix(.234,.342,raise);
  const lean=.052*sin(time*3.56);
  ana.neck.rotation.x+=.136-.096*raise;
  ana.neck.rotation.y+=.132*sin(time*1.8);
  for(const arm of ana.arms){
   const s=arm.sign;
   handAt(arm,[s*width,height+lean*s,.273],1,-s*.19);
  }
  for(let i=0;i<m.pos.length;i+=3){
   const u=m.pos[i],v=m.pos[i+1],side=2*u-1;
   const sway=sin(time*3.64-6*v+u*.91),fold=sin(6*PI*u+.803*sway*v);
   const x=side*width+v*(.044*sway+.073);
   const y=height+lean*side-.085*sin(u*PI)-v*(.814+.024*fold);
   const z=.284+v*(.113+.071*fold+.053*sway);
   position.setXYZ(i/3,x,y,z);
  }
  position.needsUpdate=true;g.computeVertexNormals();
 };
}
