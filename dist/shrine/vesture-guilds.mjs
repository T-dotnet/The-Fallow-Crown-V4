import {nightOrders} from './vesture-night.mjs';
// The working clothes are recognisable by their tools, including the
// hunter’s quiver, the thurible, the pen roll and the field bag.
import {Forge,TAU,PI,sin,cos,lerp,shift,zero,METAL,LEATHER,ENAMEL,
 BROCADE,STEEL,GLOW,brass,gold,gilt} from './forge.mjs';
import {courses} from './gilding.mjs';
import {both,row,wire,loop,strip,plane,stud,jewel,star,leaf,band,roll,
 strap,fur,pelt,spaulder,paper,red,hide} from './vesture-craft.mjs';

function huntCap(m,d){
 // Low pointed hood. Each hoop passes over the bun before narrowing
 // to a short point at the nape. The face opening is edged in buckskin.
 const cut=(a,t)=>{
  const back=Math.max(0,t-.761)/.239,w=1-back**2.65*.932;
  const peak=Math.max(0,cos(a))**9;
  const wave=.009*sin(8*a+4*t)*sin(PI*t);
  return [(.143+.017*sin(a)**4+wave)*w*sin(a)-.041*back,
   .084+(.186+wave)*cos(a)*w+.052*peak*(1-t)-.062*back,
   .088+.081*peak-.398*t-(.051-.036*back)*sin(a)**2*t];
 };
 const rings=[0,.036,.078,.14,.255,.435,.59,.72,.84,.92,1].map(t=>row(30,u=>cut(u*TAU,t)));
 for(let j=1;j<rings.length;j++)m.join(rings[j-1],rings[j],i=>j===1?d.trim:j===2?d.edge:i%4?d.base:'366342',j===2?METAL:BROCADE,false);
 for(const j of [0,3])wire(m,rings[j],.0036,j?d.edge:d.bright);
 m.fan(rings.at(-1).slice(1),d.shade,LEATHER,[-.041,.022,-.313]);
 for(const s of both){
  wire(m,row(8,t=>cut(.831*s,.05+.741*t)),.0025,'81ae5e');
  const P=plane([s*.152,.15,.057],[s*.9,.2,.57]);
  for(let j=0;j<3;j++){
   leaf(m,(u,v,h)=>[s*(.147+.041*u+.009*h),.149+(.166-j*.055)*u+.028*v+.018*sin(PI*u),
    .061-(.139+.046*j)*u+.012*v],[d.field,'b86718',d.base][j],d.edge,6);
  }
  jewel(m,P,.024,d.gem);
 }
}
function huntCoat(m,d){
 roll(m,d,.177,.363,.035,d.base);
 roll(m,d,.138,.393,-.017,d.field);
 const belt=strap(m,-1),badge=plane(shift(belt(.36),0,0,.01),[-.184,0,1]);
 star(m,badge,.042,8);jewel(m,badge,.022,d.gem);
 // Fold the gold lip over a recessed leather lining. The fletching
 // stays visible above the shoulder from the trailing battle camera.
 const casework=new Forge();
 courses(casework,zero,[[-.169,.043],[-.159,.06],[.081,.066],[.103,.074],
  [.165,.074],[.177,.07],[.177,.058],[.137,.052]],
  [brass,hide,gold,d.base,gilt,gold,'281816'],[METAL,LEATHER,METAL,LEATHER,METAL,METAL,LEATHER],12,0,.21);
 for(let j=-1;j<=1;j++){
  const a=[.032*j,.13,j===0?-.027:.014],b=shift(a,.023*j,.234-.019*j);
  casework.rod(a,b,.0049,.0041,'b27338',LEATHER,6);
  for(const s of both){
   const end=shift(b,.014*s,-.006);
   casework.quad(b,end,shift(end,0,-.056),shift(b,0,-.089),j?d.field:paper,BROCADE);
  }
 }
 m.stamp(casework,[-.15,.221,-.155],.19,1,-.088,.436);
}
function leaves(m,s,d){
 spaulder(m,s,d,.082,LEATHER);
 for(let j=-3;j<=3;j++){
  leaf(m,(u,v,h)=>{
   const a=j*.418+.273*v-.135*u;
   const r=.049+.087*sin(1.81*u)+.011*h;
   return [s*(.011+r*cos(a)),.039-(.167-.015*Math.abs(j))*u+.01*h,(r+.011)*sin(a)];
  },j%2?d.base:d.field,j%3?'b2953d':d.bright,6,LEATHER);
 }
 const pin=plane([s*.109,.005,.054],[s,.82,.54]);
 jewel(m,pin,.024,d.gem);
}

