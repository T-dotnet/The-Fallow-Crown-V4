// All brush strokes are sampled in stage coordinates from the order's clock.
// No particle lifetime, previous pose or random state survives a seek.
import {Vector3} from './vendor/three.module.min.js';
import {PI,TAU,up,arc,unit,cross,sub,add,mul,lerp,shift,sin,cos,smooth,clamp} from './forge.mjs';
import {gilt,foil,paper,pearl,ice,lapis,stone} from '../v2/effects-paint.mjs';

export const raise=(q,h)=>shift(q,0,h);
export const place=(node,offset,fallback)=>node?.localToWorld?node.localToWorld(new Vector3(...offset)).toArray():fallback;
export const phase=(p,a,b)=>clamp((p-a)/(b-a));
export const pulse=(p,a,b,c,d)=>smooth(a,b,p)*(1-smooth(c,d,p));
export const flight=(q,r,u,h)=>raise(lerp(q,r,u),4*h*u*(1-u));
export function grain(i){
 const n=sin(237.5*i+.38)*43871.8;
 return n-Math.floor(n);
}

// Wide soft underpainting with a narrow, tapering line of gold leaf.
export function stroke(f,at,tone,width,alpha,n=14,start=0,end=1,core=paper){
 if(alpha<.005||end<=start)return;
 let last=at(start),power=0;
 for(let i=1;i<=n;i++){
  const u=i/n,v=at(start+u*(end-start)),a=alpha*Math.sqrt(u);
  const w=width*(.23+.77*u);
  f.line(last,v,w*3.1,tone,.44*power,.44*a,1);
  f.line(last,v,w,tone,.92*power,.92*a);
  f.line(last,v,w*.39,core,power,a);
  last=v;power=a;
 }
}

// Warm flecks detach from the lit edge. Gravity pulls heavier pieces down.
export function sparks(f,q,t,tone,count=15,size=1,span=.34){
 if(t<=0||t>=span)return;
 for(let i=0;i<count;i++){
  const u=t/(span*(.54+.46*grain(i+34)));
  if(u>=1)continue;
  const a=TAU*(i+.73*grain(i))/count,force=.29+.89*grain(i+3);
  const at=x=>arc(q,a,size*force*x,size*x*(.4+1.23*grain(i-4)-1.11*x));
  const tip=at(u),alpha=1-u*u;
  f.line(at(u*.74),tip,size*.011,tone,0,alpha);
  if(i%4===0)f.gleam(tip,.102*size,paper,alpha*.94,a+u);
  else f.glow(tip,.068*size,tone,alpha,.038*size);
 }
}

// A glinting hail of seeds or chips of tesserae. Unlike light, facets keep
// their saturated shadow side when they pass over pale limestone.
export function flake(f,q,a,r,tone,shade,alpha,aspect=.51){
 const axis=[sin(a)*.78,cos(a),cos(a*1.45)*.83],v=mul(unit(axis),r);
 const across=mul(unit(cross(v,f.eye)),r*aspect);
 const top=add(q,v),base=sub(q,v);
 f.ink.tri(top,base,sub(q,across),shade,alpha);
 f.ink.tri(top,base,add(q,across),tone,alpha);
 f.line(top,base,r*.094,foil,.73*alpha,.05);
}

// Blue boughs descend in a single stroke. Forks use the current spine
// itself as an attachment, so they cannot float apart on a held frame.
export function fork(f,q,r,p,a,radius=.035,branches=2,seed=1){
 if(a<.006)return;
 const length=Math.hypot(...sub(r,q));
 const dir=unit(sub(r,q)),x=unit(cross(dir,Math.abs(dir[1])>.86?f.x:up)),z=cross(x,dir);
 const n=Math.max(7,Math.ceil(length*5.2));
 const w=Math.min(.271,length*.123),step=(i,j)=>grain(i*12+113*seed+j)-.5;
 const at=i=>{
  const u=i/n;
  if(i===n||i===0)return i===n?r:q;
  const k=w*Math.sqrt(sin(u*PI));
  return add(lerp(q,r,u),add(mul(x,k*(step(i,0)+.71*sin(13*p+37*u+seed))),
   mul(z,k*(step(i,2)+.61*cos(9*p+23*u+seed)))));
 };
 let last=q;
 for(let i=1;i<=n;i++){
  const v=at(i),t=radius*(.75+.48*grain(i+seed));
  f.line(last,v,t*4.4,lapis,a*.53,a*.53,1,f.ink);
  f.line(last,v,t*3.6,ice,a*.89,a*.89,1);
  f.line(last,v,t,pearl,a);
  if(branches&&i%n===Math.floor(n/(branches+1))){
   const sign=seed%2?-1:1;
   const tip=add(lerp(v,r,.32),mul(x,sign*w*(2.3+grain(i))));
   fork(f,v,tip,p,a*.76,t*.49,0,seed+7);
  }
  if(branches>1&&i===Math.floor(.61*n))fork(f,v,add(lerp(v,r,.68),mul(z,-w*2)),p,a*.71,t*.53,0,seed+4);
  last=v;
 }
}

export function icicle(f,q,a,h,r,alpha,spread=.32){
 if(h<.017||alpha<.004)return;
 const tip=arc(q,a,h*spread,h),p=lerp(q,tip,.72);
 let last=arc(p,a,r*.73);
 for(let i=1;i<=5;i++){
  const b=a+TAU*i/5,edge=arc(p,b,r*.73);
  const deep=i%2?stone:lapis,lit=i===2?pearl:i%2?ice:lapis;
  f.ink.facet(arc(q,b-TAU/5,r),last,edge,deep,lit,pearl,.92*alpha);
  f.ink.facet(arc(q,b-TAU/5,r),arc(q,b,r),edge,deep,lapis,pearl,.92*alpha);
  f.ink.facet(last,edge,tip,lit,ice,pearl,.99*alpha);
  if(i%2)f.line(last,tip,.008,pearl,.87*alpha,alpha);
  last=edge;
 }
 f.glow(tip,.167,ice,alpha*.64);
}

// The wake runs just above the landing on its own plane, independent of yaw.
export function wake(f,q,u,tone,size=1,power=1){
 if(u<=0||u>=1)return;
 const a=power*(1-u)**1.4,r=size*(.17+.83*u*(2-u)),p=raise(q,.096);
 f.ring(p,r,.012+.031*(1-u),tone,a,32);
 f.ring(p,r*.84,.012,foil,.77*a,32);
 for(let i=0;i<6;i++)f.ring(p,1.076*r,.009,gilt,.73*a,6,undefined,undefined,i*TAU/6+u,.52);
}
