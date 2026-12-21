import {PI,TAU,sin,shift,tint,blend,rng,
 METAL,GLAZE,WOOD,CLOTH,GLOW,gold,gilt,ivory,brass,ink} from '../../shrine/forge.mjs';
import {strut,ray} from '../../shrine/road-craft.mjs';
import {raised} from './atelier.mjs';
import {cupola,rosette,bell,censer,ogee,jewel,sides,lapis,seaGreen,ruby} from './goldsmith.mjs';
import {vine} from './orchard.mjs';

const silk=['bd1538','382bba','f7aa18'];

// The mill takes power from the lower waterwheel. Each batch turns on
// its own reel. Stopping a vat, from afar or by hand, locks that spindle
// with its painted emblem upright and uncovers the inspection light.
function skein(m,colour,coarse){
 const sections=coarse?12:20;
 for(const z of [-.202,.202]){
  m.ring([0,0,z],.421,.493,gold,METAL,sections,'xy');
  m.ring([0,0,z],.321,.399,colour,CLOTH,sections,'xy');
 }
 for(let i=0;i<sections;i++){
  const a=TAU*i/sections,b=TAU*(i+1)/sections;
  const P=(d,u,z)=>ray([0,0,z],d,u);
  m.quad(P(.462,a,-.201),P(.462,b,-.201),P(.462,b,.201),P(.462,a,.201),i%2?colour:tint(colour,1.26),CLOTH);
  m.quad(P(.429,a,.217),P(.429,b,.217),P(.279,b,.217),P(.279,a,.217),i%2?colour:tint(colour,1.237),CLOTH);
  if(i%2===0)m.tri(P(.443,a,.224),P(.413,b,.224),P(.436,b,.224),ivory,CLOTH);
 }
 for(let i=0;i<6;i++){
  const a=i*PI/3;
  const P=(d,z)=>ray([0,0,z],d,a);
  m.rod(P(.041,.177),P(.431,.177),.037,.057,i===1?gilt:gold,METAL,5,false);
  const c=P(.491,.211);
  m.rod(c,shift(c,0,0,.112),.031,.057,gilt,METAL,6);
 }
 rosette(m,[0,0,.241],.176,colour);
}
export function dye(ctx){
 const {site,make,move,board,root,coarse}=ctx;
 const loft=site('The silk winders',[-.176,0,-6.508]);
 make(loft,'Gabled winding loft',[0,0,0],m=>{
  const r=rng(616);
  for(const s of sides){
   const x=s*2.008;
   m.box([x,2.38,0],[.28,5.411,.434],'642d23',WOOD);
   for(const a of sides)strut(m,[x,2.994,0],[x-.806*s,4.608,a*.192],.097,brass,WOOD,5);
   for(const h of [2.77,3.124,4.213,5.857])m.box([x,h,0],[.372,.094,.502],gold,METAL);
   m.rod([x,5.914,0],[x,6.214,0],.147,.009,gold,METAL,6);
  }
  strut(m,[-1.956,2.512,.147],[1.956,2.512,.147],.102,gilt,METAL,8);
  m.box([0,4.493,0],[4.368,.242,.755],'374363',GLAZE);
  m.box([0,4.422,0],[4.429,.067,.799],gilt,METAL);
  m.box([0,5.186,-.154],[3.942,1.136,.273],lapis,GLAZE);
  for(let i=-1;i<=1;i++){
   const x=1.279*i;
   m.box([x,5.872,0],[1.317,.125,.739],seaGreen,GLAZE);
   m.box([x,5.963,0],[1.317,.057,.816],gold,METAL);
   m.box([x,5.093,.12],[1.134,.136,.146],gold,METAL);
   for(let j=0;j<(coarse?5:12);j++){
    const u=x+r(-.426,.402);
    strut(m,[u,4.315,.096],[u+r(-.154,.154),2.521,.096],.019,r.pick([ivory,silk[i+1]]),CLOTH,4);
   }
   for(const sign of sides)m.box([x+.565*sign,5.209,.241],[.064,1.283,.174],gold,METAL);
  }
  for(const s of sides){
   const a=[0,6.512,0],b=[s*2.043,5.998,0];
   m.panel([[0,5.994,0],b,a],s<0?ruby:seaGreen,GLAZE,.17);
   strut(m,a,b,.065,gold,METAL,5);
   strut(m,shift(a,0,-.17,.142),shift(b,-s*.623,0,.142),.031,gilt,METAL,4);
  }
  rosette(m,[0,6.246,.111],.224,silk[1]);
 });
 for(const [i,id] of board.controls.entries()){
  const x=(i-1)*1.279,colour=silk[i];
  const reel=make(loft,'Skein · '+id,[x,5.222,.309],m=>skein(m,colour,coarse));
  const lamp=make(loft,'Inspection light · '+id,[x,5.222,.653],m=>jewel(m,[0,0,0],.124,.156,'ffd8a4',GLOW));
  move((time,state,clip)=>{
   const k=raised(state,id,clip),angle=time*(i===1?-1.229:.922)+2.345*i;
   reel.rotation.z=angle+k*(Math.round(angle/TAU)*TAU-angle);
   lamp.scale.setScalar(.001+.999*k);
   lamp.visible=k>.008;
  });
 }
 // At the water stair the spun hanks have been hung from individual
 // drying hooks. A different batch is visible from each side of the mill.
 make(root,'Saffron and madder',[0,0,0],m=>{
  for(const [index,id] of ['L9','K10','A5'].entries()){
   const q=board.cell(id);
   const c=silk[index];
   vine(m,[q.x+.35,q.y-.089,q.z+.597],0,q.y*.721,221+index,
    [tint(c,.72),c,tint(c,1.31),blend(c,ivory,.62)],coarse);
  }
 });
}

