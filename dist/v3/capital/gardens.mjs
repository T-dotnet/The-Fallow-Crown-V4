import {PI,TAU,arc,sin,shift,rng,
 METAL,GLAZE,STONE,WOOD,CLOTH,GLOW,gold,gilt,brass} from '../../shrine/forge.mjs';
import {strut,star,ray} from '../../shrine/road-craft.mjs';
import {raised} from './atelier.mjs';
import {cupola,rosette,censer,ogee,jewel,sides,lapis,seaGreen,ruby} from './goldsmith.mjs';
import {vine} from './orchard.mjs';

const rime=['84bdcc','a1d6dc','9dc6db','b5e9f4','cae8ec','e8f6ee'];

function lanternRose(m,colour,coarse){
 const origin=[0,0,0],n=coarse?32:48;
 m.rod([0,0,-.183],origin,.992,.943,lapis,GLAZE,n);
 m.ring([0,0,.009],.971,1.049,gilt,METAL,n,'xy');
 m.ring([0,0,.026],.814,.861,gold,METAL,n,'xy');
 for(let i=0;i<16;i++){
  const a=TAU*i/16,d=i%2?.664:.854;
  const Q=(u,t=0,z=.064)=>ray(origin,u,a+t,z);
  const pts=[Q(.114,0,.141),Q(.475,-.151),Q(d),Q(.475,.151)];
  const centre=Q(.514,0,.237);
  for(let k=0;k<4;k++){
   m.tri(pts[k],pts[(k+1)%4],centre,k%2?colour:i%2?'77d1d6':'33749f',GLAZE);
   strut(m,pts[k],pts[(k+1)%4],.014,gilt,METAL,4);
  }
  m.quad(Q(.845),Q(.914,-.071),Q(.995),Q(.914,.071),i%2?gilt:'8cc6da',METAL);
  const tip=Q(i%2?1.146:1.381);
  m.tri(Q(.988,-.082),tip,Q(.988,.082),i%2?seaGreen:gilt,METAL);
  m.tri(Q(.988,-.082),tip,Q(1.055,0,.139),i%2?brass:gold,METAL);
 }
 rosette(m,[0,0,.162],.314,ruby);
}

// The two small mirrors feed separate semicircles of the great window.
// At alignment the wheels part, showing the hot glass underneath.
export function glass(ctx){
 const {site,make,move,coarse,root,board}=ctx;
 const g=site('The sun glass',[.296,0,-6.653],[.683,.694,.131]);
 make(g,'Frosted tracery',[0,0,0],m=>{
  for(const s of sides){
   const x=s*1.333;
   m.box([x,2.447,-.399],[.246,5.632,.411],lapis,GLAZE);
   strut(m,[x,4.339,-.366],[0,5.732,-.366],.098,brass,METAL,6);
   m.rod([x,5.221,-.376],[x,6.211,-.376],.211,.022,'95cede',GLAZE,6);
   for(const h of [3.932,5.001,5.296])m.box([x,h,-.384],[.304,.073,.416],gilt,METAL);
  }
  for(const x of [-.756,-.366,0,.387,.741]){
   const y=4.748-.17*Math.abs(x);
   m.lathe([x,0,-.441],[[-.142,.339],[y-.783,.311],[y,.161]],
    (j,i)=>rime[(i+2*j)%6],GLAZE,6);
  }
  m.box([0,4.764,-.369],[2.942,.206,.341],seaGreen,GLAZE);
  m.rod([0,5.706,-.678],[0,5.706,.14],.192,.214,gold,METAL,8);
  m.box([0,5.414,-.501],[2.83,.136,.253],gold,METAL);
  ogee(m,[0,5.421,-.364],2.713,1.658,lapis,coarse);
 });
 const lens=make(g,'Prism · the winter sun',[0,5.751,-.026],m=>lanternRose(m,'96d7de',coarse));
 const flag=make(g,'The gardener’s warning',[0,4.87,.159],m=>{
  m.box([0,0,0],[.948,.054,.064],gold,METAL);
  m.panel([[-.421,0,.003],[.421,0,.003],[.41,-.839,.003],[0,-1.071,.003],[-.41,-.839,.003]],ruby,CLOTH);
  star(m,[0,-.451,.057],.289,gilt,8);
 });
 const light=make(g,'Prism · first thaw',[0,5.751,.271],m=>{
  star(m,[0,0,0],.923,'fad86a',16,'xy',GLOW);
  jewel(m,[0,0,.021],.189,.294,'fff4bf',GLOW);
 });
 move((time,state,clip)=>{
  const left=raised(state,'C4',clip),right=raised(state,'L5',clip),end=raised(state,'H2',clip);
  lens.rotation.z=.137*sin(time*.78)*(1-end)+PI*(left-right)*.32+end*PI*.75;
  flag.scale.y=.047+.124*(left+right)+.705*end;
  flag.rotation.x=-.14+.089*sin(time*2.13);
  light.rotation.z=-lens.rotation.z;
  light.scale.setScalar(.119+.154*(left+right)+.573*end);
 });
 const r=rng(281);
 for(const s of sides){
  const house=site('Glass eaves',[s*4.391,board.cell(s<0?'D2':'K2').y-2.116,-5.482],.043,'Royal orangery');
  house.rotation.y=-s*.251;
  make(house,'The melt line',[0,0,0],m=>{
   const crown='d0e8e1';
   for(let j=0;j<20;j++){
    const x=(j-9.5)*.177;
    m.rod([x,3.717,1.019],[x+r(-.06,.06),r(3.12,3.648),1.054],.072,.002,r.pick(rime),GLAZE,5);
    if(j%2)m.oval([x,3.737,1.015],[.24,.058,.094],crown,STONE,6,3);
   }
   for(const x of [-1.794,1.794]){
    censer(m,[x,2.616,1.049],.561,coarse);
    strut(m,[x,3.219,1.047],[x,3.796,1.047],.022,gold);
   }
  });
 }
 // Last year's crop under the rime on the orange-house steps.
 make(root,'Frozen fruit',[0,0,0],m=>{
  for(const id of ['B5','C8','K8','M5']){
   const q=board.cell(id);
   for(let i=0;i<3;i++){
    const p=shift(q.p,r(-.331,.327),.053,r(-.396,-.253));
    m.oval(p,[.062,.062,.061],r.pick(['9c341c','da7a18','cb5815']),GLAZE,6,3);
    m.oval(shift(p,0,.046),[.053,.019,.058],r.pick(rime),STONE,5,2);
   }
  }
 });
}

