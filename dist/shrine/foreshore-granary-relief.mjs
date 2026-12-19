// The Keeper’s seal. The same stem and divided kernel appear in the
// dam's stonework, the brocade on his habit and the seed crews’ livery.
import {PI,TAU,sin,cos,shift,sub,lerp,arc,tint,blend,METAL,GLAZE} from './forge.mjs';
import {strut,ray} from './road-craft.mjs';

export const both=[-1,1],bronze='784127',saffron='eba83c',leaf='ffdf82',pale='ffe6ad',wine='8c1a21',red='bb311a',
 violet='511444',royal='612368',navy='14203d',lapis='1a3569',ink='111728';
export const limestone=['c8ad94','b79780','b89d8a','c29871','ad907a','d9b685','c2a896'];
export const shale=['505265','4a4350','595765','6c6772','414056','45495f','636070'];
export const ochre=['cc8029','b46c26','e3a244','ffca64','db9038','b46425'];
export const row=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n,i));
export const face=(p,r,n=32)=>row(n,t=>ray(p,r,t*TAU)).slice(1);
export function wheel(m,p,r,d,c=navy,mat=GLAZE,n=32){
 const outer=face(p,r,n),back=outer.map(q=>shift(q,0,0,-d));
 m.fan(outer,c,mat,p);m.join(outer,back,tint(c,.6),mat);m.fan(back.reverse(),c,mat);
}
export function jewel(m,p,w,h=w,c=saffron,k=1){
 const E=shift(p,w),N=shift(p,0,h),W=shift(p,-w),S=shift(p,0,-h);
 const apex=shift(p,-w*.16,h*.14,w*.48*k);
 m.tri(E,N,apex,c,METAL);m.tri(N,W,apex,blend(c,pale,.28),METAL);
 m.tri(W,S,apex,tint(c,.7),METAL);m.tri(S,E,apex,tint(c,.45),METAL);
}
export function disk(m,p,r,c,mat=GLAZE,n=32){
 m.fan(row(n,t=>arc(p,t*TAU,r)).slice(1),c,mat,p);
}
export function acorn(m,p,h,w){
 m.lathe(p,[[0,w],[h*.19,w],[h*.26,w*.76],[h*.42,w*.91],[h*.64,w*.86],[h*.82,w*.5],[h,w*.019]],j=>[bronze,leaf,bronze,saffron,saffron,leaf][j],METAL,7,0,.35);
}
// The bright seam is set above two folded facets. Keep it even on the
// small ears to catch the grazing light of the river.
export function grain(m,a,b,w,c=saffron,mat=METAL){
 const [dx,dy]=sub(b,a),d=Math.hypot(dx,dy)||1;
 const P=(u,s,z)=>shift(lerp(a,b,u),-s*dy*w/d,s*dx*w/d,z*w);
 const L=P(.39,1,.04),R=P(.55,-.84,.04),tip=P(.79,.76,.19);
 const A=P(.28,.11,.79),B=P(.75,.27,.68);
 m.tri(a,R,A,blend(c,bronze,.33),mat);
 m.quad(A,R,b,B,tint(c,.8),mat);
 m.quad(a,A,B,L,c,mat);
 m.tri(B,L,tip,blend(c,pale,.31),mat);
 m.tri(tip,b,B,pale,mat);
 m.tri(a,A,P(.8,.23,.7),leaf,mat);
}
export function ear(m,start,end,k=1,n=4,c=saffron){
 const [dx,dy]=sub(end,start),d=Math.hypot(dx,dy)||1;
 const radius=Math.max(1.37,d)*k/d;
 const P=(u,s=0,z=0)=>shift(lerp(start,end,u),-s*dy*radius,s*dx*radius,z*k*d);
 const w=d*.011;
 m.quad(P(0,-w),P(.866,-w),P(.866,w),P(0,w),c,METAL);
 for(let i=0;i<n;i++)for(const s of both){
  const u=.277+i*.48/n,t=(1-i*.067);
  grain(m,P(u,-s*.008*d,.004),P(u+.212,s*.125*d*t,.019),d*.039*k,i%2?c:blend(c,leaf,.25));
  m.tri(P(u+.071,s*.051*d,.017),P(u+.271,s*.136*d*t,.021),P(u+.155,s*.1*d),c,METAL);
 }
 grain(m,P(.704,0,.01),end,.055*d*k,leaf);
}
export function sheaf(m,p,h=1,n=3){
 for(let j=-(n-1)/2;j<=(n-1)/2;j++){
  const a=1.99*j/n,d=h*(1-.101*Math.abs(j));
  ear(m,shift(p,j*h*.043),shift(p,d*sin(a),d*cos(a),.009*h),.984,n>3?3:4);
 }
 const w=.103*h;
 for(const s of both)m.tri(shift(p,-s*.83*w),shift(p,s*w),shift(p,s*w*1.41,-w*1.577),saffron,METAL);
 strut(m,shift(p,-w,-.036*h,.016*h),shift(p,w,-.036*h,.016*h),w*.22,leaf);
}
export function halo(m,p){
 wheel(m,p,.77,.13,'cc8126',METAL,72);
 for(const [a,b,z,c] of [[.725,.77,.012,bronze],[.702,.721,.019,leaf],[.621,.706,.01,navy],[.603,.616,.025,bronze],[.561,.599,.03,leaf],[.457,.473,.037,saffron]]){
  m.ring(shift(p,0,0,z),a,b,c,METAL,64,'xy');
 }
 for(let i=0;i<48;i++){
  const a=i*TAU/48,P=(d,t,z=.021)=>ray(p,d,a+t,z);
  m.quad(P(.624,0),P(.672,.055),P(.707,0),P(.672,-.055),i%4?saffron:'bb2511',METAL);
  m.tri(P(.49,.042,.032),P(.556,.07,.032),P(.556,-.073,.032),i%2?bronze:saffron,METAL);
  m.tri(P(.083,.138,.006),P(.51,-.008,.005),P(.435,.083,.005),i%2?leaf:'fbaf45',METAL);
 }
 // Two concentric sweeps of beaten gold, broken at twelve o’clock.
 for(const s of both){
  const P=(u,rad=1,z=.008)=>ray(p,rad,(u-.5)*2.389*s+(s<0?PI:0),z);
  for(const [n,b] of [[19,.884],[14,1.016]]){
   m.tube(row(24,t=>P(t,b,0)),.033,bronze,METAL,5);
   for(let j=0;j<n;j++){
    const u=j/n;
    for(const k of both){
     const root=P(u,b,.038),tip=P(u+.124,b+k*(.167-.092*u*u),.094);
     grain(m,root,tip,.063,k===1?'f5ab37':'f2bf57');
     m.tri(tip,P(u+.092,b+k*.097,.081),P(u+.212,b+k*(.21-.117*u),.094),leaf,METAL);
    }
   }
  }
  for(const d of [0,.063,.112]){
   m.tube(row(14,t=>P(.792+.403*t,1.033+d-.479*t*t,.018)),row(14,t=>.014*(1-.959*t)),leaf,METAL,4);
  }
  for(let i=0;i<5;i++){
   const k=i*.091;
   grain(m,P(.031,.908,.03),P(.052+k,.973+.233*cos(3.55*k),.094),.058,saffron);
  }
 }
}
