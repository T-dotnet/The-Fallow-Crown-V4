// A single unbroken sweep, from the throat to the tail. Each scale and its
// rolled edge belong to the same travelling frame as the skin beneath it.
// Keep the original chiselled normals: neither a bend nor a hit re-tessellates
// the armour or changes its vertex count.
import {Vector3,DynamicDrawUsage,Sphere} from '../../shrine/vendor/three.module.min.js';
import {Forge,TAU,sin,cos,mix,smooth,tint,blend,SCALE,ENAMEL,METAL,GLOW} from '../../shrine/forge.mjs';
import {piece,vane,ink,lapis,azure,king,water,cyan,
 copper,gold,leaf,ruby,ochre,maroon} from './volnya-gold.mjs';

// x, elevation above G3, depth, radius, turn, number of rows to the
// next knot. The front loops are centred on the two vulnerable stones.
const spine=[
 [0,2.38,-.085,.414,0,2],[.283,2.02,-.433,.448,.057,2],[.521,1.54,-.492,.502,.123,2],
 [.413,1.046,-.394,.541,-.303,2],[-.194,.731,-.296,.535,-.721,2],[-.996,.438,-.242,.473,-1.03,2],
 [-1.648,.177,.113,.41,-1.47,2],[-2.15,.347,.736,.362,-1.89,2],[-2.445,.916,.895,.331,-2.14,2],
 [-3.046,1.091,.794,.32,-2.29,2],[-3.566,.814,.688,.315,-2.601,2],[-3.745,.244,.718,.308,-2.84,2],
 [-3.578,-.216,1.017,.291,-3.22,2],[-3.017,-.396,1.208,.282,-3.48,2],[-2.489,-.216,1.002,.274,-3.63,2],
 [-2.288,.081,.345,.281,-3.86,2],[-2.281,.236,-.474,.292,-4.132,2],[-2.063,.514,-1.157,.316,-4.32,2],
 [-1.521,.91,-1.51,.347,-4.6,2],[-.588,1.023,-1.65,.372,-4.996,3],[.423,.726,-1.61,.381,-5.27,3],
 [1.32,.219,-1.162,.367,-5.6,2],[1.921,.067,-.573,.311,-5.87,2],[2.144,.18,.248,.291,-6.12,2],
 [2.361,-.127,1.058,.29,-6.28,2],[3,-.411,1.217,.282,-6.602,2],[3.556,-.227,1.086,.278,-6.84,2],
 [3.78,.311,.749,.269,-7.12,2],[3.597,.888,.662,.264,-7.516,2],[3.033,1.077,.742,.256,-7.948,2],
 [2.443,.894,.632,.247,-8.163,2],[2.267,.591,.015,.234,-8.48,2],[2.442,.179,-.773,.226,-8.82,3],
 [3.171,-.115,-1.247,.202,-9.352,3],[4.01,-.278,-1.388,.176,-9.764,3],[4.81,.061,-1.37,.153,-10.16,3],
 [5.017,.668,-1.26,.129,-10.452,3],[5.173,.979,-.944,.086,-10.823,2],[5.602,1.171,-.743,.036,-11.194,0]
];

