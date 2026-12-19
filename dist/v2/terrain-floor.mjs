import {cells,cell} from './board.mjs';
import {dressFace} from '../shrine/road-craft.mjs';
import {Forge,PI,TAU,rng,mix,tint,METAL,GLAZE,STONE,arc} from '../shrine/forge.mjs';

const alabaster=['d8c8bc','cabcbd','afb0bb','dfc9ad','bcaaa3','cec2cb','b0a9ab','ddcdb7','c3b4ab','cfbcad'];
const gold='daa354',pale='f3ce80',lapis='204e63';
export const MARBLE=0,TESSERA=1;
function edging(m,x,y,z,w,d,depth,col,r,lip=.018,origin=[x,y,z]){
 const a=w/2,b=d/2;
 const tall=d>.5;
 const cut=[0,1,2,3].map(()=>r(.009,tall&&r()<.21?.152:.047));
 const layout=[
  [-a,-b+cut[0]],[-a,b-cut[1]],[-a+cut[1],b],[a-cut[2],b],
  [a,b-cut[2]],[a,-b+cut[3]],[a-cut[3],-b],[-a+cut[0],-b]];
 // Give the mason's chisel an entry plane and an exit plane. Even the
 // chipped edges meet the level walking surface at each unit's feet.
 const profile=[];
 layout.forEach(([u,v],i)=>{
  const [u2,v2]=layout[(i+1)%layout.length];
  const nx=Math.sign(v2-v),nz=Math.sign(u-u2);
  profile.push([u,v,Math.sign(u),Math.sign(v),r(.51,1.33)]);
  if(i%2||Math.hypot(u-u2,v-v2)<.33||r()<.31)return;
  const t=r(.19,.81),span=r(.021,.101),chip=r(.015,.057);
  for(const [k,amount] of [[t-span,0],[t,1],[t+span,.21]]){
   profile.push([mix(u,u2,k)+chip*nx*amount,mix(v,v2,k)+chip*nz*amount,-nx,-nz,.72+amount*1.35]);
  }
 });
 const level=(e,dy)=>profile.map(([u,v,nx,nz,q])=>
  [x+u-e*nx*q,y+dy,z+v-e*nz*q]);
 const top=level(lip,0),edge=level(0,-lip*.79),base=level(0,-depth);
 const head=m.tags.length;
 m.fan(top,col,MARBLE);
 dressFace(m,head,origin);
 m.join(top,edge,()=>tint(col,r(.87,1.08)),MARBLE);
 m.join(edge,base,()=>tint(col,r(.79,.92)),MARBLE);
}
function stair(m,t,r){
 const {x,y,z,kind}=t,rise=kind==='stair'?.31:.235;
 const base=y-rise*.53;
 m.box([x,(base-.19)*.5,z],[.995,base+.19,.995],'675c58');
 for(let i=0;i<5;i++){
  const zi=z+(i-2)*.2,top=y+rise*(2-i)*.202;
  // The five flat treads share the grain of a single marble course.
  edging(m,x,top,zi,.993,.197,.133,r.pick(alabaster),r,.012,t.p);
  m.box([x,top-.026,zi+.098],[.94,.014,.006],gold,METAL);
  if(i===2)m.box([x,top+.001,zi],[.991,.002,.013],gold,METAL);
 }
}
function tile(m,t,r){
 const {x,y,z,kind}=t;
 if(kind==='water'||kind==='bridge')return;
 if(kind==='stair'||kind==='ramp')return stair(m,t,r);
 const base=y-.135;
 m.box([x,(base-.3)*.5,z],[.995,base+.3,.995],r.pick(['88776b','897662','887c71','716866']));
 m.box([x,y-.093,z],[.996,.128,.996],kind==='court'?'a17a4f':'776052');
 const color=r.pick(alabaster);
 edging(m,x,y,z,.985,.985,.154,color,r);
 for(const axis of [0,1]){
  const i=axis?.5:0,j=axis?0:.5;
  for(let k=0;k<4;k++){
   if(r()<.1)continue;
   const offset=.25*(k-1.5);
   m.quad([x+i+(axis?-.006:offset-.12),y-.003,z+j+(axis?offset-.12:-.006)],
          [x+i+(axis?-.006:offset-.12),y-.003,z+j+(axis?offset+.12:.006)],
          [x+i+(axis?.006:offset+.12),y-.003,z+j+(axis?offset+.12:.006)],
          [x+i+(axis?.006:offset+.12),y-.003,z+j+(axis?offset-.12:-.006)],
          tint(kind==='high'?gold:'d19a4a',r(.76,1.1)),METAL);
  }
 }
 if(r()<.53){
  const corner=r()<.5?1:-1;
  const left=r()<.5?1:-1;
  let ax=x+left*r(.055,.38),az=z+.472*corner;
  const slope=r(-.39,.39);
  const n=Math.floor(r(3,10));
  for(let i=0;i<n;i++){
   const w=.009*(n-i)/n;
   const bx=ax+r(-.06,.06)+slope*.07,bz=az-corner*r(.03,.086);
   if(Math.abs(bx-x)>.46)break;
   const yy=y+.001;
   m.quad([ax-w,yy,az],[ax+w,yy,az],[bx+w*.6,yy,bz],[bx-w*.6,yy,bz],'726457',GLAZE);
   m.tri([ax-w*1.4,yy,az],[ax-w*2.7,yy,az],[bx-w,yy,bz],'ffedce',MARBLE);
   ax=bx;az=bz;
  }
 }
}
function feeder(m,p,yaw,r){
 const a=new Forge();
 // Recessed gold cross beneath a blue stone archivolt.
 a.box([0,.27,.005],[.94,.61,.036],lapis,GLAZE);
 a.box([0,.182,.032],[.464,.329,.017],'132b3a',GLAZE);
 a.ring([0,.332,.044],0,.232,'132b3a',GLAZE,14,'xy',0,PI);
 a.ring([0,.332,.046],.23,.274,gold,METAL,14,'xy',0,PI);
 for(const s of [-1,1]){
  a.box([s*.252,.179,.046],[.042,.317,.011],pale,METAL);
  a.box([s*.443,.287,.045],[.078,.634,.096],r.pick(alabaster),STONE);
  a.box([s*.446,.562,.057],[.115,.071,.131],gold,METAL);
  a.oval([s*.339,.49,.038],[.024,.042,.018],gold,METAL,5,3);
 }
 a.box([0,.246,.048],[.068,.527,.023],'bb8541',METAL);
 a.box([0,.362,.048],[.342,.057,.024],pale,METAL);
 for(const sign of [-1,1])a.box([sign*.145,.362,.048],[.035,.112,.026],gold,METAL);
 a.oval([0,.362,.069],[.052,.055,.024],pale,METAL,6,3);
 m.stamp(a,p,yaw);
}
export function flagstones(){
 const m=new Forge(),r=rng(8404);
 for(const t of cells)tile(m,t,r);
 for(const t of cells){
  if(t.kind!=='high')continue;
  const {x,y,z}=t;
  const toward=cell(t.id[0]+(t.row+2));
  if(!toward||toward.kind==='terrace'||toward.kind==='bell')feeder(m,[x,.525,z+.5],0,r);
 }
 for(const s of [-1,1]){
  for(let i=0;i<2;i++)feeder(m,[s*5.48,-.17,i],-s*PI/2,r);
  for(const z of [-2,-1])feeder(m,[s*2.52,-.17,z],-s*PI/2,r);
 }
 return m;
}

