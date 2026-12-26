// Metalwork, glass and carved cloth shared by the buildings and their guards.
// Modelled in the local frame, with +Z towards the viewer.
import {TAU,PI,sin,cos,arc,shift,tint,GLAZE,GLOW,WOOD,METAL,CLOTH,brass,gold,gilt} from '../../../shrine/forge.mjs';
import {ray,strut,star} from '../../../shrine/road-craft.mjs';

export const sides=[-1,1];
export const path=(n,at)=>Array.from({length:n+1},(_,i)=>at(i/n));
export const disk=(m,p,r,c,tag=GLAZE,n=16)=>m.rod(shift(p,0,0,-.018),p,r,r,c,tag,n);
export function seal(m,p,r,k,n=8){
 disk(m,p,r,k.ink);
 m.ring(shift(p,0,0,.007),r*.82,r,gilt,METAL,20,'xy');
 star(m,shift(p,0,0,.016),r*.82,gold,n);
 m.oval(shift(p,0,0,.028),[r*.32,r*.36,r*.21],k.glint,GLOW,7,4);
}
export function lamp(m,p,s,k){
 const q=(h,r)=>[s*h,s*r];
 m.lathe(p,[q(0,.14),q(.04,.17),q(.1,.12),q(.31,.13),q(.38,.17),q(.41,.06),q(.51,.025)],i=>i<2?brass:gold,METAL,8,0,0,null,false);
 m.lathe(p,[q(.12,.125),q(.22,.166),q(.34,.132)],k.glint,GLOW,8,0,0,null,false);
 for(let i=0;i<4;i++)strut(m,arc(p,i*PI/2,.135*s,.09*s),arc(p,i*PI/2,.15*s,.36*s),.014*s,brass);
}
export function taper(m,p,h,tone='ffe4a6'){
 const w=Math.min(.072,h*.19);
 m.rod(p,shift(p,0,h),w,w*.78,'e8c496',GLAZE,7);
 m.rod(shift(p,0,h),shift(p,.016,h+w*2.5),w*.73,0,tone,GLOW,6,false);
}
// A deep fold along the staff and a split, gilded hem. The small chevrons
// follow exactly the same cloth surface as the ground behind them.
export function standard(m,p,w,h,k,{split=.24,emblem=true,phase=0}={}){
 const at=(u,v,d=0)=>shift(p,(u-.5)*w+.055*w*sin(phase+v*4)*v,
  -v*h+split*h*v**5*Math.max(0,1-4*Math.abs(.5-u)),
  d+w*(.063*sin(u*14+v+phase)+.13*v*v+.046*cos(u*6-v*3)));
 const uvs=(u,v)=>[32.05+.9*u,.05+.9*v];
 for(let i=0;i<10;i++)for(let j=0;j<6;j++){
  const x=i/10,y=j/6,a=x+.1,b=y+1/6;
  const q=[[x,y],[x,b],[a,b],[a,y]];
  m.quad(...q.map(([u,v])=>at(u,v)),tint(k.cloth[1],.92+.22*cos(x*14+phase)),CLOTH,null,q.map(([u,v])=>uvs(u,v)));
 }
 const twine=w*.015;
 for(const x of [.05,.95])m.tube(path(6,u=>at(x,u,.013)),twine,gold,METAL,4);
 for(const y of [.92,.99])m.tube(path(10,u=>at(u,y,.014)),twine,gilt,METAL,4);
 if(emblem){
  for(const s of sides)for(const y of [.19,.59])m.tube([at(.5,y,.05*w),at(.5+s*.29,y+.096,.06*w)],w*.027,gilt,METAL,5);
  seal(m,at(.50,.424,.12*w),.213*w,k);
 }
 strut(m,shift(p,-w*.62,.01),shift(p,w*.62,.01),.032*w,brass,WOOD,7);
 for(const s of sides)m.oval(shift(p,s*.62*w,.01),[.053*w,.051*w,.051*w],gilt,METAL,6,4);
}

