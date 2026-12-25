// The dam's grain, the wolf's guard hairs and the edge of a reaper
// blade are drawn with the same long, pointed brushstroke.
import {PI,sin,cos,abs,add,sub,mul,lerp,tint,unit,cross,front,up,side,FUR,METAL,HORN,GLOW} from '../../../../shrine/forge.mjs';
import {circle,path,gold,leaf,brass,bone,sun,spark} from '../../../../v3/heroic/kamen-craft.mjs';
import {sweep,leaf as leafed} from '../command/spirit-sculpt.mjs';

export const night='0c0c19',black='111326',coal='16192b',iron='242942',flint='323b53',
 slate='424e65',dove='697287',rime='abaeaa',ink='080612',burgundy='450b1e',
 cinnabar='a72b21',copper='b96224',amber='ff9317',biscuit='d8aa6b',vellum='ead6af',
 yolk='fff383',mint='87f6d5',teal='175f70',blue='19305b';

// Elliptical sections described from nape to nose, around local Z.
export function loft(m,rows,c,mat=FUR,n=14,warp=null){
 const loops=rows.map(([z,y,w,h,x=0],j)=>circle(n,(a,i)=>{
  const p=[x+w*sin(a),y+h*cos(a),z];
  return warp?warp(p,a,j,i):p;
 }));
 const colour=(i,j)=>typeof c==='function'?c(i,j):c;
 for(let j=1;j<loops.length;j++)m.join(loops[j-1],loops[j],i=>colour(i,j-1),mat);
 m.fan([...loops[0]].reverse(),colour(0,0),mat);
 m.fan(loops.at(-1),colour(0,rows.length-2),mat);
 return loops;
}

export function plume(m,a,b,w,h,c,edge=flint,bow=0,axis=front,mat=FUR){
 const d=unit(sub(b,a));
 let x=unit(cross(d,axis));
 if(!Math.hypot(...x))x=unit(cross(d,abs(d[1])<.9?up:side));
 const z=cross(x,d);
 const pts=(t,r)=>{
  const p=add(lerp(a,b,t),mul(x,bow*sin(PI*t)));
  return [add(p,mul(x,-r*w)),add(p,add(mul(x,-r*w*.276),mul(z,r*h))),
   add(p,mul(x,r*w)),add(p,mul(z,-r*h*.73))];
 };
 const A=pts(.263,1),B=pts(.62,.694);
 for(let i=0;i<4;i++){
  const j=(i+1)%4,v=[edge,c,tint(c,.647),tint(c,.756)][i];
  m.tri(a,A[i],A[j],v,mat);
  m.quad(A[i],B[i],B[j],A[j],v,mat);
  m.tri(B[i],b,B[j],v,mat);
 }
}

// The same brushstroke rounded into a guard-hair lock, its lit edge along
// one side.
export function tress(m,a,b,w,h,c,edge=flint,bow=0,axis=front,mat=FUR){
 let across=unit(cross(unit(sub(b,a)),axis));
 if(!Math.hypot(...across))across=side;
 sweep(m,[a,add(lerp(a,b,.5),mul(across,bow*1.25)),b],leafed(w,h*.55),
  (u,t)=>cos(t)<-.55?edge:c,mat,{seg:5,n:6,face:axis});
}

// A lenticular cross section with a honed edge, a dark fuller and a
// raised gold vein. Six tapered stations follow a quadratic cutting arc.
export function sickle(m,a,k,b,w,d,axis=front,ivory=true){
 const at=t=>lerp(lerp(a,k,t),lerp(k,b,t),t);
 const rows=path(8,t=>{
  const dir=unit(sub(lerp(k,b,t),lerp(a,k,t)));
  const x=unit(cross(dir,axis)),z=cross(x,dir);
  const r=(.773+.341*sin(PI*t))*(1-.985*t**2);
  const p=(u,v)=>add(at(t),add(mul(x,u*r*w),mul(z,v*r*d)));
  return [p(-1,0),p(-.677,.481),p(-.228,.947),p(-.112,1),p(.588,.518),
   p(1,0),p(.612,-.486),p(-.227,-.882),p(-.668,-.448)];
 });
 const colors=ivory?[leaf,biscuit,gold,bone,vellum,bone,biscuit,vellum,gold]:
  [leaf,brass,sun,blue,'a4aec1',leaf,flint,'626e8d',brass];
 for(let j=1;j<rows.length;j++){
  const A=rows[j-1],B=rows[j];
  for(let i=0;i<A.length;i++){
   const h=(i+1)%A.length,mat=ivory&&i!==2?HORN:i===2&&!ivory?GLOW:METAL;
   m.quad(A[i],B[i],B[h],A[h],colors[i],mat);
  }
 }
 m.fan(rows[0],brass,METAL);
 m.fan(rows.at(-1),leaf,METAL);
}

// Opposed pairs of kernels curl out of a central rachis, each with a
// long awn. The seeds get smaller and brighter towards the tip.
export function wheat(m,a,b,w,curve,rows=7,lit=true){
 const dir=unit(sub(b,a)),x=unit(cross(dir,front));
 const p=(t,u=0,v=0)=>add(add(lerp(a,b,t),mul(x,w*u+curve*sin(PI*t))),mul(front,w*v));
 const line=path(7,t=>p(t));
 m.tube(line,w*.109,gold,METAL,5);
 for(let j=0;j<rows;j++){
  const f=j/rows,t=.171+.689*f;
  const r=.987-.437*f;
  for(const s of [-1,1]){
   const A=p(t,.048*s,.078),B=p(t+.143,r*s*.908,.157);
   plume(m,A,B,w*r*.387,w*r*.486,j%3?gold:copper,j%2?leaf:gold,0,front,METAL);
   m.rod(B,p(t+.268,r*s*1.117,.169),w*.039,0,lit&&j%3===0?yolk:leaf,lit&&j%3===0?GLOW:METAL,4);
   if(lit&&(j%3===1||j===rows-1))m.tri(p(t+.025,r*s*.133,.37),p(t+.062,r*s*.361,.659),
     p(t+.127,r*s*.716,.438),spark,GLOW);
  }
 }
 plume(m,p(.847),p(1.041),w*.263,w*.306,leaf,bone,0,front,METAL);
}
