import {rng,shift,lerp,PI,sin,cos,WOOD,CLOTH,METAL,GLOW,gilt,gold,brass,ivory}
 from '../../shrine/forge.mjs';
import {strut,cord,star,lantern,lily,rush} from '../../shrine/road-craft.mjs';
import {both} from '../../shrine/winter-trim.mjs';
import {villager} from './people.mjs';
import {waxworks} from './court.mjs';
import {piece,pot,parcel,scarlet,azure,pine,plum,honey,ferry,votives,yardCat,candle} from './waterside.mjs';

function garland(m,a,b,depth,n,colors){
 cord(m,a,b,.012,depth,gold,METAL);
 const point=u=>shift(lerp(a,b,u),0,-depth*sin(u*PI));
 for(let j=0;j<n;j++){
  const p=point((j+.5)/n),h=j%2?.13:.178;
  const tip=shift(p,0,-h);
  const c=colors[j%colors.length];
  m.tri(point((j+.084)/n),point((j+.916)/n),tip,c,CLOTH);
  strut(m,point((j+.084)/n),tip,.006,gold,METAL,4);
  m.oval(tip,[.017,.026,.017],'ffc453',GLOW,5,3);
  if(j%2===0)star(m,shift(p,0,-.061,.012),.036,gilt,4);
 }
}

