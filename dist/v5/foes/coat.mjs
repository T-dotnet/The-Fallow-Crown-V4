// Sculpt a cross-section, then follow it down the length of the animal.
// Adjacent rings share their normal and their dye. UVs run in the local
// direction of the hair, including on curved overhanging guard hairs.
import {TAU,cos,sin,add,sub,mul,unit,cross,lerp,tint,mix,blend,FUR} from '../../shrine/forge.mjs';

export function skin(m,rings,shade,surface=FUR,flow=1,soft=null){
 const n=rings[0].length,top=rings.length-1;
 const V=rings.map((row,j)=>row.map((p,i)=>{
  const a=i*TAU/n;
  const x=sub(row[(i+1)%n],row[(i+n-1)%n]);
  const y=sub(rings[Math.min(j+1,top)][i],rings[Math.max(j-1,0)][i]);
  const normal=unit(add(unit(cross(x,y)),soft||[0,0,0])),dye=typeof shade==='function'?shade(j/top,a,p,normal):shade;
  return {p,normal,dye};
 }));
 for(let j=1;j<=top;j++)for(let i=0;i<n;i++){
  const k=(i+1)%n;
  const put=(v,u,h)=>m.v(v.p,v.normal,v.dye,surface,flow?[.079*u*flow,10+.106*h]:null);
  const a=V[j-1][i],b=V[j-1][k],c=V[j][k],d=V[j][i];
  put(a,i,j-1);put(b,i+1,j-1);put(c,i+1,j);
  put(a,i,j-1);put(c,i+1,j);put(d,i,j);
 }
 m.fan(rings[0].slice().reverse(),V[0][n>>2].dye,surface);
 m.fan(rings[top],V[top][n>>2].dye,surface);
}
// Each section gives z, half width, floor, ridge and an optional lateral offset.
export function form(m,sections,dye,n=24,surface=FUR,warp){
 const rings=sections.map(([z,w,lo,hi,x=0],j)=>Array.from({length:n},(_,i)=>{
  const a=TAU*i/n,u=sin(a),v=cos(a);
  const p=[x+w*u,mix(lo,hi,(1+v)*.5),z];
  return warp?warp(p,u,v,j):p;
 }));
 // x cross z points down at the top of a ring. Reverse the sweep.
 skin(m,rings.reverse(),dye,surface,surface===FUR?.67:0);
}
export function lock(m,a,b,out,w,c,end=c,bow=0,small=false){
 const axis=unit(sub(b,a)),across=unit(cross(axis,out)),above=unit(cross(across,axis));
 const inset=mul(above,-w*.59);
 const profile=small?[[0,.41],[.4,1],[.75,.54],[1,.02]]:
  [[0,.52],[.24,.96],[.49,.94],[.72,.67],[.91,.28],[1,.025]];
 const n=small?5:7;
 const rings=profile.map(([t,r])=>Array.from({length:n},(_,i)=>{
  const q=TAU*i/n;
  const y=r*w*.38*cos(q)+sin(t*Math.PI)*bow*.74;
  return add(lerp(add(a,inset),b,t),add(mul(across,r*w*sin(q)),mul(above,y)));
 }));
 skin(m,rings,(t,q)=>tint(blend(c,end,t),.88+.12*cos(q)+.035*sin(q*3)),FUR,.52,mul(above,.69));
}
