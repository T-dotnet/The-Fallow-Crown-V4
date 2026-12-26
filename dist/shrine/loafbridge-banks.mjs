// The inn receives logs by water. On the other bank the carters tie their
// sample sheaves with the scarlet thread used to mend the palace sacks.
import {PI,TAU,sin,cos,shift,arc,lerp,STONE,WOOD,GLAZE,METAL,CLOTH,LEAF,gilt,gold,brass} from './forge.mjs';
import {slab,crag,local,strut,oak,rush} from './road-craft.mjs';
import {both,rime,snow,dusk,band} from './winter-trim.mjs';
import {cypress,spruce} from './winter-wilds.mjs';
import {ice,dark,rust,stone} from './loafbridge-stone.mjs';

const ochre=['fac051','d77d1d','c08329','ffcf76','c96615'];
const berry=['932015','ba300d','ff6d08','de3b09','da5810','f07b19'];
function sheaf(m,r,p,k){
 const P=(x,y,z=0)=>shift(p,k*x,k*y,k*z);
 m.lathe(p,[[0,.121],[.287,.073],[.461,.089],[.644,.137]].map(([h,d])=>[h*k,d*k]),(j,i)=>ochre[i%5],WOOD,18);
 for(let i=0;i<19;i++){
  const t=i*2.39,y=r(.533,.751),d=r(.054,.177);
  const a=P(.059*cos(t),.332,.059*sin(t)),b=P(d*cos(t),y,d*sin(t));
  const tip=P(d*1.41*cos(t),y+.239,1.39*d*sin(t));
  strut(m,a,b,k*.009,r.pick(ochre),WOOD,3);
  m.tube([b,lerp(b,tip,.51),tip],[.024*k,.034*k,.001],r.pick(ochre),CLOTH,5);
  strut(m,b,tip,k*.006,gilt,METAL,3);
 }
 for(const v of [.272,.332])band(m,P(0,v),k*.092,.031*k,rust,12);
 const knot=P(0,.334,.093);
 for(const d of both){
  m.tri(knot,P(.043*d,.31,.097),P(.077*d,.101,.137),rust,CLOTH);
 }
}
function woodpile(m,r,p){
 const P=local(p);
 slab(m,r,P(0,.039),.935,.586,.071,r.pick(oak),0,.017,WOOD);
 for(const j of [0,1,2,3]){
  for(let i=0;i<5-j;i++){
   const x=(i-(4-j)*.5)*.177,y=.135+j*.147;
   const a=P(x,y,.294+r(-.06,.067)),b=P(x+.06,y,-.273);
   const k=r(.077,.092);
   m.rod(a,b,k,k,r.pick(oak),WOOD,8);
   m.rod(a,shift(a,0,0,.009),k*.906,k*.866,r.pick(stone),WOOD,8);
   m.ring(shift(a,0,0,.011),k*.419,k*.503,brass,WOOD,9,'xy');
   if(j===3||j&&i===0)m.oval(shift(a,0,.068,-.217),[k,.039,.249],snow,STONE,7,3);
  }
 }
}
function rowan(m,r,p){
 const P=local(p),root=P(0,.031),bark='48241d';
 const limbs=[root,P(.113,.486),P(.017,1.06),P(-.044,1.534),P(.209,1.971),P(.17,2.447),P(.059,2.937)];
 m.tube(limbs,[.177,.141,.129,.112,.076,.044,.008],bark,WOOD,8,true);
 for(let i=0;i<7;i++){
  const end=arc(root,i*TAU/7,.353,-.082);
  m.tube([limbs[1],lerp(root,end,.477),end],[.048,.08,.008],bark,WOOD,5);
 }
 for(let i=0;i<15;i++){
  const j=i%4,base=limbs[j+2],a=2.39*i;
  const b=arc(base,a,r(.169,.382),.296),c=arc(b,a+.347,r(.221,.455),r(.196,.484));
  m.tube([base,b,c],[.068-.009*j,.051-.008*j,.011],i%3?bark:'5e3723',WOOD,5);
  strut(m,shift(b,0,.047),shift(c,0,.009),.019,snow,STONE,4);
  for(let k=0;k<4;k++){
   const u=lerp(b,c,.33+k*.221),tip=arc(u,a+k*2.39,r(.127,.312),r(.147,.387));
   strut(m,u,tip,.018,bark,WOOD,4);
   const start=r(.046,.089);
   for(let h=0;h<4;h++){
    const v=arc(tip,h*1.578,start,r(-.091,.089)),w=r(.044,.109);
    strut(m,tip,v,.009,dark,WOOD,3);
    m.oval(v,[w,.97*w,w],r.pick(berry),LEAF,6,3,.14);
    if((k+h)%3===0)m.oval(shift(v,0,w*.697),[w*.913,w*.499,w],ice,STONE,6,3);
    if(h===0)m.tri(v,shift(v,-w,.064,.046),shift(v,-1.7*w,.147),gold,METAL);
   }
  }
 }
}

