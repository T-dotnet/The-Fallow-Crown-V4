// The herbivores share sockets for their antlers and blinking lids.
// Carry the nasal bone forward from those sockets at different slopes.
import {blend,sin,cos,shift,tint,zero,FUR,LEATHER,HORN} from '../../shrine/forge.mjs';
import {lock} from './coat.mjs';
import {remake} from '../../v2/glassfen/foes-craft.mjs';

const ivory='fff2ce',umber='30212a';
export const brows={
 hart:{length:.358,pad:.059,drop:.042},
 ram:{length:.288,pad:.079,drop:.067},
 ibex:{length:.319,pad:.067,drop:.073},
 ox:{length:.318,pad:.137,drop:.044},
 bear:{length:.26,pad:.077,drop:.001}
};
export function cranium(kind,w){
 const {length:z,pad:r,drop:h}=brows[kind];
 const hart=kind==='hart',bear=kind==='bear',ox=kind==='ox',wool=kind==='ram';
 const broad=ox||bear;
 return [
  [-.146,.112*w,.119,.026],[-.092,.162*w,.157,.021],
  [-.026,.187*w,bear?.181:.164,.024],[.048,.178*w,.159,.021],
  [.104,.157,.149,broad?.004:.016],[.149,.139,bear?.12:.132,-.001],
  [.18,ox?.132:bear?.124:hart?.099:.113,bear?.101:hart?.1:.12,ox?-.019:-.012],
  [(.17+z)*.5,broad?.123:hart?.085:.104,broad?.099:hart?.09:.115,-.021-h*.36],
  [z-.036,r*(ox?.978:bear?1.37:1.186),ox?.091:bear?.086:wool?.102:.085,-.04-h*.79],
  [z-.008,r*1.024,.077,-.054-h],[z+.013,r*.842,.057,-.063-h]
 ];
}
export function markings(m,kind,p,s){
 const {length:z,drop:h,pad:w}=brows[kind];
 const hart=kind==='hart',bear=kind==='bear',ox=kind==='ox';
 const P=(x,y,z)=>[s*x,y,z];
 if(hart){
  // Doe-white eye ring descending into the pale bridge.
  m.tube([P(.076,.015,.212),P(.111,.034,.189),P(.133,.054,.161),
   P(.163,.068,.127),P(.171,.065,.072)],[.004,.009,.011,.014,.002],ivory,FUR,8);
  for(let i=0;i<7;i++){
   const u=i/6;
   lock(m,P(.082+u*.045,-.019,.178-u*.013),P(.112+.051*u,-.102+.007*u,.108),
    [s,0,1],.014,p.fur,ivory,.01,true);
  }
 }else if(bear||ox){
  // Bears have a pale, broad whisker bed set below the black rhinarium.
  const side=bear?.066:.081;
  m.oval(P(side,-.065-h,z-.046),[bear?.058:.071,.059,.079],
   (j,i)=>blend(p.fur,ivory,(bear?.46:.22)+.06*sin(i)+.06*cos(j)),FUR,16,9,.87);
  for(let i=0;i<8;i++){
   const u=i/7;
   lock(m,P(.078+.063*u,.064,.147-.011*u),P(.186+.021*u,.109+.015*u,.038),
    [s,.8,.41],.017,p.fur,p.mark,.01,true);
  }
 }else{
  // Long cheekbone under a heavy convex bridge. Wool curls back over
  // the cheek of a ram, a short brown mask marks the ibex.
  const light=kind==='ram'?ivory:p.fur;
  for(let i=0;i<8;i++){
   const u=i/7;
   lock(m,P(.073+.037*u,-.046,.201-.015*u),P(.128+.022*u,-.119-.014*sin(i*2),.109-.055*u),
    [s,.1,.82],.024,p.fur,light,.019,true);
  }
  if(kind==='ibex')m.tube([P(.14,.004,.163),P(.117,-.008,.2),P(.092,-.038,.251),P(.068,-.084,z)],
   [.004,.016,.011,.001],umber,FUR,8);
 }
 if(!bear){
  const lip=P(w*.44,-.113-h,z+.006);
  m.tube([P(w*.084,-.098-h,z+.031),lip,shift(lip,s*w*.4,0,-.022),P(.097,-.107,.178)],
   [.004,.006,.007,.002],umber,LEATHER,7);
 }
}
export function beard(m,kind,p){
 if(kind!=='ibex'&&kind!=='ram')return;
 for(const s of [-1,1])for(let i=0;i<12;i++){
  const t=i/11,long=kind==='ibex';
  const q=[s*.054*t,-.031,.178-.078*t];
  const tip=shift(q,-s*.017*t,-(long?.164:.077)+.045*t+.013*sin(5*i),-.033-.027*t);
  lock(m,q,tip,[s*t,-.4,1],.021,p.mark,long?'423036':ivory,.013,true);
 }
}
export function bearPaw(mesh,fore){
 // A plantigrade foot. The heel carries weight all the way down to the
 // road and the five digits spread across a single broad metacarpal pad.
 remake(mesh,m=>{
  const scale=fore?1:1.12;
  m.lathe(zero,[[-.074,.071,.095*scale],[-.065,.103,.121*scale],[-.044,.109,.134*scale],
   [-.009,.103,.118*scale],[.027,.092,.091,0,-.01],[.059,.074,.073,0,-.014],[.092,.053,.056,0,-.022]],
   j=>j<1?umber:j<3?'63351f':'995323',FUR,16,0,.84);
  for(let i=-2;i<=2;i++){
   const x=i*.039,z=.119-.007*i*i;
   m.lathe([x,0,z],[[-.074,.014,.021],[-.065,.022,.038],[-.041,.025,.039],
    [-.011,.023,.041,0,-.01],[.013,.011,.02,0,-.028]],
    j=>j?tint('844220',1.02+.053*i):umber,FUR,9,0,.84);
   m.tube([[x,-.027,z+.016],[x*1.07,-.022,z+.044],[x*1.11,-.031,z+.061],
    [x*1.16,-.059,z+(fore?.089:.075)]],[.013,.012,.009,.001],'e7c496',HORN,7);
  }
 });
}
