import {buildIsland} from '../../shrine/island.mjs';
import {Forge,group,dot,sub,sin,cos,shift,arc,TAU,PI,tint,
 STONE,METAL,ENAMEL,gold,gilt,brass} from '../../shrine/forge.mjs';
import {point,cells} from './board.mjs';
import {willowSeat} from './grove.mjs';

const lapis='173b4f',green='26565a',grout='33303a',bone='ccaa74';

// A parted octagonal well holds the roots at the western terrace.
// Its outer face is clear of the stair and the shelter's landing.
function well(m){
 const p=shift(willowSeat,-.049,0,.013);
 const rows=[[-1.45,.487],[-.709,.526],[-.651,.553],[-.451,.534],
  [-.43,.583],[-.343,.578],[-.322,.537],[-.159,.568],[-.11,.592],[-.069,.551],[-.048,.45]];
 m.lathe(p,rows,(j,i)=>tint(['37424c','817360','43505a','ad935f',lapis,
  'c4ac86','6b6363','ad966c','746559','473023'][j],1+.083*sin(i*7.9+j)),STONE,8,PI/8);
 for(const [h,r] of [[-.438,.584],[-.345,.581],[-.119,.594]]){
  m.lathe(p,[[h,r],[h+.018,r+.005],[h+.021,r-.005]],j=>j?gilt:gold,METAL,8,PI/8,0,null,false);
 }
 for(let i=0;i<8;i++){
  const a=i*PI/4,F=(t,h,d)=>arc(p,a+t,d/cos(t),h);
  for(let k=-2;k<=2;k++){
   const t=k*.14;
   m.fan([F(t,-.421,.542),F(t+.047,-.386,.542),F(t,-.35,.542),F(t-.047,-.386,.542)],
    k?brass:gilt,METAL,F(t,-.386,.555));
  }
 }
}

// The eastern and western refuges protect from arrows. A small split
// escutcheon in the paving identifies them even with highlights off.
function refuge(m,p){
 const shield=(scale,h)=>[[-.28,-.254],[-.162,-.192],[0,-.265],[.162,-.192],[.28,-.254],
  [.246,.084],[.183,.186],[0,.321],[-.183,.186],[-.246,.084]].map(([x,z])=>shift(p,x*scale,h,z*scale));
 m.join(shield(1.05,.003),shield(1,.008),grout);
 m.join(shield(1,.008),shield(.866,.011),bone,METAL);
 m.fan(shield(.866,.011),lapis,ENAMEL);
 const at=(x,z,h=.014)=>shift(p,x,h,z);
 for(const s of [-1,1]){
  m.tri(at(0,.222),at(s*.014,-.179),at(0,-.198),s>0?gold:bone,METAL);
  for(let i=0;i<3;i++){
   const z=.177-i*.107,d=(.102+.03*i)*s;
   m.tri(at(.012*s,z),at(d,z-.094),at(d*1.09,z-.141),i===0?bone:gold,METAL);
   m.tri(at(.012*s,z),at(.017*s,z-.057),at(d*1.09,z-.141),brass,METAL);
  }
 }
}

// A wheel of inlaid stone in the upper court. Leave the joints between
// the four paving slabs open. The medallion sits below the targeting grid.
function pavement(m){
 const p=shift(point('H2'),.5,.005,.5);
 const place=(q,a,r,h=0)=>arc(shift(p,q<2?.022:-.022,0,q===0||q===3?.022:-.022),a,r,h);
 for(let i=0;i<32;i++){
  const q=Math.floor(i/8),a=i*TAU/32,b=a+TAU/32;
  const f=(t,r,h=0)=>place(q,a+(b-a)*t,r,h);
  for(const [inner,outer,c,finish] of [
   [.063,.159,i%2?bone:green,STONE],[.159,.177,brass,METAL],
   [.177,.691,i%2?'414b52':'394752',STONE],[.691,.715,brass,METAL],
   [.715,.774,i%2?green:lapis,ENAMEL],[.774,.792,bone,STONE]
  ])m.quad(f(.011,inner),f(.011,outer),f(.984,outer),f(.984,inner),c,finish);
  const tip=f(.5,i%2?.472:.677,.003),root=f(.5,.183,.002),ridge=f(.5,.326,.007);
  for(const s of [-1,1]){
   const wing=f(.5+s*.438,.333,.002);
   m.tri(root,wing,ridge,s>0?'8b7658':'d3b282');
   m.tri(tip,ridge,wing,s>0?'a3825b':'d5b784',i%2?STONE:METAL);
  }
  m.fan([f(.14,.744,.003),f(.5,.721,.003),f(.86,.744,.003),f(.5,.767,.003)],
   i%4?bone:gold,METAL,f(.5,.744,.007));
 }
}

export function architecture(art){
 const solids=group(art.solids);
 // Lift the red roof above the new willow canopy and keep the foot
 // of the tower beyond the two western landings.
 const towerAt=[-1.31,2.215,-3.28],belfry=shift(towerAt,0,.963);
 const island=buildIsland({solids,paint:art.paint},{tidal:true,towerAt,openWater:!!art.illumination});
 const {arch,bell,decor}=island,stone=new Forge();
 well(stone);
 for(const c of cells)if(c.kind==='shelter')refuge(stone,c.p);
 pavement(stone);
 const inlays=stone.bake(solids,art.paint);
 function tick(time,{look,yaw,pitch,span}){
  const toward=[sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch)];
  // Looking back down the stairs, foreground pennants would cover
  // the rune and the K6 beacon. Keep both routes clear from behind.
  const close=span<5.24,rear=cos(yaw)<.025;
  arch.visible=dot(toward,sub([2.6,2.4,-3.96],look))<(close?.84:2.55)&&cos(yaw+.41)>-.32;
  if(bell)bell.visible=!rear&&dot(toward,sub(belfry,look))<(close?.5:2.31);
  decor.visible=!rear&&(!close||look[0]>3.74&&cos(yaw)>.6);
 }
 function dispose(){
  solids.removeFromParent();
  solids.traverse(o=>o.geometry?.dispose());
 }
 return {...island,inlays,tick,ready:Promise.resolve(),dispose};
}
