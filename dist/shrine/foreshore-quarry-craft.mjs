// The masons' work. Coordinates used for the carvings are right, up,
// towards the viewer. A chisel section can follow a spline in all three.
import {Forge,add,sub,mul,cross,unit,clamp,lerp,shift,mix,cos,sin,PI,TAU,
  front,zero,tint,brass,gold,gilt,METAL} from './forge.mjs';

export const CHALK=12,MARBLE=13,FROST=14,ENAMEL=15,PEAK=16,AZURE=17;
export const bone='eadbc5',dust='cab8a7',alabaster='f5e8d6',slate='7c757a',
 pewter='635559',copper='aa692f',umber='653921',
 yellow='f5af31',teal='175873',sapphire='103569',wine='9f221a';
export const sides=[-1,1];
export const radial=(p,a,r,z=0)=>shift(p,sin(a)*r,cos(a)*r,z);
export const forge=(parent,paint,name,build,p=zero)=>{
 const m=new Forge();
 build(m);
 const mesh=m.bake(parent,paint,p);mesh.name=name;return mesh;
};
export function curve(a,b,c,d,t){
 const v=t*t,w=v*t;
 return b.map((x,i)=>x+.5*((c[i]-a[i])*t+(2*a[i]-5*x+4*c[i]-d[i])*v+(3*(x-c[i])+d[i]-a[i])*w));
}
export function spline(path,t){
 const u=clamp(t)*(path.length-1),i=Math.min(path.length-2,Math.floor(u));
 return curve(path[i-1]||path[0],path[i],path[i+1],path[i+2]||path[i+1],u-i);
}
// Control points are [x,y,z,half-width,half-depth]. Project the previous
// cross-section onto the new tangent to prevent twists along the run.
export function carve(m,path,color,tag=MARBLE,n=10,k=path.length*2,axis=front){
 let last=null,out=axis;
 for(let j=0;j<=k;j++){
  const t=j/k,p=spline(path,t);
  const a=unit(sub(spline(path,t+.003),spline(path,t-.003)));
  const u=unit(cross(out,a));out=unit(cross(a,u));
  const ring=Array.from({length:n},(_,i)=>{
   const b=TAU*i/n;
   return add(p,add(mul(u,sin(b)*p[3]),mul(out,cos(b)*(p[4]??p[3]))));
  });
  const col=i=>typeof color==='function'?color(i,j):color;
  if(last)m.join(last,ring,col,tag);
  else m.fan(ring,col(0),tag);
  if(j===k)m.fan(ring,col(0),tag);
  last=ring;
 }
}
// Fluted leaves, as on the gold foil inlaid between the teeth.
export function leaf(m,p,q,w,c=gold,edge=brass,h=w*.68,mat=METAL){
 const a=Math.atan2(q[0]-p[0],q[1]-p[1])+PI/2;
 const mid=lerp(p,q,.394),u=radial(mid,a,w),v=radial(mid,a,-w),b=shift(lerp(p,q,.58),0,0,h);
 m.tri(p,u,b,c,mat);m.tri(u,q,b,tint(c,1.095),mat);
 m.tri(q,v,b,edge,mat);m.tri(v,p,b,tint(edge,.83),mat);
}
export function star(m,p,r,c=gilt,t=gold,n=8){
 const q=shift(p,0,0,r*.126);
 for(let i=0;i<n;i++){
  const a=i*TAU/n,b=radial(p,a,(i%2?.697:1)*r);
  m.tri(q,radial(p,a-PI/n,r*.277),b,c,METAL);
  m.tri(q,b,radial(p,a+PI/n,r*.277),t,METAL);
 }
}
export function jewel(m,p,w,h,c=gilt,mat=METAL,d=w*.66){
 const ring=[shift(p,-w),shift(p,0,-h),shift(p,w),shift(p,0,h)];
 for(let i=0;i<4;i++)m.tri(ring[i],ring[(i+1)%4],shift(p,0,0,d),tint(c,[.84,.61,1,1.21][i]),mat);
}
export function halo(m,p,ri,ro,d,c=gold,n=60,a=0,b=TAU){
 const lip=Math.min((ro-ri)*.218,d*.38);
 const ring=(r,z)=>Array.from({length:n+1},(_,i)=>radial(p,mix(a,b,i/n),r,z));
 const profiles=[[ro,-d],[ro,-lip],[ro-lip,0],[ri+lip,0],[ri,-lip],[ri,-d]];
 const bands=profiles.map(([r,z])=>ring(r,z));
 for(let k=0;k<6;k++){
  const color=tint(c,[.66,1.19,1,.81,.54,.68][k]);
  m.join(bands[k],bands[(k+1)%6],color,METAL,false);
 }
 if(b-a<TAU-.001)for(const edge of [0,n])m.fan(bands.map(s=>s[edge]),c,METAL);
}
export function disc(m,p,r,d,c=brass,mat=METAL,n=20){
 const lip=Math.min(d*.21,r*.148);
 m.lathe(p,[[-d,r-lip],[-d+lip,r],[-lip,r],[0,r-lip]],c,mat,n,0,.24,([x,y,z])=>[x,-z,y]);
}
export function stud(m,p,r,c=gold,n=6){
 m.rod(shift(p,0,0,-r*.14),shift(p,0,0,r*.51),r,r*.813,c,METAL,n);
}
