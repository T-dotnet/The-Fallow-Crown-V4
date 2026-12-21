import {PI,TAU,sin,cos,shift,arc,zero,METAL,GLOW,WOOD,STONE,CLOTH,GLAZE,gold,gilt,brass,ivory} from './forge.mjs';
import {arch,ray,strut,star,stamp,cord,pillar,lantern,pennon,crag,oak} from './road-craft.mjs';
import {both,chalk,rime,dusk,marine,ochre,oxblood,blue,amber,hoop,disc,band,cone,aperture,plaque,sack,brazier,quay,mount} from './winter-trim.mjs';
import {ridgeBank,copse,tooth} from './winter-wilds.mjs';

const indigo=['191440','292561','302f79','383481','222259'];
const chalkstone=['9c8b87','a79682','ab9884','948e94','867c84','a09389'];
const flame='ea651c';

function saltStack(ctx,x,z,h,w){
 const {r}=ctx,p=[x,-.179,z];
 const bank=ctx.prop('Chalk and halite',p,w,h,m=>{
  for(let i=0;i<8;i++){
   const q=arc(zero,i*2.39,i===0?0:r(.361,1.071)*w);
   tooth(m,r,q,i===0?.728*w:r(.268,.468)*w,i===0?h:r(.286,.74)*h,chalkstone,chalk);
   for(let j=0;j<4;j++){
    const b=arc(q,j*1.418,r(.276,.589)*w);
    m.rod(b,arc(b,j*1.418,.17,r(.619,1.122)),r(.113,.274),.054,r.pick(rime),GLAZE,5);
   }
  }
 });
}
function tent(ctx,p,k,yaw,hue=indigo){
 const {r}=ctx;
 quay(ctx,p,2.371*k,2.016*k);
 const obj=ctx.prop('Indigo caravan pavilion',p,1.167,2.476,m=>{
  const n=14,F=(i,t,offset=0)=>{
   const a=i*TAU/n,w=(1.143-.96*t-.169*sin(PI*t)+offset)*(1-.056*sin(i*PI)**2);
   return arc(zero,a,w,1.024+t*.878-.04*cos(i*PI*2)*(1-t));
  };
  m.lathe(zero,[[.011,.984],[.074,1.064]],j=>r.pick(oak),WOOD,14);
  for(let j=0;j<n;j++){
   const a=j*TAU/n,b=(j+1)*TAU/n;
   if(j>0&&j<n-1){
    const row=(t,d)=>arc(zero,t,1.013-.117*d+.051*sin(d*TAU),d+.023);
    for(let i=0;i<5;i++){
     const u=i*.2,v=(i+1)*.2;
     m.quad(row(a,u),row(b,u),row(b,v),row(a,v),i===0?i%2?ivory:gold:r.pick(hue),CLOTH);
    }
    strut(m,row(a,0),row(a,1),.023,gold,METAL,5);
   }
   for(let i=0;i<5;i++){
    const u=i*.2,v=(i+1)*.2;
    m.quad(F(j,u),F(j+1,u),F(j+1,v),F(j,v),j%4===0||j%4===1?ivory:r.pick(hue),CLOTH);
   }
   m.tube([0,.2,.4,.6,.8,1].map(t=>F(j,t,.01)),.017,brass,METAL,4);
   const p=F(j,0),q=F(j+1,0),tip=shift(F(j+.5,0),0,-.183);
   m.tri(p,q,tip,j%2?'802a12':r.pick(hue),CLOTH);
   strut(m,p,tip,.017,gilt,METAL,4);strut(m,q,tip,.017,gilt,METAL,4);
   if(j%3===0&&j){
    const q=arc(zero,a,1.494);
    cord(m,p,q,.014,.078,'b5875f');
    m.rod(q,shift(q,.036,.189),.042,.029,r.pick(oak),WOOD,5);
   }
  }
  for(const s of both){
   const q=[s*.441,0,.891];
   strut(m,q,shift(q,0,.983),.039,oak[2],WOOD,5);
   m.tri([0,.974,1.01],shift(q,0,.961),shift(q,0,.271),r.pick(hue),CLOTH);
   strut(m,[0,.974,1.03],shift(q,0,.271),.022,gold,METAL,5);
   sack(m,r,[s*.686,.01,.867],.18,s*.21);
  }
  lantern(m,[0,.098,.157],1.487,true,blue);
  band(m,[0,1.896,0],.198,.099);
  cone(m,[0,1.974,0],.532,.059);
  star(m,[0,2.181,.037],.153,gilt,8);
  m.quad([0,2.392,0],[.326,2.374,.041],[.734,2.167,.17],[0,2.093,0],oxblood,CLOTH);
 },yaw,k);
 ctx.lamp(obj,shift(p,0,.391*k,.571*k),.862*k);
}
function wagon(m,r){
 m.box([0,.162,0],[.543,.111,.356],r.pick(oak),WOOD);
 for(const a of both){
  for(const s of both){
   const q=[a*.176,.13,.212*s];
   disc(m,q,.141,'3d2721',WOOD,12);
   hoop(m,shift(q,0,0,.014*s-(s<0?.038:0)),.134,.028,gold,12);
   for(let i=0;i<6;i++)strut(m,shift(q,0,0,.032*s),ray(q,.111,i*PI/3,.032*s),.009,gilt,METAL,4);
  }
  m.box([0,.251,a*.184],[.561,.121,.023],r.pick(indigo),GLAZE);
  m.box([0,.319,a*.184],[.591,.033,.031],gold,METAL);
  arch(m,r,[a*.287,.316,.026],.171,.194,0,PI,.024,ochre,METAL,9);
 }
 for(let i=0;i<8;i++){
  const R=(t,x)=>[x,.309+.199*sin(t*PI/8),.189*cos(t*PI/8)];
  m.quad(R(i,-.253),R(i,.257),R(i+1,.257),R(i+1,-.253),i%4?ivory:indigo[2],CLOTH);
 }
 for(const x of [-.25,0,.253]){
  m.tube(Array.from({length:11},(_,i)=>[x,.31+.203*sin(i*PI/10),.196*cos(i*PI/10)]),.014,gold,METAL,4);
 }
 strut(m,[.254,.202,.042],[.254,.898,.042],.016,brass,METAL);
 m.tri([.254,.891,.042],[-.141,.804,.062],[.254,.642,.042],indigo[3],CLOTH);
 star(m,[.148,.781,.069],.059,gilt,4);
}
function lastPost(ctx){
 const {r}=ctx,p=[8.672,.453,-2.131];
 quay(ctx,p,1.711,2.098);
 const post=ctx.prop('The last relay',p,.778,2.846,m=>{
  for(const s of both){
   pillar(m,r,[s*.768,0,0],1.677,.174,chalk);
   lantern(m,[s*.769,1.718,0],.967,true,blue);
   pennon(m,r,[s*.867,1.684,-.116],.917,.18*s,indigo[3]);
  }
  arch(m,r,[0,1.409,.159],.611,.873,0,PI,.349,chalk,STONE,15);
  m.ring([0,1.409,.177],.602,.643,gold,METAL,22,'xy',0,PI);
  plaque(m,[0,2.216,.251],.211,indigo[1],8);
 },-.999);
 ctx.lamp(post,shift(p,0,1.911),.703);
}
export function saltroad(ctx){
 const {base:m,r,board}=ctx;
 lastPost(ctx);
 for(const [x,y,z,k,a] of [[.244,1.158,-5.918,1.388,.176],[-5.223,1.066,-5.386,.981,.378],
  [3.133,1.279,-6.11,.819,-.15],[6.556,1.023,-5.615,1.036,-.372],[-7.146,.422,-2.653,.824,.557]]){
  tent(ctx,[x,y,z],k,a);
 }
 for(const s of both){
  saltStack(ctx,s*7.923,-5.087,3.456,ctx.art.diorama ? .98 : 1.593);
  if(!ctx.art.diorama)saltStack(ctx,s*2.72,-7.423,3.234,1.721);
  saltStack(ctx,s*7.821,3.471,1.885,1.088);
  for(let j=0;j<4;j++){
   const q=[s*(1.521+j*1.654),.28,5.448-j*.402];
   crag(m,r,q,1.112,1.131,.736,r.pick(chalkstone));
   for(let i=0;i<7;i++){
    const a=TAU*i/7,b=arc(q,a,.211);
    m.rod(b,arc(b,a,.116,r(.259,.588)),.094,.019,r.pick(rime),GLAZE,5);
   }
  }
 }
 const cart=mount(ctx,ctx.art.solids,'Flour caravan',board.point(board.convoy[0]),b=>wagon(b,r));
 for(const [j,id] of board.convoy.entries()){
  const p=board.point(id);
  if(board.goals.includes(id)){
   const q=shift(p,-.413,0,-.377);
   const marker=mount(ctx,ctx.art.solids,'Scout flag',q,b=>pennon(b,r,zero,1.372,.186,indigo[2]),0,.578);
   ctx.animate((t,v,reduce,state)=>{marker.visible=(state?.wagon??0)<j});
  }else if(j){
   for(const s of both)m.box(shift(p,.127*s,.014,-.167),[.034,.021,.179],gilt,METAL,-.359*s);
  }
 }
 ctx.animate((t,v,reduce,state)=>{
  const j=state?.wagon??0,id=board.convoy[j],p=board.point(id);
  const occupied=state?.at===id||state?.allies?.some(u=>u.hp&&u.at===id)||state?.foes?.some(u=>u.hp&&u.at===id);
  cart.position.set(...shift(p,occupied?.316:0,.009,occupied?.341:0));
  cart.scale.setScalar(occupied?.68:1.021);
  cart.rotation.y=board.aim(board.convoy[Math.min(j,board.convoy.length-2)],board.convoy[Math.min(j+1,board.convoy.length-1)])-PI/2;
 });
}

