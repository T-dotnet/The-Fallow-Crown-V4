import {Forge,PI,TAU,sin,cos,rng,add,sub,mul,lerp,arc,shift,spin,tint,blend,group,STONE,METAL,GLOW,WOOD,MOSAIC,LEAF,CLOTH,FOAM,gold,gilt,brass,ink,ivory,red,unit,cross,front,side,up} from './forge.mjs';

import {BROCADE} from './materials.mjs';
import {embroidery} from './embroidery.mjs';

const r=rng(257731);
const reds=['af2412','dc300b','bf2611','fb5416','6f1516','f8560f','ef4111','88201a'];
const bark=['41232a','301c22','3e2420','23161a','562c1f'];
const reed=['947232','7d6029','62401f','bf8232','aba459','633625','bb5821'];
const wisp=(p,i)=>shift(p,Math.sin(i*37.2)*.034,0,Math.cos(i*13.4)*.03);
export function leaf(m,start,tip,w,angle,c,mat=LEAF){
 const middle=lerp(start,tip,.45),dir=unit(sub(tip,start));
 const axis=unit(cross(dir,Math.abs(dir[1])>.8?front:up)),axis2=cross(dir,axis);
 const across=add(mul(axis,cos(angle)*w),mul(axis2,sin(angle)*w));
 const a=add(middle,across),b=sub(middle,across),k=add(middle,mul(cross(dir,across),.57));
 m.tri(start,a,k,c,mat);m.tri(start,k,b,tint(c,.73),mat);m.tri(tip,b,k,tint(c,.94),mat);m.tri(tip,k,a,tint(c,1.14),mat);
}
function twig(m,path,w){
 m.tube(path,w,r.pick(bark),WOOD,7,true);
 // Copper sun on the ridges of the twisting bark.
 for(let i=0;i<4;i++){
  const t=r(1.7,4.4);
  const a=path.map((p,j)=>{
   const v=unit(sub(path[Math.min(path.length-1,j+1)],path[Math.max(0,j-1)])),x=unit(cross(v,front)),z=cross(x,v);
   const b=t+j*.39;
   return add(p,mul(add(mul(x,sin(b)),mul(z,cos(b))),w[j]*.93));
  });
  m.tube(a,w.map(x=>x*r(.026,.08)),i%2===0?'7b4426':'28171b',WOOD,3);
 }
}
function spray(m,root,stretch,side,shadow){
 const d=r(.38,.75)*stretch,k=r(-.16,.16);
 const path=Array.from({length:6},(_,i)=>shift(root,side*d*(1-Math.exp(-i*.62)),(.16*sin(i*.82)-.033*i*i)*stretch,k*i*.55));
 m.tube(path,[.015,.013,.01,.006,.003,.001],'703021',WOOD,3);
 const color=r.pick(reds);
 for(let i=0;i<10;i++){
  const j=Math.floor(i*.5);
  const p=lerp(path[j],path[j+1],i%2*.5);
  const tip=shift(p,side*r(.025,.24)*(1-j*.158)+r(-.069,.06),-r(.14,.37)*stretch,(i%2?1:-1)*r(.04,.18));
  leaf(m,p,tip,r(.031,.076)*stretch,r(-1.3,1.3),tint(i%2?color:r.pick(reds),shadow*(1.09-.052*j)));
 }
}
export function willow(m){
 // Offset forks form a sweeping open silhouette above the lower stair flight.
 const tree=[-6,.41,.29];
 const start=(x,y,z)=>shift(tree,x,y,z);
 const nodes=[
 [[0,0,0],[.28,.6,-.16],[-.045,1.23,-.27],[.18,1.86,-.35],[-.01,2.24,-.34],[.39,2.91,-.44],[.29,3.54,-.54],[.73,4.29,-.65]],
 [[.08,1.8,-.35],[.42,2.27,-.19],[.94,2.49,-.08],[1.37,2.53,-.01],[1.9,2.86,-.11],[2.43,2.91,.05]],
 [[.12,2.16,-.33],[-.61,2.78,-.18],[-.84,3.4,.15],[-1.44,3.79,.45]],
 [[.33,2.74,-.45],[.82,3.21,-.51],[1.06,3.83,-.68],[1.74,4.05,-.76],[2.31,4.31,-.85]],
 [[.29,3.12,-.46],[-.07,3.4,-.01],[-.15,3.72,.5],[-.62,4.01,1.14]],
 [[.06,1.27,-.29],[-.48,1.51,-.39],[-1.05,1.44,-.89],[-1.54,1.93,-1.15]],
 [[.67,2.43,-.14],[.99,2.64,.21],[1.07,2.97,.45],[1.52,3.32,.42]],
 [[-.31,2.67,-.28],[-.27,3.19,-.71],[.0,3.53,-1.16],[.73,3.8,-1.50]]
 ];
 for(let i=0;i<11;i++){
  const t=TAU*i/11;
  twig(m,[start(.18,.73,-.1),arc(tree,t,.36,.15),arc(tree,t+.27,.6,.054),arc(tree,t+.31,.9,-.08),arc(tree,t+.13,1.12,-.39)],[.14,.158,.09,.047,.01]);
 }
 for(const [index,list] of nodes.entries()){
  const path=list.map(q=>add(tree,q)),h=index===0?.37:index===1?.175:.145;
  twig(m,path,list.map((p,i)=>h*Math.pow(1-i/list.length,1.3)+.008));
  for(let i=1;i<path.length;i++){
   const a=path[i];
   if(index===0&&i<6)continue;
   for(let j=0;j<3;j++){
    const sign=(j===0||index===2||index===5)?-1:1;
    const b=shift(a,r(.14,.55)*sign,r(.07,.41),r(-.46,.46));
    const c=shift(b,sign*r(.18,.51),r(-.1,.15),r(-.23,.23));
    m.tube([a,b,c],[.037,.018,.006],r.pick(bark),WOOD,4);
    for(let k=0;k<4;k++){
     const v=lerp(b,c,k*.3);
     spray(m,shift(v,r(-.18,.18),r(-.11,.16),r(-.2,.2)),r(.62,1.32),sign,r(.77,1.26));
    }
   }
  }
 }
}
export function hanging(m,p,angle,scale=1){
 const q=r(.39,1.04)*scale;
 const F=(x,y,z)=>add(p,spin([x,y,z],angle));
 for(let j=0;j<5;j++){
  const h=q*r(.32,1.21),c=r.pick(reds),x0=r(-.19,.19);
  const end=F(x0*.7,-h,.016);
  m.rod(F(x0,.02,0),end,.008,.001,'534426',0,3,false);
  for(let i=0;i<11;i++){
   const t=i/11,anchor=F(x0*(1.-t*.32)+r(-.041,.041),-h*t,.043);
   leaf(m,anchor,shift(anchor,r(-.072,.072),r(-.13,-.04),r(-.06,.08)),r(.018,.052),r(-2,2),j%2?c:r.pick(['5e592a','95802d','ab4413','d58a27']));
  }
 }
}
export function reeds(m,p,h=1){
 for(let i=0;i<24;i++){
  const a=r(0,TAU),b=arc(p,a,r(.03,.24)),top=arc(b,a,r(.012,.19),r(.15,.55)*h);
  const v=arc(lerp(b,top,.53),a,-.042,.059),w=r(.006,.016)*h;
  const x=arc(b,a+PI/2,w),y=arc(b,a-PI/2,w);
  const x1=arc(v,a+PI/2,w*.68),y1=arc(v,a-PI/2,w*.68),c=r.pick(reed);
  m.quad(x,y,y1,x1,c);m.tri(x1,y1,top,tint(c,1.3));
  if(i%5===0)m.rod(lerp(v,top,.74),top,.019,.012,i%2?'e6ae4f':'7f3b1a',0,5,false);
 }
}
export function pennant(m,p,h,angle=0,short=false){
 const F=(x,y,z)=>add(p,spin([x,y+h,z],angle));
 m.rod(p,F(0,0,0),.029,.018,'563b29',WOOD,8);
 m.rod(F(0,-.041,0),F(0,.154,0),.055,0,gold,METAL,6);
 m.rod(F(-.38,-.11,0),F(.38,-.11,0),.019,.019,brass,METAL,6);
 for(let k=0;k<3;k++){
  const y=-.03-.042*k;
  m.rod(F(0,y,0),F(0,y+.021,0),.035,.035,gilt,METAL,7);
 }
 const w=.59,l=short?.73:1.04,fray=Array.from({length:13},()=>r(0,.15));
 // A close hem actually wraps over the rod. The folds deepen below it.
 const cloth=(i,j)=>{
  const wave=Math.min(1,.119+j*3.74);
  return F(w*(i/12-.5)+.22*j*j,-.116-j*(l+(j>.95?fray[i]:0)),.016+wave*(.037+.053*sin(i*.92+j*3))+j*.16);
 };
 for(let i=0;i<12;i++)for(let j=0;j<8;j++){
  const t=j/8,v=(j+1)/8,c=i===0||i===11?'782017':i===1||i===10?'bf561e':red;
  m.quad(cloth(i,t),cloth(i+1,t),cloth(i+1,v),cloth(i,v),c,i<2||i>9?CLOTH:BROCADE);
 }
 // Sew the old forked ear onto the folded banner. A straight bar used
 // to vanish into the second fold, leaving its tip floating in mid-air.
 const sew=embroidery(m,12,8,(x,y)=>cloth(x*12,y));
 sew([[.481,.259],[.519,.259],[.51,.682],[.49,.682]],gilt,-.004);
 sew([[.5,.161],[.555,.228],[.5,.293],[.445,.228]],gilt,-.0052);
 sew([[.5,.188],[.523,.227],[.5,.253],[.477,.227]],'90351d',-.0066,CLOTH);
 for(const s of [-1,1]){
  const arm=(path,c,z=-.005)=>sew(path.map(([x,y])=>[.5+s*x,y]),c,z);
  arm([[.009,.399],[.103,.346],[.191,.296],[.155,.359],[.012,.435]],gilt);
  arm([[.012,.557],[.113,.504],[.195,.503],[.143,.544],[.009,.588]],gilt);
  arm([[.119,.371],[.24,.36],[.296,.381],[.225,.4],[.056,.405]],gold,-.0031);
  arm([[.334,.08],[.355,.087],[.355,.811],[.334,.82]],'edb254',-.003);
  for(const y of [.143,.437,.736])arm([[.371,y],[.412,y-.034],[.442,y],[.412,y+.034]],gold);
  for(const x of [.139,.269]){
   m.rod(F(x*s,-.133,.017),F(x*s,-.092,.014),.018,.015,brass,METAL,5);
  }
  m.rod(F(.331*s,-.11,0),F(.388*s,-.11,0),.035,.007,gold,METAL,5);
 }
 let prev=[F(.016,-.036,.022),F(.016,-.091,.022)];
 for(let i=1;i<16;i++){
  const top=F(.042+i*.068,.048*sin(i*.72)+i*.009-.048,.063+.108*sin(i*.57));
  const next=[top,shift(top,0,-.114*(1-i/16),0)];
  m.quad(...prev,next[1],next[0],i%3===0?'c22411':red,CLOTH);prev=next;
 }
}