function arcade(m,coarse){
 for(const [y,w,d,c] of [[.013,8.231,1.227,lapis],[.198,8.321,1.302,gilded],[1.16,8.333,1.044,seaGreen],[1.287,8.471,1.212,gold]]){
  m.box([0,y,0],[w,y===.013?.332:.109,d],c,c===gold||c===gilded?METAL:GLAZE);
 }
 for(let i=0;i<8;i++){
  const x=(i-3.5)*1.123;
  m.lathe([x,0,0],[[.129,.176],[.271,.139],[.388,.074],[.866,.084],[1.032,.137],[1.258,.143]],
   (j,k)=>j===2?k%2?seaGreen:lapis:gilt,GLAZE,6);
  if(i===7)break;
  const p=[x+.561,.694,.236];
  ogee(m,p,1.131,.559,lapis,coarse);
  jewel(m,shift(p,0,.457,.175),.068,.091,ruby);
 }
 for(const s of sides)for(const i of [1,2]){
  const x=s*(i===1?1.686:3.37);
  cupola(m,[x,1.413,0],i===1?.371:.275,i===1?seaGreen:lapis,coarse,{lit:true});
 }
 cupola(m,[0,1.417,0],.597,'074476',coarse,{lit:true});
}
const gilded='edc180';

// Seven bells, in descending pairs. A quarter-turn of the water valves
// strikes the outside voices, and the great outlet answers in the middle.
export function cistern(ctx){
 const {site,make,move,coarse}=ctx;
 const vaults=site('Seven bells of the wells',[0,4.937,-5.892],.078,'Cistern vaults');
 make(vaults,'The ringing chamber',[0,0,0],m=>arcade(m,coarse));
 for(let i=-3;i<=3;i++){
  const id=i<0?'B5':i>0?'L5':'G3',x=i*1.123;
  const voice=make(vaults,'Valve chime · '+i,[x,1.129,.157],m=>bell(m,[0,0,0],.654-.061*Math.abs(i),'ba6e2d',coarse));
  move((time,state,clip)=>{
   const k=raised(state,id,clip);
   voice.rotation.z=.06*sin(1.634*time+i*.93)+(.561*sin(k*TAU*1.43)+.287*sin(time*3.13+i*1.83))*k;
  });
 }
 if(ctx.miniature)return;
 for(const s of sides){
  const id=s<0?'B5':'L5';
  const g=site('Gauge · '+id,[s*8.607,0,3.484],.105);
  make(g,'Fluted bronze downpipe',[0,0,0],m=>{
   m.lathe([0,0,.509],[[-.287,.463],[.558,.428],[.651,.561],[.778,.421],[2.575,.421],[2.659,.534],[2.916,.533]],
    (j,i)=>j===3?i%2?seaGreen:lapis:gold,GLAZE,10);
   m.box([0,1.696,.948],[.192,1.855,.086],ink,GLAZE);
   for(const a of sides)strut(m,[a*.127,.755,.972],[a*.127,2.592,.972],.021,gilt);
   for(let j=0;j<7;j++){
    const x=j%2?.24:.288;
    for(const a of sides)strut(m,[a*.124,j*.255+.94,.963],[a*x,j*.255+.94,.921],.019,gold);
   }
   cupola(m,[0,3.056,.509],.488,'0e6678',coarse,{spire:.72});
   rosette(m,[0,2.883,1.093],.257,ruby);
  });
  const lamp=make(g,'Water mark · '+id,[0,1.342,1.007],m=>censer(m,[0,0,0],.437,coarse));
  move((t,s,clip,sea)=>{
   lamp.position.y=.896+.924*raised(s,id,clip)+.598*sea+.077*sin(2.48*t);
  });
 }
}