function flame(m,p,r){
 for(let j=-1;j<=1;j++){
  const q=(t,v,h)=>{
   const lean=j*.378*t+.151*sin(2*PI*t+.5*j)*t;
   return shift(p,r*(lean+.097*j+.153*v),r*t*(1-.29*Math.abs(j)),r*(h*.125-.074*Math.abs(j)));
  };
  leaf(m,q,j?'f55512':'ffd452','c7200d',6,j?ENAMEL:GLOW);
 }
}
function brazierCrown(m,d){
 const at=band(m,d,.004);
 for(let i=-3;i<=3;i++){
  const a=.39*i,base=at(a,.011,.008),tip=.157-.021*Math.abs(i);
  const point=(u,v,h)=>shift(base,.065*u*sin(a)+.018*v*cos(a),u*tip,.054*u*cos(a)-.078*u-.018*v*sin(a)+.008*h);
  leaf(m,point,i%2?d.base:d.edge,d.bright,6);
  if(i%2===0)stud(m,shift(base,0,.013,.006),.012,red);
 }
 for(const s of both){
  const p=[s*.119,.187,.04];
  wire(m,[p,shift(p,s*.021,-.046,.019),shift(p,s*.019,-.096,.009)],.0024,gilt);
  stud(m,shift(p,s*.019,-.103,.01),.013,'ffb239',gold,1.39);
 }
}
function keeper(m,d){
 roll(m,d,.156,.385,.016,d.field);
 for(const s of both){
  const P=(t,v,h=0)=>[s*(.095-.048*t+.031*v),.383-.296*t-.009*v,
   .108+.042*sin(t*PI)-.005*t-.011*v+h];
  strip(m,11,P,d.trim);
  for(const v of both)wire(m,row(11,t=>P(t,v)),.0046,d.bright);
  // Each link reverses its lay as the chain descends to the incense cup.
  const link=t=>[s*(.119-.077*t),.359-.133*t-.02*sin(PI*t),.108+.058*sin(PI*t*.575)];
  for(let j=0;j<10;j++){
   const p=link(j/9),tilt=j%2?.37:1;
   wire(m,row(7,t=>shift(p,.008*cos(t*TAU)*tilt-.006*s*sin(t*TAU),.012*sin(t*TAU),.007*cos(t*TAU)*(1-tilt))),.0024,j%2?gold:gilt);
  }
 }
 const p=[0,.198,.16];
 courses(m,p,[[-.055,.009],[-.043,.026],[-.033,.023],[-.018,.042],[.009,.055],[.019,.056],[.024,.046]],
  [brass,gilt,d.trim,gold,d.base,gilt],[METAL,METAL,ENAMEL,METAL,ENAMEL,METAL],12,0,.27);
 for(let j=-2;j<=2;j++)stud(m,shift(p,.044*sin(j*.54),-.007,.051*cos(j*.54)),.006,d.trim,brass,1.8);
 flame(m,shift(p,0,.013,.014),.092);
}
function lamps(m,s,d){
 spaulder(m,s,d,.089,ENAMEL,2);
 const p=[s*.047,.031,0];
 courses(m,p,[[0,.049],[.022,.065],[.03,.067],[.041,.058],[.048,.052]],
  [d.trim,gold,'a72a0b',gilt],[ENAMEL,METAL,ENAMEL,METAL],12,0,.34);
 flame(m,shift(p,.011*s,.041),.081);
 for(let j=-2;j<=2;j++){
  const a=j*.563;
  leaf(m,(t,v,h)=>[s*(.021+(.064+.046*t+.006*h)*cos(a+.21*v)),.035-.138*t,(.087+.039*t)*sin(a+.21*v)],d.base,d.bright,4);
 }
}