// A moon dial in a bronze cage. The pierced blue disk and crescent stand
// clear of the arch, so the crown changes silhouette in a side view.
function observatory(ctx){
 const {r}=ctx,p=[1.011,2.77,-6.782];
 quay(ctx,p,3.319,1.751);
 const post=ctx.prop('Moon clock',p,1.149,3.157,m=>{
  arch(m,r,[0,1.481,.308],1.137,1.387,0,PI,.507,dusk,STONE,24);
  for(const a of [1.117,1.333])m.ring([0,1.481,.319],a,a+.066,gold,METAL,30,'xy',0,PI);
  for(const s of both){
   pillar(m,r,[s*1.221,0,0],1.487,.181,dusk);
   lantern(m,[s*1.439,1.581,.029],.968,true,blue);
   band(m,[s*1.221,.616,0],.184,.062,gilt);
   m.box([s*1.096,.167,.218],[.173,.257,.117],gold,METAL);
  }
  m.box([0,.146,0],[2.442,.132,.426],blue,GLAZE);
  m.rod([0,.114,0],[0,2.668,0],.057,.039,gold,METAL,8);
  const c=[0,1.372,.073];
  disc(m,c,1.004,indigo[0],GLAZE,32);
  hoop(m,shift(c,0,0,.009),1.014,.042,gilt,32);
  hoop(m,shift(c,0,0,.011),.847,.023,gold,32);
  for(let i=0;i<32;i++){
   const a=TAU*i/32;
   star(m,ray(c,.921,a,.018),i%4?.041:.074,i%2?gold:gilt,4);
  }
  const C=shift(c,-.117,.028,.03);
  const limb=(t,a)=>[C[0]+.31*cos(PI*t)-a*sin(PI*t),C[1]+.668*cos(PI*t)+.112*sin(PI*t),C[2]];
  for(let i=0;i<22;i++){
   const a=i/22,b=(i+1)/22;
   m.quad(limb(a,.601),limb(a,.304),limb(b,.304),limb(b,.601),i%3?'ffe69b':'ffd271',GLOW);
  }
  star(m,shift(C,.433,.026),.267,'ffb730',8,'xy',GLOW);
  star(m,shift(C,.67,.317),.073,gilt,4);
  star(m,shift(C,.22,-.376),.098,gilt,4);
  plaque(m,[0,2.733,.376],.211,blue,8);
 });
 ctx.lamp(post,shift(p,-.36,1.37,.17),1.142,[.87,.56,.117]);
}
function signal(ctx,id,s){
 const {r,board}=ctx,p=[s*5.976,1.872,-4.829];
 quay(ctx,p,1.964,1.736);
 const post=ctx.prop('Signal tower',p,.876,3.752,m=>{
  m.lathe(zero,[[0,.889],[.241,.946],[.37,.856],[1.637,.659],[1.757,.829],[1.881,.872]],
   (j,i)=>j===1||j===4?gold:r.pick(dusk),STONE,8,PI/8);
  for(let i=0;i<8;i++){
   const a=i*PI/4;
   stamp(m,arc(zero,a,.737,.493),a,.791,b=>aperture(b,r,zero,.363,1.102,amber,marine));
   strut(m,arc(zero,a+PI/8,.873,.31),arc(zero,a+PI/8,.697,1.699),.036,gold,METAL);
  }
  band(m,[0,1.804,0],.891,.126);
  brazier(m,r,[0,1.676,0],1.723,false);
  for(const a of both){
   strut(m,[a*.728,1.819,.066],[a*.721,2.614,.04],.059,gold,METAL);
   cone(m,[a*.721,2.58,.04],.418,.137);
  }
 });
 const lit=mount(ctx,post,'Lit signal',[0,1.678,0],m=>brazier(m,r,zero,1.724,true));
 const light=shift(p,0,2.889,.039);
 ctx.lamp(lit,light,1.639,null,true);
 const q=shift(board.point(id),.311*s,0,-.303);
 brazier(ctx.base,r,q,.521,false);
 const signal=mount(ctx,ctx.art.solids,'Kindling',q,m=>brazier(m,r,zero,.523,true));
 ctx.lamp(signal,shift(q,0,.36),.527,null,true);
 ctx.animate((t,v,reduce,state)=>{
  const on=!!state?.lit?.includes(id);
  lit.visible=signal.visible=on;
  if(on){ctx.art.u.flame.value.set(...light);ctx.art.u.beacon.value=2.081+.22*sin(t*4.283)}
 });
}
function ferry(ctx){
 const {r,art}=ctx,p=[-7.613,.049,4.223];
 const boat=ctx.prop('Coming home',p,1.038,1.914,m=>{
  const hull=(s,h,w)=>Array.from({length:15},(_,i)=>{
   const u=i/7-1;
   return [u*1.543,h+u*u*.29,w*s*(1-u*u)];
  });
  for(const s of both){
   const side=hull(s,.31,.507),wale=hull(s,.393,.517),keel=hull(s,-.196,.29);
   m.join(side,keel,i=>r.pick(oak),WOOD,false);
   m.join(side,wale,blue,GLAZE,false);
   m.tube(wale,.036,gilt,METAL,4);
   for(let j=1;j<14;j+=2)strut(m,side[j],keel[j],.041,brass,METAL,4);
  }
  for(const x of [-.724,-.381,.363,.746])m.box([x,.223,0],[.186,.066,.829],r.pick(oak),WOOD);
  lantern(m,[1.22,.412,.016],1.143,true,blue);
  strut(m,zero,[0,2.012,0],.052,oak[2],WOOD,6);
  strut(m,[-.594,1.829,0],[.593,1.829,0],.037,gold,METAL);
  for(const s of both)cord(m,[s*1.352,.533,0],[0,1.899,0],.018,.076);
  for(let i=0;i<10;i++){
   const F=(x,y)=>[x*(1+.327*y),1.79-y*1.191,.191*sin(y*PI)];
   const a=i/10,b=(i+1)/10;
   m.quad(F(-.501,a),F(.517,a),F(.517,b),F(-.501,b),i%3?oxblood:'8e2417',CLOTH);
  }
  star(m,[0,1.186,.209],.364,gilt,8);
 },.261,.816);
 ctx.animate(t=>{boat.position.y=art.u.sea.value+.031*sin(t*.71);boat.rotation.z=.047*sin(.858*t)});
}
export function gorge(ctx){
 observatory(ctx);signal(ctx,'D4',-1);signal(ctx,'L4',1);
 for(const s of both){
  for(const [x,z,h,w] of [[7.276,-5.447,3.924,1.294],[3.764,-6.256,3.349,1.291],[8.014,-3.116,2.309,1.141]]){
   ridgeBank(ctx,x*s,z,h,w,false,false);
  }
  for(const [x,z,h] of [[8.215,-1.167,3.293],[7.512,2.719,2.17],[4.304,-5.593,3.889],[4.712,4.528,1.423]]){
   copse(ctx,s*x,z,h,4,false);
  }
 }
 ferry(ctx);
}
