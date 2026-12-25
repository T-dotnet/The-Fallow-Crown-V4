import {PI,TAU,sin,cos,shift,arc,lerp,zero,tint,blend,METAL,GLOW,WOOD,STONE,CLOTH,GLAZE,LEAF,gold,gilt,brass,ivory,ink} from './forge.mjs';
import {slab,arch,strut,star,stamp,cord,pillar,lantern,pennon,crag,oak,lily} from './road-craft.mjs';
import {both,chalk,rime,dusk,marine,ochre,oxblood,blue,amber,hoop,band,aperture,ridge,plaque,quay,mount} from './winter-trim.mjs';
import {ridgeBank} from './winter-wilds.mjs';
import {leaf} from './garden.mjs';

const bark=['251818','412125','502520','35151a','462014'];
const golds=['e96a0d','f0900d','ea3813','ff9c12','e24008'];
const leaves=['771e19','a92c12','822212','bd3f14','79201c','dc6926','bc2a12','a6331a','bd5318'];
const blush=['ea8978','f8ecd5','fce5cc','f8d7b6','f0a89f','bf746f','efa18a'];
const shoots=['7a8a32','849b3e','679453','b3ad69','5a702a','5a7c44'];
const seed='844628';

function fruit(m,r,p,w){
 const color=r.pick(golds);
 const rows=m.lathe(p,[[-.84,.426],[-.47,.906],[.219,1],[.706,.745],[.857,.224]].map(([h,s])=>[h*w,w*s]),
  (j,i)=>j<1?tint(color,.66):j>2?blend(color,gilt,.317):i%2?color:tint(color,.95),GLAZE,6,0,.473);
 m.tri(rows[2][4],rows[2][5],rows[3][4],gilt,METAL);
 m.rod(shift(p,0,w*.643),shift(p,.16*w,1.36*w),.126*w,.084*w,r.pick(bark),WOOD,4,false);
 for(let j=0;j<3;j++){
  const a=j*TAU/3,q=shift(p,0,.848*w);
  m.tri(q,arc(q,a,w*.817,-.084*w),arc(q,a+.53,.393*w,.014),r.pick(shoots),LEAF);
 }
}
function bloom(m,r,p,w){
 const a0=r(-1.6,1.6),c=r.pick(blush),eye=shift(p,0,w*.09,.033*w);
 for(let i=0;i<5;i++){
  const a=i*TAU/5+a0;
  const tip=(u,n,y)=>shift(p,w*n*cos(a+u),y*w+.62*n*w*sin(a+u),n*w*sin(a+u)*.88);
  m.quad(eye,tip(-.547,.628,.137),tip(.035,1,.277),tip(.472,.698,.141),i%2?c:tint(c,1.156),LEAF);
 }
 m.tri(shift(eye,-w*.22,w*.14),shift(eye,w*.18,.1*w),shift(eye,0,w*.271,w*.13),gilt,LEAF);
}
// Each cluster has a darker shaded mass, a torn silhouette of individual
// leaves, and either fine almond flowers or hanging persimmons under snow.
function spray(m,r,p,d,spring){
 const wash=spring?blush:leaves,colour=r.pick(wash);
 const rows=m.lathe(p,[[-.41,.421],[-.174,.973],[.181,1],[.372,.607],[.493,.101]].map(([h,k])=>[h*d,d*k,d*k*.87]),
  (j,i)=>j===0?tint(colour,.561):j<3?blend(r.pick(wash),colour,.532):spring?r.pick(blush):blend(r.pick(rime),colour,.274),LEAF,8,.041,0,
  q=>shift(q,d*r(-.171,.113),d*r(-.123,.171),d*r(-.111,.162)));
 for(let j=0;j<(spring?17:28);j++){
  const a=j*2.39,b=arc(p,a,d*r(.532,.964),d*r(-.247,.43));
  const end=arc(b,a,d*r(.361,.744),d*r(-.601,.153));
  leaf(m,b,end,d*r(.082,.149),r(-1,1.24),j%3?r.pick(wash):spring?r.pick(shoots):colour);
  if(j%3===1&&!spring){
   const frost=arc(p,a,d*.276,d*r(.386,.488));
   leaf(m,frost,arc(frost,a,d*r(.421,.938),d*r(-.332,.042)),d*r(.057,.161),r(-1,1.28),r.pick(rime));
  }
  if(spring&&j%3===0)bloom(m,r,end,d*r(.139,.32));
 }
 if(!spring)for(let j=0;j<3;j++){
  const q=rows[1][r.pick([0,2,4,6,7])];
  fruit(m,r,shift(q,.036,-.311*d,.07),d*r(.196,.299));
 }
}
function groveTree(ctx,p,k,spring=false,lush=false,yaw=0){
 const {r,prop,base:m}=ctx;
 crag(m,r,p,k*1.632,k*1.679,p[1]+.478,spring?'605639':'50252c',spring);
 for(let j=0;j<8;j++){
  const q=arc(p,j*.781,k*r(.517,.942),-.113);
  crag(m,r,q,.618*k,.591*k,q[1]+.314,r.pick(ctx.k.edges),spring);
 }
 return prop(spring?'Almond blossom':'Winter persimmons',p,1.33,3.319,b=>{
  const wood=(path,w,n=6)=>b.tube(path,w,r.pick(bark),WOOD,n);
  for(let i=0;i<7;i++){
   const a=i*2.39;
   wood([[.019,.564,.033],arc(zero,a,.316,.101),arc(zero,a+.406,.624,-.02),arc(zero,a+.517,1.035,-.171)],[.148,.109,.089,.009],5);
  }
  const main=[[0,-.103,0],[.012,.447,-.077],[-.144,.948,.092],[.047,1.254,.147],[.34,1.712,.029],[.285,2.139,-.043],[.479,2.748,-.126]];
  const widths=[.338,.244,.233,.189,.174,.107,.041];
  wood(main,widths,10);
  // Long sweeps of warm bark rather than even circumferential bands.
  for(let i=0;i<7;i++)b.tube(main.map((q,j)=>arc(q,i*.889+j*.311,.939*widths[j])),[.051,.032,.029,.017,.041,.016,.005],i%3?r.pick(oak):'ae6534',WOOD,4);
  const number=lush?12:9;
  for(let i=0;i<number;i++){
   const a=i*2.39,y=1.745+i*1.25/number;
   const start=main[2+Math.floor(i*3/number)],reach=(i>number*.81?.784:r(.958,1.57));
   const b0=arc(start,a-.43,reach*.348,r(.154,.511));
   const b1=arc([0,y-.234,0],a+.026,reach*.77);
   const end=arc([0,y,0],a,reach);
   wood([start,b0,b1,end],[.116,.081,.064,.017]);
   strut(b,shift(b0,0,.081),shift(b1,0,.054),.019,'955020',WOOD,4);
   for(let j=0;j<2;j++){
    const q=arc(end,a+(j?1.311:-1.171),r(.09,.439),r(-.154,.284));
    wood([lerp(b0,b1,.611),end,q],[.029,.024,.004],4);
    spray(b,r,q,r(.381,.67),spring);
   }
  }
  if(lush){
   const q=[-.484,1.405,.291];
   strut(b,main[3],q,.041,brass,METAL);
   cord(b,q,shift(q,0,-.338),.016,.031);
   lantern(b,shift(q,0,-.778),.934,true,'8d2113');
  }
 },yaw,k);
}

