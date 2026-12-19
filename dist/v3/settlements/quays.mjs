import {PI,TAU,shift,METAL,WOOD,STONE,gilt,gold,brass,ivory} from '../../shrine/forge.mjs';
import {strut,local,arch,ray,oak,slab,lantern,cord,crag,rush} from '../../shrine/road-craft.mjs';
import {both,band} from '../../shrine/winter-trim.mjs';
import {cask} from '../../shrine/loafbridge-stalls.mjs';
import {piece,pot,parcel,scarlet,azure,pine,plum,honey,flowers,ferry,yardCat,votives} from './waterside.mjs';
import {chalk,shade,navy,ox,bark,row} from './goldsmith.mjs';

import {nets,pilgrims,net} from './shipping.mjs';

function stairs(m,r,p,w,d,h,n,rail=false){
 const P=local(p);
 for(let i=0;i<n;i++){
  const y=-h*i/n;
  slab(m,r,P(0,y,i*d),w+.042*i,d+.023,h/n+.091,r.pick(chalk),0,.037);
  m.box(P(0,y-.036,(i+.502)*d),[w-.092+.042*i,.018,.02],i%2?gold:brass,METAL);
 }
 if(!rail)return;
 for(const s of both){
  const A=P((w*.5-.061)*s,.503);
  const B=P((w*.5-.061)*s,.503-h,(n-1)*d);
  strut(m,A,B,.031,gilt,METAL,5);
  for(const a of [A,B]){
   m.rod(shift(a,0,-.806),a,.067,.067,bark,WOOD,7);
   lantern(m,a,.553,true,azure);
  }
 }
}
function bridge(m,r,y){
 const radius=.975,spring=y-.992;
 const z=3.466,q=[0,spring,z];
 arch(m,r,q,radius,radius+.229,0,PI,2.766,chalk,STONE,23);
 for(const offset of [.014,.204])m.ring(shift(q,0,0,.022),radius+offset,radius+offset+.019,gold,METAL,29,'xy',0,PI);
 const t=x=>y+.272*(1-(x/1.981)**2);
 for(let i=0;i<24;i++){
  const x=(i/12-1)*1.981,b=x+1.981/12;
  const foot=k=>spring+Math.sqrt(Math.max(0,1.166**2-k**2));
  m.quad([x,t(x),z],[b,t(b),z],[b,t(b),.677],[x,t(x),.677],r.pick(chalk));
  m.quad([x,t(x),z],[b,t(b),z],[b,foot(b),z],[x,foot(x),z],r.pick(chalk));
  m.quad([x,t(x),z+.007],[b,t(b),z+.007],[b,t(b)-.084,z+.007],[x,t(x)-.084,z+.007],i%2?'9a6241':'dba357',STONE);
 }
 const top=row(24,u=>{const x=1.981*(2*u-1);return [x,t(x)+.036,z+.041]});
 m.tube(top,.052,ivory,STONE,7);
 m.tube(top.map(v=>shift(v,0,-.083)),.011,gold,METAL,4);
 for(const s of both){
  for(const x of [1.579,1.924]){
   const p=[s*x,t(x)+.024,z-.047];
   m.box(p,[.133,.409,.143],ivory);
   lantern(m,shift(p,0,.208),.661,true,ox);
  }
 }
}
function moorings(m,r,y,s,lights){
 for(let i=-1;i<15;i++){
  const x=s*(2.016+i*.525),z=3.069;
  m.rod([x,-.15,z],[x,y+.058,z],.086,.092,r.pick(oak),WOOD,7);
  band(m,[x,y-.128,z],.101,.043,gold,8);
  if(i%3===0){
   const p=[x,y+.473,z];
   m.rod([x,y,z],p,.072,.054,bark,WOOD,8);
   band(m,shift(p,0,-.092),.093,.048,gold,7);
   if(i%6===0){
    lantern(m,p,.826,true,scarlet);
    lights.push(shift(p,0,.189));
   }
   if(i!==0){
    const a=shift(p,-s*1.575);
    cord(m,a,p,.018,.237,gold,METAL);
    cord(m,shift(a,0,-.088),shift(p,0,-.088),.014,.259,brass,METAL);
   }
  }
 }
}