const rows=spine.reduce((n,k)=>n+k[5],0),steps=8,stations=rows*steps+1;
function scaleRow(m,j){
 const ring=(u,z,r,flat=1)=>[sin(u)*r,cos(u)*r*flat,j+z];
 // The charcoal body is visible between overlapping enamel scales.
 const sides=14,d=TAU/sides;
 const path=z=>Array.from({length:sides},(_,i)=>ring(d*i,z,.923));
 const a=path(0),b=path(1);
 m.join(a,b,ink,SCALE);
 if(j===0)m.fan(a,ink,SCALE);
 if(j===rows-1)m.fan(b,ink,SCALE);
 for(let i=2;i<sides-1;i++){
  const t=(i+(j%2&&i>2&&i<sides-2?.232:0))*d;
  const u=t-.55*d,v=t+.55*d,L=ring(u,.375,.961),R=ring(v,.375,.961);
  const A=ring(t,-.125,.956),M=ring(t,.5,1.087),B=ring(t,1.125,1.027);
  const P=ring(t-.414*d,.75,.982),Q=ring(t+.414*d,.75,.982);
  const big=(j+2)%5===0,fish=i>4&&i<10;
  const c=big&&!fish?copper:fish?(j+i)%2?azure:lapis:i%2?king:water;
  const light=big?gold:fish?king:cyan;
  m.tri(A,L,M,tint(c,.799),SCALE);
  m.tri(M,L,P,c,SCALE);
  m.tri(M,P,B,blend(c,light,.41),ENAMEL);
  m.tri(R,A,M,tint(c,.667),SCALE);
  m.tri(R,M,Q,tint(c,1.121),SCALE);
  m.tri(Q,M,B,blend(c,light,.221),ENAMEL);
  const V=ring(t,1,1.048);
  m.tri(P,V,B,big?leaf:light,big?METAL:SCALE);
  m.tri(V,B,Q,big?gold:copper,METAL);
  if(big||i===3||i===11){
   const H=ring(t,.25,1.071);
   const p=ring(t-.081,.5,1.066),q=ring(t+.081,.5,1.066);
   const end=ring(t,.875,1.064);
   m.tri(H,p,end,big?gold:king,METAL);
   m.tri(H,q,end,big?leaf:cyan,big?GLOW:ENAMEL);
  }
 }
 // The belly is one copper lamella per row with a pitched bevel, a
 // sheltered oxblood lip, and a gold chevron at the overlapping seam.
 for(const s of [-1,1]){
  const lo=ring(s*.724,0,.973),hi=ring(0,.125,1.048);
  const A=ring(s*.706,.625,1.042),B=ring(0,.875,1.11);
  const C=ring(s*.663,.875,1.034),D=ring(0,1.125,1.069);
  m.quad(lo,hi,B,A,j%4?copper:maroon,METAL);
  m.quad(A,B,D,C,s===-1?leaf:gold,METAL);
  m.tri(lo,A,ring(s*.502,.5,1.089),j%4?ochre:gold,METAL);
  m.tri(hi,B,ring(s*.409,.625,1.089),j%4?gold:ruby,j%4?METAL:ENAMEL);
 }
 if(j%2===0&&j<rows-2){
  const h=1.414+.317*(1-j/rows)+.139*cos(j*2.941);
  for(const s of [-1,1]){
   const A=[s*.165,-.942,j],B=[s*.084,-1.24,j+.75];
   const C=[0,-h,j+1.75],D=[0,-1.058,j+1.625];
   m.quad(A,B,C,D,j%4?azure:water,SCALE);
   m.tri(A,[0,-1.196,j+.125],B,copper,METAL);
   m.tri(B,[0,-1.196,j+.125],C,j%4?gold:leaf,METAL);
  }
 }
}

function surface(parent,paint){
 const f=new Forge();
 for(let j=0;j<rows;j++)scaleRow(f,j);
 const mesh=f.bake(parent,paint);mesh.name='Volnya · interlocking lamellae';
 const geo=mesh.geometry,{position,normal}=geo.attributes;
 position.setUsage(DynamicDrawUsage);normal.setUsage(DynamicDrawUsage);
 const p=position.array,n=normal.array,origin=p.slice(),normals=n.slice();
 const rail=new Uint16Array(p.length/3);
 for(let i=0;i<rail.length;i++)rail[i]=Math.round(Math.max(0,Math.min(rows,p[i*3+2]))*steps);
 // Include the rear of the death spiral without rescanning every vertex
 // or using stale bounds from the unposed, straight strip.
 geo.boundingSphere=new Sphere(new Vector3(0,1,0),7.6);
 return frame=>{
  for(let m=0,i=0;m<rail.length;m++,i+=3){
   const k=rail[m]*13,x=origin[i]*frame[k+12],y=origin[i+1]*frame[k+12];
   const nx=normals[i],ny=normals[i+1],nz=normals[i+2];
   p[i]=frame[k]+x*frame[k+3]+y*frame[k+6];
   p[i+1]=frame[k+1]+x*frame[k+4]+y*frame[k+7];
   p[i+2]=frame[k+2]+x*frame[k+5]+y*frame[k+8];
   n[i]=nx*frame[k+3]+ny*frame[k+6]+nz*frame[k+9];
   n[i+1]=nx*frame[k+4]+ny*frame[k+7]+nz*frame[k+10];
   n[i+2]=nx*frame[k+5]+ny*frame[k+8]+nz*frame[k+11];
  }
  position.needsUpdate=normal.needsUpdate=true;
 };
}

