// Openings, gables, trestles and cranes rise from the quarry benches.
import {Forge,TAU,PI,sin,cos,min,rng,shift,add,lerp,tint,brass,gold,gilt,METAL,GLOW,GLAZE,WOOD,CLOTH,
 LEAF,zero,arc,spin} from './forge.mjs';
import {local,slab,strut} from './road-craft.mjs';
import {sides,forge,CHALK,ENAMEL,bone,dust,pewter,teal,radial,star,jewel,stud} from './foreshore-quarry-craft.mjs';
import {archer} from './foreshore-quarry-watch.mjs';
import {rail,bluff,lantern,trestle} from './foreshore-quarry-walk.mjs';

const red='9d2318',blue='154566',timber='643c24',oak='8f5b39';
const lights=['ffab46','eb933a','ffca74','ff9c28','fec77a','db8336'];
const rock=['9a9293','cbc4bd','aca59d','cac2bb','c5b2a1','afa9ae'];
const masonry=['dbcbaf','f7e9d8','e9d5bc','d6c6b7','e6d3bf','d5b9a2','c8c0bb'];
const roofs=['266c79','346274','7f3423','0f5a66','993426','344657'];
const coat=['482f34','254256','662716','b49874','77423a','464247','675241'];
const timberTint=['482e24','6d4630','7b402b','9e6030','915232'];
const chalice='142339';

