// The feast at Candle Arcade. It is the only town where light is the
// trade itself, from the wax skeps to the lamps under the aqueduct.
import {rng,shift,lerp,PI,TAU,sin,cos,arc,WOOD,CLOTH,METAL,LEAF,GLAZE,gilt,gold,brass,ivory}
 from '../../shrine/forge.mjs';
import {strut,cord,star,lantern,local,stamp,chain} from '../../shrine/road-craft.mjs';
import {both,band} from '../../shrine/winter-trim.mjs';
import {fitPanels} from '../../varda/land-finish.mjs';
import {piece,flowers,scarlet,azure,pine,plum,candle} from './waterside.mjs';
import {row,enamel,bark,ox,gable,casement} from './goldsmith.mjs';
import {embers} from './air.mjs';
import {gildedBank,votiveBridge} from './candle-sky.mjs';

function window(m,r,p,color){
 m.box(shift(p,0,.202,-.349),[.627,.394,.772],bark,WOOD);
 gable(m,shift(p,0,.297,.056),.806,.539,color,false);
 casement(m,r,shift(p,0,.011,.078),.281,.434,true);
 for(const s of both){
  const A=shift(p,0,.863,.041),B=shift(p,.429*s,.298,.041);
  m.quad(A,B,shift(B,0,0,-.619),shift(A,0,0,-1.082),color,GLAZE);
  strut(m,A,B,.02,gold);
 }
 star(m,shift(p,0,.609,.082),.094,gilt,8);
}

function ivy(m,r,p,height,side){
 const line=row(13,t=>shift(p,side*.074*sin(t*9.293),-height*t,.049*sin(t*PI)));
 m.tube(line,.012,'69713b',LEAF,4);
 for(const [j,q] of line.entries()){
  const a=side*(j%2?1:-1);
  const mid=shift(q,.071*a,-.048,.033);
  const blade=shift(q,.149*a,-.137,.061);
  for(const s of both)m.tri(q,shift(mid,s*.058,-s*.052*a),blade,r.pick(['638949','90a440','31734d']),LEAF);
  if(j%3===0)for(let k=0;k<3;k++){
   const x=shift(q,.041*a*k,-.039-.049*k,.054);
   m.oval(x,[.024,.033,.026],j%2?scarlet:'edac37',GLAZE,6,3);
  }
 }
}
function cornice(m,r,side,light){
 const inn=side<0,c=inn?ox:pine;
 const p=[4.39*side,.79,2.18],angle=-side*.118,P=local(p,angle);
 stamp(m,p,angle,1,q=>{
  for(const s of both){
   const point=[.814*s,2.187,1.228];
   window(q,r,point,c);
   light.push(P(.814*s,2.393,1.394));
   ivy(q,r,[s*1.862,2.026,1.408],1.273,s);
   const corner=[s*2.079,2.049,1.424];
   q.ring(shift(corner,0,.122),.084,.119,gilt,METAL,15,'xy');
   q.rod(shift(corner,0,.101),shift(corner,0,.362),.048,0,gold,METAL,6);
   const bowl=[s*1.851,.017,1.494];
   q.lathe(bowl,[[0,.121],[.065,.164],[.361,.138],[.417,.181]],j=>j===2?gold:c,GLAZE,8);
   flowers(q,r,shift(bowl,0,.414),.246,10,inn);
  }
  for(const j of [-3,-2,-1,0,1,2,3]){
   const x=.508*side+j*.343;
   const start=[x,1.656,1.839],tip=[x,1.55,2.331];
   strut(q,start,tip,.01,gilt,METAL,4);
   enamel(q,shift(tip,0,-.063,.066),.064,j%2?'f6ca7a':c);
  }
  for(const dx of both){
   const x=.508*side+dx*1.078;
   ivy(q,r,[x,1.273,2.692],.549,dx);
   const lamp=[x,1.049,2.503];
   light.push(P(x,1.191,2.61));
   q.ring(shift(lamp,0,.093,.092),.122,.141,gold,METAL,14,'xy');
  }
  // An inlaid path from each door to the landing.
  for(let i=0;i<8;i++){
   const v=[-1.11*side,.014,1.289+i*.188];
   q.box(v,[.716,.013,.189],i%2?c:'771e22',CLOTH);
   star(q,shift(v,0,.009),.082,gold,6,'xz');
   for(const s of both)q.box(shift(v,s*.308,.011),[.029,.013,.18],gilt,METAL);
  }
 });
}
function treasury(m){
 const p=[0,3.073,-3.521];
 m.ring(p,.957,1.016,gold,METAL,32,'xy');
 for(let i=0;i<16;i++){
  const a=i*PI/15,tip=[1.114*cos(a),3.073+1.114*sin(a),-3.49];
  star(m,tip,i%2?.052:.088,gilt,6);
 }
 for(const s of both){
  const x=s*1.198;
  strut(m,[x,1.543,-3.176],[x,3.844,-3.176],.069,brass);
  for(const y of [1.681,2.878,3.619])band(m,[x,y,-3.176],.094,.071,gold,8);
  m.rod([x,3.733,-3.176],[x,4.114,-3.176],.119,0,gilt,METAL,7);
  const knot=[s*.705,3.72,-3.179];
  strut(m,knot,[x,3.72,-3.179],.027,gold);
  const upper=[x-s*.247,3.719,-3.173];
  chain(m,upper,shift(upper,0,-.417),.029,gold);
  lantern(m,shift(upper,0,-.793),.734,true,scarlet);
  strut(m,[s*1.586,2.964,-.847],[s*1.586,3.101,-.514],.032,gold);
  const support=[s*1.586,3.101,-.514];
  for(const a of [1.229,2.191])strut(m,support,[s*a,2.913,-.495],.021,brass);
 }
}
function race(m,r,lights){
 for(const s of both){
  // The pierced gilt chain between the mooring posts sits below the
  // walk, so the villagers never have to step through the lamp flames.
  for(let j=0;j<6;j++){
   const a=[s*(1.828+.854*j),.821,5.351],b=shift(a,.854*s);
   cord(m,a,b,.018,.191,gold,METAL);
   cord(m,shift(a,0,-.071),shift(b,0,-.071),.011,.218,brass,METAL);
   const eye=shift(lerp(a,b,.5),0,-.206,.023);
   enamel(m,eye,.082,j%2?ox:pine);
   if(j===0||j===5)lights.push(shift(a,0,.146));
  }
  for(let j=0;j<6;j++){
   const p=[s*(1.966+1.031*j),2.205,-10.492];
   chain(m,p,shift(p,0,.458),.034,gold);
   lantern(m,shift(p,0,-.398),.801,true,j%2?scarlet:pine);
   lights.push(shift(p,0,-.223,.089));
  }
  for(const x of [1.824,2.248,6.352]){
   const p=[x*s,.801,4.766];
   for(let j=0;j<5;j++)candle(m,arc(p,j*TAU/5,.114),r(.173,.281));
  }
 }
 // The beeswax is kept apart from the hot vat, at the end of the pier.
 for(const x of [1.881,2.141]){
  const p=[x,.809,4.102];
  m.lathe(p,[[0,.157],[.078,.163],[.187,.128],[.276,.091],[.326,.024]],'c78022',WOOD,9);
  for(let i=0;i<5;i++)band(m,shift(p,0,.054+i*.048),.171-.013*i,.011,gilt,9);
  m.oval(shift(p,0,.061,.157),[.045,.056,.031],bark,WOOD,5,4);
 }
}

