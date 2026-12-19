import {PI,TAU,sin,cos,shift,arc,lerp,tint,
 METAL,WOOD,STONE,CLOTH,GLAZE,BROCADE,gilt,gold,brass,ivory,ink} from '../../shrine/forge.mjs';
import {strut,local,star,arch,ray,oak,pillar,chain,lantern,stamp} from '../../shrine/road-craft.mjs';
import {both,aperture,band,ridge,marine} from '../../shrine/winter-trim.mjs';
import {cask} from '../../shrine/loafbridge-stalls.mjs';
import {piece,pot,parcel,scarlet,azure,pine,plum,candle,flowers} from './waterside.mjs';
import {chalk,shade,navy,ox,bark,row,enamel,onion,gable,mosaic,doors,casement,canopy,device} from './goldsmith.mjs';

import {alehouse,fishermen,watch,pearlCanopy,belfry,peal} from './shipping.mjs';

// Each shingle is mitred into a scallop at the exposed end. The staggered
// indigo rows curve up to gilded bargeboards, above the log-built common room.
function scales(m,r,p,w,d,h,tiles=marine){
 const P=local(p),n=Math.ceil(w/.241),rows=6;
 const pt=(s,u,v,k=0)=>P((u-.5)*w,v*h+k+.162*(2*u-1)**6,s*((1-v)*d/2+k*.42));
 for(const s of both){
  for(let i=0;i<n;i++)for(let j=0;j<rows;j++){
   const a=i/n,b=(i+1)/n,thick=.032+.009*j;
   const cols=r.pick(tiles),v=j/rows,u=(j+1)/rows;
   const A=pt(s,a,v,thick),B=pt(s,b,v,thick);
   const C=pt(s,b,u,thick),D=pt(s,a,u,thick);
   m.quad(A,B,C,D,cols,GLAZE);
   const tip=pt(s,(a+b)*.5,v-.048,thick+.012);
   m.tri(A,B,tip,cols,GLAZE);
   if(s>0){
    strut(m,A,tip,.008,i%3===0?gold:brass,METAL,3);
    strut(m,B,tip,.008,i%3===0?gold:brass,METAL,3);
   }
  }
  for(const [k,col,diam] of [[-.018,bark,.074],[.026,gold,.033]]){
   m.tube(row(21,t=>pt(s,t,0,k)),diam,col,k>0?METAL:WOOD,5);
  }
  for(const side of [0,1]){
   const end=pt(s,side,0,.03);
   strut(m,end,pt(s,side,1,.072),.043,gold,METAL,6);
   m.ring(shift(end,0,.069),.074,.108,gilt,METAL,15,'xy');
  }
 }
 m.tube(row(24,t=>pt(1,t,1,.103)),.073,gold,METAL,7);
}
function dormer(m,r,p,blue=true){
 const P=local(p);
 m.box(P(0,.224,-.22),[.765,.611,.561],bark,WOOD);
 gable(m,P(0,.458,.061),.907,.545,blue?navy:ox,false);
 casement(m,r,P(0,.046,.069),.362,.619,true);
 for(const s of both){
  const peak=P(0,.997,.068),end=P(s*.456,.443,.068);
  m.quad(peak,end,shift(end,0,0,-.897),shift(peak,0,0,-.624),blue?azure:scarlet,GLAZE);
  strut(m,end,peak,.025,gilt,METAL,5);
 }
}
function inn(m,r){
 const wall='79402b';
 const width=3.878,z=1.057,h=2.267;
 m.box([0,h*.5,0],[width,h,z*2],wall,WOOD);
 for(let i=0;i<13;i++){
  const y=.094+i*.174;
  m.rod([-1.983,y,z],[1.983,y,z],.101,.101,r.pick(oak),WOOD,7);
  for(const s of both){
   const b=[s*1.897,y,z+.145];
   m.rod([s*1.897,y,-1.12],b,.097,.097,r.pick(oak),WOOD,7);
   m.ring(shift(b,0,0,.007),.061,.071,gold,METAL,8,'xy');
  }
 }
 for(const s of both){
  m.box([1.649*s,1.08,z+.087],[.114,2.139,.183],bark,WOOD);
  for(const y of [.19,1.859,2.129])m.box([1.647*s,y,z+.119],[.199,.068,.177],gold,METAL);
  casement(m,r,[1.202*s,.48,z+.124],.544,1.157,true);
  m.box([1.187*s,.405,z+.187],[.829,.19,.246],oak[2],WOOD);
  m.box([1.187*s,.461,z+.321],[.813,.021,.022],gold,METAL);
  for(let i=-1;i<2;i++)flowers(m,r,[1.18*s+i*.22,.492,z+.21],.13,4,true);
  const a=[s*.751,1.971,z+.154];
  const b=shift(a,0,-.059,.48);
  m.tube([a,shift(a,0,.134,.212),shift(b,0,.145),b],.028,brass,METAL,5);
  lantern(m,shift(b,0,-.397),.778,true,scarlet);
 }
 {
  // An open arch, its recessed wooden table and candle racks.
  aperture(m,r,[0,.034,z+.136],1.173,1.704,'572218',oak);
  for(let i=-2;i<=2;i++)candle(m,[i*.185,.768,z+.193],r(.089,.236));
  m.box([0,.67,z+.14],[1.093,.16,.253],'8a5026',WOOD);
  m.box([0,.722,z+.289],[1.113,.023,.023],gold,METAL);
  m.ring([0,1.158,z+.161],.481,.526,gold,METAL,18,'xy',0,PI);
  for(let i=0;i<9;i++)star(m,ray([0,1.158,z+.168],.411,i*PI/8),.048,gilt,4);
 }
 const col=navy;
 for(const [y,hue,k,d] of [[1.844,brass,.036,.25],[2.034,col,.314,.271],[2.175,gilt,.046,.309]]){
  m.box([0,y,z+.012],[4.004,k,d],hue,hue===col?GLAZE:METAL);
 }
 for(let i=-8;i<=8;i++)star(m,[.217*i,2.012,z+.156],i%2?.052:.104,i%2?ivory:gilt,i%2?4:8);
 scales(m,r,[0,h,.034],4.282,2.811,1.15);
 for(const s of both)dormer(m,r,[s*.914,h+.191,.904],true);
 m.box([-1.372,h+.912,-.46],[.419,1.846,.418],ivory);
 for(const y of [1.617,1.815])m.box([-1.372,h+y,-.46],[.558,.091,.55],ox,GLAZE);
 for(const s of both)strut(m,[-1.372,h+2.123,-.481],[-1.372+.361*s,h+1.876,-.481],.082,navy,GLAZE,4);
 const bar=[1.404,2.661,1.413],end=shift(bar,.092,.084,.775);
 m.tube([bar,shift(bar,.108,.251,.264),shift(end,.011,.197),end],.048,ink,METAL,6);
 chain(m,end,shift(end,0,-.322),.048,gold);
 stamp(m,shift(end,0,-.69),-.184,.908,q=>device(q,'inn'));
 cask(m,r,[-1.401,0,1.723],.834);
 cask(m,r,[-1.797,.004,1.477],.669);
 pot(m,r,[1.687,0,1.522],.941);
}
function market(m,r){
 const base='f4d299';
 m.box([0,.883,0],[2.735,1.766,1.977],base);
 ridge(m,r,[0,1.751,0],3.079,2.393,.855,['b73520','ca522e','942718','e27839'],false);
 m.box([0,.752,1.013],[2.227,1.409,.163],bark,WOOD);
 for(const s of both){
  pillar(m,r,[s*1.196,.006,1.044],1.751,.128,chalk);
  casement(m,r,[s*.861,.577,1.108],.363,.793,true);
 }
 gable(m,[0,1.677,1.216],2.452,1.287,base);
 for(const s of both)casement(m,r,[s*.259,1.79,1.24],.387,.683);
 for(const y of [1.63,1.736])m.box([0,y,1.106],[2.959,.073,.267],y>1.7?gilt:ivory,y>1.7?METAL:STONE);
 for(let j=0;j<2;j++){
  const y=.521+.478*j;
  m.box([0,y,1.211],[1.28,.071,.256],oak[3],WOOD);
  for(let i=-3;i<=3;i++){
   const p=[.174*i,y+.036,1.216];
   m.box(shift(p,0,.069),[.16,.135,.221],r.pick(chalk));
  }
 }
 canopy(m,r,[0,1.738,1.251],2.724,.867,azure);
 m.box([0,.26,1.913],[1.619,.501,.419],oak[4],WOOD);
 m.box([0,.514,1.916],[1.741,.058,.482],gold,METAL);
 for(let j=0;j<9;j++){
  const x=(j-4)*.173;
  m.box([x,.264,2.127],[.156,.416,.062],r.pick(oak),WOOD);
  star(m,[x,.276,2.163],.056,gold,4);
 }
 {
  for(const s of both){
   m.box([s*.457,.668,1.876],[.462,.221,.393],r.pick(chalk));
   const stone=[s*.457,.831,1.882];
   m.lathe(stone,[[-.055,.186],[.008,.196],[.029,.119],[.066,.111],[.13,.148]],ivory,STONE,8);
  }
  for(let i=0;i<3;i++)parcel(m,[-.989,.005+i*.212,1.655],.207,'c39057');
  cask(m,r,[.982,0,1.691],.794);
 }
 for(const s of both)lantern(m,[s*1.321,.974,2.133],.633,true,azure);
}
function jeweller(m,r,night){
 const red=night?'82152c':'ae1726',floor=night?plum:ox;
 m.box([0,.04,.173],[2.927,.08,2.722],floor,CLOTH);
 for(const s of both)for(const d of both){
  const p=[s*1.293,0,d*1.012];
  m.rod(p,shift(p,0,2.023),.067,.049,brass,METAL,8);
  for(const j of [.096,.193,.833,1.829,1.944])band(m,shift(p,0,j),.087,.044,gilt,8);
 }
 m.box([0,1.02,-.991],[2.574,1.963,.094],'601429',BROCADE);
 for(let i=-3;i<=3;i++){
  strut(m,[.326*i,.124,-.929],[.326*i,1.866,-.929],.014,gold);
  for(const y of [.531,.936,1.327])star(m,[.326*i,y,-.914],.087,gilt);
 }
 // Four curved fields run down from the finial. Thin radial ribs and
 // scalloped pendants overlap the deep-red brocade by half a finger.
 const roof=(x,y,k=1)=>{
  const P=local([x,y,.019]),radius=k*1.577;
  const at=(a,t)=>{
   const u=sin(a),v=cos(a),rr=radius*t/Math.pow(u**4+v**4,.25);
   return P(rr*u,k*(1.171*(1-t)**1.691+.081*Math.cos(8*a)*t*t),rr*.806*v);
  };
  const n=48;
  for(let i=0;i<n;i++){
   const a=TAU*i/n,b=TAU*(i+1)/n;
   const col=(i%4===0||i%4===3)?red:tint(red,.71);
   for(let j=0;j<6;j++){
    const u=.021+.979*j/6,v=.021+.979*(j+1)/6;
    m.quad(at(a,u),at(b,u),at(b,v),at(a,v),col,BROCADE);
   }
   if(i%4===0)m.tube(row(8,u=>shift(at(a,u),0,.017)),.019,gold,METAL,5);
   const A=at(a,1),B=at(b,1),tip=shift(lerp(A,B,.5),0,-.166*k);
   m.tri(A,B,tip,red,BROCADE);
   m.tube([A,tip,B],.014*k,gilt,METAL,4);
   m.oval(shift(tip,0,-.029*k),[.027*k,.061*k,.027*k],gold,METAL,5,3);
  }
  for(const v of [.309,.919,1])m.tube(row(n,u=>shift(at(u*TAU,v),0,.026)),.021*k,gilt,METAL,5);
  const top=P(0,k*1.176);
  m.oval(top,[.094,.109,.094],gold,METAL,8,4);
  m.rod(top,shift(top,0,.297*k),.043,0,gilt,METAL,6);
 };
 if(night)pearlCanopy(m);
 else roof(0,1.957);
 for(let i=-2;i<3;i++){
  const p=[i*.493,1.355+(.046*i*i),.818];
  strut(m,p,[p[0],2.249,p[2]],.012,gilt,METAL,4);
  if(i%2===0)lantern(m,shift(p,0,-.183),.804,true,red);
  else{
   m.ring(p,.129,.15,gilt,METAL,18,'xy');
   enamel(m,shift(p,0,0,.008),.094,night?'04bf94':'2998e7');
  }
 }
 m.box([0,.349,.969],[2.193,.628,.691],red,BROCADE);
 for(const y of [.111,.618])m.box([0,y,.983],[2.247,.052,.733],gilt,METAL);
 for(let i=-2;i<=2;i++){
  const p=[i*.422,.355,1.328];
  m.ring(p,.132,.153,gilt,METAL,14,'xy');
  star(m,shift(p,0,0,.023),.122,gold);
  enamel(m,shift(p,0,0,.027),.056,i%2?pine:azure);
 }
 for(let j=0;j<3;j++)for(let i=-5;i<=5;i++){
  const p=[i*.166,.701+.046*cos(i+j),.762+j*.191];
  m.rod(shift(p,0,-.065),shift(p,0,.021),.066,.054,gold,METAL,7);
  m.oval(shift(p,0,.041),[.058,.064,.057],r.pick(['12b299','ffb51f','a71c43','0a66c1']),GLAZE,6,3,.091);
 }
}
function chapel(m,r){
 const stone='fff0cf';
 m.box([0,1.072,-.157],[2.597,2.144,2.372],stone);
 for(const s of both){
  m.box([1.206*s,.819,.15],[.439,1.638,2.104],r.pick(chalk));
  pillar(m,r,[1.151*s,.066,1.237],1.681,.081,shade);
  aperture(m,r,[.911*s,.411,1.055],.276,1.014);
  gable(m,[.92*s,1.661,1.227],.948,.769,r.pick(chalk));
  const A=[s*.951,1.818,-.162];
  m.rod(A,shift(A,0,.61),.393,.342,ivory,STONE,10);
  onion(m,shift(A,0,.567),.385,false,false);
 }
 gable(m,[0,1.765,1.228],1.814,1.346,stone);
 m.box([0,1.571,1.111],[1.317,1.177,.22],r.pick(chalk));
 doors(m,r,[0,.081,1.249],.991,1.482,pine);
 for(const s of both)pillar(m,r,[s*.679,.067,1.302],1.837,.076,chalk);
 m.ring([0,1.144,1.317],.586,.63,gold,METAL,24,'xy',0,PI);
 mosaic(m,[0,2.102,1.293],.304);
 const drum=[0,2.107,-.13];
 m.lathe(drum,[[0,.789],[.128,.779],[.201,.68],[.966,.657],[1.019,.717],[1.088,.728]],
  j=>j===2?stone:j===0?ivory:gold,STONE,16);
 for(let i=0;i<12;i++){
  const a=i*TAU/12;
  stamp(m,arc(drum,a,.659,.353),a,1,q=>aperture(q,r,[0,0,0],.159,.471));
 }
 onion(m,shift(drum,0,1.065),.668,false);
 for(const s of both){
  const p=[s*1.195,.021,1.678];
  m.lathe(p,[[0,.158],[.114,.119],[.217,.041],[.559,.046],[.657,.216],[.721,.233]],gold,METAL,10);
  for(let j=0;j<7;j++)candle(m,arc(p,j*TAU/7,.137,.722),r(.09,.254));
 }
}