function reedFair(art,add,ticks){
 const r=rng(7742);
 add('Balalaika at the Crooked Door',[-5.128,.635,1.979],1.118,.682,'music','cap',scarlet,'244771');
 add('The singer in blue',[-4.377,.625,1.839],1.002,-.648,'talk','veil',azure,ivory);
 add('The orchard keeper',[4.833,.627,2.073],1.141,-.769,'trade','scarf',pine,ivory);
 add('Barter for the voyage',[4.19,.636,2.516],.929,1.582,'carry','youth',honey,scarlet);
 add('The last apples',null,.94,0,'carry','scarf',plum,'d67d32',{route:[-1.304,1.265,1.349,x=>.54+.376*(1-(x/1.72)**2)],phase:1.027});
 const boat=ferry(art,{name:'The blossom boat',x:.399,z:4.953,heading:-.139,size:.896,run:.799,goods:'flowers'});
 ticks.push(boat.tick,yardCat(art,[-2.917,.632,2.182],-.514));
 piece(art.solids,art.paint,'Flowers at the water steps',m=>{
  for(const p of [[-5.217,.621,2.678],[-2.25,.618,2.394],[2.537,.637,1.971],[5.386,.629,2.443]])pot(m,r,p,.892);
  for(const [x,z] of [[-1.382,3.519],[1.327,3.247],[-4.034,5.244],[3.154,5.508],[-7.247,1.473]]){
   for(let j=0;j<9;j++)lily(m,r,[x+r(-.393,.34),.023,z+r(-.283,.174)],r(.091,.161));
  }
  for(const s of both)for(let i=0;i<5;i++)rush(m,r,[s*(1.304+.019*i),.004,2.212+.142*i],r(.249,.62),10);
  garland(m,[-5.644,1.87,2.72],[-5.757,2.51,.94],.216,7,[scarlet,ivory,pine]);
  garland(m,[4.428,2.191,1.126],[5.868,1.867,3.135],.201,7,[honey,pine,scarlet]);
 });
}
function winterFare(art,add,ticks){
 add('Baker at the embers',[-5.38,.729,2.21],1.11,.631,'loaf','cap',scarlet,ivory,{apron:'e4bc81'});
 add('Buying a warm loaf',[-4.802,.723,2.965],.853,-1.785,'talk','scarf',pine,'dcc780');
 add('Keeper of the brass measures',[3.562,.728,1.723],1.151,.494,'trade','fur',plum,'92724c',{hair:'bd9971'});
 add('Walk home with flour',[3.369,.714,2.54],.922,2.64,'carry','scarf',azure,'c02c1a');
 const height=x=>.718+1.231*cos(PI*x/(2*2.759));
 add('The star on the mill bridge',null,1.015,0,'star','fur',scarlet,azure,
  {route:[-2.426,2.514,1.916,height],phase:3.376,hair:'9f8052'});
 add('Following the star',null,.768,0,'candle','scarf',pine,ivory,{route:[-2.46,2.411,2.411,height],phase:1.961});
 ticks.push(yardCat(art,[-3.127,.728,2.987],-.81,'b1a99c'));
 piece(art.solids,art.paint,'Iron runners of the miller’s sleigh',m=>{
  const p=[5.793,.724,2.723];
  for(const s of both){
   const z=.173*s;
   m.tube([shift(p,-.63,.011,z),shift(p,.443,.011,z),shift(p,.677,.091,z),shift(p,.79,.214,z),shift(p,.703,.284,z)],.021,brass,METAL,6);
   for(const a of both)strut(m,shift(p,a*.435,.012,z),shift(p,a*.322,.142,z),.027,scarlet,WOOD);
   strut(m,shift(p,-.507,.223,z),shift(p,.507,.223,z),.029,scarlet,WOOD);
  }
  m.box(shift(p,0,.151),[1.13,.061,.419],'7a4931',WOOD);
  for(let i=-1;i<=1;i++)parcel(m,shift(p,.342*i,.18),.17,i?'dfc286':azure);
  parcel(m,shift(p,.121,.377),.147,ivory);
  lantern(m,shift(p,-.503,.177),.491,true);
  for(const s of both){
   const x=s*2.437;
   garland(m,[x,.917,2.779],[0,2.334,2.779],.277,12,[scarlet,azure,gilt]);
  }
 });
}
function candleFair(art,scene,add,ticks){
 const r=rng(845218);
 waxworks(art,ticks,add,scene.model);
 add('Bearer of the evening light',null,.82,0,'candle','veil',pine,ivory,{route:[-1.167,1.173,-1.217,()=>1.991],phase:.83});
 add('The vestry singer',[1.054,1.99,-1.71],.839,-.566,'candle','cap',scarlet,azure,{hair:'c3a475'});
 for(const [i,boat] of scene.skiffs.entries()){
  add('Ferryman of the Arcade '+(i+1),[0,.108,0],.683,.109,'oar','cap',i?pine:azure,i?scarlet:ivory,{parent:boat});
 }
 add('The Rain Barrel’s host',[-4.101,.803,4.102],.939,.669,'wave','cap',scarlet,azure);
 add('A cup before the court',[-3.418,.805,4.623],.821,-1.054,'trade','scarf',pine,ivory);
 add('Tying the bundles',[-6.301,.805,4.458],.821,.617,'carry','scarf',azure,ivory);
 add('Bottles of saffron',[3.174,.816,4.185],.87,.379,'trade','veil',scarlet,ivory);
 add('A balm for the boatman',[2.436,.806,4.533],.819,.948,'talk','youth',azure,honey);
 add('This year’s votives',[6.534,.81,4.599],.824,-.696,'candle','scarf',pine,scarlet);
 ticks.push(yardCat(art,[-2.049,.814,3.416],-.79,'937665'),votives(art,[[-.793,4.133,6,scarlet],[.851,2.321,5,azure],[1.055,5.343,6,pine]]));
 piece(art.solids,art.paint,'The guilds’ summer feast',m=>{
  for(const s of both){
   garland(m,[s*1.72,1.538,5.221],[s*3.49,2.32,4.782],.319,9,[ivory,s<0?scarlet:pine,honey]);
   for(const x of [1.745,5.897])pot(m,r,[s*x,.799,4.822],.839);
   const p=[s*2.117,.81,2.754];
   m.box(shift(p,0,.123),[.538,.246,.419],azure,WOOD);
   for(let i=-2;i<=2;i++)candle(m,shift(p,i*.095,.248,.041*cos(i)),r(.199,.423));
   for(const x of [3.44,4.169,5.51])pot(m,r,[s*x,1.547,-.766],.778);
  }
 });
}

export function people(art,scene,act){
 const ticks=[],residents=[];
 const add=(name,p,size,angle,task,hat,color,wrap,more)=>{
  const person=villager(art,name,p,{size,angle,task,hat,color,wrap,phase:residents.length*1.317,...more});
  residents.push(person);ticks.push(person.tick);
 };
 if(act===1)reedFair(art,add,ticks);
 else if(act===2)winterFare(art,add,ticks);
 else candleFair(art,scene,add,ticks);
 function tick(time,view,reduce){
  const now=reduce?2.36:time;
  scene.tick(now,view,reduce);
  for(const animate of ticks)animate(now);
 }
 tick(2.36);
 return {...scene,tick,residents};
}
