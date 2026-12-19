// The Last Key · metalwork and fabric shared by the horse and its rider.
import * as T from './vendor/three.module.min.js';
import {Forge,group,sub,lerp,shift,mix,clamp,sin,cos,TAU,
  METAL,GLAZE,zero,unit,cross,normal} from './forge.mjs';

import {ENAMEL,FUR} from './materials.mjs';

export const leaf='edab38',light='ffe495',bole='8e461c',black='171322',
  blue='204f9d',deep='122454',hilite='4272bd',red='d11723',darkRed='720e1d',
  hide='59201d',sides=[-1,1];
export const line=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n,i));
export const reflect=s=>(x,y,z)=>[x*s,y,z];
export const wire=(m,path,r=.004,c=leaf,mode=METAL,n=5)=>m.tube(path,r,c,mode,n);
export function joint(parent,name,p=zero){
 const obj=group(parent,p);obj.name=name;return obj;
}
export function carve(parent,paint,name,draw,p=zero){
 const m=new Forge();
 draw(m);
 const mesh=m.bake(parent,paint,p);
 mesh.name=name;return mesh;
}
// A short brush with a burnished ridge. The widths are specified at the knots.
export function lock(m,knots,widths,c,glint,sign=1,steps=knots.length*2,material=GLAZE){
 const curve=new T.CatmullRomCurve3(knots.map(p=>new T.Vector3(...p)));
 const path=curve.getPoints(steps).map(v=>v.toArray());
 const radius=line(steps,t=>{
  const u=t*(widths.length-1),i=Math.min(Math.floor(u),widths.length-2);
  return mix(widths[i],widths[i+1],u-i);
 });
 wire(m,path,radius,c,material,5);
 if(glint){
  const edge=path.map((v,i)=>shift(v,sign*.77*radius[i],.44*radius[i],.32*radius[i]));
  wire(m,edge,radius.map(v=>.119*v),glint,GLAZE,3);
 }
}
// Flattened fleurons sewn to a curved cloth, in units of their own width.
export function lily(m,P){
 for(const s of sides){
  m.quad(P(0,-.8),P(.32*s,-.053),P(.91*s,.495),P(.74*s,-.1),leaf,METAL);
  m.tri(P(.91*s,.495),P(.72*s,.438),P(.44*s,.17),light,METAL);
  m.tri(P(0,-.8),P(.8*s,-.64),P(.46*s,-.414),leaf,METAL);
 }
 m.quad(P(0,-.831),P(-.226,.415),P(0,1),P(.226,.415),light,METAL);
}
export function star(m,P,n=8){
 for(let i=0;i<n;i++){
  const a=TAU*i/n,r=i%2?.72:1;
  const at=(d,h)=>P(sin(a+d)*h,cos(a+d)*h);
  m.quad(at(0,.092),at(-.38,.32),at(0,r),at(.38,.32),i%2?leaf:light,METAL);
 }
}
export function seal(m,p,r,yaw=0,inlay=deep){
 const coin=new Forge(),P=(x,y,z)=>[x*r,y*r,z*r];
 const ring=(d,z)=>line(12,t=>P(sin(t*TAU)*d,cos(t*TAU)*d,z));
 const profiles=[[1,-.12],[1,.155],[.91,.258],[.794,.258],[.739,.212]];
 let rim=ring(...profiles[0]);
 for(let j=1;j<profiles.length;j++){
  const row=ring(...profiles[j]);coin.join(rim,row,[null,bole,leaf,light,leaf][j],METAL,false);rim=row;
 }
 coin.fan(rim.slice(0,-1),inlay,ENAMEL,P(0,0,.245));
 star(coin,(x,y)=>P(.73*x,.73*y,.25));
 coin.fan(ring(.18,.26).slice(0,-1),light,METAL,P(0,0,.41));
 m.stamp(coin,p,yaw);
}
// A cross-section along Z. The underside and crest have their own radius,
// allowing the planes of the flank, jaw and muzzle to meet without seams.
export function barrel(m,profile,n,pigment,warp=p=>p){
 const rings=profile.map(([z,x,h,a,b=a],j)=>line(n-1,(_,i)=>{
  const t=TAU*i/n;
  return warp([x*sin(t),h+(cos(t)>0?a:b)*cos(t),z],t,i,j);
 }));
 const N=rings.map((row,j)=>row.map((v,i)=>{
  const a=sub(row[(i+1)%n],row[(i+n-1)%n]);
  const b=sub(rings[Math.min(j+1,rings.length-1)][i],rings[Math.max(j-1,0)][i]);
  return unit(cross(b,a));
 }));
 for(let j=1;j<rings.length;j++)for(let i=0;i<n;i++){
  const k=(i+1)%n,A=rings[j-1],B=rings[j],face=normal(A[i],B[i],B[k]);
  const normals=[N[j-1][i],N[j][i],N[j][k],N[j-1][k]].map(v=>unit(lerp(face,v,.8)));
  m.quad(A[i],B[i],B[k],A[k],pigment(i,j),FUR,normals);
 }
 m.fan(rings[0],pigment(0,0),FUR);m.fan(rings.at(-1).slice().reverse(),pigment(0,rings.length-1),FUR);
 return rings;
}
// Geometry is baked once. Fibres at the same distance from an attachment
// share one wave sample, so the gold edging moves with the fabric.
export function flutter(mesh,weight){
 const attr=mesh.geometry.attributes.position,rest=attr.array.slice();
 const bins=Array.from({length:65},()=>[]);
 for(let i=0;i<rest.length;i+=3){
  const v=clamp(weight(rest[i],rest[i+1],rest[i+2]));
  if(v>0)bins[Math.round(v*64)].push(i);
 }
 attr.setUsage(T.DynamicDrawUsage);
 const bounds=mesh.geometry.boundingSphere,restRadius=bounds.radius;
 return (t,strength,x,y,phase=0,sink=0)=>{
  const a=attr.array;
  let displacement=0;
  for(let k=0;k<bins.length;k++){
   if(!bins[k].length)continue;
   const u=k/64,w=u*strength;
   const dx=x*w*(.76*sin(t-6*u+phase)+.29*sin(2.17*t-11*u));
   const dy=y*w*(.85*cos(t-8*u+phase)+.26*sin(2.83*t-13*u))-sink*u*u;
   displacement=Math.max(displacement,dx*dx+dy*dy);
   for(const i of bins[k]){a[i]=rest[i]+dx;a[i+1]=rest[i+1]+dy}
  }
  // The long hem can drop almost a tile when its rider yields. Include
  // the largest excursion in the frustum bounds without scanning the mesh.
  bounds.radius=restRadius+Math.sqrt(displacement);
  attr.needsUpdate=true;
 };
}
// Transform an anchor between two joints without depending on the director's
// world position or scale. All four rein endpoints stay in the saddle frame.
export function anchor(node,ancestor,p=zero){
 const v=new T.Vector3(...p);
 for(let o=node;o!==ancestor;o=o.parent)v.multiply(o.scale).applyQuaternion(o.quaternion).add(o.position);
 return v.toArray();
}