function merchantBasins(m,r,night,y,lights){
 for(const s of both){
  const P=local([s*5.551,y,0]);
  m.box(P(0,-(y+.241)/2,-.198),[8.064,y+.18,6.239],night?bark:'856450',night?WOOD:STONE);
  const n=night?36:14;
  for(let i=0;i<n;i++){
   const x=(i+.5)/n*8.112-4.056;
   if(night)m.box(P(x,-.036,-.207),[8.112/n-.006,.072,6.528],r.pick(oak),WOOD);
   else for(let j=0;j<9;j++){
    const p=P(x,-.05,-2.764+j*.689);
    m.box(p,[.574,.101,.68],r.pick(chalk));
   }
  }
  if(night){
   for(const a of [.087,.181,.423])m.box(P(0,-a,2.983),[8.046,.101,.099],a===.181?gold:oak[2],a===.181?METAL:WOOD);
   moorings(m,r,y,s,lights);
   for(const i of [3.579,6.732])net(m,[s*i,y-.108,3.153],2.96,.307,.318,.183,18);
  }else{
   for(let j=0;j<14;j++){
    const p=P(-3.772+j*.589,0,2.931);
    slab(m,r,p,.599,.447,.311,r.pick(chalk));
    crag(m,r,shift(p,0,-.248,.095),.941,.916,y,r.pick(shade));
    if(j%3===0)flowers(m,r,shift(p,0,.007,.117),.221,11,true);
   }
  }
 }
 const chapel=[7.119,y+.36,-.066];
 slab(m,r,chapel,3.664,3.442,.383,ivory,-.023);
 stairs(m,r,[6.974,y+.332,1.741],1.916,.191,.373,4,true);
 for(const s of both)pot(m,r,[7.119+s*1.392,y+.371,1.186],.943);
 slab(m,r,[0,y+.116,-.151],4.24,2.177,.32,r.pick(chalk),0,.036);
 if(night){
  m.box([0,y/2,.447],[3.52,y-.074,4.812],oak[2],WOOD);
  for(let j=0;j<16;j++)m.box([0,y-.035,.911+j*.132],[3.613,.069,.128],r.pick(oak),WOOD);
  for(const s of both){
   m.box([s*1.844,y-.181,3.679],[.381,.29,2.787],bark,WOOD);
   for(let i=0;i<12;i++){
    const p=[s*1.833,y,2.666+i*.202];
    m.box(shift(p,0,-.057),[.446,.113,.191],r.pick(oak),WOOD);
   }
   for(const z of [3.792,4.79]){
    const p=[s*1.844,y+.317,z];
    m.rod([p[0],-.124,z],p,.109,.094,oak[2],WOOD,9);
    band(m,shift(p,0,-.132),.113,.061);
    lantern(m,p,.994,true,navy);
    lights.push(shift(p,0,.244));
   }
  }
  stairs(m,r,[0,y-.047,3.014],3.081,.286,y+.099,7);
 }else{
  bridge(m,r,y);
  for(const s of both)for(let j=0;j<5;j++){
   const p=[s*(1.527+j*.498),.114,3.509+j*.37];
   crag(m,r,p,.899,.833,.496,r.pick(chalk));
   if(j%2===0)rush(m,r,p,.416,14,true);
  }
 }
 for(const s of both){
  if(night){
   cask(m,r,[s*8.599,y+.009,2.166],1.091);
   for(const [x,h,z,k] of [[5.429,0,2.484,.237],[5.917,0,2.532,.236],[5.727,.25,2.506,.213]]){
    parcel(m,[s*x,y+.01+h,z],k,h?'a56930':'e6c891');
   }
  }else{
   pot(m,r,[s*5.159,y+.004,2.394],1.133);
   for(let i=0;i<3;i++)flowers(m,r,[s*(7.597+i*.492),y+.009,2.598],.31,13);
  }
 }
}
function cart(m,r,p,night){
 const P=local(p);
 m.box(P(0,.271),[1.217,.106,.572],oak[1],WOOD);
 for(const s of both){
  for(let j=0;j<2;j++)m.box(P(0,.391+.133*j,s*.25),[1.18,.109,.056],r.pick(oak),WOOD);
  const hub=P(.074,.262,s*.354);
  strut(m,hub,shift(hub,0,0,-s*.131),.119,brass);
  m.ring(hub,.219,.268,gold,METAL,17,'xy');
  m.tube(row(16,t=>ray(hub,.24,t*TAU)),.032,oak[2],WOOD,6);
  for(let i=0;i<8;i++)strut(m,hub,ray(hub,.23,i*TAU/8),.014,oak[1],WOOD);
  strut(m,P(.511,.242,s*.189),P(1.132,.134,s*.213),.026,oak[3],WOOD);
 }
 if(night){
  for(const x of [-.347,.029,.317])parcel(m,P(x,.336),.189);
  parcel(m,P(-.058,.579),.172,scarlet);
 }else{
  for(const x of [-.311,.242])slab(m,r,P(x,.639),.491,.413,.321,r.pick(chalk),0,.037);
  slab(m,r,P(-.117,.81),.537,.399,.18,ivory,0,.034);
 }
}