// Faceted glass petals with a raised lead outline and small bull's-eyes
// occupy the spandrels. The centre is left free for the clock's moving sun.
export function rose(m,p,w,k,n=12){
 const P=(r,a,z=.01)=>ray(p,r*w,a,z);
 disk(m,p,w,k.ink,GLAZE,n*3);
 for(const [r,t,c] of [[.98,1.03,gilt],[.88,.94,brass],[.25,.29,gold]])m.ring(shift(p,0,0,.026),w*r,w*t,c,METAL,n*3,'xy');
 for(let i=0;i<n;i++){
  const a=i*TAU/n,b=.79*PI/n;
  const top=P(.90,a),bot=P(.22,a),mid=P(.62,a,.045);
  for(const s of sides){
   const e=P(.65,a+b*s),v=P(.43,a+b*.55*s);
   m.tri(top,e,mid,s>0?k.glint:k.edge[2],i%3&&s<0?GLAZE:GLOW);
   m.tri(mid,e,v,k.edge[s>0?1:2],GLAZE);m.tri(mid,v,bot,i%2?k.cloth[2]:gold,GLAZE);
   m.tube([bot,v,e,top],.012*w,brass,METAL,4);
  }
  const glint=P(.756,a+PI/n,.024);
  disk(m,glint,w*.069,i%2?gilt:k.glint,GLOW,7);
 }
 seal(m,shift(p,0,0,.045),w*.24,k);
}
// A lancet cut into subpanels, with tracery and a raised keystone.
export function lancet(m,p,w,h,k,lit=true){
 const Q=(x,y,z=0)=>shift(p,x*w,y*h,z),bow=u=>.62+.38*u;
 const half=u=>.49*(1-.46*u*u-.54*u**4);
 const line=s=>[Q(.49*s,0),...path(8,u=>Q(half(u)*s,bow(u)))];
 const frame=[...line(-1),...line(1).reverse().slice(1)];
 m.panel(frame,k.ink,GLAZE,.19);
 for(const s of sides)m.tube(line(s),w*.065,k.edge[0],GLAZE,6);
 for(const s of [-1,0,1]){
  const top=s===0?.68:.755;
  const q=(x,y)=>Q(s*.28+x,y,.018);
  m.panel([q(-.115,.05),q(-.115,top-.15),q(0,top),q(.115,top-.15),q(.115,.05)],k.edge[1],GLAZE,.012);
  for(let j=0;j<3;j++){
   const y=.16+.168*j;
   m.quad(...[q(-.11,y),q(0,y+.09),q(.11,y),q(0,y-.09)].map(v=>shift(v,0,.009)),j===1?k.glint:k.edge[2],lit&&j!==1?GLOW:GLAZE);
  }
  for(const d of sides)strut(m,q(d*.128,.05),q(d*.128,top-.155),.016*w,gold);
 }
 if(lit)rose(m,Q(0,.77,.025),w*.23,k,6);
 else seal(m,Q(0,.77,.025),w*.17,k);
 m.box(Q(0,0,.05),[w*1.23,.12,.29],k.ground[0],GLAZE);
}

// Tendrils grow down a face, with leaves in opposite pairs. Kept in the
// same local batch as the masonry so the whole growth cuts away with it.
export function ivy(m,r,p,h,tones=['255344','497456','709353'],flowers=[]){
 const bend=r(-.18,.18),phase=r(0,TAU);
 const P=t=>shift(p,bend*t+.06*sin(t*7+phase),-h*t,.025*cos(t*4));
 m.tube(path(7,P),.014,tones[0],GLAZE,4);
 for(let i=0;i<h*7;i++){
  const t=i/(h*7),a=P(t);
  for(const s of sides){
   const w=r(.064,.13)*(1-.44*t),b=shift(a,w*s*.94,-w*.43,w*.34);
   const tip=shift(b,w*s*.46,-1.34*w,w*.08);
   const c=r.pick(tones);
   m.quad(a,shift(b,w*s*.69,w*.2,-w*.16),tip,b,c,GLAZE);
   m.quad(b,tip,shift(b,-w*s*.55,-w*.42,-w*.25),a,tint(c,1.18),GLAZE);
  }
  if(flowers.length&&r()<.21)m.oval(shift(a,.03,-.025,.052),[.062,.065,.05],r.pick(flowers),GLAZE,5,3);
 }
}
export function cord(m,a,b,drop,c=brass,w=.025){
 const line=path(12,t=>a.map((v,i)=>v+(b[i]-v)*t-(i===1?drop*4*t*(1-t):0)));
 m.tube(line,w,c,METAL,5);
 return line[6];
}