// The gold pavement is laid by hand around a single compass centre. Keep the
// joins clear and clip the motif to the actual edge of the island.
const sun=[-.17,.153,3.8];
const court=(x,z)=>cell(String.fromCharCode(71+Math.round(x))+(6+Math.round(z)))?.kind==='court';
const foil=['e0a449','f7bd4c','d89b3a','e9b568','ffcd64','efbd69','e6ae60'];
const blues=['233867','414571','354365','54466a','2e4a77'];
export function pavement(){
 const m=new Forge(),r=rng(32972);
 function chip(a,b,i,j,color,mode=TESSERA){
  const mid=arc(sun,(a+b)*.5,(i+j)/2);
  if(!court(mid[0],mid[2]))return;
  const corners=[arc(sun,a,j),arc(sun,b,j),arc(sun,b,i),arc(sun,a,i)];
  if(corners.some(([x,,z])=>!court(x,z)))return;
  m.quad(...corners,color,mode);
 }
 function band(inner,outer,n,colors=foil,mode=TESSERA){
  for(let k=0;k<n;k++){
   const a=TAU*(k+.019)/n,b=TAU*(k+.981)/n;
   if(r()<.012)continue;
   chip(a,b,inner,outer,r.pick(colors),mode);
  }
 }
 for(const [a,b,n] of [[.06,.21,18],[.218,.27,20],[.29,.34,32],[.45,.49,47],[.85,.88,92],[1.09,1.16,128],[1.17,1.21,132],[1.235,1.28,148],[1.291,1.34,142],[1.35,1.39,128],[2.04,2.1,194],[2.11,2.16,210],[2.17,2.22,218],[2.23,2.275,232],[2.28,2.33,226],[2.4,2.45,216],[2.75,2.78,230]])band(a,b,n);
 band(.35,.434,38,blues,GLAZE);band(2.34,2.39,200,blues,GLAZE);
 for(let i=0;i<256;i++){
  const a=TAU*(i+.032)/256,b=TAU*(i+.968)/256;
  const step=Math.abs((i+.5)%16-8);
  for(let k=0;k<11;k++){
   const s=1.399+k*.058,j=s+.055;
   const bright=step<1||step>7||step<4.64-k*.38;
   if(r()<.011)continue;
   chip(a,b,s,j,r.pick(bright?foil:blues),bright?TESSERA:GLAZE);
  }
 }
 for(let i=0;i<32;i++){
  const a=TAU*i/32;
  const width=i%2?.014:.048;
  const tip=i%4===0?3.7:i%2?2.84:3.26;
  for(let k=0;k<15;k++){
   const s=mix(2.458,tip,k/15),j=mix(2.458,tip,(k+.94)/15);
   const v=width*(15-k)/15;
   if(r()>.052)chip(a-v,a+v,s,j,r.pick(foil));
  }
  for(let k=0;k<6;k++){
   const s=.503+k*.057;
   const v=(6-k)*.0157;
   chip(a-v,a+v,s,s+.054,r.pick(foil));
  }
  for(let k=0;k<4;k++){
   const v=k===0||k===3?.027:.069;
   const s=.89+k*.048;
   chip(a-v,a+v,s,s+.043,r.pick(foil));
  }
 }
 return m;
}
