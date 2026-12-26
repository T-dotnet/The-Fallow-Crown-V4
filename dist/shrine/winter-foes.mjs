// Winter livery. Retain the painted faces, the queen's panel and the motion
// pivots of the two human rigs. Company emblems recur on arms and headdress.
import {PI,TAU,sin,cos,abs,arc,shift,lerp,zero,rng,tint,unit,cross,sub,up,front,METAL,GLOW,GLAZE,CLOTH,brass,gold,gilt,ivory} from './forge.mjs';
import {star,stamp,ray} from './road-craft.mjs';
import {wire,bead,point,hoop,facet,attach,livery,changeCrest,leaf,crystal} from './patrol-craft.mjs';
import {hasGraphicsChoice} from '../v5/graphics.mjs';
import {fitRimeWolf} from '../v5/foes/wolf.mjs';
import {winterBeast} from './winter-beasts.mjs';

import {ENAMEL,BROCADE,STEEL,FUR} from './materials.mjs';

const both=[-1,1],pale='ebe7d6',frost='edfeff';
const Q=s=>(x,y,z)=>[x*s,y,z];
export const winterCompanies={
 scales:{dark:'121e31',armor:'254257',mail:'54768d',cloth:'942520',edge:'ff4922',glint:'ffe4a1',lamp:'ff9a42',fur:'c1bba8',trim:'eda639'},
 furrow:{dark:'38232a',armor:'6f301d',mail:'a94913',cloth:'b04d0b',edge:'fe9a16',glint:'fff1ba',lamp:'ff7e11',fur:'60433b',trim:'ffcd52'},
 orchard:{dark:'26162e',armor:'4d1f39',mail:'8c243a',cloth:'9c1219',edge:'fc401b',glint:'ffeea5',lamp:'fe3c2b',fur:'3d162a',trim:'fa994c'},
 weir:{dark:'072239',armor:'115b72',mail:'5eb9b6',cloth:'1b7788',edge:'5ceffc',glint:'f0fcff',lamp:'6ff2ff',fur:'b7ced6',trim:'eadbb0'},
 mill:{dark:'211625',armor:'3b2732',mail:'872e1c',cloth:'842012',edge:'eb360d',glint:'ffc231',lamp:'ff6910',fur:'553027',trim:'f19732'},
 letter:{dark:'0c313a',armor:'0e5348',mail:'4c9990',cloth:'1b6c66',edge:'57c1ae',glint:'fff2cc',lamp:'77ffc5',fur:'956026',trim:'ffe38e'},
 rope:{dark:'17182d',armor:'293a58',mail:'495989',cloth:'772137',edge:'e54339',glint:'f8e7c2',lamp:'ff9e54',fur:'433749',trim:'edd579'},
 honey:{dark:'281d23',armor:'554034',mail:'a86915',cloth:'cd790d',edge:'ffad11',glint:'fff4a8',lamp:'ffc23c',fur:'633927',trim:'fbd26d'},
 saltroad:{dark:'141439',armor:'242968',mail:'584a9d',cloth:'393cab',edge:'848de9',glint:'f9f1d0',lamp:'8fe8ff',fur:'9e835b',trim:'f3dd9f'},
 gorge:{dark:'10152c',armor:'253150',mail:'556687',cloth:'4d285f',edge:'984a96',glint:'ffeabe',lamp:'d7acff',fur:'221a2d',trim:'dcafb1'}
};
function jewel(m,q,w,p,points=6){
 m.oval(q,[w,w,.44*w],gold,METAL,12,4);
 m.oval(shift(q,0,0,w*.31),[w*.802,w*.802,.27*w],p.dark,ENAMEL,12,4);
 star(m,shift(q,0,0,w*.601),w*.73,p.glint,points);
}
function tassel(m,a,h,p){
 const q=shift(a,.004,-h*.43,.011),tip=shift(a,.007,-h,.016);
 wire(m,[a,q],.0023,gilt);
 bead(m,q,.012,gold);
 for(let j=0;j<5;j++){
  const t=TAU*j/5;
  m.rod(q,arc(tip,t,.016,.006*sin(j)),.008,.009,j%2?p.cloth:p.edge,CLOTH,5);
 }
 wire(m,[shift(q,-.009,-.007),shift(q,.012,-.007)],.003,gilt);
}
function bell(m,a,w,p){
 stamp(m,a,0,w,t=>{
  t.lathe(zero,[[-1.4,1],[-1.29,1.04],[-1.17,.837],[-.981,.699],[-.383,.598],[-.26,.49],[-.19,.233],[0,.216]],
   j=>[gold,brass,gilt,p.mail,gold,p.armor,gilt][j],METAL,12);
  t.oval([0,-1.43,0],[.227,.294,.227],gold,METAL,8,4);
  star(t,[0,-.791,.677],.298,p.glint,4);
 });
}
function sheaf(m,a,b,p){
 wire(m,[a,b],[.008,.002],gold);
 for(let i=0;i<5;i++){
  const t=i/5,v=lerp(a,b,t*.68+.119);
  for(const s of both)leaf(m,v,shift(v,s*(.036-.018*t),.048,.001),.009,i%2?p.trim:p.glint,s*.229);
 }
}
function crescent(m,q,r,start,extent,c){
 const edge=(t,w,d=0)=>ray(q,r*(1-w*sin(PI*t)),start+t*extent,d);
 for(let j=0;j<24;j++){
  const t=j/24,k=t+1/24;
  for(const [a,b,z] of [[.013,.177,.008],[.177,.389,.003]]){
   const pa=edge(t,a,.014-z),pb=edge(k,a,.014-z),pc=edge(k,b,z),pd=edge(t,b,z);
   m.quad(pa,pb,pc,pd,a>.1?c:gilt,METAL);
  }
 }
}
function feathers(m,s,root,n,w,h,p){
 for(let j=0;j<n;j++){
  const t=j/(n-1),q=shift(root,s*.019*t,.03*t,-.067*t);
  leaf(m,q,shift(q,s*w*(1-.632*t),h*(.278+t*.734),-.073-.143*t),
   .038+.02*sin(PI*t),[p.mail,p.glint,p.trim,p.armor,p.edge,p.glint][j%6],s*(.263+t*.903));
 }
}
function fleece(m,r,a,b,w,col){
 // Three staggered rows of folded locks follow a soft, capped roll.
 // The sunward ridges pick up the warm tips of the white winter coat.
 const axis=unit(sub(b,a)),u=unit(cross(axis,abs(axis[1])>.9?front:up)),v=cross(axis,u);
 const core=[a,lerp(a,b,.35),lerp(a,b,.71),b];
 m.tube(core,[.54*w,.65*w,.63*w,.52*w],tint(col,.74),FUR,7,true);
 for(let j=0;j<3;j++)for(let i=0;i<7;i++){
  const angle=TAU/7*(i+.5*(j%2)+r(-.15,.15));
  const at=(t,s,h,drop=0)=>{
   const p=lerp(a,b,(j+t)/3),x=cos(angle+s)*h*w,y=sin(angle+s)*h*w;
   return p.map((d,k)=>d+x*u[k]+y*v[k]-(k===1?drop*w:0));
  };
  const end=at(1.29,r(-.22,.22),r(.83,1.18),r(.49,.93));
  const lock=[at(-.2,0,.49),at(.17,.53,.69),at(.72,.43,.87),
   end,at(.72,-.43,.8),at(.13,-.51,.61)];
  const crest=at(.53,.08,.966,.18),shade=tint(col,r(.81,1.09));
  for(let k=0;k<lock.length;k++){
   m.tri(crest,lock[k],lock[(k+1)%lock.length],k===2?tint(col,1.14):shade,FUR);
  }
 }
}
function levy(m,p,bow){
 const r=rng(311);
 if(bow){
  // Frost feather paired with a silver bow-pin.
  const icy={...p,mail:'97b9d1',edge:'79dbfa',glint:frost,lamp:'bafaff'};
  for(let i=0;i<5;i++){
   const t=i/4,q=[-.084-.032*t,.132+.052*t,.063-.103*t];
   crystal(m,q,shift(q,-.161+.137*t,.053+.227*t,-.109),.026,icy);
  }
  for(const s of both){
   const F=Q(s);
   fleece(m,r,F(.095,.183,.056),F(.027,.203,.109),.026,pale);
  }
  jewel(m,[-.095,.183,.076],.042,icy,8);
  return;
 }
 m.lathe(zero,[[.169,.138],[.193,.153],[.227,.132],[.261,.119],[.299,.098],[.328,.018]],
  i=>[p.fur,ivory,p.cloth,p.cloth,p.edge][i],BROCADE,19,0,.24);
 for(let j=0;j<12;j++){
  const t=TAU*j/12;
  wire(m,[arc(zero,t,.137,.203),arc(zero,t,.102,.294),[0,.333,0]],.0046,j%2?gold:p.edge);
  fleece(m,r,arc(zero,t,.126,.217),arc(zero,t+.432,.126,.217),.031,pale);
 }
 for(const s of both){
  const F=Q(s);
  fleece(m,r,F(.137,.186,-.014),F(.129,.041,-.044),.037,pale);
  const anchor=F(.131,.092,.043);
  wire(m,[F(.111,.1,.037),F(.129,.11,.042),anchor],.0036,gold,5);
  tassel(m,anchor,.147,p);
 }
 bead(m,[0,.331,0],.024,gilt);
 jewel(m,[0,.201,.154],.041,p,8);
}
function harvest(m,p,bow){
 if(bow){
  const tip=[.12,.262,.011];
  m.rod([.092,.131,.044],tip,.027,.02,brass,METAL,8);
  bead(m,tip,.023,gilt);
  for(let i=0;i<5;i++){
   const q=shift(tip,(i-2)*.012,0,-.009*i);
   leaf(m,q,shift(q,.089-.026*i,.082+.021*i,-.118),.034,[gold,p.edge,p.cloth,gilt,p.edge][i],i*.221);
  }
  jewel(m,[.114,.179,.074],.037,p,6);
  return;
 }
 const warp=(q,t)=>shift(q,0,.011*sin(t*3)+.011*cos(t),0);
 m.lathe(zero,[[.176,.214],[.19,.232],[.201,.228],[.241,.124],[.252,.111],[.271,.105],[.319,.031]],
  i=>[brass,gold,'b36c1c',p.dark,p.cloth,'d39b39'][i],CLOTH,29,0,.05,warp);
 for(let j=0;j<29;j++){
  const t=TAU*j/29;
  wire(m,[[.031,.312],[.112,.246],[.226,.202]].map(([rad,y])=>warp(arc(zero,t,rad,y),t)),.0029,j%2?gold:gilt);
 }
 for(const s of both)sheaf(m,[.061*s,.241,-.031],[.162*s,.414,-.066],p);
 star(m,[0,.257,.122],.052,gilt,8);
}
function gall(m,p,bow){
 for(const s of both){
  if(bow&&s<0)continue;
  const F=Q(s),path=[F(.097,bow?.152:.131,.065),F(.137,.209,.029),F(.189,.278,-.041),F(.196,.349,-.106)];
  wire(m,path,[.016,.014,.009,.001],p.dark);
  for(let j=0;j<4;j++){
   const q=path[j];
   leaf(m,q,shift(q,s*(.111-j*.016),.009+.037*j,-.097),.049,j%2?p.cloth:p.edge,s*(.227+.183*j));
   bead(m,shift(q,.013*s,.019,.016),.023,j%2?'a20914':'e72a17',ENAMEL);
   point(m,q,shift(q,-.021*s,.039,.037),.013,gold);
  }
 }
 if(!bow){
  for(let j=-2;j<=2;j++){
   const x=j*.052,z=.115-.021*abs(j);
   facet(m,[[x,.165,z],[x-.04,.229,z],[j*.067,.412-.042*abs(j),z-.046],[x+.04,.229,z]],
    [x,.231,z+.027],j%2?p.mail:p.armor);
   bead(m,[x,.242,z+.031],.012,p.edge,ENAMEL);
  }
 }
 jewel(m,[0,.185,.127],.032,p,5);
}
function lock(m,p,bow){
 for(const s of both){
  const F=Q(s);
  const a=F(.093,.131,.06);
  if(!bow)feathers(m,s,a,6,.193,.273,p);
  else{
   for(let j=0;j<4;j++){
    const q=shift(a,.009*s,.014*j,-.022*j);
    crystal(m,q,shift(q,s*(.121-.033*j),.052+.062*j,-.091),.031,p);
   }
  }
  jewel(m,shift(a,.017*s,.014,.009),.033,p,4);
 }
 if(!bow){
  const q=[0,.203,.081];
  crystal(m,q,[0,.451,-.129],.062,p);
  wire(m,[q,[0,.328,.034],[0,.453,-.128]],[.018,.012,.001],gilt);
 }
}
function mill(m,p,bow){
 const axis=[0,.146,-.166],radius=bow?.197:.258;
 hoop(m,axis,radius,.011,gold,32);
 hoop(m,axis,radius-.021,.005,p.edge,32);
 for(let j=0;j<12;j++){
  const t=j*TAU/12;
  const q=(k,f,d=0)=>ray(axis,k*radius,t+f,d);
  if(bow){
   leaf(m,q(.64,.01),q(j%2?1.31:1.04,.331),.022,j%2?p.edge:p.glint,.24);
  }else{
   const sail=[q(.191,.02),q(1.195,.017),q(1.163,.223),q(.79,.237),q(.492,.155)];
   facet(m,sail,q(.935,.107,.026),j%2?p.edge:p.armor,gold);
   wire(m,[q(.222,.018),q(1.218,.021)],.006,gilt);
  }
 }
 for(const s of both){
  const F=Q(s),q=F(.114,.129,.039);
  m.rod(q,F(.131,.184,-.166),.021,.013,brass,METAL,7);
  for(let j=0;j<(bow?4:2);j++){
   const a=shift(q,0,.017*j,-.026*j);
   leaf(m,a,shift(a,.066*s,.059+j*.043,-.055),.031,j%2?p.edge:p.cloth,s*j*.343);
  }
 }
 jewel(m,[0,.198,.104],.037,p,8);
}