export function port(art,r,night,y,add,ticks,lights){
 piece(art.solids,art.paint,night?'Ferry Steps · seven courses to the water':'Chalk Hollow · arched spillway',m=>merchantBasins(m,r,night,y,lights));
 piece(art.solids,art.paint,'The guild’s handcarts',m=>{
  cart(m,r,[-2.384,y+.003,2.606],night);
  if(night)cart(m,r,[2.967,y+.003,2.49],true);
 });
 ticks.push(yardCat(art,[-6.211,y+.02,2.474],-.48,'ada286'));
 if(night){
  const boats=[
   {x:-6.237,z:5.984,phase:1.291,size:1.123,heading:.137,run:.691,goods:'catch',deck:m=>nets(m,r)},
   {x:-.171,z:7.366,phase:3.231,size:1.224,heading:-.105,run:1.192},
   {x:6.527,z:5.576,phase:6.104,size:1.069,heading:.208,run:.773,goods:'pilgrims',deck:pilgrims}
  ];
  for(const [i,spec] of boats.entries()){
   const boat=ferry(art,{...spec,name:['A catch of bream','The last grain barge','Pilgrims’ ferry'][i]});
   ticks.push(boat.tick);
   if(spec.goods==='pilgrims'){
    const parent=boat.root;
    add('The last crossing',[.107,.194,0],.727,.124,'candle','veil',plum,ivory,{parent});
    add('Goodbye to the wharf',[.511,.192,.083],.553,-.17,'wave','youth',scarlet,'e6a317',{parent});
    add('A taper in the dark',[.898,.193,-.061],.731,-.368,'candle','scarf',pine,'f8bd46',{parent});
   }
  }
  add('Calling to the pilot',[-1.137,y+.021,2.607],1.033,.461,'wave','cap',scarlet,navy);
  add('The last fare',[.786,y+.019,2.682],.94,-.661,'carry','scarf',azure,'edc187');
  add('Lamps for the city',null,.897,0,'candle','scarf',ox,ivory,{route:[-1.228,1.237,1.264,()=>y+.006],phase:4.108});
  add('A small traveller',[.328,y-.303,3.564],.716,-.278,'wave','youth',pine,'d28131');
  ticks.push(votives(art,[[-2.674,4.643,6,scarlet],[2.711,5.576,5,pine]]));
 }else{
  const path=x=>y+.277*(1-(x/1.981)**2);
  add('Across the spillway',null,.973,0,'carry','scarf',ox,'efbc72',{route:[-1.291,1.414,2.683,path],phase:1.852});
  add('Apprentice on the bridge',[-.793,path(-.793),1.811],.869,.303,'wave','youth',azure,honey);
 }
}
