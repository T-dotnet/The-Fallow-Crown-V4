// Engraving shared between the granary and its engine. Raised bevels catch
// the sun as each wheel turns. Angles start at twelve o'clock.
import {TAU,PI,sin,cos,mix,add,mul,lerp,shift,tint,
 METAL,GLAZE,gold,gilt,brass} from './forge.mjs';

export const night='13213a',lapis='1a4c73',ice='87cdd8',iron='334356',
 black='121924',vermilion='ac261a',russet='733320',pale='ffe9ab',bronze='82471c';
export const sides=[-1,1];
export const radial=(p,a,r,z=0)=>shift(p,sin(a)*r,cos(a)*r,z);

// A convex planished ornament, with a second colour along the folded edge.
export function chase(m,points,c,t=.021,edge=gilt,mat=METAL){
 const p=mul(points.reduce(add),1/points.length);
 const inner=points.map(v=>shift(lerp(v,p,.16),0,0,t*.53));
 m.join(points,inner,edge,METAL);m.fan(inner,c,mat,shift(p,0,0,t));
}
export function jewel(m,p,w,h,c=gilt,d=w*.54,mat=GLAZE){
 const ring=[shift(p,-w),shift(p,0,-h),shift(p,w),shift(p,0,h)];
 for(let i=0;i<4;i++)m.tri(ring[i],ring[(i+1)%4],shift(p,0,0,d),tint(c,[.84,.61,1,1.21][i]),mat);
}
export function garland(m,p,q,w,c=gold,mat=METAL){
 const angle=Math.atan2(q[0]-p[0],q[1]-p[1])+PI/2;
 const mid=lerp(p,q,.38),spine=shift(lerp(p,q,.46),0,0,w*.5);
 m.tri(p,radial(mid,angle,w),spine,c,mat);m.tri(spine,radial(mid,angle,w),q,c,mat);
 m.tri(p,radial(mid,-PI+angle,w),spine,tint(c,.76),mat);
 m.tri(spine,radial(mid,-PI+angle,w),q,tint(c,.81),mat);
}
export function wheat(m,p,length,a=0,c=gilt,n=5){
 const v=(x,y)=>radial(radial(p,a,y*length),a+PI*.5,x*length);
 m.rod(v(0,.01),v(0,.92),.016*length,.006*length,c,METAL,5,false);
 for(let i=0;i<n;i++)for(const side of sides){
  const k=i/(n-1),y=.137+.53*k+(side<0?.03:0);
  garland(m,v(0,y),v(side*(.217-.112*k),y+.216),length*(.046-.014*k),i%2?c:tint(c,.87));
 }
 garland(m,v(0,.754),v(0,1.028),length*.047,c);
}
export function disc(m,p,r,d,c=brass,mat=METAL,n=20){
 const lip=Math.min(d*.21,r*.148);
 m.lathe(p,[[-d,r-lip],[-d+lip,r],[-lip,r],[0,r-lip]],c,mat,n,0,.24,([x,y,z])=>[x,-z,y]);
}
export function hoop(m,p,ri,ro,d,c=gold,n=36,a=0,b=TAU){
 const lip=Math.min((ro-ri)*.215,d*.41);
 const ring=(r,z)=>Array.from({length:n+1},(_,i)=>radial(p,mix(a,b,i/n),r,z));
 const profiles=[[ro,-d],[ro,-lip],[ro-lip,0],[ri+lip,0],[ri,-lip],[ri,-d]];
 const bands=profiles.map(([r,z])=>ring(r,z));
 for(let k=0;k<6;k++){
  const color=[tint(c,.66),tint(c,1.22),c,tint(c,.81),tint(c,.54),tint(c,.68)][k];
  m.join(bands[k],bands[(k+1)%6],color,METAL,false);
 }
 if(b-a<TAU-.001)for(const edge of [0,n])m.fan(bands.map(s=>s[edge]),c,METAL);
}
export function cog(m,p,r,d,n,c=bronze,teeth=gold){
 hoop(m,p,.77*r,.95*r,d,c,n*2);
 for(let i=0;i<n;i++){
  const a=i*TAU/n,w=TAU*.28/n;
  const horn=(k,size)=>radial(p,a+k*w,r*size,-.009);
  m.panel([horn(-1,.916),horn(-.77,1.045),horn(.77,1.045),horn(1,.916)],i%2?teeth:tint(teeth,.82),METAL,d-.011,c);
 }
}
export function bolt(m,p,r,c=gold){
 m.rod(shift(p,0,0,-r*.14),shift(p,0,0,r*.44),r,r*.83,c,METAL,6);
 m.rod(shift(p,0,0,r*.433),shift(p,0,0,r*.67),r*.416,r*.37,brass,METAL,6);
}