function press(ctx){
 const {r}=ctx,p=[3.715,2.008,-6.29];
 quay(ctx,p,3.03,1.652);
 const hall=ctx.prop('Palace seal press',p,1.352,2.88,m=>{
  m.box([0,1.087,-.416],[2.537,2.119,.454],r.pick(chalk));
  m.box([0,.851,-.142],[1.407,1.71,.196],oxblood,GLAZE);
  for(const s of both){
   pillar(m,r,[s*1.115,0,.413],1.463,.13,chalk);
   pillar(m,r,[s*.851,0,.414],1.463,.084,dusk);
   aperture(m,r,[s*.976,.346,-.11],.276,.866,amber,dusk);
   lantern(m,[s*1.162,.014,.696],.817,true,blue);
  }
  arch(m,r,[0,1.376,.482],.706,.911,0,PI,.338,chalk,STONE,15);
  arch(m,r,[0,1.376,.501],.674,.714,0,PI,.056,ochre,METAL,15);
  for(const s of both)m.box([s*1.058,1.759,.33],[.543,.668,.296],r.pick(chalk));
  m.box([0,2.133,0],[2.911,.142,1.482],brass,METAL);
  slab(m,r,[0,2.233,0],3.006,1.562,.084,ivory,0,.037);
  ridge(m,r,[0,2.221,0],3.054,1.749,.521);
  for(const s of both){
   m.box([s*.377,.688,.233],[.092,1.37,.097],r.pick(oak),WOOD);
   band(m,[s*.377,.991,.233],.091,.056,gold,8);
  }
  m.box([0,1.36,.231],[1.031,.126,.154],gold,METAL);
  plaque(m,[0,1.769,.052],.333,blue);
  m.box([0,.256,.269],[.977,.511,.609],dusk[0],GLAZE);
  m.box([0,.512,.269],[1.021,.096,.674],gold,METAL);
  m.box([0,.58,.291],[.688,.03,.379],ivory,CLOTH,.177);
  band(m,[0,.584,.311],.224,.064);
 });
 const seal=mount(ctx,hall,'The wax matrix',[0,.632,.314],m=>{
  m.lathe(zero,[[0,.171],[.039,.203],[.11,.178],[.191,.096],[.257,.048],[.832,.047]],
   j=>j===2?'267ebe':gold,METAL,10);
  for(const s of both)strut(m,[0,.294,.015],[s*.265,.339,.014],.018,gilt,METAL);
 });
 ctx.animate((t,v,reduce,state)=>{seal.position.y=state?.foes?.[0]?.hp ? .636 : .987});
 for(const s of both)ctx.lamp(hall,shift(p,s*1.162,.212,.742),.628);
}
export function orchard(ctx){
 const {base:m,r,board}=ctx;
 press(ctx);
 // The oldest tree leans over a black marsh. The orchard is on the other
 // bank. Their two skylines leave a diagonal of clear space to the seal.
 for(const [x,y,z,k,a,main] of [
  [-5.431,.847,-4.878,1.202,.379,true],[-6.998,.348,-2.14,.809,-.261],
  [-2.114,1.122,-5.787,.927,.132],[-.19,.741,-5.192,.692,.219],
  [6.697,.986,-4.917,.993,-.88,true],[8.111,.449,-2.07,.728,-.664],
  [6.699,.347,3.49,.612,.127],[-5.37,.246,4.592,.46,.217]
 ])groveTree(ctx,[x,y,z],k,false,main,a);
 for(const s of both)ridgeBank(ctx,7.452*s,-6.714,2.918,1.461,true,false);
 for(const t of board.field)if(t.kind==='~'){
  for(let i=0;i<2;i++){
   const q=shift(board.point(t.id),r(-.379,.321),.003,r(-.349,.318));
   if(i===1)fruit(m,r,q,r(.049,.096));else lily(m,r,q,r(.071,.192));
  }
 }
 for(const s of both){
  fruit(m,r,shift(board.point(board.goal),.313*s,.061,-.292),.082);
  for(let i=0;i<5;i++){
   const p=[s*(i*.698+3.516),.324-(i%2)*.126,4.846-(i>3?.27:0)];
   crag(m,r,p,.912,.886,.71,r.pick(dusk));
   spray(m,r,shift(p,0,.042),r(.244,.409),false);
  }
  for(const [x,z] of [[2.952,5.208],[6.083,3.349]]){
   const p=[s*x,.317,z];
   quay(ctx,p,.61,.613);
   const pole=ctx.prop('Orchard shrine',p,.224,.799,b=>lantern(b,[0,0,0],1.512,true,oxblood));
   ctx.lamp(pole,shift(p,0,.306),.536);
  }
 }
}