function feverfew(m,p,colour,r,coarse){
 for(let i=0;i<(coarse?8:17);i++){
  const q=arc(p,r(0,TAU),r(.013,.294),r(.171,.411));
  strut(m,p,q,.012,'537134',WOOD,3);
  const count=5;
  for(let j=0;j<count;j++){
   const a=TAU*j/count;
   m.quad(q,arc(q,a-.61,.063,.024),arc(q,a,.107,.051),arc(q,a+.61,.063,.024),colour,CLOTH);
  }
  m.oval(q,[.042,.043,.042],gilded,GLAZE,4,2);
 }
}
const gilded='e58a23';

// Each ward has its own chain-lamp. After the rescue sheet rises, the
// sisters lower that lamp over the ferry stair. A pair of lit lamps
// stands for the two boats actually dispatched by the player.
export function hospice(ctx){
 const {site,make,move,coarse}=ctx;
 const night=site('The sisters’ campanile',[0,0,-6.853]);
 make(night,'Apricot cloister',[0,0,0],m=>{
  for(const a of sides){
   const x=a*2.347;
   m.lathe([x,0,0],[[-.27,.641],[4.261,.583],[4.47,.675],[4.568,.615],[5.131,.494],[5.383,.609]],
    (j,i)=>j===0||j===3?i%2?'53455a':lapis:gilt,GLAZE,8,PI/8);
   cupola(m,[x,5.471,0],.614,seaGreen,coarse,{lit:true});
   const q=[x,4.298,.593];
   m.box(q,[.406,1.721,.116],ruby,GLAZE);
   rosette(m,shift(q,0,.358,.082),.236,gilt);
   strut(m,[x,4.942,0],[a*.219,5.698,0],.089,gilt,METAL,7);
   strut(m,[x,4.644,0],[a*.221,5.277,0],.098,seaGreen,GLAZE,6);
  }
  m.box([0,2.563,0],[1.271,5.766,1.112],lapis,GLAZE);
  m.box([0,5.595,0],[1.682,.284,1.391],gold,METAL);
  cupola(m,[0,5.893,0],.747,ruby,coarse,{spire:.918,lit:true});
 });
 const r=rng(921);
 for(const [id,p,yaw,colour] of [
  ['B5',[-8.603,0,-1.527],.963,'dfa478'],['G2',[0,0,-5.847],0,'afccdb'],
  ['M3',[7.951,0,-3.064],-.963,'ffedc5']
 ]){
  const centre=id==='G2';
  const g=site('Signals at the hospice · '+id,p,centre?[.095,1.595,.088]:.099,'Infirmary · '+id);
  g.rotation.y=yaw;
  const sign=id==='B5'?-1:1;
  const pos=[(centre?2.151:1.107)*sign,centre?4.716:3.415,1.041];
  make(g,'Mercy bracket',[0,0,0],m=>{
   strut(m,shift(pos,-sign*.29,0,-.522),pos,.048,gold,METAL,6);
   strut(m,shift(pos,-sign*.302,-.462,-.413),pos,.037,gold,METAL,6);
   rosette(m,pos,.149,ruby);
   if(!centre){
    m.box([.273*sign,.516,.843],[1.618,.298,.392],'6c4436',WOOD);
    for(let i=-1;i<=1;i++)feverfew(m,[i*.433+sign*.273,.651,.85],colour,r,coarse);
    vine(m,[sign*.64,.574,1.052],0,.513,r(2,934),['43613b','6e872e','c47833'],coarse);
   }
  });
  const lamp=make(g,'Mercy light · '+id,pos,m=>{
   censer(m,[0,-.776,0],.666,coarse);
   jewel(m,[0,-.42,.236],.087,.137,colour,GLOW);
  });
  const tether=make(g,'Mercy chain · '+id,pos,m=>strut(m,[0,0,0],[0,-1,0],.014,gold,METAL,5));
  move((time,state,clip)=>{
   const k=raised(state,id,clip),length=.174+k*(centre?1.368:.832);
   lamp.position.y=pos[1]-length;
   lamp.rotation.z=.117*sin(time*2.22+p[0]);
   tether.scale.y=length;
  });
 }
}