export function waxworks(art,ticks,add,model=false){
 const r=rng(774231),lights=[];
 gildedBank(art,model);
 const market=piece(art.solids,art.paint,'Candle Arcade · the beeswax and the votive chains',m=>{
  for(const s of both)cornice(m,r,s,lights);
  treasury(m);race(m,r,lights);
  votiveBridge(m,lights,model);
 });
 fitPanels(market,art.paint);
 const lamps=piece(art.actors,art.paint,'The candles in the draught',m=>{
  for(const s of both){
   for(const x of [1.229,2.191]){
    const p=[s*x,0,-.097];
    chain(m,p,shift(p,0,-.249),.021,gold);
    lantern(m,shift(p,0,-.515),.512,true,plum);
    lights.push([s*x,2.533,-.421]);
   }
  }
 },[0,2.913,-.398]);
 ticks.push(t=>{lamps.rotation.x=.146*sin(1.33*t);lamps.rotation.z=.013*sin(t*.718)});
 for(let j=-2;j<3;j++)lights.push([.544*j,2.657+.052*j*j,-.684]);
 embers(art,false,lights,ticks,[-5.787,4.519,1.838]);
 const procession=[-6.57,-1.687,-11.194,()=>2.841];
 add('The last star over the arcade',null,.646,0,'star','cap',scarlet,azure,{route:procession,phase:3.156});
 add('Light on the aqueduct',null,.646,0,'candle','scarf',pine,ivory,{route:[-6.57,-1.687,-11.472,()=>2.841],phase:1.123});
 add('First light on the mint',null,.662,0,'candle','scarf',plum,ivory,
  {route:[1.691,6.715,-11.212,()=>2.841],phase:5.541});
 if(model)return;
 for(const s of both){
  add(s<0?'Aboard the west landing':'A light for the mint',[s*6.013,.866,12.668],.909,.683*s,'candle','scarf',s<0?azure:ox,ivory);
 }
}