function quill(m,p,s,r){
 const P=(u,v=0,h=0)=>shift(p,s*r*(.69*u+.143*v),r*(u+.128*sin(PI*u)-.097*v),r*(.046*h-.429*u));
 leaf(m,P,'ecf7fa','89b8cd',9,BROCADE);
 wire(m,row(10,t=>P(t,0,.979)),.0025,'94bdde');
 for(let j=1;j<=6;j++){
  const t=.106*j+.018;
  m.tri(P(t,0,1.15),P(t+.217,.88,.16),P(t+.196,.594,.61),'317299',ENAMEL);
 }
}
function inkHat(m,d){
 // The folded far side of the fur brim returns beneath the tilted crown.
 const slope=(q,a)=>shift(q,0,.023*sin(a)+.021*cos(a));
 courses(m,zero,[[.157,.124,.134],[.196,.149,.161],[.227,.126,.146],[.267,.114,.116,-.018,-.012],[.303,.057,.071,-.035,-.029],[.315,.013,.021,-.046,-.037]],
  [d.trim,d.field,d.base,d.trim,d.edge],[BROCADE,BROCADE,BROCADE,BROCADE,METAL],22,0,.53,slope);
 fur(m,(t,u,h=0)=>{
  const a=t*TAU,r=.132+.014*h+.017*sin(PI*u);
  return [r*sin(a),.217-.056*u+.024*sin(a)+.012*cos(a),(r+.011)*cos(a)-.004];
 },32,'d5ebec');
 quill(m,[.121,.184,.065],1,.197);
 stud(m,[.136,.198,.071],.027,d.gem,gold);
}
function folios(m,d){
 pelt(m,'ccdbdd');
 const belt=strap(m,1,d.trim);
 const paperSheet=(s,k,u,v)=>[s*(.023+.072*v-.023*u+.013*k),
  .346-.199*u-.034*k+.017*v,.141+.017*sin(PI*u)-.029*v+.009*k];
 for(const s of both)for(let k=0;k<3;k++){
  const point=(t,u,h=0)=>shift(paperSheet(s,2-k,t,u),0,0,h);
  strip(m,9,(t,w)=>point(t,(w+1)*.5),k===0?'b88743':k===1?'dfb86e':paper,BROCADE);
  wire(m,row(8,t=>point(t,0)),.0024,gold);
  for(let j=0;j<7;j++){
   const y=.183+j*.099;
   wire(m,[point(y,.13,.0025),point(y,j%3===1?.56:.79,.0025)],.00131,j?'8d6c4f':red,LEATHER,3);
  }
 }
 stud(m,shift(belt(.39),0,-.034,.026),.026,red);
 for(let j=0;j<3;j++){
  const a=[-.141+.012*j,.058,.05+j*.034],b=shift(a,-.019,-.157+.018*j,.023);
  m.rod(a,b,.018,.018,paper,BROCADE,8);
  m.rod(lerp(a,b,.17),lerp(a,b,.303),.02,.02,red,LEATHER,8,false);
 }
}
function icePages(m,s,d){
 spaulder(m,s,d,.079,BROCADE);
 for(let j=0;j<3;j++){
  const P=(u,v)=>{
   const a=1.27*v-.098*j,r=.072+.052*sin(PI*.67*u)-.003*j;
   return [s*(.012+r*cos(a)),.041-.172*u+.037*j+.014*v,(r+.017)*sin(a)];
  };
  strip(m,11,(u,k)=>P(.5+k*.5,u*2-1),j===0?d.trim:j===1?d.base:d.field);
  wire(m,row(11,t=>P(1,t*2-1)),.0034,d.bright);
 }
 fur(m,(t,u,h=0)=>{
  const a=TAU*t,r=.074+.013*h+.021*u;
  return [s*(.018+r*sin(a)),.072-.052*u-.019*sin(a),.011*cos(a)+r*cos(a)];
 },19,'dce4e0');
 jewel(m,plane([.111*s,-.013,.062],[s,.32,.46]),.02,d.gem,gold,1.627);
}

