// The gate company wears river brass with dark mineral deposits in the
// recesses. All detail is baked in the original joint's frame at assembly.
import * as T from '../../shrine/vendor/three.module.min.js';
import {Forge,lerp,shift,tint,rng,METAL} from '../../shrine/forge.mjs';
import {ENAMEL,STEEL} from '../../shrine/materials.mjs';

export const gilt='ffd880',brass='b46a2d',gold='e3a343',copper='834024',
 teal='257278',jade='53b5a2',lapis='163448',red='9d1c1c',wine='691e28',
 coal='131320',cream='ffe4ae',sides=[-1,1];
export const line=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n,i));
export const direct=g=>g.children.find(o=>o.isMesh);
export const reflect=s=>(x,y,z)=>[x*s,y,z];
export const wire=(m,points,width,c=gold,finish=METAL,n=4)=>m.tube(points,width,c,finish,n);

// Keep the mobile draw count unchanged. Use typed arrays for the additional
// triangles so the copper, stone and painted portrait share one draw call.
export function engrave(mesh,fn){
 const m=new Forge();
 fn(m);
 const g=mesh.geometry;
 for(const [name,extra] of [['position',m.pos],['normal',m.norm],['surface',m.tags],['pigment',m.tone],['uv',m.uv]]){
  const old=g.getAttribute(name);
  const a=new Float32Array(old.array.length+extra.length);
  a.set(old.array);a.set(extra,old.array.length);
  g.setAttribute(name,new T.BufferAttribute(a,old.itemSize));
 }
 g.computeBoundingSphere();
}
export function remake(mesh,fn){
 const m=new Forge();
 fn(m);
 mesh.geometry.dispose();mesh.geometry=m.geometry();
}

// A folded pair of leaves with a dark side and a polished ridge. The
// artist supplies a local map to bend them onto any of the armour plates.
export function reed(m,p,c=gold,tag=METAL){
 const foot=p(0,0),tip=p(0,1),vein=p(.02,.53,.27);
 for(const s of sides){
  const dark=s<0;
  const edge=[foot,p(.67*s,.207),p(s,.476),p(.61*s,.78),tip];
  for(let i=0;i<4;i++)m.tri(edge[i],edge[i+1],vein,tint(c,(dark?.69:1.04)+.037*i),tag);
 }
}
export function bezel(m,path,crest,c=teal,trim=gold){
 const inner=path.map(q=>lerp(q,crest,.23));
 m.join(path,inner,trim,METAL);
 m.fan(inner,c,ENAMEL,crest);
}
export function drop(m,p,w,h,c=red){
 const point=(x,y,d=0)=>shift(p,w*x,h*y,w*d);
 bezel(m,[point(0,1),point(-1,0),point(0,-1),point(1,0)],point(0,.1,.76),c);
}

// Aged finish in object space. Dark seams have thin, broken verdigris,
// while raised lips keep their exposed copper. One sample per triangle
// avoids crawling grain when a posed mesh is sought out of order.
export function patina(actor,seed){
 const rand=rng(seed);
 actor.root.traverse(o=>{
  if(!o.isMesh)return;
  const {pigment,position,surface}=o.geometry.attributes;
  const v=position.array,c=pigment.array;
  for(let i=0;i<surface.count;i+=3){
   const tag=surface.array[i];
   if(tag!==METAL&&tag!==STEEL)continue;
   const k=i*3;
   const x=(v[k]+v[k+3]+v[k+6])/3,y=(v[k+1]+v[k+4]+v[k+7])/3,z=(v[k+2]+v[k+5]+v[k+8])/3;
   const recess=Math.sin(x*63+z*13)+Math.sin(y*91-x*19)+Math.cos(z*56-y*12);
   const oxidation=tag===METAL?Math.max(0,recess-1.11)*Math.max(0,.91-c[k+1]):0;
   const amount=Math.min(.59,oxidation*rand(.32,.89));
   const variation=rand(.924,1.043)*(1-amount);
   for(let j=k;j<k+9;j+=3){
    c[j]=c[j]*variation+.094*amount;
    c[j+1]=c[j+1]*variation+.343*amount;
    c[j+2]=c[j+2]*variation+.316*amount;
   }
  }
  pigment.needsUpdate=true;
 });
}
