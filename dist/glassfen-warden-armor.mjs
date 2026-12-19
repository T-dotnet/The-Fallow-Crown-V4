import {add,sub,scale,unit,cross,lerp,color,shade} from './glassfen-world.mjs';

const steel=color('686c69'), shadow=color('303b38'), silver=color('9da69f'),
 bronze=color('aa8857'), patina=color('526052'), leather=color('392f28');
const mix=(a,b,t)=>a+(b-a)*t;
const clamp=t=>Math.max(0,Math.min(1,t));
const field=(u,v)=>.42+.18*Math.sin(v*11+u*3)+.12*Math.sin(v*23-u*8)+.055*Math.cos(u*43+v*55);
const strokeHash=(i,k)=>{const a=Math.sin(i*78.233+k*47.37)*43758.5453;return a-Math.floor(a);};

// Body-space plate. A single swept shell, with smooth normals and directional
// paint laid across the curved steel. Not the old fan of flat gold polygons.
function shell(m,P,map,{uN=20,vN=14,base=steel,edged=true,paint=1,rolled=true}={}){
 const toWorld=(u,v,lift=0)=>{const [x,y,z]=map(u,v);return P(x,y,z+lift)};
 const node=(i,j)=>{
  const u=i/uN,v=j/vN, p=toWorld(u,v);
  let n=unit(cross(sub(toWorld(Math.min(1,u+.007),v),toWorld(Math.max(0,u-.007),v)),
   sub(toWorld(u,Math.min(1,v+.007)),toWorld(u,Math.max(0,v-.007)))));
  const face=sub(P(0,.6,.1),P(0,.6,0));
  if(n[0]*face[0]+n[1]*face[1]+n[2]*face[2]<0)n=scale(n,-1);
  const edges=Math.min(u,1-u,v,1-v),light=field(u,v);
  const pigment=lerp(shade(base,.80+.36*light),silver,.14*light);
  const oxide=clamp((.15-edges)*2.7)*(.34+.42*Math.cos(u*10-v*7)**2);
  return [p,n,lerp(pigment,patina,oxide)];
 };
 const mesh=Array.from({length:vN+1},(_,j)=>Array.from({length:uN+1},(_,i)=>node(i,j)));
 const tri=(a,b,c)=>m.tri(a[0],b[0],c[0],base,8,1,[a[1],b[1],c[1]],[a[2],b[2],c[2]]);
 for(let j=0;j<vN;j++)for(let i=0;i<uN;i++){
  const a=mesh[j][i], b=mesh[j][i+1], c=mesh[j+1][i+1], d=mesh[j+1][i];
  tri(a,b,c);tri(a,c,d);
 }
 if(edged){
  for(const [a,b,n] of [[t=>[t,0],t=>[t,.022],uN],[t=>[t,1],t=>[t,.979],uN],[t=>[0,t],t=>[.016,t],vN],[t=>[1,t],t=>[.984,t],vN]]){
   for(let i=0;i<n;i++){
    const t=i/n,s=(i+1)/n, worn=(i%7===2||i%11===4);
    const outer=rolled?.0017:.0012, inner=rolled?.0027:.0019;
    const A=toWorld(...a(t),outer),B=toWorld(...a(s),outer),C=toWorld(...b(s),inner),D=toWorld(...b(t),inner);
    const rim=worn?lerp(bronze,silver,.42):lerp(bronze,base,.47+.19*Math.sin(i*2.7));
    m.tri(A,B,C,rim,8);m.tri(A,C,D,rim,8);
   }
  }
 }
 for(let i=0;i<Math.round(92*paint);i++){
  const u=.06+.80*strokeHash(i,1),v=.06+.88*strokeHash(i,2),t=strokeHash(i,3);
  const length=(.011+.063*t)*(.8+.20*paint), breadth=.0035+.006*strokeHash(i,4);
  const bend=(strokeHash(i,8)-.5)*.021, mid=u+length*.46,end=u+length;
  const p=toWorld(u,v,.0019),q=toWorld(mid,v+bend,.0019),r=toWorld(end,v+bend*1.6,.0019);
  const s=toWorld(mid,v+bend+breadth,.0019);
  const ink=i%6===0?lerp(base,bronze,.42):i%3===0?lerp(base,shadow,.31):lerp(base,silver,.22+.38*t);
  m.tri(p,q,s,ink,8);m.tri(q,r,s,ink,8);
 }
 return toWorld;
}