function nurse(m,d){
 // A folded linen wimple drawn back off the brow and pinned behind the ears.
 const Q=band(m,d,.02);
 const veil=(t,v)=>{
  const a=(t-.5)*3.58;
  return [(.129+.046*v)*sin(a),.19+.021*cos(a)-(.234+.046*cos(4*a))*v,
   -.042-(.164+.066*v)*cos(a)-.038*v+.008*sin(7*a+v)];
 };
 for(let i=0;i<10;i++)strip(m,25,(t,h)=>veil(t,(i+.5+h*.5)/10),i===9?d.edge:i===8?d.trim:paper,i===9?METAL:BROCADE);
 courses(m,[0,0,-.016],[[.179,.124,.146],[.226,.135,.149],[.268,.117,.112],[.29,.082,.068,-.024,-.038],[.287,.027,.023,-.038,-.044]],
  [d.trim,paper,'e9d4ab',d.base],[BROCADE,BROCADE,BROCADE,BROCADE],22,0,.63,(p,a)=>shift(p,0,.018*cos(a)+.008*sin(5*a)));
 for(const s of both){
  const p=Q(s*1.3,.006,.018);
  stud(m,p,.018,d.gem);
  wire(m,[p,shift(p,.015*s,-.061)],.0022,gold);
  stud(m,shift(p,.015*s,-.066),.008,paper);
 }
 star(m,plane([0,.224,.146],[0,.25,1]),.036,8,d.trim,ENAMEL);
 stud(m,[0,.225,.151],.011,d.gem);
}
function medicine(m,d){
 roll(m,d,.166,.356,-.028,paper);
 roll(m,d,.123,.398,.014,d.trim);
 const P=strap(m,-1,'954f28',LEATHER,.018);
 stud(m,shift(P(.402),0,0,.008),.021,d.gem);
 // A long rolled dressing, a scalloped flap and two stoppered bottles.
 const bag=new Forge();
 courses(bag,zero,[[-.074,.071,.029],[-.059,.092,.039],[.027,.096,.042],[.05,.077,.028]],
  [hide,'905433','714429'],[LEATHER,LEATHER,LEATHER],10,0,.54);
 const flap=[[-.087,.044,.037],[.087,.044,.037],[.085,.009,.048],[0,-.038,.066],[-.085,.009,.048]];
 bag.panel(flap,d.trim,LEATHER,.011,hide);
 wire(bag,flap.slice(2),.0034,gold);
 stud(bag,[0,-.011,.063],.016,d.gem);
 for(const s of both){
  const p=[s*.07,.068,0];
  bag.rod(p,shift(p,-s*.07),.026,.026,paper,BROCADE,12);
  bag.rod(shift(p,-s*.014),shift(p,-s*.026),.028,.028,d.trim,LEATHER,12,false);
 }
 m.stamp(bag,[.105,.079,.094],.364,1,.079,-.18);
 for(const s of both){
  const center=[-.12+.026*s,.009,.075];
  wire(m,[[-.114,.066,.041],center],.021,hide,LEATHER,7);
  courses(m,center,[[0,.017],[.058,.024],[.073,.012],[.089,.013],[.102,.009]],
   [s<0?'159286':'b34023',d.gem,gold,hide],[ENAMEL,ENAMEL,METAL,LEATHER],8,0,.37);
  courses(m,center,[[-.003,.018],[.01,.024],[.031,.025],[.036,.025]],[hide,'93411d',gold],[LEATHER,LEATHER,METAL],8,0,.27);
 }
}
function foldedLinen(m,s,d){
 spaulder(m,s,d,.083,BROCADE);
 const Q=(t,u,h=0)=>{
  const a=(t-.5)*3.72,r=.079+.036*u+h;
  return [s*(.017+r*cos(a)),.019-u*(.106+.024*cos(a*4))-.021*cos(a)+.009*sin(5*a),(r+.016)*sin(a)];
 };
 for(let j=0;j<5;j++)strip(m,18,(t,k)=>Q(t,(j+.5+.5*k)/5),[d.base,paper,d.base,d.trim,d.bright][j],j===4?METAL:BROCADE);
 for(const u of [.628,.897])wire(m,row(23,t=>Q(t,u,.002)),.0028,gold);
 const pin=plane([s*.126,-.067,.019],[s,.12,.276]);
 star(m,pin,.041,8,d.bright);jewel(m,pin,.019,d.gem);
}