// Straw skeps sit in stone bee boles. The ribs follow the bulge of each
// basket and the beekeeper has set a copper band above each landing board.
export function hive(m,p,k=1,deluxe=false){
 stamp(m,p,0,k,b=>{
  const profile=[[0,.344],[.083,.419],[.197,.396],[.477,.385],[.708,.326],[.872,.224],[.938,.051]];
  b.lathe(zero,profile,(j,i)=>j===0?'5c311e':i%3?'da8a24':'eea537',CLOTH,12);
  for(let i=1;i<profile.length;i++){
   const [y0,d0]=profile[i-1],[y1,d1]=profile[i],n=Math.ceil((y1-y0)/.086);
   for(let j=0;j<n;j++){
    const q=(j+.291)/n,y=y0+(y1-y0)*q,d=d0+(d1-d0)*q;
    b.lathe(zero,[[y,d],[y+.025,d+.021],[y+.046,d-.014]],u=>u===0?'ffdc72':'a05a1b',GLAZE,10);
   }
  }
  band(b,[0,.108,0],.422,.062);
  b.box([0,.172,.434],[.339,.042,.121],brass,METAL);
  b.oval([0,.249,.411],[.108,.061,.023],ink,GLAZE,7,3);
  if(deluxe){
   for(let i=0;i<6;i++)b.tube(profile.map(([h,d])=>arc(zero,(i+.5)*PI/3,d+.021,h)),.021,brass,METAL,5);
   plaque(b,[0,.561,.405],.146,'602817',6);
   b.rod([0,.891,0],[0,.961,0],.099,.068,gold,METAL,7);
   hoop(b,[0,1.033,0],.112,.034,gilt,11);
  }
 });
}
function apiary(ctx,p,columns=3,k=1){
 const {r}=ctx;
 quay(ctx,p,(columns*1.1+.312)*k,1.23*k);
 const hiveShed=ctx.prop('The bee wall',p,columns*.462,2.52,m=>{
  const span=columns*1.113;
  m.box([0,.937,-.409],[span+.091,1.871,.223],'784322',WOOD);
  for(let i=0;i<=columns;i++){
   const x=(i-columns*.5)*1.113;
   for(const z of [-.314,.421])pillar(m,r,[x,0,z],1.908,.082,chalk);
   if(i===columns)continue;
   for(let j=0;j<2;j++){
    const h=.971*j;
    hive(m,[x+.553,.046+h,.066],.894,i===1&&j===0);
    arch(m,r,[x+.557,h+.651,.479],.451,.516,.488,PI-.488,.142,ochre,METAL,9);
   }
  }
  for(const h of [.944,1.903]){
   m.box([0,h,0],[span+.401,.097,1.102],r.pick(oak),WOOD);
   m.box([0,h,.571],[span+.457,.048,.057],gold,METAL);
  }
  ridge(m,r,[0,1.996,0],span+.625,1.364,.468,marine,false);
  for(const s of both)lantern(m,[s*span*.51,.972,.541],.756,true,'227b6e');
 },0,k);
 for(const s of both)ctx.lamp(hiveShed,shift(p,s*columns*.56*k,1.139*k,.609*k),.409*k);
}
function queenSkep(ctx,p){
 const {r}=ctx;
 quay(ctx,p,2.539,1.906);
 const obj=ctx.prop('Queen skep',p,1.129,3.588,m=>{
  m.lathe(zero,[[0,1.114],[.12,1.224],[.35,1.084]],j=>j?ivory:gold,METAL,8,PI/8);
  hive(m,[0,.329,.059],2.386,true);
  for(const s of both){
   const q=[s*.958,.239,.498];
   lantern(m,q,1.299,true,blue);
   const pole=[s*1.313,.201,-.287];
   pennon(m,r,pole,2.346,.121*s,'44724d');
   strut(m,[s*.781,1.916,-.664],[s*1.494,2.482,-.348],.037,gold,METAL);
  }
  // Two sets of almond-white wings, each with a raised vein of gold.
  for(const s of both)for(const j of [0,1]){
   const y=2.274-j*.294;
   const path=[[s*.124,y,-.294],[s*.748,y+.593,-.234],[s*1.291,y+.793-j*.48,-.348],
    [s*1.428,y+.684-j*.416,-.428],[s*1.226,y+.383-j*.39,-.478],[s*.623,y+.109,-.461]];
   m.fan(path,j?'db9955':ivory,GLAZE);
   m.tube([...path,path[0]],.032,gold,METAL,4);
   strut(m,path[0],path[3],.019,brass,METAL,4);
  }
  star(m,[0,2.829,.118],.261,gilt,8);
 });
 for(const s of both)ctx.lamp(obj,shift(p,s*.958,.563,.598),.726);
}
function bees(ctx,tile){
 const q=ctx.board.point(tile),p=shift(q,.306,0,-.276);
 const skep=mount(ctx,ctx.art.solids,'Rescue hive',p,m=>hive(m,zero,.534,true));
 const swirl=mount(ctx,skep,'Returning workers',[0,.249,0],m=>{
  for(let j=0;j<16;j++){
   const a=j*2.39,b=arc(zero,a,.339+.171*cos(j),.283+.246*sin(j*.611));
   m.oval(b,[.021,.021,.041],j%3?gilt:amber,GLOW,4,2);
   for(const s of both)m.tri(b,shift(b,s*.048,.041),shift(b,0,.002,-.031),ivory,LEAF);
  }
 });
 ctx.animate((t,v,reduce,state)=>{
  skep.visible=!state?.hives?.includes(tile);
  swirl.rotation.y=t*1.26;
  swirl.position.y=.342+.066*sin(t*3.67);
 });
}
export function honey(ctx){
 const {board,base:m,r}=ctx;
 queenSkep(ctx,[-.536,1.243,-5.631]);
 for(const s of both){
  apiary(ctx,[s*6.159,.992,-4.476],3,.953);
  apiary(ctx,[s*7.921,.39,-1.153],2,.696);
  for(const [x,y,z,k,a,main] of [
   [3.331,.987,-6.329,1.159,.247,true],[7.141,.51,-5.207,.867,.381],
   [7.466,.571,1.337,.681,-.419],[5.886,.437,3.913,.586,.071]
  ])groveTree(ctx,[s*x,y,z],k,true,main,s*a);
  const end=[s*2.987,.259,4.981];
  crag(m,r,end,1.029,1.41,.627,'72643f',true);
  hive(m,end,.424,true);
 }
 for(const tile of board.goals)bees(ctx,tile);
 for(const cell of board.field)if(cell.kind==='~')lily(m,r,shift(board.point(cell.id),.242,.026,-.161),.168);
}
