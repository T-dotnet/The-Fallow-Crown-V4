import {PI,TAU,sin,shift,arc,lerp,zero,METAL,WOOD,STONE,CLOTH,GLAZE,LEAF,FOAM,gold,gilt,brass,ivory,ink} from './forge.mjs';
import {slab,arch,local,strut,star,stamp,pillar,lantern,crag,oak} from './road-craft.mjs';
import {both,chalk,dusk,jade,ochre,oxblood,snow,blue,amber,band,aperture,ridge,cupola,plaque,brazier,quay,mount} from './winter-trim.mjs';
import {ridgeBank,copse,cypress,iceRafts} from './winter-wilds.mjs';
import {leaf} from './garden.mjs';

const garden='124e49';
const pool='009d93',plum='772326';
function dispatch(m,p,c=oxblood,k=1){
 stamp(m,p,-.09,k,b=>{
  b.box(zero,[.449,.061,.32],ivory,CLOTH);
  b.box([0,.034,0],[.093,.009,.334],c,CLOTH);
  b.lathe([0,.036,.023],[[0,.079],[.028,.069],[.033,.061]],c,GLAZE,9);
  star(b,[0,.071,.023],.044,gilt,4,'xz');
  for(const s of both){
   const q=[s*.227,.023,0];
   b.rod(shift(q,0,0,-.196),shift(q,0,0,.196),.046,.046,'f4e3b2',CLOTH,9);
   b.rod(shift(q,0,0,-.045),shift(q,0,0,.044),.053,.053,gold,METAL,9);
  }
  for(let i=0;i<5;i++)b.box([-.123,.036,.051-.037*i],[.126,.006,.007],ink,GLAZE);
  b.oval([.127,.041,-.044],[.033,.007,.044],snow,CLOTH,7,3);
 });
}
// Shaded inner cabinets behind the colonnade. Eighteen pigeonholes in
// each wing, the two halves of the record stored on opposite sides.
function cabinet(m,r,p,colour){
 const P=local(p);
 m.box(p,[1.119,1.173,.232],r.pick(oak),WOOD);
 for(let i=0;i<4;i++)m.box(P(0,.334*i-.521,.161),[1.14,.043,.203],brass,METAL);
 for(let i=0;i<7;i++)m.box(P(.178*i-.531,0,.163),[.019,1.071,.201],gold,METAL);
 for(let i=0;i<6;i++)for(let j=0;j<3;j++){
  const q=P((i-2.5)*.178,.341*(j-1),.213);
  m.box(q,[.141,.249,.09],r.pick([colour,colour,oxblood,blue,'80532a']),GLAZE);
  m.box(shift(q,0,.024,.051),[.081,.067,.021],ivory,CLOTH);
  m.box(shift(q,0,-.061,.066),[.047,.034,.027],gilt,METAL);
 }
}
function court(ctx,p,side=0){
 const {r}=ctx,k=side?.782:1,w=4.837*k,depth=1.844*k;
 quay(ctx,p,w,depth);
 const home=ctx.prop(side?'Pay cabinet':'The paymaster’s court',p,side?1.19:1.829,side?2.492:3.691,m=>{
  const n=side?3:5,w=4.662/n;
  m.box([0,.111,0],[4.723,.203,1.829],ivory);
  m.box([0,1.052,-.618],[4.533,1.679,.342],r.pick(chalk));
  m.box([0,1.99,0],[4.778,.24,1.777],r.pick(chalk));
  for(let i=0;i<=n;i++){
   const x=(i-n*.5)*w;
   pillar(m,r,[x,.178,.682],1.348,side?.112:.083,chalk);
   band(m,[x,.409,.682],side?.129:.091,.046);
   if(i===n)continue;
   const q=[x+w*.5,1.383,.757];
   arch(m,r,q,w*.421,w*.541,0,PI,.193,chalk,STONE,11);
   m.ring(shift(q,0,0,.023),w*.41,w*.453,gold,METAL,18,'xy',0,PI);
   const v=[q[0],.256,-.426];
   if(!side)aperture(m,r,v,.528,1.383,amber,jade);
   else if(i!==1)cabinet(m,r,shift(v,0,.724,.129),side<0?'aa2a19':'174960');
   else aperture(m,r,v,.588,1.418,amber,dusk);
   if(side||i%2===0)star(m,shift(q,0,.579,.168),.123,gold,8);
  }
  for(const s of both){
   for(const z of [-.611,.122])pillar(m,r,[s*2.311,.116,z],1.771,.126,chalk);
   const q=[2.318*s,1.082,.041];
   stamp(m,q,s*PI*.5,1,b=>aperture(b,r,[0,-.826,0],.427,1.394,amber,jade));
   lantern(m,[s*2.113,.186,.918],1.201,true,garden);
  }
  m.box([0,2.126,0],[4.968,.083,1.893],gold,METAL);
  m.box([0,2.013,.88],[4.719,.123,.051],garden,GLAZE);
  for(let i=0;i<23;i++){
   m.box([(i-11)*.207,2.011,.922],[.066,.084,.013],gilt,METAL);
   if(i%3===0)star(m,[(i-11)*.207,2.012,.929],.061,gold,4);
  }
  ridge(m,r,[0,2.18,0],5.09,2.04,.516,jade,false);
  if(!side){
   const c=[0,2.31,-.019];
   m.lathe(c,[[0,.891],[.208,.814],[.651,.809],[.726,.924]],(j,i)=>j===1?r.pick(chalk):gold,STONE,14);
   for(let j=0;j<12;j++){
    const a=TAU*j/12;
    stamp(m,arc(c,a,.813,.236),a,1,b=>aperture(b,r,zero,.184,.324,amber,jade));
   }
   band(m,shift(c,0,.632),.897,.084);
   cupola(m,r,shift(c,0,.691),.867,ochre);
   plaque(m,[0,2.091,1.076],.213,garden);
  }else plaque(m,[0,2.134,1.041],.285,side<0?oxblood:blue,8);
 },-.064*side,k);
 for(const s of both)ctx.lamp(home,shift(p,s*2.117*k,.44*k,.998*k),.711*k);
 if(!side)ctx.lamp(home,shift(p,0,.862,.491),1.673);
}
function lilies(ctx,q){
 const m=ctx.base,r=ctx.r;
 // Engraved bronze stars in quiet basins. The rune and the open bridge
 // remain distinct on either side of the waterline in a flood.
 for(let i=0;i<8;i++){
  const a=i*PI/4,p=arc(q,a,.375);
  m.quad(p,arc(q,a-.196,.227),q,arc(q,a+.196,.227),i%2?ivory:gold,METAL);
 }
 m.ring(shift(q,0,.005),.324,.341,gilt,METAL,16);
 for(let j=0;j<6;j++){
  const b=arc(q,j*TAU/6,.438,.013);
  leaf(m,b,shift(b,.041,.018,.052),.018,.917,r.pick(['e4b26c','fff1c6','d56830']));
 }
}
function dateBush(m,r,p,w){
 const rose=['da3e1a','ea2922','da4b2a','ee8064'];
 for(let j=0;j<6;j++){
  const a=j*2.39,q=arc(p,a,w*r(.21,.629),w*r(.088,.411));
  m.oval(q,[.44*w,.368*w,.538*w],(i,j)=>r.pick(['366137','446630','496623','558231','687c46']),LEAF,5,3);
  for(let i=0;i<6;i++){
   const b=arc(q,i*.937,w*.404,w*r(.074,.329));
   leaf(m,q,b,.098*w,r(-1.3,1),r.pick(['5f942a','49924d','936e22']));
   m.tri(b,shift(b,.198*w,.033*w),shift(b,.079*w,.226*w),r.pick(rose),LEAF);
  }
 }
}
function fountain(ctx,p){
 const {r}=ctx;
 const obj=ctx.prop('Star fountain',p,.621,1.478,m=>{
  m.lathe(zero,[[0,.641],[.101,.718],[.241,.729],[.31,.793],[.372,.804]],
   (j,i)=>j===0||j===3?gold:i%2?ivory:garden,STONE,8,PI/8);
  m.ring([0,.385,0],.01,.724,pool,FOAM,8);
  m.lathe(zero,[[.341,.132],[.451,.164],[.627,.083],[.721,.126],[.866,.337],[.938,.36]],
   j=>j===4?gold:j===2?garden:ivory,STONE,10);
  m.ring([0,.961,0],.01,.326,pool,FOAM,10);
  for(let i=0;i<8;i++){
   const a=TAU*i/8;
   m.tube(Array.from({length:9},(_,j)=>arc(zero,a,.241*j/8,.928+2.13*(j/8)*(1-j/8))),.024,'a8eef8',FOAM,4);
   m.tube(Array.from({length:8},(_,j)=>arc(zero,a,.31+.312*j/7,.946-.572*(j/7)**2)),.022,'a8eef8',FOAM,4);
  }
 });
}
export function letter(ctx){
 const {base:m,r,board}=ctx;
 court(ctx,[0,2.009,-6.637]);
 for(const s of both){
  court(ctx,[s*4.841,1.231,-5.412],s);
  const target=s<0?'C3':'M3',q=shift(board.point(target),.338*s,0,-.286);
  m.box(shift(q,0,.114),[.324,.216,.281],garden,GLAZE);
  m.box(shift(q,0,.229),[.372,.049,.309],gold,METAL);
  const paper=mount(ctx,ctx.art.solids,'A dispatch from Vesna',shift(q,0,.294),b=>dispatch(b,zero,s<0?oxblood:blue,.747));
  ctx.animate((t,v,reduce,state)=>{paper.visible=!state?.papers?.includes(target)});
  for(const [x,z,h] of [[7.483,-3.62,3.8],[8.014,-2.16,2.159],[7.517,2.668,2.76],[6.68,3.39,1.883],[5.501,4.717,1.221]]){
   const p=[s*x,.386,z];
   crag(m,r,p,1.25,1.231,.821,r.pick(chalk),true);
   dateBush(m,r,shift(p,0,0,.218),.577);
   ctx.prop('Italian cypress',p,h*.13,h,b=>cypress(b,r,zero,h));
  }
  for(let j=0;j<5;j++){
   const p=[s*(1.843+j*.64),.401,5.336-.068*j];
   slab(m,r,p,.66,.813,.593,r.pick(chalk));
   dateBush(m,r,p,.468);
  }
  fountain(ctx,[s*7.921,.351,-.223]);
  const p=[s*7.921,.329,-.223];
  quay(ctx,p,1.651,1.624);
 }
 const poolStars=mount(ctx,ctx.art.actors,'Star pool mosaic',zero,b=>{
  for(const t of board.field)if(t.kind==='~')lilies({...ctx,base:b},board.point(t.id));
 });
 ctx.animate(()=>{poolStars.position.y=ctx.art.u.sea.value});
}