function sunHelmet(m,d){
 // A comb of horsehair sweeps back from the sun boss into a bronze spine.
 courses(m,[0,0,-.014],[[.168,.119,.136],[.183,.13,.145],[.198,.126,.143],[.221,.122,.141],
  [.263,.103,.119],[.281,.068,.087],[.289,.012,.031]],
  [d.edge,d.trim,d.bright,d.base,d.field,d.edge],[METAL,ENAMEL,METAL,STEEL,STEEL,METAL],
  20,0,.534,(q,a)=>shift(q,0,.009*cos(a)-.029*(1-cos(a))*.5,-.047*Math.max(0,-cos(a))**2));
 const crest=(t,h,x=0)=>{
  const a=.255+2.131*t,r=.113+h;
  return [x,.176+r*sin(a)-.061*t*t,r*1.041*cos(a)-.022-.049*t];
 };
 for(const s of both){
  strip(m,20,(t,v)=>crest(t,.117+.063*v+.03*sin(PI*t),.018*s),i=>i%3?'981419':'df4120');
  strip(m,20,(t,v)=>crest(t,.063+.017*v,.024*s),d.edge,METAL);
  wire(m,row(20,t=>crest(t,.079,.023*s)),.005,gilt);
  const flap=(t,v)=>[s*(.116+.012*sin(PI*t)),.173-.141*t+.027*v*t,.032+.046*v-.024*t];
  strip(m,9,flap,d.base,STEEL);
  for(const k of both)wire(m,row(9,t=>flap(t,k)),.0041,d.bright);
  stud(m,[s*.121,.147,.076],.015,d.gem);
 }
 strip(m,20,(t,v)=>crest(t,.18+.03*sin(PI*t),.018*v),i=>i%2?'d33513':'ad1820');
 const P=plane([0,.212,.138],[0,.14,1]);
 star(m,P,.058,12);jewel(m,P,.026,d.gem);
}
function sunHarness(m,d){
 for(let j=0;j<4;j++){
  const y=.056+.054*j,r=.117+.004*j*j;
  courses(m,[0,y,0],[[0,r+.004,.099+.012*j],[.011,r+.009,.105+.012*j],[.048,r+.003,.106+.012*j],[.087,r,.09+.012*j]],
   [d.bright,d.base,j<3?'764224':d.field],[METAL,STEEL,STEEL],16,0,.367,(q,a)=>shift(q,0,-.019*cos(a)+.006*cos(4*a)));
 }
 roll(m,d,.152,.385,0,d.trim);
 m.rod([0,.244,.128],[0,.244,.166],.061,.066,d.trim,ENAMEL,12);
 const P=plane([0,.244,.17],[0,0,1]);
 star(m,P,.121,16,d.bright);
 jewel(m,P,.041,d.gem,d.edge,1,12);
 for(const s of both)for(let j=0;j<3;j++){
  const path=row(7,t=>[s*(.034+.112*t),.209-.039*j+.074*t*t,.144-.009*j-.069*t*t]);
  wire(m,path,[.004,.006,.006,.006,.005,.005,.003,.001],gilt);
 }
}
function sunGuard(m,s,d){
 spaulder(m,s,d,.092,STEEL,3);
 for(let j=0;j<4;j++){
  const p=(t,v,h)=>[s*(.08+.077*sin(1.67*t)+.016*h),
   .012+(.149-.047*j)*t+.031*v-.007*j,.059-(.205-.021*j)*t+.01*v];
  leaf(m,p,j%2?d.base:d.field,gilt,7,STEEL);
 }
 const P=plane([s*.101,.026,.067],[s,.71,.61]);
 star(m,P,.061,12);jewel(m,P,.032,d.gem,gilt);
}