// An arched window is a recess, a sunlit sill and two bright panes. These
// are the countless lamps Petar's neighbours lit at the first toll.
function window(m,p,w,h,lit=true,gate=false){
 const v=local(p),o=v(0,h),a=w*.5;
 const light=lights[Math.round(114*h+253*w)%lights.length];
 const points=(d,r,z)=>[v(-r,d,z),...Array.from({length:7},(_,i)=>radial(o,PI*(i/6-.5),r,z)),v(r,d,z)];
 m.fan(points(0,a,0),gate?chalice:timber,WOOD);
 m.fan(points(.03,a*.756,.014),lit?light:chalice,lit?GLOW:GLAZE);
 m.tube(points(0,a,.023),w*.069,gate?gold:'996137',METAL,4);
 if(!gate){
  m.box(v(0,.033,.024),[w*1.22,.034,.079],dust,CHALK);
  if(lit){
   strut(m,v(0,.011,.029),v(0,h+a,.029),.013,brass,METAL,4);
   strut(m,v(-a,h*.839,.03),v(a,h*.839,.03),.009,brass,METAL,4);
  }
 }
}
function cross(m,p,w){
 const v=local(p);
 strut(m,v(0,0),v(0,w*1.17),.016,gold,METAL,5);
 strut(m,v(-.336*w,.708*w),v(.336*w,.708*w),.015,gilt,METAL,5);
 jewel(m,v(0,w*.71,.024),.023,.041,gilt);
}
function cupola(m,r,p,w,h,precious=true){
 const n=14;
 const profile=[[0,1.08],[.084,1.219],[.214,1.11],[.416,.998],[.712,.7],[.914,.27],[.998,.064]];
 const shape=profile.map(([u,f])=>[u*h,f*w]);
 m.lathe(p,shape,(j,i)=>j<2?j?gold:brass:precious?i%2?'c18833':'eba93c':i%2?'8d221a':'bc431e',METAL,n,0,.254);
 for(let i=0;i<7;i++){
  const a=TAU*i/7;
  m.tube(shape.map(([y,x])=>arc(p,a,x+.011,y)),.012,gilt,METAL,4);
 }
 m.oval(shift(p,0,h),[.044,.051,.041],gilt,METAL,6,3);
 cross(m,shift(p,0,h),min(.32,h*.491));
}
function watch(m,r,p,w,h,gilded){
 const v=local(p);
 m.lathe(p,[[0,w],[.078,w*1.077],[.238,w],[h*.83,w],[h*.851,w*1.143],[h*.902,w*1.097],[h,w]],
  (j,i)=>j===4?'b9a68c':r.pick(masonry),CHALK,10,PI/10);
 for(let i=0;i<5;i++){
  const a=-TAU*i/10+.2*TAU;
  const c=new Forge();window(c,zero,.417*w,.376*h,i%3===0);
  m.stamp(c,arc(p,a,w*.956,h*.347),a);
 }
 m.lathe(v(0,h-.049),[[0,w*1.063],[.056,w*1.165]],gold,METAL,10);
 cupola(m,r,v(0,h),w,h*.446,gilded);
}
function roof(m,r,p,w,d,c){
 const H=w*.58;
 const v=local(p);
 for(const s of sides){
  const pt=(t,z,y=0)=>v(w*t*s,H*(1-t)+y,d*z);
  m.quad(pt(0,-1),pt(1,-1),pt(1,1),pt(0,1),c,ENAMEL);
  for(let i=0;i<=7;i++){
   const z=(i/7-.5)*2;
   strut(m,pt(0,z,.019),pt(1,z,.021),i===7?.027:.014,i%3?timber:brass,WOOD,4);
  }
  strut(m,pt(1,-1),pt(1,1),.036,oak,WOOD,4);
  strut(m,pt(1,1),pt(0,1),.026,gold,METAL,4);
 }
 strut(m,v(0,H,-d),v(0,H,d),.043,timber,WOOD,4);
}
function hall(m,r,p,w=1.42,d=1.053,h=1.21,c=teal,style=0){
 const v=local(p);
 m.box(v(0,h*.5),[w,h,d],r.pick(masonry),CHALK);
 m.box(v(0,.062),[w+.083,.132,d+.094],r.pick(rock),CHALK);
 m.box(v(0,h-.114),[w+.034,.037,d+.037],brass,METAL);
 const gable=r.pick(masonry);
 for(const a of sides)m.tri(v(-w*.5,h,d*.5*a),v(0,h+w*.291+.066,d*.5*a),v(w*.5,h,d*.5*a),gable,CHALK);
 roof(m,r,v(0,h+.062),w*.603,d*.592,c);
 for(const s of sides){
  m.box(v(s*.458*w,h*.5,d*.5),[.064,h,.066],timber,WOOD);
  if(style!==2){
   const b=new Forge();window(b,zero,min(.184,d*.24),h*.431,s===1);
   m.stamp(b,v(s*(w*.5+.013),h*.237),s*PI/2);
  }
 }
 if(style===1){
  m.box(v(.083*w,.549*h,.5*d),[w*.631,h*.899,.035],timber,WOOD);
  window(m,v(0,.107,.5*d+.023),w*.393,.448*h,true,true);
  m.box(v(0,.122,.5*d+.099),[w*.587,.133,.227],rock[1],CHALK);
 }else{
  const n=w>1.3?3:2;
  for(let i=0;i<n;i++){
   const x=(i-(n-1)*.5)*.775*w/n;
   window(m,v(x,.247*h,d*.5+.01),min(.237,w*.574/n),h*.361,r()>.163);
  }
 }
 if(style===2){
  m.box(v(0,h-.04,d*.694),[w*1.09,.098,d*.48],oak,WOOD);
  for(const s of sides)strut(m,v(s*w*.456,.04,d*.87),v(s*w*.456,h,d*.87),.038,timber,WOOD,4);
 }
 jewel(m,v(0,h+.109,.5*d+.039),w*.042,w*.062,gold);
}
function home(m,r,p,yaw=0,k=1,style=0){
 const b=new Forge();
 hall(b,r,zero,r(1.05,1.53),r(.92,1.114),r(.922,1.199),r.pick(roofs),style);
 m.stamp(b,p,yaw,k);
}
function pennant(m,p,w,h,c=red){
 const v=local(p);
 const edge=(x,t)=>v(w*x,-t*(h-.358*h*(.5-Math.abs(x))),.076*sin(4*x+t*2)+.052*t);
 for(let i=0;i<6;i++)for(let j=0;j<4;j++){
  const a=i/6-.5,b=a+.16667,u=j/4,l=u+.25;
  m.quad(edge(a,u),edge(b,u),edge(b,l),edge(a,l),i===0||i===5?tint(c,.712):c,CLOTH);
 }
 for(const s of sides){
  strut(m,edge(s*.5,.014),edge(s*.5,.996),.026,gold,METAL,4);
  strut(m,edge(s*.5,.995),edge(0,.994),.023,gold,METAL,4);
 }
 strut(m,v(0,-h*.196,.131),v(0,-h*.716,.168),.022,gilt,METAL,5);
 strut(m,v(-w*.242,-h*.364,.173),v(w*.242,-h*.364,.173),.018,gilt,METAL,4);
 star(m,v(0,-h*.367,.184),w*.159,gold,gilt,4);
 strut(m,v(-w*.636,0,.026),v(w*.636,0,.026),.029,brass,METAL,5);
}
// The miniature residents and quarry tools on the benches give the high
// wheel a scale separate from the five playable figures in the foreground.
function worker(m,r,p,h=.303){
 const c=r.pick(coat),v=(x,y,z=0)=>shift(p,x*h,y*h,z*h);
 const w=h*.094;
 for(const s of sides)m.rod(v(.094*s,0),v(.063*s,.451),w*.437,w*.604,chalice,WOOD,5);
 m.lathe(p,[[h*.251,w*1.726],[h*.61,w*1.24],[h*.755,w*1.93],[h*.809,w*.89]],c,CLOTH,6);
 m.oval(v(0,.901),[w*.89,w*1.19,w*.958],'c18c63',CHALK,6,3);
 m.oval(v(0,.958,-.009),[w*.976,w*.827,w*1.064],r.pick(timberTint),WOOD,6,3);
 for(const s of sides)m.rod(v(.134*s,.741),v(.184*s,.446,.09),w*.452,w*.282,c,CLOTH,4,false);
}
function crate(m,r,p,w){
 const u=(x,y,z)=>shift(p,x*w,y*w,z*w);
 m.box(u(0,.44,0),[w,.872*w,.931*w],r.pick(timberTint),WOOD);
 for(const s of sides){
  m.box(u(0,.176,.454*s),[1.077*w,w*.123,w*.102],brass,METAL);
  m.box(u(0,.766,.454*s),[1.077*w,w*.123,w*.102],oak,WOOD);
  strut(m,u(-.452,.109,.514*s),u(.437,.768,.514*s),w*.082,'bd8043',WOOD,4);
  strut(m,u(.46*s,.02,.499),u(.46*s,.882,.499),w*.093,timber,WOOD,4);
 }
}
function terraceLoot(m,r,p,w,n=3){
 for(let i=0;i<n;i++)crate(m,r,shift(p,i*w*1.081,0,.108*sin(i*1.621)),w);
 if(n>=2)crate(m,r,shift(p,w*.847,w*.87,.048),w*.783);
}
function crane(m,r,p,h=1){
 const v=(x,y,z=0)=>shift(p,x*h,y*h,z*h);
 m.box(v(0,.073),[.534*h,.146*h,.397*h],timber,WOOD);
 strut(m,v(0,.108),v(0,1.032),h*.071,timber,WOOD,4);
 strut(m,v(-.184,.321),v(.854,1.214),h*.067,oak,WOOD,4);
 strut(m,v(.048,.116),v(.44,.872),h*.042,oak,WOOD,4);
 for(const [x,y,z,w] of [[0,.261,.137,.134],[.824,1.179,.092,.073]]){
  m.rod(v(x,y,-z),v(x,y,z),w*h,w*h,timber,WOOD,9);
  stud(m,v(x,y,z),w*h*.495,gold);
 }
 for(const s of sides){
  strut(m,v(.015,.371,.12*s),v(.831,1.246,.073*s),.012,brass,WOOD,4);
  strut(m,v(.831,1.246,.073*s),v(.872,.633,.073*s),.01,timber,WOOD,4);
 }
 m.box(v(.869,.511),[h*.287,h*.194,h*.226],r.pick(masonry),CHALK);
}
function terrace(m,r,p,w,d){
 bluff(m,r,shift(p,0,-.076),w,d,p[1]+.745,10);
 slab(m,r,p,w*.948,d*.953,.231,r.pick(masonry),0,.072,CHALK);
 const n=Math.max(2,Math.round(w/.621));
 for(let i=0;i<n;i++){
  const q=shift(p,((i+.5)/n-.5)*w*.919,r(-.651,-.187),d*.424);
  bluff(m,r,q,r(.756,1.255)*w/n,.425,q[1]+r(.219,.742),6);
 }
}
function gantry(m,r,p,w,h){
 const v=local(p),n=Math.ceil(h/.688);
 for(const side of sides)for(const d of sides)
  strut(m,v(side*w*.5,0,d*.288),v(side*w*.5,h+.157,d*.288),.034,timber,WOOD,4);
 for(let i=0;i<=n;i++){
  const a=i*h/n;
  m.box(v(0,a),[w+.162,.041,.717],r.pick(timberTint),WOOD);
  strut(m,v(-w*.5,a+.114,.288),v(w*.5,a+.114,.288),.014,oak,WOOD,4);
  if(!i)continue;
  const s=i%2?1:-1;
  for(let j=0;j<6;j++){
   const k=j/6;
   m.box(v(w*s*(k-.391),a+(k-1)*h/n),[w*.197,.038,.311],r.pick(timberTint),WOOD);
  }
  strut(m,v(w*-.5*s,a-h/n+.162,.211),v(w*.5*s,a+.162,.211),.017,brass,METAL,5);
  strut(m,v(w*-.5*s,a-h/n,.04),v(w*.5*s,a,.04),.026,timber,WOOD,4);
  if(i%2!==0)worker(m,r,v(-w*.326,a,.144),.237);
 }
}
function stairs(m,a,b,w,n=11){
 const yaw=Math.atan2(b[0]-a[0],b[2]-a[2]);
 const d=Math.hypot(b[0]-a[0],b[2]-a[2]);
 for(let i=0;i<n;i++){
  const p=lerp(a,b,(i+.5)/n);
  m.box(shift(p,0,-.086),[w,.192,d/n+.013],i%2?'f0e2d0':'d7cdba',CHALK,yaw);
 }
 for(const s of sides){
  const u=spin([w*.48*s,.094,0],yaw);
  strut(m,add(a,u),add(b,u),.035,bone,CHALK,4);
 }
}
function church(m,r,p,w){
 const v=(x,y,z=0)=>shift(p,w*x,w*y,w*z);
 m.box(v(0,.623),[w*2.186,w*1.25,w],bone,CHALK);
 m.box(v(0,1.207),[w*2.387,w*.131,w*1.134],red,ENAMEL);
 for(const s of sides)watch(m,r,v(s*.946,.962),w*.272,w*.911,false);
 for(let i=-2;i<=2;i++)window(m,v(.374*i,.054,.521),w*.263,w*.783,false,true);
 watch(m,r,v(0,1.113),w*.54,w*1.143,true);
}
function channel(m,r){
 // Braced chalk throat under the head. Nothing projects onto the return
 // span at G4–I4, even when the camera drops to the height of the wire.
 m.lathe([-.794,0,1.481],[[-.61,1.867,1.344],[.675,1.812,1.294],[1.414,1.731,1.341],
  [2.216,1.437,1.187],[3.104,1.311,1.328],[3.782,1.136,1.204]],
  (j,i)=>r.pick(rock),CHALK,17,.133);
 // The axle continues into the living rock. Its seven keys are exposed
 // when the map cuts back the statue on a reverse orbit.
 const neck=[-.794,3.776,1.481];
 m.lathe(neck,[[-.227,1.146],[-.068,1.177],[.025,1.081],[.06,1.048]],brass,METAL,28);
 m.ring(shift(neck,0,.065),.156,1.013,blue,ENAMEL,28);
 m.ring(shift(neck,0,.07),.898,.957,gold,METAL,28);
 for(let i=0;i<7;i++){
  const a=i*TAU/7;
  strut(m,arc(neck,a,.34,.086),arc(neck,a,.839,.086),.049,gold,METAL,4);
  m.rod(arc(neck,a,.81,.07),arc(neck,a,.81,.148),.067,.053,gilt,METAL,6);
 }
 m.lathe(neck,[[.048,.437],[.094,.446],[.151,.317],[.188,.286]],gold,METAL,14);
 for(const s of sides){
  const v=(x,y,z)=>[x*s,y,z];
  for(let i=0;i<5;i++){
   const p=v(2.62+1.273*i,r(1.663,2.733),r(-2.586,-1.582));
   terrace(m,r,p,1.936,3.713);
   bluff(m,r,shift(p,0,r(.32,1.692),.542),1.42,1.206,3.243,7);
  }
  // Buried radial gates between the old cuts.
  for(let i=0;i<5;i++){
   const x=(i+.294)*.646,top=1.763-.063*i;
   m.rod(v(x,-.353,1.059),v(x,top,1.059),.17,.128,pewter,METAL,8);
   m.rod(v(x,top-.308,1.059),v(x,top-.224,1.059),.174,.183,gold,METAL,8);
  }
 }
 for(const x of [-2.349,-1.287,-.257,.789]){
  const h=r(1.425,1.996);
  bluff(m,r,[x,h,2.716],1.137,1.252,h+.451);
 }
}
function cuttingFloor(m,r){
 // Small scaffolds stop short of the cheek and the drop of blue glass.
 terrace(m,r,[-3.143,2.244,2.287],3.756,2.276);
 terrace(m,r,[-4.091,3.224,1.552],2.922,1.927);
 terrace(m,r,[-5.765,3.84,.546],2.087,1.992);
 gantry(m,r,[-2.534,2.262,2.831],.516,2.967);
 gantry(m,r,[-3.187,2.262,2.964],.598,2.083);
 crane(m,r,[-3.845,3.296,2.214],.927);
 home(m,r,[-4.66,3.257,1.513],.249,.727,2);
 for(const [x,z,c] of [[-3.746,2.926,0],[-1.88,2.932,1],[-1.123,2.978,0]]){
  terrace(m,r,[x,2.267,z],1.069,1.176);
  home(m,r,[x,2.311,z],-.086,.542,c);
 }
 rail(m,r,[-4.771,2.251,3.44],[-1.036,2.251,3.44],.193,8);
 for(let i=0;i<10;i++)worker(m,r,[-4.575+i*.368,2.268,3.323],r(.233,.33));
 stairs(m,[-4.952,3.326,2.392],[-3.583,2.283,2.719],.382);
}
function westernCourt(m,r){
 // Dry masonry and new timber work on the lip above the speaking tube.
 terrace(m,r,[-10.614,5.906,-.271],4.398,3.763);
 terrace(m,r,[-9.267,4.478,.138],2.918,2.284);
 terrace(m,r,[-8.673,2.967,1.361],2.038,1.847);
 for(let i=0;i<7;i++){
  const p=[-10.274-i*.395,r(1.562,3.847),r(2.139,2.791)];
  bluff(m,r,p,r(.789,1.261),1.37,p[1]+.58);
 }
 rail(m,r,[-12.497,5.912,1.441],[-8.701,5.912,1.441],.31,7);
 archer(m,[-10.982,5.918,1.182],1.466,true);
 archer(m,[-9.354,5.916,1.075],1.247,false);
 pennant(m,[-11.845,5.872,1.812],.795,2.188,blue);
 stairs(m,[-12.617,3.892,2.193],[-11.06,2.127,3.527],.452);
 lantern(m,[-12.286,5.914,1.187],.374);
 lantern(m,[-8.724,5.914,1.188],.373);
 home(m,r,[-8.388,4.493,.921],.086,.679,1);
 terrace(m,r,[-10.119,2.016,4.269],3.107,1.626);
 terrace(m,r,[-10.38,1.502,5.939],3.241,1.891);
 for(let i=0;i<8;i++){
  const x=-9.593-i*.463,z=6.254+r(.077,2.379),h=r(.937,2.476)+i*.35;
  bluff(m,r,[x,h,z],r(.782,1.587),r(1.17,2.193),h+.77,7);
 }
 stairs(m,[-10.383,2.021,5.083],[-9.437,1.529,5.812],.533,6);
 crane(m,r,[-11.265,2.034,4.084],1.037);
 terraceLoot(m,r,[-10.377,2.031,4.714],.349,4);
 worker(m,r,[-9.971,2.061,4.341],.484);
 rail(m,r,[-11.774,2.021,4.889],[-10.533,2.021,4.889],.223,3);
 lantern(m,[-8.814,2.025,4.937],.597);
 terraceLoot(m,r,[-9.477,1.519,6.226],.419,2);
 worker(m,r,[-9.786,1.535,5.912],.463);
 lantern(m,[-9.031,1.506,5.808],.384);
 // The landing in the foreground stops short of the B10 approach.
 trestle(m,r,[-10.83,1.219,7.743],[-9.417,1.219,10.718],.641);
 crane(m,r,[-9.501,1.234,10.326],1.107);
 for(let i=0;i<3;i++)worker(m,r,[-10.442+.194*i,1.243,8.666+.467*i],r(.317,.433));
 for(let i=0;i<8;i++){
  const h=r(.66,2.169)+.157*i;
  bluff(m,r,[-9.847-.633*i,h,10.496+r(-1.69,1.694)],r(.669,1.88),r(1.14,2.193),h+.39,7);
 }
}
function cypress(m,r,p,h){
 const shape=[[.014,.016],[.249,.134],[.573,.112],[.847,.058],[1,.006]];
 const colors=['385258','1f4542','213f3e','35534c','5a725e','32483a'];
 m.rod(p,shift(p,0,h*.314),.032,.024,timber,WOOD,5);
 m.lathe(shift(p,0,.063),shape.map(([y,w])=>[h*y,w*h]),(j,i)=>r.pick(colors),LEAF,7,.114,.211,
  ([x,y,z])=>[x-.044*y*y,y,z+.016*y]);
}
function upperWard(m,r){
 terrace(m,r,[11.259,5.449,1.262],3.184,2.528);
 terrace(m,r,[12.263,6.374,-.797],4.24,2.41);
 church(m,r,[10.953,5.483,1.004],.947);
 church(m,r,[11.761,6.384,-.706],.802);
 terrace(m,r,[9.534,4.459,1.336],3.19,2.467);
 for(let i=0;i<11;i++){
  const x=8.627+i*.311,h=4.231+.191*i;
  const p=[x,h,.107];
  bluff(m,r,p,.884,1.264,h+.44);
  m.rod(p,shift(p,0,r(.69,1.333)),.106,.013,'223d3a',LEAF,6);
 }
 stairs(m,[9.193,4.487,2.327],[10.649,5.466,2.469],.442);
 const trees=rng(9931);
 for(const x of [9.888,10.177,10.43,11.774,12.129,12.413]){
  cypress(m,trees,[x,5.464,trees(1.256,1.727)],trees(.747,1.218));
 }
 for(const x of [8.641,8.898,9.118,9.421,9.592]){
  cypress(m,trees,[x,4.462,trees(1.322,1.873)],trees(.624,1.131));
 }
 for(let i=0;i<5;i++)worker(m,trees,[10.149+i*.371,5.457,2.004],trees(.25,.328));
 rail(m,trees,[10.783,5.447,2.267],[12.487,5.447,2.267],.166,4);
 lantern(m,[10.748,5.45,2.221],.179);
 // The removed aqueduct's piers remain behind the fingers of the hand.
 for(let i=0;i<6;i++){
  const p=[3.686+i*1.093,0,.758],v=local(p);
  m.box(v(0,1.218),[.234,2.819,.521],r.pick(rock),CHALK);
  m.box(v(.53,2.626),[1.144,.112,.632],bone,CHALK);
  const a=v(.543,2.051,.235);
  const path=k=>Array.from({length:11},(_,i)=>radial(a,PI*(i/10-.5),k));
  m.join(path(.416),path(.536),r.pick(masonry),CHALK,false);
  for(const s of sides)m.box(v(s*.023,2.76,.29),[.036,.224,.056],brass,METAL);
 }
}
function cliffTown(m,r){
 // Water-level quays lead to the quarry lift. The houses are little
 // individual blocks set back from the winding road on the right.
 for(const [x,y,z,w] of [[6.941,2.713,3.816,.654],[8.264,3.239,4.271,.823],
   [9.592,3.926,4.434,.776],[10.831,4.711,4.36,.892],[11.764,4.121,6.125,.718]]){
  terrace(m,r,[x,y,z],w*1.614,2.239);
  home(m,r,[x,y+.033,z],-.122,w,x>10?1:0);
  rail(m,r,[x-.64*w,y,z+.92],[x+.61*w,y,z+.92],.193,3);
  worker(m,r,[x-.437*w,y,z+.761],r(.274,.373));
  lantern(m,[x+.41*w,y,z+.79],.163);
 }
 for(const [x,y,z,w] of [[6.934,3.119,6.317,.651],[7.963,3.312,6.683,.796],
   [9.27,3.605,6.818,.76],[10.683,3.191,7.68,.874],[8.454,3.417,8.368,.733]]){
  terrace(m,r,[x,y,z],1.562,1.819);
  home(m,r,[x,y+.058,z],-.168,w,x>9?2:0);
 }
 stairs(m,[9.786,3.282,7.667],[11.425,4.126,6.921],.513);
 crane(m,r,[10.137,3.208,8.463],.829);
 stairs(m,[7.053,3.128,7.095],[8.405,3.413,8.037],.493,6);
 pennant(m,[8.313,3.424,9.43],.539,1.392);
 terraceLoot(m,r,[9.378,3.616,7.496],.223,3);
 trestle(m,r,[7.678,3.061,7.681],[10.948,3.061,8.874],.476);
 for(let i=0;i<5;i++)worker(m,r,[8.127+.466*i,3.077,7.883+.171*i],r(.239,.336));
 terrace(m,r,[8.306,3.163,9.962],3.418,1.781);
 for(const x of [7.187,8.467,9.62])home(m,r,[x,3.169,9.712],-.116,x===8.467?.761:.641,x<8?1:0);
 rail(m,r,[6.858,3.168,10.681],[9.826,3.168,10.681],.199,8);
 for(let i=0;i<5;i++)worker(m,r,[7.618+i*.374,3.179,10.568],r(.312,.423));
 pennant(m,[7.61,3.126,10.919],.671,1.46);
 pennant(m,[9.614,3.915,5.578],.579,1.19);
 crane(m,r,[6.834,3.202,9.312],1.238);
 gantry(m,r,[6.34,1.024,4.111],.737,1.711);
 trestle(m,r,[4.006,2.264,4.431],[6.909,2.264,4.431],.424);
}
function lowWard(m,r){
 // This lower set of timber landings sits loosely below the chalk steps.
 for(const [x,y,z] of [[6.777,2.61,11.548],[5.902,2.076,12.511],
   [4.991,1.679,13.815],[4.074,1.287,15.148],[3.371,1.186,16.574]]){
  terrace(m,r,[x,y,z],1.768,1.722);
  const last=x<3.6;
  if(!last)home(m,r,[x,y+.033,z],-.288,.563+.051*cos(4.151*x),x>5?1:2);
  else{
   terraceLoot(m,r,[x-.665,y+.031,z],.314,3);
   crane(m,r,[x+.267,y+.031,z-.382],.882);
  }
  if(x>4.5)terraceLoot(m,r,[x+.124,y+.021,z+.494],.209,2);
  if(x>5.6)lantern(m,[x-.693,y,z+.59],.264);
  worker(m,r,[x-.497,y+.066,z+.622],.368);
  if(x>6.1||x>4.2&&x<5.02)pennant(m,[x+.328,y,z+.946],.443,1.07);
 }
 trestle(m,r,[3.817,1.298,15.892],[6.655,1.298,15.892],.513);
 crane(m,r,[4.984,1.314,15.72],.846);
 for(let i=0;i<3;i++)worker(m,r,[4.565+i*.649,1.314,15.816],r(.286,.338));
 trestle(m,r,[6.555,1.298,15.889],[7.354,1.298,11.347],.58);
 stairs(m,[7.355,1.299,11.343],[8.61,3.101,10.642],.371);
 for(let i=0;i<8;i++){
  const x=7.613+.39*i,z=11.898+r(.318,2.426),h=r(.516,1.241)+i*.271;
  bluff(m,r,[x,h,z],r(.542,1.719),r(1.02,1.68),h+.391,7);
 }
 terrace(m,r,[9.093,2.058,12.182],2.491,1.42);
 home(m,r,[9.251,2.08,11.945],-.096,.721,2);
 pennant(m,[8.236,2.052,12.928],.532,1.227);
 crane(m,r,[7.997,2.072,12.05],.628);
 worker(m,r,[8.627,2.072,12.491],.339);
}
export function district(giant,paint){
 const r=rng(84351),groups=[];
 const add=(name,p,make)=>{
  const mesh=forge(giant,paint,name,m=>make(m,r));
  groups.push({mesh,p});
 };
 add('Spillway · the throat',[-.7,2,1.18],channel);
 add('Masons’ floor',[-3.167,3.575,2.944],cuttingFloor);
 add('West · the toll watch',[-9.55,4.62,2.357],westernCourt);
 add('East · the upper chapel',[10.571,5.121,1.924],upperWard);
 add('East · the lamp district',[8.998,4.327,7.157],cliffTown);
 add('East · lower cutting yard',[5.761,2.673,13.243],lowWard);
 for(const [i,g] of groups.entries()){
  if(i===2){g.mesh.position.set(-.231,-.207,0)}
  if(i===3){g.mesh.position.set(.691,.073,-.771)}
  if(i===4){g.mesh.position.set(1.411,-.125,-.31)}
  if(i===5){g.mesh.position.set(2.232,.026,-.42)}
 }
 return groups;
}