// The toll rope still trails from an arrow embedded in the upper frame.
// Each bell hangs on its own pivot with a separate counter-swinging tongue.
function watchtower(ctx,p,s){
 const {r}=ctx;
 quay(ctx,p,2.411,1.76);
 const dark='203041';
 const tower=ctx.prop('Western bell post',p,1.122,3.669,m=>{
  const c=[0,1.925,.644];
  m.box([0,.486,0],[1.936,1.196,1.484],dark);
  for(let j=0;j<4;j++)m.box([0,.126+j*.287,.736],[1.896,.259,.033],r.pick(dusk));
  for(const a of both){
   for(const z of [-.571,.568]){
    const x=a*.726;
    m.box([x,.624,z],[.276,1.32,.293],r.pick(dusk));
    strut(m,[x,.032,z+.128],[x,1.187,z+.128],.036,gold,METAL);
    pillar(m,r,[x,1.116,z],.991,.146,dusk);
    band(m,[x,1.467,z],.146,.05,gilt);
   }
   aperture(m,r,[a*.364,.16,.799],.274,.661,amber,dusk);
   strut(m,[a*1.013,.111,.803],[a*1.013,1.174,.803],.039,brass,METAL);
   m.box([a*.877,2.331,0],[.246,.57,1.427],dark);
  }
  for(const y of [1.046,2.672]){
   m.box([0,y,0],[2.256,.191,1.828],r.pick(dusk));
   m.box([0,y+.112,0],[2.334,.041,1.879],gold,METAL);
   m.box([0,y+.148,0],[2.307,.072,1.851],snow);
   for(let j=-5;j<=5;j++)m.box([j*.198,y,.933],[.064,.079,.041],gilt,METAL);
  }
  for(const z of [-.601,.748]){
   const q=[0,2.023,z];
   arch(m,r,q,.618,.816,0,PI,.169,dusk,STONE,15);
   m.ring(shift(q,0,0,.026),.596,.663,gold,METAL,25,'xy',0,PI);
  }
  cupola(m,r,[0,2.697,0],.868,['172131','3c3841','352c25','202936']);
  strut(m,[-.694,2.447,.214],[.718,2.447,.214],.084,oak[2],WOOD,8);
  if(s>0){
   const q=[-.579,2.456,.277],hit=shift(q,-.171,.116,.661);
   strut(m,q,hit,.016,'461d11',WOOD,5);
   for(const j of both)m.tri(shift(hit,j*.061,-.026),shift(hit,0,-.045,-.166),hit,oxblood,CLOTH);
   m.tube([q,[-.412,2.224,.307],[-.508,1.923,.388],[-.417,1.759,.431]],[.031,.028,.022,.011],ivory,CLOTH,5);
  }
 });
 const bell=mount(ctx,tower,'Warning bell',[0,2.427,.189],m=>{
  const profile=[[0,.072],[-.119,.081],[-.184,.224],[-.288,.265],[-.612,.344],[-.71,.441],[-.781,.456]];
  m.lathe(zero,profile,(j,i)=>j%2?i%2?'bc6d22':'cc8529':gold,METAL,16,0,.33,null,false);
  for(const [h,w] of [[-.19,.236],[-.612,.358],[-.783,.462]])band(m,[0,h,0],w,.041,gilt,16);
  plaque(m,[0,-.452,.319],.112,blue,8);
  m.ring([0,-.782,0],.117,.434,'57331b',METAL,16);
 });
 const tongue=mount(ctx,bell,'Clapper',zero,m=>{
  strut(m,zero,[0,-.831,0],.027,brass);
  m.oval([0,-.83,0],[.078,.103,.08],gold,METAL,8,4);
 });
 ctx.animate(t=>{bell.rotation.z=s*.087*sin(t*1.439);tongue.rotation.z=-s*.12*sin(t*1.439+.23)});
 for(const a of both)ctx.lamp(tower,shift(p,a*.358,.559,.794),.651);
}
function tollBridge(ctx,a,b){
 const {r}=ctx,p=lerp(a,b,.5);
 const bridge=ctx.prop('The bell rope',p,.846,2.671,m=>{
  const f=(t,y,z)=>[(b[0]-a[0])*(t-.5),(b[1]-a[1])*(t-.5)+y,z];
  const F=(t,y,z)=>f(t,y-.233*sin(PI*t),z);
  for(let j=0;j<32;j++){
   const u=j/32,v=(j+.976)/32;
   m.quad(F(u,.533,-.251),F(v,.533,-.251),F(v,.533,.25),F(u,.533,.25),r.pick(oak),WOOD);
  }
  for(const s of both){
   const z=.287*s;
   const path=(h,d)=>Array.from({length:25},(_,j)=>f(j/24,h-d*sin(PI*j/24),z));
   m.tube(path(.531,.237),.049,gold,METAL,5);
   m.tube(path(.79,.241),.025,gilt,METAL,4);
   m.tube(path(1.944,1.138),.033,'d9a95c',WOOD,5);
   m.tube(path(1.888,1.132),.012,gilt,METAL,4);
   for(let j=1;j<24;j++){
    const u=j/24;
    strut(m,F(u,.492,z),f(u,1.945-1.144*sin(u*PI),z),j%3?.013:.027,j%2?'a45826':gold,METAL,4);
   }
  }
  for(const u of [.261,.5,.756])lantern(m,F(u,.526,.282),.539,true,plum);
 });
 return bridge;
}
export function rope(ctx){
 const {base:m,r,board}=ctx;
 const a=[-3.113,2.016,-6.684],b=[3.746,2.776,-6.684];
 watchtower(ctx,a,-1);watchtower(ctx,b,1);
 tollBridge(ctx,a,b);
 for(const s of both){
  for(const [x,z,h] of [[5.693,-6.842,4.466],[7.791,-5.43,3.523],[8.72,-2.523,2.766]]){
   ridgeBank(ctx,x*s,z,h,1.423);
  }
  copse(ctx,s*8.789,1.342,2.466,4);
  copse(ctx,s*6.156,4.623,1.943,4);
  const p=[s*2.612,.413,5.641];
  quay(ctx,p,.751,.619);
  const bowl=ctx.prop('Braziers on the low road',p,.304,1.04,b=>brazier(b,r,zero,.914));
  ctx.lamp(bowl,shift(p,0,.679),.862,null,true);
 }
 const q=shift(board.point(board.goal),.336,0,-.296);
 m.box(shift(q,0,.148),[.392,.263,.261],oak[2],WOOD);
 m.box(shift(q,0,.279),[.41,.039,.282],gold,METAL);
 const book=mount(ctx,ctx.art.solids,'Toll record',shift(q,0,.326),b=>dispatch(b,zero,plum,.713));
 ctx.animate((t,v,reduce,state)=>{book.visible=state?.result!=='win'});
 iceRafts(ctx,57);
}