function seaCap(m,d){
 // Fold the brim up against the crown on three sides. The highest corner
 // tips toward the shield hand, the white feather towards the sword.
 const point=(t,u,h=0)=>{
  const a=TAU*t-.406,fold=.5+.5*cos(3*(a+.406));
  const r=.112+u*(.039+.069*fold)+h;
  return [r*sin(a),.189+.027*sin(a)-.012*u+u*u*(.037+.063*(1-fold)),(r+.018)*cos(a)-.023];
 };
 courses(m,[0,0,-.021],[[.155,.114,.134],[.181,.128,.145],[.252,.117,.128],[.273,.096,.11],[.284,.044,.055]],
  [d.trim,d.base,d.trim,d.base],[BROCADE,BROCADE,BROCADE,BROCADE],20,0,.57,(p,a)=>shift(p,0,.024*sin(a)+.01*cos(a)));
 for(let j=0;j<7;j++)strip(m,36,(u,k)=>point(u,(j+.5+k*.5)/7),j===6?d.edge:j===4?d.trim:d.base,j===6?METAL:BROCADE);
 for(const u of [.76,.96])wire(m,row(36,t=>point(t,u,.001)),.0037,d.bright);
 for(let j=0;j<3;j++){
  leaf(m,(t,v,h)=>[.117+.069*t+.041*v,.232+(.138-.047*j)*t+.043*sin(PI*t)+.018*v,-.003-(.216-j*.02)*t+.012*h],
   [paper,d.field,d.trim][j],d.edge,8,BROCADE);
 }
 const badge=plane([.146,.243,.067],[.67,.23,1]);
 star(m,badge,.043,10,d.bright);jewel(m,badge,.025,d.gem);
}
function seaCoat(m,d){
 for(const s of both){
  const lapel=(t,u)=>[s*(.098-.086*t+.038*u),.403-.206*t+.013*u,.106+.043*t-.024*u];
  strip(m,8,lapel,d.trim);
  for(const k of both)wire(m,row(8,t=>lapel(t,k)),.004,d.bright);
  for(let j=0;j<4;j++){
   const at=t=>[s*(.012+.061*t),.242-.043*j+.012*t+.009*sin(PI*t),.153-.014*j-.017*t*t];
   wire(m,row(7,at),.0034,d.bright);
   stud(m,at(1),.009,d.edge);stud(m,at(0),.007,d.trim);
  }
 }
 roll(m,d,.124,.394,.013,paper);
 const p=[0,.306,.149];
 wire(m,[[0,.35,.141],p,[0,.267,.164]],.004,d.bright);
 wire(m,[[-.027,.324,.147],[.027,.324,.147]],.0037,d.bright);
 wire(m,[[-.034,.302,.157],[-.025,.284,.16],[0,.268,.165],[.025,.284,.16],[.034,.302,.157]],.004,d.bright);
 stud(m,[0,.34,.151],.012,d.gem);
}
function epaulette(m,s,d){
 spaulder(m,s,d,.083,BROCADE);
 const p=[s*.026,.033,0];
 courses(m,p,[[-.039,.093,.114],[-.021,.109,.127],[-.012,.111,.128],[.006,.103,.123],[.015,.082,.097],[.026,.029,.041]],
  [d.trim,d.bright,d.edge,d.trim,d.base],[LEATHER,METAL,METAL,ENAMEL,ENAMEL],16,0,.27,(v,a)=>shift(v,0,-.023*s*sin(a)));
 for(let j=0;j<15;j++){
  const a=-.094+j*.236;
  const q=(r,y)=>[s*(.026+(.109+r)*sin(a)),y-.022*sin(a),(.124+r)*cos(a)];
  const top=q(-.006,.021),low=q(.012,-.079-.027*sin(a)+.009*cos(4*a));
  wire(m,[top,q(.007,-.003),low],[.006,.009,.006],j%2?d.edge:d.bright,METAL,5);
  m.rod(low,shift(low,.004*s,-.021),.01,.006,j%2?d.bright:d.field,j%2?METAL:BROCADE,5);
 }
 jewel(m,plane([s*.036,.053,.008],[s*.41,1,.09]),.031,d.gem);
}