function guild(m,r){
 const radius=1.166,spring=2.194,c='eed2a2';
 const z=.416,q=[0,spring,z];
 for(const s of both){
  const x=s*1.456;
  m.box([x,1.111,-.164],[.552,2.222,1.007],c,STONE);
  for(const dx of [-.173,.173])pillar(m,r,[x+dx,.029,z+.026],2.167,.117,chalk);
  m.box([x,.236,.05],[.771,.446,1.089],r.pick(chalk));
  for(const y of [.09,.432,2.119,2.192])m.box([x,y,.114],[.71,.053,.939],gold,METAL);
  const top=[x,2.18,-.087];
  m.lathe(top,[[0,.387],[.68,.343],[.767,.4]],(j,i)=>j?gold:i%2?c:gilt,GLAZE,8,PI/8);
  onion(m,shift(top,0,.751),.379,false,false);
  gable(m,[x,2.123,z+.113],.807,.732,c);
  enamel(m,[x,2.414,z+.142],.118,azure);
  const bracket=[x,1.897,z+.213];
  strut(m,[x,1.897,z],bracket,.03,brass);
  lantern(m,shift(bracket,0,-.569),1.061,true,navy);
 }
 arch(m,r,q,radius,radius+.554,0,PI,.943,chalk,STONE,25);
 for(const [a,w,col] of [[-.015,.046,gold],[.101,.026,gilt],[.404,.031,gold],[.499,.024,gilt]]){
  m.ring(shift(q,0,0,.02),radius+a,radius+a+w,col,METAL,34,'xy',0,PI);
 }
 for(let i=0;i<21;i++){
  const p=ray(q,1.419,(i+.5)*PI/21,.03);
  if(i%2===0)enamel(m,p,.061,pine);
  else star(m,p,.087,brass,7);
 }
 gable(m,[0,3.586,z-.059],2.467,1.367,c);
 mosaic(m,[0,4.089,z+.035],.364);
 for(const s of both){
  const at=[s*.936,3.579,-.071];
  onion(m,at,.254,false,false);
  star(m,[s*.736,3.876,z+.031],.142,gilt);
 }
 onion(m,[0,4.726,-.123],.363,false,false);
 const yoke=[0,3.19,.106];
 strut(m,shift(yoke,-.677),shift(yoke,.677),.061,bark,WOOD,6);
 for(const s of both)chain(m,shift(yoke,.286*s,0,0),shift(yoke,.286*s,-.638,0),.046,brass);
}

