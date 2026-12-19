// Little Hen was Tovin's first ferry. Its copper name badge still sits
// above the sun and the oars on the old, curved bow planks.
import {PI,TAU,sin,cos,zero,arc,shift,gold,gilt,ivory,METAL,STEEL,ENAMEL,GLAZE,CLOTH} from '../shrine/forge.mjs';
import {Coiffure} from '../shrine/companion-weave.mjs';
import {direct,engrave,line,wire,reed,bezel,drop,sides} from './glassfen/foes-craft.mjs';

const river='143955',reedGreen='388c87',copper='b76432',rust='863821',scarlet='d53b1b';
const dressed=new WeakSet();

function hen(m){
 // Build the arched ground on the same cylindrical section as the planks.
 const p=(x,y,z=0)=>[x,y,.089-.058*(x/.236)**2+z];
 const rim=(t,h,d)=>{
  const u=2*t-1;
  return p(u*.166,.224+h*(.078-.049*u*u),d);
 };
 const bottom=line(12,t=>rim(t,0,.011)),top=line(12,t=>rim(t,1,.011));
 m.join(bottom,top,river,ENAMEL,false);
 for(const side of [bottom,top]){
  m.join(side,side.map(v=>shift(v,0,0,-.014)),rust,METAL,false);
  wire(m,side,.0046,gold);
 }
 for(const s of sides){
  const i=s<0?0:12;
  wire(m,[bottom[i],top[i]],.005,copper);
  drop(m,p(s*.15,.242,.013),.008,.013,gilt);
  // A curling reed under each of the two outer gunwales.
  const at=(x,y,z=0)=>p(x*s,y,z);
  const stalk=line(9,t=>at(.185+.021*sin(t*PI),-.084+.237*t,.009));
  wire(m,stalk,.0046,copper);
  for(let j=0;j<3;j++){
   const y=.066*j-.074;
   reed(m,(u,v,d=0)=>at(.193+.011*sin(j*1.03)-.032*v+.011*u,y+.056*v,.011+.025*d),j===1?gilt:gold);
  }
  reed(m,(u,v,d=0)=>at(.19+.014*u-.012*v,.099+.054*v,.012+.036*d),reedGreen,ENAMEL);
  // Two pairs of long ochre and turquoise tail feathers.
  for(let j=0;j<2;j++){
   reed(m,(u,v,d=0)=>at(.077+.057*v,.239+.005*j+(.007+.017*j)*v+.007*u,.016+.024*d),j?gilt:reedGreen,j?METAL:ENAMEL);
  }
 }
 // A round little hen, in profile. Raised wing, comb and tiny jet eye.
 const body=[[-.051,.273],[-.032,.274],[.011,.271],[.027,.287],[.045,.286],[.044,.257],[.026,.239],[0,.235],[-.028,.242]];
 m.fan(body.map(([x,y])=>p(x,y,.017)),gold,METAL,p(.009,.254,.03));
 for(let j=0;j<3;j++){
  reed(m,(u,v,d=0)=>p(.015-.077*v,.255+(.028-.012*j)*v+.009*u,.03-.011*v+.023*d),[gilt,copper,ivory][j]);
 }
 m.oval(p(.036,.281,.02),[.017,.014,.011],gilt,METAL,7,4);
 m.tri(p(.048,.284,.025),p(.065,.277,.018),p(.045,.273,.025),copper,METAL);
 wire(m,[p(.023,.291,.022),p(.027,.297,.02),p(.038,.296,.021),p(.044,.292,.021)],.005,scarlet,ENAMEL);
 m.oval(p(.041,.283,.03),[.004,.004,.003],'18192b',GLAZE,5,3);
}

function paddle(m){
 // The unpainted reverse of the blade faces the player during his guard.
 // A fluted brass keel encloses three overlapping, green copper scales.
 const lip=[[0,.263,-.023],[-.054,.366,-.024],[-.064,.49,-.023],[0,.556,-.021],[.064,.49,-.023],[.054,.366,-.024]];
 m.panel(lip.map(q=>shift(q,0,0,.011)),river,ENAMEL,.011,copper);
 wire(m,[...lip,lip[0]],.005,gold);
 for(const s of sides){
  for(let j=0;j<3;j++){
   reed(m,(u,v,d=0)=>[s*(.006+.034*v+.012*u),.368+j*.044+.041*v,-.026-.022*d],j%2?gilt:reedGreen,j%2?METAL:ENAMEL);
  }
 }
 wire(m,[[0,.264,-.022],[0,.375,-.031],[0,.472,-.033],[0,.555,-.021]],[.004,.008,.008,.003],gilt);
 bezel(m,[[0,.535,-.028],[.023,.495,-.03],[0,.457,-.03],[-.023,.495,-.03]],[0,.494,-.046],scarlet);
 // Plaited packing above the grip leaves the moving palm unobstructed.
 wire(m,line(28,t=>arc(zero,t*TAU*4,.02,.11+.104*t)),.005,ivory,CLOTH);
 for(const y of [.106,.214])m.rod([0,y,0],[0,y+.009,0],.025,.025,copper,METAL,8,false);
}