function stoneCap(m,d){
 const P=band(m,d,.011,-.019);
 courses(m,[0,0,-.019],[[.193,.123,.141],[.215,.132,.138],[.251,.116,.124],[.282,.09,.102],[.292,.036,.067]],
  [d.field,d.base,'3b495b',d.base],[LEATHER,BROCADE,BROCADE,BROCADE],18,0,.52,(q,a)=>shift(q,0,-.019*sin(a)));
 // Smoked lenses ride on the brow. Their brass bridge leaves the eyes
 // below entirely open, even in profile.
 for(const s of both){
  const pin=[s*.048,.211,.117];
  const J=plane(pin,[s*.42,.099,1]);
  const circle=(r,h)=>Array.from({length:12},(_,i)=>J(r*cos(TAU*i/12),r*sin(TAU*i/12),h));
  m.join(circle(.043,-.023),circle(.046,.019),hide,LEATHER);
  m.join(circle(.046,.019),circle(.039,.025),i=>i%2?d.edge:d.bright,METAL);
  m.fan(circle(.039,.025),'1a4051',ENAMEL,J(.006,.003,.034));
  m.tri(J(-.023,.021,.031),J(.009,.021,.032),J(-.028,-.013,.03),'77bac4',ENAMEL);
  wire(m,[J(.037*s,0),P(s*1.17,.006,.012),P(s*1.581,.006,.013)],.009,d.field,LEATHER);
 }
 wire(m,[[-.016,.216,.141],[0,.226,.147],[.016,.216,.141]],.005,d.bright);
}
function apron(m,d){
 roll(m,d,.125,.399,.016,d.base);
 const point=(x,t,h=0)=>[x*(.082+.058*t),.341-.266*t+.016*x*x,.136+.013*sin(t*PI)-.017*t-.035*x*x+h];
 for(let j=0;j<9;j++)strip(m,10,(u,k)=>point(2*u-1,(j+.5+.5*k)/9),j===0?hide:d.field,LEATHER);
 wire(m,row(10,t=>point(2*t-1,0)),.005,gold);
 for(const s of both){
  const path=[point(s,1),point(s,.19),point(s,0),[s*.112,.384,.076],[s*.093,.418,.024]];
  wire(m,path,.014,hide,LEATHER,6);wire(m,path.map(v=>shift(v,0,0,.014)),.0028,d.edge);
  for(let j=0;j<4;j++)stud(m,point(s,.072+j*.246,.014),.0067,d.edge);
 }
 // Hinged dividers, one leg marked in unequal courses like the city wall.
 for(const s of both){
  const a=point(0,.194,.012),b=point(s*.51,.738,.012);
  m.rod(a,b,.009,.004,'93a7b3',STEEL,5);
  m.rod(b,shift(b,.009*s,-.03,-.005),.005,0,gilt,METAL,5);
 }
 wire(m,row(12,t=>point(.548*(t*2-1),.607+.065*sin(PI*t),.015)),.005,d.edge);
 stud(m,point(0,.186,.013),.018,d.trim);
 const p=[-.149,.026,.074];
 for(let i=0;i<3;i++){
  const handle=shift(p,.024*i,.062-.017*i,.009*i);
  m.rod(handle,shift(handle,-.014,-.193,.024),.009,.007,hide,LEATHER,6);
  m.rod(handle,shift(handle,.004,.034),.014,.011,'8eaac3',STEEL,6);
 }
 wire(m,[[-.089,.051,.083],[-.136,.018,.118],[-.176,.013,.102],[-.14,.061,.025]],.012,d.field,LEATHER);
}
function voussoirs(m,s,d){
 spaulder(m,s,d,.089,LEATHER,2);
 for(let j=-3;j<=3;j++){
  const a=j*.436;
  const q=(u,v,r=0)=>{
   const angle=a+v*.206,depth=.057+.061*sin(1.499*u)+r;
   return [s*(.018+depth*cos(angle)),.061-u*(j===0?.138:.152),(.017+depth)*sin(angle)];
  };
  const edge=(u,v)=>q(u,v,.004);
  const plate=[edge(.068,-.78),edge(.068,.78),edge(.82,1),edge(1,.57),edge(1,-.57),edge(.82,-1)];
  m.fan(plate,j===0?d.field:j%2?d.base:'7f8d99',j===0?LEATHER:STEEL,q(.543,0,.023));
  loop(m,plate,.0038,d.edge);
  const pin=plane(q(.567,0,.024),[s*cos(a),.379,sin(a)]);
  jewel(m,pin,j===0?.017:.009,j===0?d.gem:brass,d.bright);
 }
}

export const guilds={
 ...nightOrders,
 lancer:{head:sunHelmet,torso:sunHarness,shoulder:sunGuard},
 corsair:{head:seaCap,torso:seaCoat,shoulder:epaulette},
 mason:{head:stoneCap,torso:apron,shoulder:voussoirs},
 ranger:{head:huntCap,torso:huntCoat,shoulder:leaves},
 censer:{head:brazierCrown,torso:keeper,shoulder:lamps},
 scribe:{head:inkHat,torso:folios,shoulder:icePages},
 mender:{head:nurse,torso:medicine,shoulder:foldedLinen}
};
