// Model in local coordinates, with y = 0 at the waterline. The entire
// flotilla can then rise with the tide in one draw, even during a replay.
import {PI,TAU,arc,shift,lerp,blend,tint,cos,sin,WOOD,METAL,CLOTH,GLAZE,LEAF,brass,gold,gilt,ivory} from '../../../shrine/forge.mjs';
import {lantern,strut} from '../../../shrine/road-craft.mjs';

const range=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n));
const planks=['3c2420','6c3623','944525','ae6130'];
export function cask(m,p,k=1){
 const stave=[[0,.13],[.05,.15],[.21,.17],[.37,.15],[.42,.13]];
 const shell=rows=>rows.map(v=>v.map(x=>x*k));
 m.lathe(p,shell(stave),(j,i)=>planks[1+(i*7)%3],WOOD,10);
 for(const [h,w] of [[.053,.155],[.202,.174],[.367,.155]])
  m.lathe(p,shell([[h-.014,w],[h+.014,w]]),h>.3?brass:'40423e',METAL,10,0,0,null,false);
 m.ring(shift(p,0,.421*k),.109*k,.135*k,gold,METAL,10);
 for(const dz of [-.042,.042])strut(m,shift(p,-.1*k,.422*k,dz*k),shift(p,.1*k,.422*k,dz*k),.007*k,'341a11',WOOD,4);
}

// Broad at the thwarts, turning up sharply at the stem. The two strakes
// meet the keel below the surface so a low orbit still sees a closed hull.
export function skiff(m,r,palette,fine){
 const {cloth,shore}=palette;
 const imperial=shore==='canal',n=fine?18:12;
 const keel=(t,k)=>[(t*2-1)*(1.007+.116*k),-.146+.405*k+(.061+.146*k)*(2*t-1)**4,
  (.14+k*.294)*(1-(t*2-1)**2)*(.887+.19*t)];
 const path=(side,k)=>range(n,t=>{const [x,y,z]=keel(t,k);return [x,y,z*side]});
 for(const side of [-1,1]){
  let lower=path(side,0);
  for(let j=1;j<=4;j++){
   const upper=path(side,j/4);
   m.join(lower,upper,j===4?cloth:planks[j-1],j===4?GLAZE:WOOD,false);
   if(j===2||j===4)m.tube(upper,j===4?.028:.016,j===4?gold:brass,METAL,5);
   lower=upper;
  }
  if(fine)for(const t of [.2,.32,.5,.68,.8]){
   const [x,y,z]=keel(t,.875);
   m.oval([x,y,z*side],[.023,.023,.02],gilt,METAL,5,3);
  }
 }
 m.join(path(-1,0),path(1,0),'41221d',WOOD,false);
 for(let i=0;i<11;i++){
  const t=(i+1)/12,[x,,z]=keel(t,.54);
  m.box([x,.073,0],[.173,.066,2*z],r.pick(planks.slice(1)),WOOD);
 }
 for(const x of [-.59,.19,.68]){
  const z=.4*(1-.75*x*x);
  m.box([x,.237,0],[.158,.041,z*2],'cb8850',WOOD);
  for(const d of [-1,1])m.box([x,.259,d*z*.76],[.038,.011,.047],brass,METAL);
 }
 // Folded cloth at the stern, an ash oar and a coiled painter.
 m.box([.59,.282,0],[.34,.08,.41],cloth,CLOTH);
 for(const x of [.47,.70])m.box([x,.326,0],[.027,.009,.404],gilt,METAL);
 const oar=[[-.85,.325,.2],[-.49,.306,.094],[.42,.324,-.209],[.79,.362,-.333]];
 m.tube(oar,[.03,.019,.024,.02],'e8b966',WOOD,6,true);
 m.tube([oar[2],lerp(oar[2],oar[3],.37),oar[3]],[.024,.076,.055],cloth,GLAZE,6,true);
 m.tube(range(32,t=>arc([.56,.34,0],4*TAU*t,.061+.088*t)),.012,'d4ac6a',CLOTH,4);
 if(imperial){
  // A barrel-vaulted awning with a contrasting embroidered hem.
  const bow=x=>range(10,t=>[x,.29+.46*sin(t*PI),.371*cos(t*PI)]);
  for(let i=0;i<6;i++)m.join(bow(-.61+i*.12),bow(-.49+i*.12),i%2?cloth:tint(cloth,.8),CLOTH,false);
  for(const x of [-.61,-.56,.06,.11])m.tube(bow(x),.019,gold,METAL,5);
  for(const s of [-1,1])strut(m,[-.62,.29,.372*s],[.12,.29,.372*s],.022,gilt,METAL);
 }else cask(m,[-.21,.107,.047],.82);
 // Horn, little brass eye at the bow and a counterweight lamp.
 for(const d of [-1,1]){
  const horn=[[d*.93,.23,0],[d*1.116,.446,0],[d*1.169,.556,0],[d*1.14,.604,0]];
  m.tube(horn,[.065,.047,.038,.018],gold,METAL,7,true);
  m.ring([d*.971,.406,.027],.045,.072,gilt,METAL,10,'xy');
 }
 m.box([.899,.375,0],[.21,.064,.23],brass,METAL);
 lantern(m,[.899,.403,0],.76,true,cloth);
}