function scales(m,s){
 // Overlap the ties of the old pauldron with hammered reed-shaped lames.
 // The armpit stays open all the way to the lip.
 const at=(a,r,h,z=0)=>[s*(.013+(r+z)*sin(a)),h-.029*sin(a),(r*1.17+z)*cos(a)];
 for(let j=0;j<4;j++){
  const a=(j+.5)*PI/4;
  const tab=(u,r,y,z=0)=>at(a+.365*u,r,y,z);
  const panel=[[.029,.056,.62],[.066,.039,.94],[.087,.016,1],[.095,-.006,.78]]
   .map(([r,y,w])=>[tab(-w,r,y),tab(0,r,y+.002,.004),tab(w,r,y)]);
  const plate=j%2?'294f61':'386374';
  for(let i=1;i<panel.length;i++)m.join(panel[i-1],panel[i],plate,STEEL,false);
  const tip=tab(0,.097,-.023);
  for(let i=0;i<2;i++)m.tri(panel[3][i],panel[3][i+1],tip,plate,STEEL);
  wire(m,[panel[2][0],panel[3][0],tip,panel[3][2],panel[2][2]],.004,gold);
  reed(m,(u,v,d=0)=>tab(.47*u,.098-.04*v*v,-.014+.06*v,.004+.028*d),j%2?reedGreen:gilt,j%2?ENAMEL:METAL);
  wire(m,[tab(0,.033,.054),tab(0,.065,.046),tab(0,.08,.031)],[.003,.004,.002],copper);
 }
}

// A punched brass passage token hangs by its rim from the pouch stud.
function fare(m){
 const peg=[-.151,-.023,.121],coin=shift(peg,-.008,-.045,.002);
 wire(m,[peg,shift(peg,-.011,-.009,.003),shift(coin,0,.021,.002)],.0036,copper);
 m.rod(shift(coin,0,0,-.005),shift(coin,0,0,.005),.027,.027,copper,METAL,12);
 m.ring(shift(coin,0,0,.006),.021,.027,gilt,METAL,12,'xy');
 const face=shift(coin,0,0,.007);
 m.fan(line(11,(_,j)=>shift(face,.021*cos(j*TAU/12),.021*sin(j*TAU/12))),river,ENAMEL,face);
 wire(m,[shift(face,-.012,-.005,.001),shift(face,0,-.012,.001),shift(face,.012,-.005,.001)],.0027,gilt);
 wire(m,[shift(face,0,-.012,.001),shift(face,0,.012,.001)],.0027,gilt);
}

function deckHair(m){
 const locks=new Coiffure();
 for(const s of sides){
  // Two salt-white strands wind around the darker lock and meet inside
  // the little deck-brass tube. Keep away from the beard and the eyes.
  for(let i=0;i<3;i++){
   const hair=line(8,t=>{
    const a=TAU*(i/3+t),r=.008*(1-.72*t);
    return [s*(.105+.016*sin(PI*t)+r*cos(a)),.164-.113*t,.023-.079*t+r*sin(a)];
   });
   locks.tube(hair,[.009,.01,.01,.009,.009,.008,.007,.006,.003],['685550','dcc6a1','988572'][i],GLAZE,5);
  }
  const q=(h,z)=>[s*.115,h,z];
  m.rod(q(.07,-.042),q(.081,-.034),.014,.014,copper,METAL,7);
  m.rod(q(.072,-.041),q(.076,-.038),.015,.015,gilt,METAL,7,false);
 }
 m.stamp(locks,zero);
 // Braided rope trims the rear half of the terracotta cap.
 for(const s of sides){
  const rope=line(32,t=>{
   const a=1.38+t*(TAU-2.76),r=.004*s*sin(8*PI*t);
   return [(.119+r)*sin(a),.178+.009*sin(2*a)-.006*cos(a)+.005*s*cos(8*PI*t),(.131+r)*cos(a)];
  });
  wire(m,rope,.0057,s>0?gilt:copper);
 }
}

export function dressTovin(ally,art){
 if(ally?.id!=='guard'||!ally.guard||dressed.has(ally))return ally;
 engrave(ally.guard,hen);
 engrave(ally.sword,paddle);
 engrave(direct(ally.torso),fare);
 engrave(direct(ally.neck),deckHair);
 for(const {sign,shoulder} of ally.arms)engrave(direct(shoulder),m=>scales(m,sign));
 dressed.add(ally);
 return ally;
}