export function shops(art,r,night,floor,add,ticks,lights){
 const build=(name,p,angle,work)=>{
  const mesh=piece(art.solids,art.paint,name,m=>work(m,r,night),p);
  mesh.rotation.y=angle;
 };
 const innPos=[-7.167,floor,-.404],marketPos=[-3.553,floor,-.215],guildPos=[0,floor+.116,-.572];
 const gemsPos=[3.537,floor,.306],relicPos=[7.119,floor+.362,-.477];
 build(night?'The Copper Oar':'The Red Chisel',innPos,.139,night?alehouse:inn);
 build(night?'Quayside Market':'Masons’ Market',marketPos,.039,night?fishermen:market);
 build(night?'Harbour Watch':'Masons’ Guild',guildPos,0,night?watch:guild);
 build('The Jeweller',gemsPos,-.076,jeweller);
 build('The Reliquary',relicPos,-.104,night?belfry:chapel);
 if(night)peal(art,relicPos,-.104,ticks);
 const crest=piece(art.actors,art.paint,night?'The Admiralty anchor':'The crossed mallets',
  m=>stamp(m,[0,-.695,0],0,.906,q=>device(q,night?'anchor':'hammers')),shift(guildPos,0,2.583,.106));
 ticks.push(t=>{crest.rotation.y=.108*sin(t*.71);crest.rotation.z=.042*sin(t*1.13)});
 for(const [p,a,lightsAt] of [[innPos,.139,[[.75,1.746,1.628],[-.75,1.746,1.628]]],
  [marketPos,.039,[[1.319,1.139,2.129],[-1.319,1.139,2.129]]],[guildPos,0,[[1.465,1.558,.64],[-1.465,1.558,.64]]],
  [gemsPos,-.076,[[0,1.38,.817],[.984,1.576,.817],[-.984,1.576,.817]]],
  [relicPos,-.104,[[1.208,1.041,1.704],[-1.208,1.041,1.704]]]]){
  const P=local(p,a);for(const q of lightsAt)lights.push(P(...q));
 }
 add('The innkeeper',[-7.417,floor+.013,1.523],1.082,.679,night?'trade':'music','cap',scarlet,navy,{apron:night?'dfb16c':undefined});
 add(night?'The captain’s wife':'The mason’s song',[-6.728,floor+.013,1.862],.932,-1.09,'talk','scarf',pine,ivory);
 add('At the counter',[-3.562,floor+.016,1.219],1.031,.118,'trade','cap',azure,scarlet,{hair:'c7965c'});
 add('The customer',[-3.189,floor+.016,night?2.479:2.261],.962,-2.253,'carry','scarf',ox,ivory);
 add('The lapidary',[3.254,floor+.09,.794],1.071,.317,'trade','cap',azure,'d74226',{hair:'e5cda9'});
 add('A blue stone',[4.037,floor+.09,.761],.955,-.51,'talk','scarf',pine,'efb447');
 add('Before the lamps',[7.783,floor+.368,1.264],.948,-1.281,'candle','veil',plum,ivory);
}
