// Ana's former trade is visible on the die-struck brass beside her
// medicines. The same small queen's profile holds the folds of her cap.
import {Forge,PI,TAU,sin,cos,zero,arc,shift,gold,gilt,ivory,METAL,STEEL,ENAMEL,GLAZE,CLOTH} from '../shrine/forge.mjs';
import {Coiffure} from '../shrine/companion-weave.mjs';
import {direct,engrave,line,wire,reed,bezel,sides} from './glassfen/foes-craft.mjs';

const dressed=new WeakSet();
const mint='418a7a',garnet='ac2020',wine='741827',vermeil='bc652d',silver='faedd4';

function lantern(m){
 // Six hinged, pointed shutters sit on the brass ribs. Leave a wide,
 // unobstructed window at the actual light origin between every pair.
 // Stay inside the cage's bearing edge when the lamp rolls to the floor.
 for(let j=0;j<6;j++){
  const a=j*TAU/6,p=(x,y,r)=>arc(zero,a+x,r,y);
  const leaf=[p(0,.221,.061),p(-.31,.239,.069),p(-.17,.263,.074),
   p(0,.283,.075),p(.17,.263,.074),p(.31,.239,.069)];
  bezel(m,leaf,p(0,.248,.076),garnet,gilt);
  wire(m,[p(0,.241,.072),p(0,.29,.072),p(0,.323,.066)],[.0045,.003,.003],gold);
  for(const s of sides){
   wire(m,[p(0,.249,.072),p(s*.17,.273,.073),p(s*.21,.299,.072),p(s*.34,.314,.07),
    p(s*PI/6,.324,.064)],.0038,s>0?gilt:gold);
  }
  // Curled silver wick guards, and the jewelled points around the cap.
  reed(m,(u,v,d=0)=>p(.29*u,.335+.039*v,.061-.033*v+.025*d),j%2?mint:garnet,ENAMEL);
  reed(m,(u,v,d=0)=>p(.31*u,.185+.034*v,.064+.011*sin(PI*v)-.005*v+.013*d),silver,STEEL);
 }
 // A chased, flared socket below the flame.
 m.lathe(zero,[[.154,.027],[.172,.053],[.182,.065],[.188,.067]],
  i=>[vermeil,wine,gold][i],METAL,12,0,.25,null,false);
 for(let j=0;j<12;j++){
  const a=j*TAU/12;
  m.tri(arc(zero,a-.12,.068,.184),arc(zero,a+.12,.068,.184),arc(zero,a,.036,.157),gilt,METAL);
 }
}

// The stamp is cut in relief so the forehead, nose and little circlet
// can catch different glints when the healer turns.
function die(){
 const coin=new Forge();
 coin.rod([0,0,-.011],[0,0,.004],.039,.039,vermeil,METAL,14);
 coin.ring([0,0,.005],.032,.039,gilt,METAL,14,'xy');
 const circle=line(13,(_,j)=>[.032*cos(TAU*j/14),.032*sin(TAU*j/14),.005]);
 coin.fan(circle,wine,ENAMEL,[0,0,.006]);
 const relief=[[-.016,.011],[-.018,.004],[-.026,-.003],[-.017,-.005],[-.014,-.015],
  [-.005,-.014],[-.007,-.024],[.016,-.019],[.01,-.008],[.018,.003],[.014,.016]];
 coin.fan(relief.map(([x,y])=>[x,y,.008]),gold,METAL,[0,0,.015]);
 coin.oval([.015,.003,.012],[.011,.012,.006],vermeil,METAL,6,3);
 for(let j=-1;j<=1;j++){
  const x=j*.011;
  coin.tri([x-.007,.012,.012],[x+.007,.012,.012],[x+.003,.026-Math.abs(j)*.005,.009],gilt,METAL);
 }
 return coin;
}

function medicine(m,coin){
 // The satchel is a rotated piece of the coat, including the two rolls.
 const bag=new Forge();
 for(let j=0;j<2;j++){
  const vial=[-.106+j*.018,-.028,j*.045];
  // A copper shoe, a vitreous body and a wax stopper.
  bag.lathe(vial,[[.004,.017],[.013,.022],[.021,.022],[.049,.022],[.055,.021],[.067,.013]],
   i=>i===2?(j?garnet:mint):i===3?vermeil:gold,ENAMEL,8,0,.42,null,false);
  bag.rod(shift(vial,0,.078),shift(vial,0,.085),.015,.015,j?wine:mint,GLAZE,7);
  wire(bag,[shift(vial,-.017,.023,.014),shift(vial,-.017,.045,.014),shift(vial,-.014,.055,.014)],
   [.001,.003,.001],silver,GLAZE);
 }
 for(const s of sides){
  wire(bag,[[s*.049,.056,.003],[s*.049,.079,.014],[s*.049,.108,.015],
   [s*.049,.129,-.006],[s*.049,.108,-.027],[s*.049,.082,-.027]],.0032,gilt);
 }
 bag.stamp(coin,[.059,.031,.071],.18,.52);
 m.stamp(bag,[-.144,.003,.085],-.58,1,.05,-.161);
}