// Parallel transport avoids the flip at each vertical tangent. In particular
// the two loops retain their winding while either one recoils into the air.
function frameRail(){
 const rail=new Float32Array(stations*13),knots=new Float32Array(stations*10);
 for(let j=0,index=0;j<spine.length-1;j++){
  const count=steps*spine[j][5];
  for(let i=0;i<count+(j===spine.length-2);i++,index+=10){
   const t=i/count,v=t*t,q=t*v;
   knots.set([j,t,.5*(2-5*v+3*q),.5*(v*4+t-3*q),.5*(q-v),.5*(2*v-t-q),
    -5*t+4.5*v,4*t+.5-4.5*v,1.5*v-t,2*t-.5-1.5*v],index);
  }
 }
 const x=new Vector3(),y=new Vector3(),z=new Vector3(),p=new Vector3(),q=new Vector3();
 const curl=(a,b,c,d,w,out)=>out.set(
  a[0]*knots[w]+b[0]*knots[w+1]+c[0]*knots[w+2]+d[0]*knots[w+3],
  a[1]*knots[w]+b[1]*knots[w+1]+c[1]*knots[w+2]+d[1]*knots[w+3],
  a[2]*knots[w]+b[2]*knots[w+1]+c[2]*knots[w+2]+d[2]*knots[w+3]);
 function fit(points){
  y.set(0,.034,1);
  for(let i=0,k=0;i<knots.length;i+=10,k+=13){
   const j=knots[i],t=knots[i+1];
   const a=points[j],b=points[j+1],c=points[Math.min(points.length-1,j+2)],d=points[Math.max(0,j-1)];
   curl(a,b,c,d,i+2,p);
   curl(a,b,c,d,i+6,z).normalize();
   x.crossVectors(y,z).normalize();
   y.crossVectors(z,x);
   const angle=mix(a[4],b[4],t),ca=cos(angle),sa=sin(angle);
   p.toArray(rail,k);
   q.copy(x).multiplyScalar(ca).addScaledVector(y,sa).toArray(rail,k+3);
   q.copy(y).multiplyScalar(ca).addScaledVector(x,-sa).toArray(rail,k+6);
   z.toArray(rail,k+9);
   rail[k+12]=mix(a[3],b[3],t);
  }
  return rail;
 }
 return fit;
}

function fin(m){
 m.rod([-.077,-.016,-.024],[.137,.079,.065],.061,.074,gold,METAL,9);
 for(let i=-1;i<=1;i++){
  const b=[.843-.139*Math.abs(i),.414+i*.436,.209-i*.126];
  vane(m,[0,0,0],b,[.1,.38,.9],.144,{base:lapis,mid:i?king:water,tip:i?cyan:leaf,
   bend:[.283,-.281,.124],rim:gold,shaft:true,jewel:i===0?azure:false});
 }
}

export function body(parent,paint){
 const fit=frameRail(),skin=surface(parent,paint),tail=piece(parent,paint,'Three-pronged tail',fin);
 const points=spine.map(p=>p.slice());
 return ({time:t,charge,hit,fall,beat,left,right,west,east,westStep,eastStep},head)=>{
  for(let i=0;i<points.length;i++){
   const [x,y,z,r,turn]=spine[i],p=points[i],side=i<19?-1:1;
   const neck=1-smooth(0,5,i),wave=beat*sin(2.131*t-.471*i);
   const loop=side<0?smooth(5,9,i)*(1-smooth(14,18,i)):smooth(21,25,i)*(1-smooth(29,33,i));
   const off=loop*(side<0?left:right),pressure=loop*(side<0?west:east);
   const whip=smooth(32,38,i),rise=charge*(1-loop);
   p[0]=x+.066*wave+.143*whip*wave+.079*pressure*side-.152*off*side+hit*.112*cos(i*.49);
   p[1]=y+beat*(.061+.221*whip)*sin(2.37*t-.342*i)+rise*.162+.172*pressure+off*.321;
   p[2]=z+beat*(.036+.271*whip)*cos(1.863*t-.413*i)-rise*.191+.246*pressure-1.238*off;
   const step=loop*(side<0?westStep:eastStep);
   p[0]-=side*step*(.317+.216*smooth(3,3.719,Math.abs(x)));
   p[2]-=.161*step;
   p[3]=r*(1+.024*wave+.063*pressure-.117*off-.179*fall);
   p[4]=turn+.248*wave+.186*charge;
   p[0]=mix(p[0],x+head.x,neck);
   p[1]=mix(p[1],y+head.y-2.38,neck);
   p[2]=mix(p[2],z+head.z-.05,neck);
   p[0]-=fall*x*(.236+.237*whip);
   p[1]-=fall*(.591+.763*whip)*(1-neck);
   p[2]-=fall*(1.304-.208*wave)*(1-neck);
  }
  skin(fit(points));
  tail.position.fromArray(points.at(-1));
  tail.rotation.set(-.14*beat*sin(t*2.962),.121*cos(t*2.16),.32*beat*sin(2.31*t+.47)+.261*charge-.284*fall);
 };
}
