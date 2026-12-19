import * as T from './vendor/three.module.min.js';
export const PI=Math.PI,TAU=PI*2,{cos,sin,sqrt,abs,min,max,atan2,pow,hypot}=Math;
export const clamp=(n,lo=0,hi=1)=>max(lo,min(hi,n));
export const mix=(a,b,t)=>a+(b-a)*t;
export const smooth=(a,b,v)=>{const k=clamp((v-a)/(b-a));return k*k*(3-2*k)};
export const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
export const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
export const mul=(a,s)=>[a[0]*s,a[1]*s,a[2]*s];
export const lerp=(a,b,s)=>[mix(a[0],b[0],s),mix(a[1],b[1],s),mix(a[2],b[2],s)];
export const unit=a=>mul(a,1/(hypot(...a)||1));
export const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
export const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
export const up=[0,1,0],front=[0,0,1],side=[1,0,0],zero=[0,0,0];
export const spin=([x,y,z],a)=>[x*cos(a)+z*sin(a),y,z*cos(a)-x*sin(a)];
export const shift=(p,x=0,y=0,z=0)=>[p[0]+x,p[1]+y,p[2]+z];
export const arc=(p,a,r,h=0)=>shift(p,r*sin(a),h,r*cos(a));
export function rng(seed){
  let x=seed|0;
  const r=(a=0,b=1)=>{x=(Math.imul(x,1664525)+1013904223)|0;return a+(b-a)*((x>>>0)/4294967296)};
  r.pick=a=>a[Math.floor(r()*a.length)];return r;
}
const colors=new Map();
export function rgb(c){
 if(typeof c!=='string')return c;
 if(!colors.has(c)){const i=parseInt(c.replace('#',''),16);colors.set(c,[(i>>16)/255,(i>>8&255)/255,(i&255)/255]);}
 return colors.get(c);
}
export const tint=(c,a)=>mul(rgb(c),a);
export const blend=(a,b,k)=>lerp(rgb(a),rgb(b),k);
export const group=(parent,p=zero)=>{const g=new T.Group();g.position.set(...p);parent?.add(g);return g};
export const STONE=0,METAL=1,LEAF=2,GLOW=3,CLOTH=4,FACE=5,MOSAIC=6,WOOD=7,GLAZE=8,ENEMY=9,SKIN=10,FOAM=11;
// Garment surfaces use object-space coordinates on the moving rig.
export {LEATHER,ENAMEL,BROCADE,STEEL,FUR,HORN,SCALE} from './materials.mjs';
export const gold='dc9c40',gilt='ffda83',brass='906031',ink='111f2a',ivory='e7d3a6',red='d23517';
export const normal=(a,b,c)=>unit(cross(sub(b,a),sub(c,a)));
const emptyUV=[0,0];
export class Forge{
 constructor(){this.pos=[];this.norm=[];this.tone=[];this.uv=[];this.tags=[]}
 v(p,n,c,m,uv){
  this.pos.push(...p);this.norm.push(...n);this.tone.push(...rgb(c));this.tags.push(m);this.uv.push(...(uv||emptyUV));
 }
 tri(a,b,c,col,m=0,n=null,uv=null){
  const k=n?null:normal(a,b,c);
  this.v(a,n?.[0]||k,col,m,uv?.[0]);this.v(b,n?.[1]||k,col,m,uv?.[1]);this.v(c,n?.[2]||k,col,m,uv?.[2]);
 }
 quad(a,b,c,d,col,m=0,n=null,uv=null){
  const k=n?null:normal(a,b,c);
  this.v(a,n?.[0]||k,col,m,uv?.[0]);this.v(b,n?.[1]||k,col,m,uv?.[1]);this.v(c,n?.[2]||k,col,m,uv?.[2]);
  this.v(a,n?.[0]||k,col,m,uv?.[0]);this.v(c,n?.[2]||k,col,m,uv?.[2]);this.v(d,n?.[3]||k,col,m,uv?.[3]);
 }
 fan(path,c,m=0,center=null){
  const p=center||mul(path.reduce(add,zero),1/path.length);
  for(let i=0;i<path.length;i++)this.tri(p,path[i],path[(i+1)%path.length],c,m);
 }
 join(a,b,c,m=0,closed=true){
  for(let i=0;i<a.length-(closed?0:1);i++){
   const j=(i+1)%a.length;
   this.quad(a[i],a[j],b[j],b[i],typeof c==='function'?c(i):c,m);
  }
 }
 box(p,size,c,m=0,yaw=0){
  const [x,y,z]=mul(size,.5);
  const a=[[-x,-y,-z],[-x,-y,z],[x,-y,z],[x,-y,-z]].map(q=>add(p,yaw?spin(q,yaw):q));
  const b=a.map(q=>shift(q,0,y*2));
  this.quad(...b,c,m);this.quad(...a.slice().reverse(),c,m);
  this.join(b,a,c,m);
 }
 // Centred rings of varying cross-section, useful for armour, cloth and mouldings.
 lathe(p,profile,c,m=0,n=12,yaw=0,smoothness=0,warp=null,cap=true){
  const rings=profile.map(([y,rx,rz=rx,dx=0,dz=0],j)=>Array.from({length:n},(_,i)=>{
   const a=TAU*i/n+yaw,q=[dx+rx*sin(a),y,dz+rz*cos(a)];
   return add(p,warp?warp(q,a,i,j):q);
  }));
  let normals;
  if(smoothness>0)normals=rings.map((row,j)=>row.map((v,i)=>unit(cross(sub(row[(i+1)%n],row[(i+n-1)%n]),sub(rings[min(j+1,rings.length-1)][i],rings[max(0,j-1)][i])))));
  for(let j=1;j<rings.length;j++){
   const a=rings[j-1],b=rings[j];
   for(let i=0;i<n;i++){
    const k=(i+1)%n;let ns=null;
    if(normals){
     const f=normal(a[i],a[k],b[k]);
     ns=[normals[j-1][i],normals[j-1][k],normals[j][k],normals[j][i]].map(v=>unit(lerp(f,v,smoothness)));
    }
    this.quad(a[i],a[k],b[k],b[i],typeof c==='function'?c(j-1,i):c,m,ns);
   }
  }
  if(cap){
   this.fan([...rings[0]].reverse(),typeof c==='function'?c(0,0):c,m);
   this.fan(rings.at(-1),typeof c==='function'?c(profile.length-2,0):c,m);
  }
  return rings;
 }
 oval(p,s,c,m=0,n=9,h=5,round=.44,warp=null){
  this.lathe(p,Array.from({length:h+1},(_,i)=>{const a=(i/h-.5)*3.11;return [sin(a)*s[1],cos(a)*s[0],cos(a)*s[2]]}),c,m,n,0,round,warp);
 }
 rod(a,b,r,s,c,m=0,n=7,capped=true){
  const dir=unit(sub(b,a)),x=unit(cross(abs(dir[1])<.94?up:front,dir)),y=cross(dir,x);
  const A=[],B=[];
  for(let i=0;i<n;i++){
   const f=TAU*i/n,v=add(mul(x,sin(f)),mul(y,cos(f)));
   A.push(add(a,mul(v,r)));B.push(add(b,mul(v,s)));
  }
  // At a pointed end the entire ring collapses into one vertex. A quad
  // would derive its shared normal from a zero-area triangle and turn black.
  if(!s&&!r)return;
  if(!s)this.fan(A.slice().reverse(),c,m,b);
  else if(!r)this.fan(B,c,m,a);
  else this.join(B,A,c,m);
  if(capped){if(r>0)this.fan(A,c,m,a);if(s>0)this.fan(B.reverse(),c,m,b);}
 }
 // A swept tube with a continuous local frame and optional tapered end.
 tube(path,width,c,m=0,n=6,closed=false){
  let x=null,row=null;
  for(let i=0;i<path.length;i++){
   const v=unit(sub(path[min(path.length-1,i+1)],path[max(0,i-1)]));
   const y=unit(cross(v,x||(abs(v[1])<.9?up:front)));x=unit(cross(y,v));
   const r=typeof width==='number'?width:width[i];
   const next=Array.from({length:n},(_,k)=>add(path[i],add(mul(x,sin(TAU*k/n)*r),mul(y,cos(TAU*k/n)*r))));
   if(row)this.join(next,row,c,m);
   if(closed&&i===0)this.fan(next,c,m,path[i]);
   row=next;
  }
  if(closed)this.fan(row.reverse(),c,m,path.at(-1));
 }
 ring(p,ri,ro,c,m=0,n=24,plane='xz',a=0,b=TAU){
  const pt=(t,r)=>plane==='xz'?arc(p,t,r):shift(p,r*cos(t),r*sin(t));
  let last=a;
  for(let i=1;i<=n;i++){
   const t=mix(a,b,i/n);this.quad(pt(last,ro),pt(t,ro),pt(t,ri),pt(last,ri),c,m);last=t;
  }
 }
 panel(points,col,m=0,thickness=.02,rim=null){
  const back=points.map(v=>shift(v,0,0,-thickness));
  this.fan(points,col,m);this.fan(back.reverse(),col,m);
  this.join(points,back.reverse(),rim||col,m);
 }
 // Stamp local geometry into this batch with a rigid transform.
 stamp(batch,p,yaw=0,s=1,pitch=0,roll=0){
  const q=new T.Quaternion().setFromEuler(new T.Euler(pitch,yaw,roll,'YXZ'));
  const v=new T.Vector3();
  for(let i=0;i<batch.pos.length;i+=3){
   v.fromArray(batch.pos,i).applyQuaternion(q);
   this.pos.push(p[0]+s*v.x,p[1]+s*v.y,p[2]+s*v.z);
   v.fromArray(batch.norm,i).applyQuaternion(q);
   this.norm.push(v.x,v.y,v.z);
   this.tone.push(batch.tone[i],batch.tone[i+1],batch.tone[i+2]);
   const j=i/3;this.tags.push(batch.tags[j]);this.uv.push(batch.uv[j*2],batch.uv[j*2+1]);
  }
 }
 geometry(){
  const g=new T.BufferGeometry();
  for(const [name,list,d] of [['position',this.pos,3],['normal',this.norm,3],['pigment',this.tone,3],['surface',this.tags,1],['uv',this.uv,2]]){
   g.setAttribute(name,new T.Float32BufferAttribute(list,d));
  }
  g.computeBoundingSphere();return g;
 }
 bake(parent,mat,p=zero){
  const o=new T.Mesh(this.geometry(),mat);o.position.set(...p);parent?.add(o);return o;
 }
}