function sleeves(m,s){
 // A red gathered oversleeve, with gold-edged white lilies between the
 // folds. Match the cut of the puffed linen below each arm.
 const at=(a,y,r,d=0)=>[s*(.017+(r+d)*sin(a)),y-.022*sin(a),(r+.005+d)*cos(a)];
 for(let j=0;j<5;j++){
  const a=PI/2+(j-2)*.51;
  const p=(x,y,r,d)=>at(a+x*.265,y,r,d);
  // Separate cross sections turn over the rounded linen shoulder. A
  // straight chord from crown to cuff would run back through the cloth.
  const panel=[[.052,.028,.63],[.037,.065,.93],[.009,.082,.95],[-.025,.092,.95],[-.061,.091,.84]]
   .map(([y,r,w])=>[p(-w,y,r),p(0,y+.001,r,.004),p(w,y,r)]);
  const dye=j%2?garnet:wine;
  for(let i=1;i<panel.length;i++)m.join(panel[i-1],panel[i],dye,CLOTH,false);
  const tip=p(0,-.09,.087);
  for(let i=0;i<2;i++)m.tri(panel[4][i],panel[4][i+1],tip,dye,CLOTH);
  wire(m,[panel[3][0],panel[4][0],tip,panel[4][2],panel[3][2]],.0032,gold);
  wire(m,panel[0],.0028,gilt);
  reed(m,(x,v,d=0)=>p(x*.56,-.074+.085*v,.094+.008*sin(PI*v)-.005*v*v,.019*d),
   j%2?mint:silver,j%2?ENAMEL:STEEL);
 }
}

function veil(m,coin){
 const locks=new Coiffure();
 for(const s of sides){
  // Chestnut plaits are swept into the cap behind the old cheek curls.
  for(const h of sides){
   const lock=line(7,t=>[s*(.096+.012*sin(t*PI)+.004*h*sin(t*TAU)),.174-.106*t,
    .031+.014*t+.006*h*cos(t*TAU)]);
   locks.tube(lock,[.01,.011,.011,.01,.009,.008,.007,.004],h<0?'532228':'9a472b',GLAZE,5);
  }
  m.rod([s*.097,.077,.045],[s*.098,.086,.044],.013,.014,gilt,METAL,6);
  // Couching traces the moving fold of the wing, inside its red binding.
  const wing=(u,v,d=0)=>[s*(.095+v*.061+.014*sin(TAU*u+v)+.013*sin(PI*v)+d),
   .234-.059*u-.31*v+.044*v*u,-.095+.081*u-.107*v];
  wire(m,line(9,t=>wing(.876,t,.002)),.003,gold);
  for(let j=0;j<4;j++){
   reed(m,(x,v,d=0)=>wing(.85-.26*v+.09*x,.202*j+.051+.133*v,.004+.01*d),j%2?gold:vermeil);
  }
 }
 m.stamp(locks,zero);
 // Short ivory teeth disappear under the folded edge of the coif.
 for(let i=-2;i<=2;i++){
  const x=.021*i;
  wire(m,[[x,.196,-.115],[x,.222,-.13],[.73*x,.249,-.125],[x*.41,.269,-.092]],
   [.003,.006,.004,.002],ivory,STEEL);
 }
 m.stamp(coin,[0,.243,-.138],PI,.95);
 for(const s of sides){
  for(let j=0;j<3;j++){
   reed(m,(x,t,d=0)=>[s*(.031+.06*t+.007*x),.243+.013*x+(.028-.021*j)*t,-.138+.041*t*t-.033*d],j===1?mint:gilt,j===1?ENAMEL:METAL);
  }
 }
}

export function dressAna(ally,art){
 if(ally?.id!=='healer'||dressed.has(ally))return ally;
 const coin=die();
 engrave(ally.sword,lantern);
 engrave(direct(ally.torso),m=>medicine(m,coin));
 engrave(direct(ally.neck),m=>veil(m,coin));
 for(const {sign,shoulder} of ally.arms)engrave(direct(shoulder),m=>sleeves(m,sign));
 dressed.add(ally);
 return ally;
}
