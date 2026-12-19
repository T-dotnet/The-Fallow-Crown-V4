// The quarrymen left the wing roots in the living rock. Each primary has
// a pitched spine and overlapping, independently broken lengths of vane.
import {PI,sin,cos,rng,shift,lerp,smooth,mix,tint,gold} from './forge.mjs';
import {sides,forge,spline,carve,jewel,CHALK,MARBLE,bone,dust,alabaster,slate} from './foreshore-quarry-craft.mjs';

const pale=['d4cbca','e3d8c8','d6cebe','dccdbc','c1b6b5','e2d9ce','ccc3be'];
function plume(m,r,a,b,w,curve,bright,back=false){
 const x=b[0]-a[0],y=b[1]-a[1],d=Math.hypot(x,y);
 const c=tint(r.pick(pale),bright);
 const shape=[[0,.452,.049],[.215,.88,.137],[.471,1,.179],[.753,.716,.129],[.896,.376,.076],[1,.018,.019]];
 let previous;
 for(let i=0;i<shape.length;i++){
  const [u,h,g]=shape[i],p=lerp(a,b,u);
  const twist=sin(PI*u);
  const q=(v,z)=>{
   const l=h*v*w+curve*twist;
   return shift(p,-y/d*l,x/d*l,(back?-1:1)*(z+.114*twist));
  };
  const ring=[q(-1,0),q(-.263,g*.73),q(.014,g*1.04),q(.881,g*.381),q(1,0),q(.181,-.126)];
  if(i===2)ring[3]=q(.682,g*.243);
  if(previous)m.join(previous,ring,j=>tint(c,[.861,.981,1.067,.945,.713,.69][j]*r(.96,1.03)),CHALK);
  if(!i||i===shape.length-1)m.fan(ring,c,CHALK);
  previous=ring;
 }
}
function plumage(m,s){
 const r=rng(s>0?3917:1675);
 const v=(x,y,z=0)=>[x*s,y-(s>0?.27:0),z];
 const crest=[[1.278,1.797,-.813,1.337],[1.582,4.963,-.79,1.059],[2.415,6.982,-.898,.866],
   [3.723,8.059,-.798,.552],[4.694,7.814,-.667,.429],[6.291,7.202,-.619,.458],
   [7.791,6.892,-.901,.397],[9.283,6.051,-1.099,.257],[10.61,4.766,-1.374,.042]];
 const spine=crest.map(([x,y,z,w])=>[...v(x,y,z),w,w*1.81]);
 carve(m,spine,i=>i===1?alabaster:bone,MARBLE,12,30);
 const shoulder=crest.slice(1).map(([x,y,z,w])=>[...v(x,y-.154,z+.23),w*.49,w*1.58]);
 carve(m,shoulder,i=>i%4?bone:dust,CHALK,10,26);
 // Clay backing between the vertebrae and the bases of the flights.
 const border=[...crest.slice(0,-1).map(([x,y,z])=>v(x,y,z)),v(8.749,3.713,-.874),
   v(7.694,2.117,-.978),v(5.017,1.156,-.837),v(2.31,.375,-.816)];
 const back=border.map(p=>shift(p,0,0,-.741));
 m.fan(border,dust,CHALK,v(4.793,4.916,-.293));m.fan(back,slate,CHALK,v(4.827,4.637,-2.066));m.join(border,back,bone,CHALK);
 for(let layer=0;layer<5;layer++){
  const n=layer===4?20:17;
  for(let i=0;i<n;i++){
   const k=(i+.481*(layer%2))/n;
   const gate=smooth(.109,.85,k);
   const p=spline(spine,.211+.717*k);
   const depth=sin(k*PI);
   const drop=(4-layer)*.795*depth+.122*(4-layer);
   const fall=(1.03+.683*depth+.131*(4-layer)+r(-.128,.134))*(layer===4?.839:1);
   const tilt=mix(-.214,1.189,gate);
   const a=shift(p,s*(.092+.18*(4-layer))*gate,-drop-.093,.116+.249*layer);
   const b=shift(a,s*tilt*fall,-fall+.42*gate,.112+r(.016,.117));
   const width=(.34+.048*depth+r(-.06,.051))*(layer===4?.877:1);
   plume(m,r,a,b,width,r(-.114,.176)*s,.848+.036*layer);
   if(layer===4&&i%3===0)jewel(m,shift(b,0,.087,.047),.041,.079,gold);
  }
 }
 // The rear wing surface has its own flight feathers. The root
 // remains solid where the vane meets the cast housing of the wheel.
 const rr=rng(s>0?13653:17051);
 for(let layer=0;layer<4;layer++){
  for(let i=0;i<14;i++){
   const k=(i+.5*(layer%2))/14.51,p=spline(spine,.285+.608*k);
   const spread=smooth(.214,.741,k),tail=(3-layer)/3;
   const fall=(3.882+.416*sin(PI*k)-.89*spread)*tail;
   const u=shift(p,s*(.196*spread+.278*tail),-fall+.024,0);
   const a=[u[0],u[1],-2.072-.154*layer+.197*spread];
   const b=shift(a,s*(1.04*spread+.166),
    -rr(1.684,2.353)+.581*spread,-.039-.176*sin(PI*k));
   plume(m,rr,a,b,rr(.359,.532),.171*s,.779+.053*layer,true);
  }
 }
 // The ragged mantle catches the skylight along the shoulder.
 for(let i=0;i<24;i++){
  const k=i/23.64,p=spline(spine,.282+.633*k);
  const a=shift(p,0,.392+.104*cos(7*k)+r(-.089,.064),.432);
  const tip=shift(a,s*(.42+.241*k),r(-.594,-.368),.236);
  plume(m,r,a,tip,r(.147,.222),.059*s,1.012);
 }
 // The little overhanging coverts cast a serrated shadow on the primaries.
 for(let i=0;i<23;i++){
  const k=i/23.412,p=spline(spine,.23+.689*k),spread=smooth(.1,.84,k);
  const a=shift(p,0,.15+.162*sin(PI*k),1.236-.188*spread);
  plume(m,r,a,shift(a,s*(.666*spread+.014),r(-.826,-.547),.089),.256,.057,.998);
 }
}
export function wings(parent,paint){
 const fans=sides.map(s=>forge(parent,paint,s<0?'Western wing':'Eastern wing',m=>plumage(m,s)));
 for(const [i,wing] of fans.entries()){
  wing.scale.set(i?.852:.866,i?.977:.945,1);
  wing.position.set(sides[i]*.582,i?-.48:-.139,-1.882);
 }
 return (time,reduce,state)=>{
  const t=state.progress||0;
  const tide=reduce?0:state.action==='boss'?smooth(.08,.38,t)*(1-smooth(.414,.91,t)):0;
  for(const [i,wing] of fans.entries())wing.rotation.z=sides[i]*.024*tide;
 };
}