function court(m,p,bow){
 if(bow){
  const plumage={...p,mail:ivory,edge:pale,armor:p.glint};
  feathers(m,-1,[-.108,.158,.043],6,.181,.319,plumage);
  jewel(m,[-.102,.181,.073],.04,p,8);
  return;
 }
 m.lathe(zero,[[.171,.119],[.184,.131],[.211,.124],[.252,.119],[.268,.131],[.29,.132],[.327,.097],[.356,.034]],
  i=>[gold,p.armor,p.mail,gold,p.armor,ivory,pale][i],METAL,18,0,.36);
 for(let j=0;j<12;j++){
  const t=TAU*j/12;
  const F=(x,y,n=0)=>arc(zero,t+n,x,y);
  const a=F(.13,.25),b=F(.143,.351+.026*cos(t*4));
  facet(m,[a,F(.139,.294,-.244),b,F(.139,.294,.244)],F(.158,.298),j%2?p.armor:p.mail,gilt);
  bead(m,b,.014,gold);bead(m,F(.158,.298),.008,pale,GLAZE);
  wire(m,[F(.123,.193),F(.135,.249),b],.0029,gold);
 }
 point(m,[0,.331,0],[0,.416,0],.039,gold);
 for(const s of both){
  const F=Q(s);
  for(let i=0;i<5;i++){
   const h=i*.038,a=F(.111+.019*cos(i),.155+h,.03-.022*i);
   leaf(m,a,shift(a,.069*s,.037+.01*i,-.039),.026,i%2?ivory:gilt,s*.56);
  }
  tassel(m,F(.122,.185,.049),.15,p);
 }
 jewel(m,[0,.204,.123],.047,p,6);
}
function toll(m,p,bow){
 if(!bow){
  m.lathe(zero,[[.168,.171],[.179,.176],[.195,.132],[.239,.104],[.321,.097],[.362,.073],[.378,.037]],
   i=>[gold,brass,gold,p.mail,p.armor,brass][i],METAL,20,0,.132);
  for(let j=0;j<16;j++){
   const a=TAU*j/16;
   wire(m,[arc(zero,a,.137,.193),arc(zero,a,.106,.245),arc(zero,a,.098,.32),arc(zero,a,.072,.362)],.003,gold);
   bead(m,arc(zero,a,.104,.25),.009,gilt);
  }
  hoop(m,[0,.412,0],.048,.013,gold,16);
  jewel(m,[0,.263,.102],.046,p,4);
 }else{
  leaf(m,[-.079,.191,.067],[-.039,.436,-.199],.043,pale,.28);
  leaf(m,[-.078,.174,.059],[-.136,.376,-.141],.042,p.cloth,.23);
 }
 for(const s of both){
  const F=Q(s),a=F(.101,.144,.069),b=F(bow?.163:.205,bow?.113:.145,.019);
  wire(m,[a,F(.142,.194,.044),b],.008,gilt);
  bell(m,b,bow?.027:.039,p);
 }
}
function apiary(m,p,bow){
 const radius=bow?.149:.173,h=bow?.169:.18;
 const ribs=[[h,radius],[h+.013,radius+.013],[h+.035,radius-.019],[h+.047,radius-.019],
  [h+.071,radius-.038],[h+.106,radius-.041],[h+.132,radius-.079],[h+.143,radius-.081],[h+.153,.027]];
 m.lathe(zero,ribs,i=>[gold,p.dark,p.cloth,p.mail,p.armor,p.edge,p.dark,gold][i],ENAMEL,24,0,.183);
 for(let j=0;j<12;j++){
  const t=TAU*j/12;
  wire(m,ribs.map(([y,w])=>arc(zero,t,w+.002,y)),.0023,gilt);
 }
 // An open veil of real brass hexagons. Space the eye row to keep the
 // human face visible behind the mesh, including on the inspect camera.
 const web=bow?.144:.165;
 for(let j=0;j<18;j++){
  if(bow&&Math.min(j,18-j)<3)continue;
  const t=TAU*j/18;
  for(let k=0;k<3;k++){
   const a=t+(k%2?PI/18:0),y=h-.012-.051*k;
   // The staggered middle row advances half a cell. Use the finished
   // angle to leave an equally wide opening beside the two temples.
   if(k===1&&cos(a)>(bow?.58:.79))continue;
   const cell=Array.from({length:7},(_,i)=>{
    const u=i*TAU/6;
    const row=y+.034*cos(u);
    // Stretch the lower knots together, keeping shared corners joined.
    const pull=bow?0:Math.max(0,Math.min(.013,(.13-row)*.42));
    return arc(zero,a+.199*sin(u),web,row-pull);
   });
   wire(m,cell,.00159,k===1?p.mail:gold,4);
  }
 }
 for(const s of both){
  const a=[.062*s,h+.073,.076];
  m.oval(a,[.024,.029,.03],p.dark,GLAZE);
  for(let j=0;j<2;j++)leaf(m,a,shift(a,s*(.092+.042*j),.137-.059*j,-.076),.041,p.glint,s*(.27+j*.5));
 }
}
function caravan(m,p,bow){
 const folds=bow?3:5;
 for(let j=0;j<folds;j++){
  const y=.148+j*.027,w=.133+.011*sin(PI*j/folds);
  const warp=(q,t)=>shift(q,.005*sin(t+j),.016*sin(t+j*.644)+.009*cos(t*2),0);
  m.lathe(zero,[[y,w],[y+.008,w+.009],[y+.023,w+.013],[y+.036,w]],
    i=>i===0?j%2?gold:p.armor:j%2?p.cloth:p.edge,j%2?BROCADE:CLOTH,24,j*.331,.527,warp);
 }
 m.oval([0,.148+folds*.027,-.004],[.133,.054,.13],p.cloth,BROCADE,17,5);
 for(let j=0;j<3;j++){
  const path=Array.from({length:13},(_,i)=>{
   const a=(i/12-.5)*3.76;
   return arc(zero,a,.146+.005*cos(j),.068-j*.031+.017*sin(a+1.764*j));
  });
  const hem=path.map(q=>shift(q,0,-.041,-.005));
  m.join(path,hem,j===0?p.armor:j===1?p.cloth:p.mail,j===1?BROCADE:CLOTH,false);
  wire(m,path,.0031,j===1?p.edge:gilt);
 }
 const sash=[[-.117,.223,-.045],[-.172,.191,-.152],[-.192,.076,-.206],[-.147,-.058,-.251],[-.174,-.114,-.303]];
 const other=sash.map(q=>shift(q,.046,.017,-.032));
 m.join(sash,other,p.cloth,BROCADE,false);
 wire(m,sash,.003,gilt);
 jewel(m,[0,.204,.148],.052,p,8);
 if(!bow)leaf(m,[.018,.212,.111],[.122,.473,-.135],.056,pale,.421);
}
function watch(m,p,bow){
 const r=bow?.172:.222;
 crescent(m,[0,.289,-.071],r,PI*.917,1.166*PI,p.mail);
 for(const s of both){
  const F=Q(s),a=F(.091,.141,.064),b=F(r*.991,.334,-.069);
  wire(m,[a,F(.118,.198,.018),F(r*.929,.234,-.07),b],[.017,.014,.012,.001],gilt);
  if(!bow){
   for(let j=0;j<3;j++){
    const q=shift(a,.011*j*s,.03*j,-.036*j);
    leaf(m,q,shift(q,.098*s,.044*j,-.17),.041,j%2?p.mail:p.armor,s*.421);
   }
  }else if(s<0)tassel(m,a,.143,p);
 }
 jewel(m,[0,.206,.11],.042,p,8);
 star(m,[0,.32,-.071],.052,p.lamp,8,'xy',GLOW);
 wire(m,[[0,.211,-.074],[0,.319,-.074]],.004,gold);
}
const crests={scales:levy,furrow:harvest,orchard:gall,weir:lock,mill,letter:court,rope:toll,honey:apiary,saltroad:caravan,gorge:watch};
function shoulder(m,id,p,s,bow){
 const F=Q(s),r=rng(317);
 if(id==='weir'||id==='letter'){
  if(id==='letter')feathers(m,s,F(.051,.059,.011),5,.129,.143,{...p,edge:pale});
  else for(let j=0;j<4;j++){
   const q=F(.071,.044,.069-j*.042);
   crystal(m,q,shift(q,s*(.116-j*.017),.053+j*.027,-.069),.033,p);
  }
  return;
 }
 if(id==='scales'||id==='saltroad'||id==='rope'){
  for(let j=0;j<5;j++){
   const a=j*.563-.946;
   const q=F(.019+.076*cos(a),.046,.101*sin(a));
   fleece(m,r,q,shift(q,s*.046,-.036,.016*sin(a)),.044,id==='rope'?p.fur:pale);
  }
  if(id==='rope')bell(m,F(.126,.021,.063),.036,p);
  return;
 }
 if(id==='orchard'||id==='furrow'){
  for(let j=0;j<5;j++){
   const q=F(.062,.041,.093-j*.037);
   leaf(m,q,shift(q,.142*s,.097*sin(j*.971)-.035,-.106),.033,[p.edge,p.cloth,p.trim,p.cloth,p.edge][j],.418*s);
  }
  return;
 }
 for(let j=0;j<3;j++){
  const x=.023+.071+j*.018,y=.062-j*.04;
  const q=(t,k)=>F(x+.033*(1-t*t),y+k-.044*t*t,t*.121);
  facet(m,[q(-1,0),q(0,0),q(1,0),q(.729,-.059),q(0,-.089),q(-.73,-.059)],F(x+.064,y-.036,.003),j%2?p.mail:p.armor,j%2?gold:gilt);
 }
 if(id==='mill')for(let j=0;j<4;j++){
  const q=F(.075,.049,.079-j*.048);
  point(m,q,shift(q,s*.092,.093+j*.013,-.089),.026,j%2?p.edge:gold);
 }
 if(!bow&&id==='honey')tassel(m,F(.16,-.041,.033),.114,p);
}
function weapon(m,id,p){
 if(id==='furrow'||id==='gorge'||id==='mill'){
  // Hook sweeps out from the spear. The grip and animated tip remain
  // unchanged so the sweep still meets the player on the impact frame.
  const sides=id==='furrow'?[1]:both;
  for(const s of sides){
   const F=Q(s),wide=id==='furrow'?.28:id==='gorge'?.197:.172;
   const outside=t=>F(.029+wide*sin(1.411*t),1.073+.102*t-.239*t*t,-.004);
   const inner=t=>shift(outside(t),-.029*s*(1-t),-.061*(1-t*t),0);
   const rib=t=>shift(lerp(inner(t),outside(t),.586),0,0,.012*(1-t));
   for(let i=0;i<12;i++){
    const a=i/12,b=(i+1)/12;
    // Both faces end at one point. A collapsed quad has no normal.
    if(i===11){
     m.tri(outside(a),outside(b),rib(a),p.mail,STEEL);
     m.tri(inner(a),inner(b),rib(a),p.glint,METAL);
    }else{
     m.quad(outside(a),outside(b),rib(b),rib(a),p.mail,STEEL);
     m.quad(inner(a),inner(b),rib(b),rib(a),i%2?p.glint:gilt,METAL);
    }
   }
   wire(m,Array.from({length:13},(_,i)=>outside(i/12)),.005,gold);
  }
 }else if(id==='rope'){
  for(const s of both){
   wire(m,[[0,.919,0],[.073*s,.984,0],[.113*s,.944,0]],.009,gold);
   bell(m,[.113*s,.948,0],.041,p);
  }
 }else if(id==='orchard'){
  // Key to the palace seal press lashed to the heel of the blade.
  wire(m,[[0,.916,.029],[.067,.931,.029],[.097,.882,.029]],.009,gilt);
  hoop(m,[.097,.852,.029],.038,.009,gold);
  m.box([.097,.757,.029],[.012,.133,.012],gold,METAL);
  for(const y of [.698,.729])m.box([.113,y,.029],[.029,.014,.014],gilt,METAL);
 }else for(const s of both){
  const F=Q(s),a=F(.023,.931,0);
  if(id==='scales')sheaf(m,a,F(.096,1.111,-.027),p);
  if(id==='letter')feathers(m,s,a,4,.119,.201,p);
  if(id==='saltroad')crystal(m,a,F(.076,1.164,.007),.026,{...p,mail:pale});
  if(id==='weir'){
   wire(m,[a,F(.073,.976,0),F(.103,1.072,.002),F(.09,1.235,.009)],[.018,.022,.016,.001],gilt);
   crystal(m,F(.099,1.073,.003),F(.136,1.146,.002),.019,p);
  }
  if(id==='honey')for(let j=0;j<3;j++){
   const q=shift(a,0,.062*j,0);
   point(m,q,shift(q,.073*s,-.067,0),.018,j%2?p.dark:gold);
  }
 }
}
function shield(m,id,p){
 stamp(m,zero,.16,1,t=>{
  const q=[0,-.161,.126];
  if(id==='rope')bell(t,[0,-.124,.126],.048,p);
  else if(id==='gorge')crescent(t,q,.062,PI,1.39*PI,gold);
  else jewel(t,q,.054,p,id==='honey'?6:8);
  for(const s of both){
   const F=Q(s);
   if(id==='furrow'||id==='scales')sheaf(t,F(.056,-.302,.083),F(.146,-.107,.077),p);
   if(id==='orchard'||id==='letter')for(let j=0;j<3;j++){
    const a=F(.064+.024*j,-.249+.057*j,.082);
    leaf(t,a,shift(a,s*.069,.013,-.014),.018,j%2?p.edge:p.mail,s*.469);
   }
  }
 });
}
export function dressWinter(art,units,id){
 const p=winterCompanies[id];
 for(const a of [units.mire,units.extra]){
  const bow=a===units.extra;
  const dye=bow&&id==='scales'?{...p,cloth:'a2c6e4',mail:'7396aa',edge:frost,lamp:'b4edff'}:
   bow&&id==='orchard'?{...p,mail:'603744',cloth:'904087',edge:'e9679c'}:p;
  changeCrest(a,id);livery(a,dye);
  attach(art,a.neck,id+' headpiece',m=>crests[id](m,dye,bow));
  for(const {shoulder:joint,sign} of a.arms)attach(art,joint,id+' shoulder',m=>shoulder(m,id,dye,sign,bow));
  if(!bow){
   attach(art,a.sword,id+' spear',m=>weapon(m,id,dye));
   attach(art,a.guard,id+' reliquary',m=>shield(m,id,dye));
  }
 }
 if(id==='weir'&&hasGraphicsChoice())fitRimeWolf(units.thorn);
 else winterBeast(units.thorn,id,p);
}