// A split, cupped pad and two whorls of folded petals. The stems of river
// lilies bend out under their own weight, leaving the pollen cone visible.
export function lilyPool(m,r,{bloom},fine){
 const n=fine?14:10;
 for(const [x,z,d] of [[0,0,.282],[-.34,.18,.221],[.35,.15,.23],[.066,-.338,.17],[-.337,-.18,.152],[.41,-.213,.123]]){
  const p=[x,r(.013,.026),z],angle=r(0,TAU),shade=r.pick(['386837','628332','315e43','7a922e']);
  const leaves=range(n,t=>arc(p,angle+t*5.92,d*r(.94,1.06),r(.008,.036)));
  for(let i=0;i<n;i++){
   m.tri(p,leaves[i],leaves[i+1],tint(shade,r(.93,1.14)),LEAF);
   if(i%3===1)m.tri(shift(p,0,.002),lerp(leaves[i],leaves[i+1],.1),leaves[i],blend(shade,'afc254',.36),LEAF);
  }
 }
 for(const [x,z,k] of [[0,0,1],[-.36,.17,.59],[.36,.14,.69]]){
  const p=[x,.037,z];
  for(let row=0;row<2;row++)for(let i=0;i<8;i++){
   const a=(i+.5*row)*PI/4,rad=k*(.204-row*.07),h=(.164+row*.062)*k;
   const a1=arc(p,a-.47,rad*.68,h*.39),a2=arc(p,a+.47,rad*.68,h*.39);
   const mid=arc(p,a,rad*.72,h*.29),end=arc(p,a,rad,h);
   for(const q of [a1,a2]){
    m.tri(p,q,mid,blend(bloom,'cc4677',.5),CLOTH);
    m.tri(mid,q,end,blend(bloom,'fff2dd',r(.27,.89)),CLOTH);
   }
  }
  m.lathe(p,[[.01,.034*k],[.145*k,.063*k],[.177*k,.042*k]],'ffb81b',GLAZE,7);
 }
}

export function piles(m,r,{cloth},fine){
 const posts=[[-.42,.61,0],[.154,.43,.275],[.476,.88,-.195]];
 for(const [x,h,z] of posts){
  m.lathe([x,0,z],[[-.4,.121],[.09,.095],[h,.106],[h+.018,.09]],(j,i)=>planks[1+i%3],WOOD,8);
  for(const y of [h-.18,h-.131,h-.082])m.ring([x,y,z],.088,.123,brass,METAL,10);
  m.lathe([x,0,z],[[h-.15,.109],[h-.091,.112]],gold,METAL,8,0,0,null,false);
 }
 for(let i=0;i<2;i++)m.tube(range(fine?10:6,t=>shift(lerp(posts[i],posts[i+1],t),0,-.11-.155*sin(PI*t))),.025,'ddb36c',CLOTH,5);
 lantern(m,shift(posts[2],0,.01),.64,true,cloth);
 for(const [x,,z] of posts)for(let j=0;j<5;j++){
  const p=arc([x,.082,z],r(0,TAU),r(.083,.119));
  m.oval(p,[.032,.052,.039],r.pick(['9c8060','e4cf96','756953']),GLAZE,4,3);
 }
}

export function wreckage(m,r,palette,fine){
 for(let i=0;i<4;i++){
  const d=1.17-i*.16,z=(i-1.5)*.15;
  m.box([r(-.06,.06),.046,z],[d,.115,.137],planks[i],WOOD,r(-.11,.11));
 }
 m.box([.26,.113,0],[.098,.042,.72],brass,METAL,.44);
 m.box([-.26,.113,0],[.098,.042,.72],brass,METAL,.32);
 cask(m,[-.15,.109,.0],.98);
 m.tube(range(fine?26:16,t=>arc([-.15,.26+.073*t,0],TAU*t*2,.18)),.018,ivory,CLOTH,5);
 m.tube([[-.25,.3,.14],[-.47,.18,.16],[-.56,.11,.23],[-.688,-.08,.291]],.02,ivory,CLOTH,5);
}