export function paintWardenChest(m,P,y0){
 // Blackened, raised iron with a narrowing waist. A subtle diagonal twist
 // keeps the cuirass hand-worked and the scalloped lower plates distinct.
 const chest=(u,v)=>{
  const s=u*2-1;
  const w=.155-.052*v+.006*Math.sin(Math.PI*v);
  const y=.715+y0-.172*v-.057*Math.abs(s)**2.1*(1-v)+.007*s-.016*v*(1-s*s);
  const x=s*w-.009*(1-v)+.006*Math.sin(v*2.6);
  const z=.087+(.080+.008*v)*(1-Math.abs(s)**2.2)+.020*Math.sin(v*2.35)-.016*v-.010*s;
  return [x,y,z];
 };
 for(let i=2;i>=0;i--){
  shell(m,P,(u,v)=>{
   const s=u*2-1,w=.112+.012*i-.007*v;
   return [s*w+.003, .561+y0-i*.036-v*.033-.010*(1-s*s),
    .092+.059*(1-s*s)+.006*i+.007*Math.sin(v*Math.PI/2)-.009*s];
  },{uN:14,vN:5,base:lerp(steel,shadow,.20+i*.09),paint:.18,rolled:false});
 }
 const on=shell(m,P,chest);
 for(const side of [.071,.927]){
  for(const v of [.30,.56,.81]){
   m.smoothBlob(on(side,v,.0035),[.0042,.0052,.0038],bronze,2,7,5);
  }
 }
 // Small stamped reed mark tinted into the plate rather than proud badge.
 for(let k=-1;k<=1;k++){
  const A=on(.506+k*.030,.630,.003),B=on(.510+k*.041,.460-Math.abs(k)*.025,.003);
  m.beam(A,B,.0013,.00065,lerp(steel,bronze,.62),2,4);
 }
}

export function paintWardenShoulder(m,P,side,y0,gesture){
 const steps=side===1?3:2;
 for(let i=steps-1;i>=0;i--){
  const guard=(u,v)=>{
   const f=u*2-1, arch=Math.max(0,1-f*f);
   const shift=side*(.177+.008*i+gesture*.065);
   return [shift+side*(f*(.068-.004*i)+v*.008),
    .694+y0+gesture*.19-i*.028-v*.042+.023*arch*(1-v),
    .038+.057*arch+.035*v+.013*i-.026*f+gesture*.12];
  };
  const on=shell(m,P,guard,{uN:14,vN:7,base:i?lerp(steel,shadow,.35):steel,paint:.25,rolled:false});
  if(i===0)for(const u of [.25,.72]){
   m.smoothBlob(on(u,.79,.0025),[.0042,.0042,.0033],bronze,2,7,5);
  }
 }
}

export function paintWardenVambrace(m,P,elbow,hand,side){
 const a=lerp(elbow,hand,.21),b=lerp(elbow,hand,.84);
 const width=sub(b,a),axis=unit([width[1],-width[0],0]);
 const get=(u,v)=>{
  const p=lerp(a,b,v),w=(u*2-1)*(.032-.009*v),arch=1-(u*2-1)**2;
  const [x,y,z]=add(p,scale(axis,w));
  return [x,y,z+.023+.018*arch+.005*side*(u-.5)];
 };
 shell(m,P,get,{uN:10,vN:6,base:lerp(steel,shadow,.21),paint:.18,rolled:false});
 for(const v of [.19,.76]){
  const A=get(0,v),B=get(1,v);
  A[2]-=.008;B[2]-=.007;
  m.beam(P(...A),P(...B),.0035,.003,leather,2,4);
 }
}