export function banks(m,r){
 for(const [x,z,h,w] of [
  [-7.812,-2.116,3.717,.424],[-7.443,-2.816,4.217,.439],[7.435,-.594,3.33,.217],
  [8.133,-2.661,4.058,.362],[7.889,-3.989,3.784,.277],[-4.918,-5.796,3.664,.286],
  [-3.724,-5.93,3.363,.247],[4.901,-5.694,3.857,.262],[3.254,-5.72,3.448,.241],
  [1.223,-.956,2.609,.186],[-1.137,-.696,2.417,.157],[-1.419,-.761,2.169,.126]
 ]){
  crag(m,r,[x,.661,z],w*2.481,.948,.918,r.pick(dusk));
  cypress(m,r,[x,.619,z],h,w);
 }
 for(const s of both){
  for(let i=0;i<12;i++){
   const k=i/11,x=s*(7.397+.36*sin(k*PI)+r(.021,.337)),z=k*5.611-3.277;
   const height=r(.256,.645),width=r(.738,1.24);
   const p=[x,height,z];
   crag(m,r,p,width,width*.928,height+.412,r.pick(dusk));
   slab(m,r,shift(p,0,.068),width*.863,width*.767,.078,r.pick(rime),r(-.54,.557),.263);
   if(i%2===0)rush(m,r,p,r(.195,.462),9);
   if(i<7&&i%3===0)spruce(m,r,p,r(1.667,3.441),r(.412,.764));
  }
  for(const z of [-3.03,-1.696,1.52]){
   const p=[s*8.46,.193,z];
   crag(m,r,p,.877,1.211,.535,r.pick(dusk));
   slab(m,r,shift(p,0,.042),.669,.637,.059,snow,.387,.128);
  }
 }
 spruce(m,r,[7.34,.696,1.081],3.113,.612);
 spruce(m,r,[7.74,.472,1.894],1.921,.513);
 rowan(m,r,[-7.264,.709,1.579]);
 woodpile(m,r,[-6.718,.719,2.618]);
 for(const [x,z,k] of [[6.724,2.329,1.342],[6.961,2.744,1.017],[6.507,2.711,.922],[6.982,2.101,1.043]]){
  sheaf(m,r,[x,.719,z],k);
 }
 // Chips of split bark and oat grains lie under the eaves, kept out
 // of the middle of the steps where boots have worn away the snow.
 for(let i=0;i<165;i++){
  const s=i%2?1:-1;
  const q=[s*r(2.694,7.355),.728,r(2.245,3.265)];
  const tip=shift(q,r(-.062,.056),.007,r(-.056,.059));
  m.tri(q,tip,shift(q,.022,.003,.014),r.pick(s>0?ochre:oak),s>0?CLOTH:WOOD);
 }
}

// A wedge of hummocked ice, a blue cut edge and the snow lip above it.
export function floes(m,r,model=false){
 for(let i=0;i<69;i++){
  const j=i%7,s=i%2?1:-1;
  const w=r(.074,.359),z=j<3?r(3.69,6.682):r(-3.11,4.239);
  const x=s*(j<3?r(1.451,8.514):r(8.756,10.628));
  if(z<4.904&&Math.abs(Math.abs(x)-5.172)<1.307)continue;
  // The river outside the lacquer tray is lower than the millpond.
  // Leave the rim and the path of the wheel clear as the ice drifts.
  const outside=model&&j>=3;
  if(model&&!outside&&(Math.abs(x)>7.51||z>5.70||Math.abs(x)+z>12.01||
    (Math.abs(x-2.89)<1.36&&z<4.75)))continue;
  const base=[x,.049+w*.16-(outside?1.06:0),z];
  const rim=Array.from({length:7},(_,h)=>arc(base,h*TAU/7,r(.692,1.271)*w,r(-.008,.022)));
  const lip=rim.map(v=>shift(v,0,-.031)),toe=rim.map(v=>shift(v,0,-.227));
  m.fan(rim,r.pick(rime));m.join(rim,lip,'b9dbe4',GLAZE);m.join(lip,toe,'32728b',GLAZE);
  if(i%3===0)m.tri(shift(base,0,.024),shift(rim[1],0,.008),shift(rim[3],0,.005),ice,STONE);
 }
}
