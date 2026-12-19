// Bellfounder. Worn copper, violet damask, saffron silk and turquoise glass.
// The open belfry and fluted shoulder cops echo Vesna's broken mould. Every
// piece is forged in joint space, leaving Mara's portrait and hands intact.
import {PI,TAU,sin,cos,shift,zero,tint,blend,METAL,CLOTH,SKIN,GLOW,brass,gold,gilt,ivory} from './forge.mjs';
import {LEATHER,ENAMEL,BROCADE,STEEL} from './materials.mjs';
import {courses} from './gilding.mjs';
import {embroidery,satin} from './embroidery.mjs';

const purple='63234d',plum='371838',silk='953869',wine='8c243a',russet='b5421a',
 charcoal='171b2c',copper='b35729',amber='f58927',light='ffd56c',turquoise='48ebdb',
 verdigris='13666c',enamel='12384c',leather='512321';
const both=[-1,1];
const row=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));
const ribbon=(m,n,p,c,tag=CLOTH)=>m.join(row(n,t=>p(t,-1)),row(n,t=>p(t,1)),c,tag,false);
const chain=(m,points,r=.003,c=gold)=>m.tube(points,r,c,METAL,5);
const bead=(m,p,r,c=gilt)=>m.oval(p,[r,r,r],c,METAL,6,3);

function seal(m,p,r,center=turquoise){
 const rim=(k,h)=>Array.from({length:8},(_,i)=>shift(p,sin(i*PI/4)*r*k,cos(i*PI/4)*r*k,h*r));
 const outer=rim(1,.03),inner=rim(.78,.28),glass=rim(.61,.33);
 m.join(outer,inner,i=>i%3?gilt:gold,METAL);
 m.join(inner,glass,enamel,ENAMEL);
 m.fan(glass,center,ENAMEL,shift(p,0,0,.62*r));
 m.tri(glass[6],glass[7],shift(p,0,.17*r,.6*r),ivory,GLOW);
}
// A hollow mouth over a dark cavity, a hanging clapper and rolled lip.
function bell(m,p,r){
 m.lathe(p,[[0,r],[.23*r,r],[.57*r,.69*r],[1.23*r,.56*r],[1.45*r,.39*r],[1.51*r,.11*r]],
  j=>[gilt,gold,copper,gold,brass][j],METAL,10,0,.3,null,false);
 m.rod(shift(p,0,.08*r),shift(p,0,.32*r),r*.85,r*.55,leather,METAL,9);
 bead(m,shift(p,0,-.071*r),.28*r,gilt);
}
export function belfry(m){
 // A low headband sits above the brow, with a chased arch behind the bun.
 const circlet=(a,h,r=.111)=>[r*sin(a),.177+.018*(1-cos(a))+h,(r+.013)*cos(a)-.022];
 for(const [h,c,tag] of [[-.007,gold,METAL],[.001,purple,BROCADE],[.009,plum,BROCADE],[.017,gilt,METAL]]){
  ribbon(m,36,(u,v)=>circlet(TAU*u,h+.004*v),c,tag);
 }
 for(let i=0;i<18;i++)bead(m,circlet(TAU*i/18,.004,.114),.004,i%3?gilt:turquoise);
 const arch=(u,v)=>[v*.187*cos(PI*u),.094+v*(.167*sin(PI*u)+.088*(1-Math.abs(2*u-1))**2),-.159+.013*cos(TAU*u)];
 for(const [v,c] of [[.9,gilt],[.944,verdigris],[.988,enamel],[1.032,copper],[1.076,gilt]]){
  ribbon(m,36,(t,k)=>arch(t,v+.022*k),c,c===enamel||c===verdigris?ENAMEL:METAL);
 }
 for(let j=1;j<12;j++){
  const p=arch(j/12,1);
  if(j%2)bead(m,shift(p,0,0,.002),.007,gilt);
  else seal(m,p,j===6?.018:.012);
 }
 // Two side bells, suspended outside Mara’s earrings and loose hair.
 for(const s of both){
  const side=(x,y,z=0)=>[s*x,y,z];
  const rim=side(.179,.093,-.145),elbow=side(.134,.184,-.011);
  chain(m,[rim,side(.168,.107,-.081),side(.152,.136,-.046),elbow,side(.097,.181,.024)],.008,gold);
  seal(m,elbow,.019,amber);
  chain(m,[elbow,side(.139,.086,.011)],.0024,gilt);
  bead(m,side(.137,.133,.003),.007,turquoise);
  bell(m,side(.139,.052,.011),.023);
  const pt=(x,y,z)=>side(x,y,z);
  const wing=[pt(.008,.188,.104),pt(.084,.184,.078),pt(.123,.243,.024),pt(.061,.208,.086),pt(.021,.224,.103)];
  m.fan(wing,copper,METAL,pt(.051,.201,.105));
  chain(m,wing,.0033,gilt);
  for(let j=0;j<3;j++){
   const x=.034*j+.021;
   const base=pt(x,.194+j*.003,.112-.016*j);
   const tip=pt(x+.036,.272-.017*j,.054-.025*j);
   m.tri(base,tip,shift(base,.034*s,.009,-.017),j%2?purple:enamel,ENAMEL);
   chain(m,[base,tip],.0025,gilt);
   bead(m,tip,.0056,gold);
  }
 }
 const central=[[-.032,.218,.113],[0,.292,.061],[.032,.218,.113],[0,.149,.112]];
 m.fan(central,verdigris,ENAMEL,[0,.218,.128]);
 chain(m,[...central,central[0]],.0043,gilt);
 seal(m,[0,.212,.126],.023);
 bead(m,[0,.171,.12],.006,gilt);
}

function wrap(m,h,r,z,colors,twist){
 m.lathe(zero,[[h,r*.78,z*.82],[h+.014,r,z],[h+.038,r*.95,z*.96],[h+.056,r*.72,z*.71]],
  j=>colors[j],BROCADE,22,0,.56,(p,a)=>shift(p,.004*cos(a*3+twist),.017*sin(a*2+twist)-.03*cos(a)-.012*sin(a+twist),.006*sin(3*a+twist)));
}
export function cuirass(m){
 m.lathe(zero,[[0,.121,.092],[.133,.096,.083],[.278,.147,.117],[.36,.138,.093],[.42,.071,.06]],purple,BROCADE,17);
 m.lathe(zero,[[.359,.056,.055],[.468,.05,.05],[.505,.045,.043]],'ac643f',SKIN,12);
 // Overlapping hammered courses. Alternating ribs pick up the forge light.
 for(let j=0;j<4;j++){
  const r=[.12,.117,.141,.155][j],z=[.094,.099,.125,.131][j];
  courses(m,[0,.058+.064*j,0],[[0,r,z],[.009,r+.005,z+.004],[.02,r+.003,z+.003],[.064,r-.002,z-.004],[.101,r-.009,z-.01]],
   (i,k)=>i===0?gilt:i===1?copper:k%3?enamel:verdigris,[METAL,METAL,ENAMEL,STEEL],24,0,.32,
   (p,a)=>shift(p,0,-.018*cos(a)+.0027*sin(6*a)));
 }
 for(const s of both){
  const arc=(t,n)=>[s*(.113-.085*t+.014*n),.351-.2*t+.009*n,.094+.068*sin(t*PI*.72)];
  ribbon(m,12,arc,leather,LEATHER);
  for(const k of both)chain(m,row(12,t=>arc(t,k)),.0035,gold);
  for(let j=0;j<4;j++)bead(m,arc(.24+j*.167,0),.005,gilt);
 }
 wrap(m,.341,.174,.139,[plum,purple,silk],.68);
 wrap(m,.374,.134,.118,[russet,amber,'f9b838'],1.49);
 wrap(m,.393,.104,.095,[wine,russet,amber],2.08);
 seal(m,[0,.252,.146],.044,amber);
 for(const s of both)chain(m,[[s*.064,.259,.149],[s*.036,.192,.16],[0,.17,.15]],.0033,gilt);
 bell(m,[0,.127,.148],.03);
 courses(m,zero,[[.002,.137,.109],[.012,.138,.112],[.061,.132,.107],[.07,.126,.103]],
  [gold,leather,copper],[METAL,LEATHER,METAL],20,0,.24,(v,a)=>shift(v,0,-.01*sin(a)));
 for(let j=-3;j<=3;j++){
  const t=.39*j;
  seal(m,[.138*sin(t),.037-.01*sin(t),.111*cos(t)],j?.011:.032,j?gold:turquoise);
 }
}
export function shoulder(m,s){
 m.lathe(zero,[[-.223,.048,.052],[-.182,.056,.057],[-.132,.064,.067],[-.043,.069,.075],[.029,.056,.061]],
  j=>[plum,copper,silk,purple][j],BROCADE,12,0,.38);
 // The flare of each bell is cut high on the inside so the upper arm can
 // come home against the ribcage when the sword is lowered.
 const p=[.029*s,0,0];
 const field=i=>i%3===0?METAL:ENAMEL;
 courses(m,p,[[-.111,.104,.118],[-.103,.111,.125],[-.091,.109,.124],[-.084,.097,.113],
  [-.063,.09,.106],[-.011,.089,.101],[.027,.082,.09],[.056,.059,.069],[.069,.026,.034],[.073,.011,.014]],
  (j,i)=>[brass,gilt,gold,copper,i%3===0?gold:enamel,i%3===0?gilt:verdigris,copper,gold,gilt][j],
  [METAL,METAL,METAL,METAL,field,field,METAL,METAL,METAL],18,0,.46,(v,a)=>shift(v,0,-.027*s*sin(a)+.039*Math.max(0,-s*sin(a))));
 for(let i=-4;i<=4;i++){
  const a=PI*.5*s+i*PI/9;
  const at=(d,h,r)=>shift(p,r*sin(a+d),h-.027*s*sin(a+d),(r+.014)*cos(a+d));
  m.fan([at(0,.039,.079),at(-.126,-.017,.09),at(0,-.061,.095),at(.126,-.017,.09)],
   i%2?gold:purple,i%2?METAL:ENAMEL,at(0,-.016,.098));
  bead(m,at(0,-.093,.111),.007,i%2?gilt:turquoise);
 }
 seal(m,shift(p,0,-.017,.102),.026);
}

export function apron(m){
 // Pleated leather below the belt. The front hangs between two independent
 // thigh panels so Mara can clear a stair without stretching the embroidery.
 const cut=(a,t)=>{
  const flare=t*(.082+.013*cos(a*12)+.008*sin(a*7));
  return [(.124+flare)*sin(a),.019-(.239-.063*cos(a)+.027*sin(a*4))*t,(.101+.78*flare)*cos(a)];
 };
 for(let i=0;i<36;i++){
  ribbon(m,7,(t,d)=>cut(TAU*(i+.5+d*.5)/36,t),i%3?purple:plum,LEATHER);
 }
 chain(m,row(36,u=>cut(u*TAU,1)),.005,gold);
 const panel=(t,u)=>[(.067+.023*t)*u,.014-.351*t+.05*t**5*u*u,.117+.117*t+.012*sin(t*PI)-.015*u*u];
 for(let i=0;i<8;i++){
  const c=[copper,amber,leather,leather,leather,leather,amber,copper][i];
  ribbon(m,8,(t,k)=>panel(t,(i+.5+.5*k)/4-1),c,i===0||i===7?METAL:LEATHER);
 }
 for(const s of both){
  chain(m,row(11,t=>panel(t,.73*s)),.0033,gilt);
  for(let j=0;j<4;j++)bead(m,panel(.134+j*.21,s*.851),.005,gold);
  const q=(t,k)=>shift(panel(t,s*k),0,0,.005);
  chain(m,[q(.153,0),q(.318,.543),q(.485,0),q(.626,.518),q(.811,0)],.003,gold);
 }
 for(const t of [.317,.631])seal(m,shift(panel(t,0),0,0,.006),.021,t>.5?amber:turquoise);
 chain(m,row(14,t=>panel(.94,2*t-1)),.004,gilt);
}
export function thigh(m,s){
 m.lathe(zero,[[-.298,.047,.056],[-.211,.056,.069],[-.114,.067,.078],[.018,.074,.073]],plum,CLOTH,10);
 const flap=(u,t)=>{
  const a=-.093+3.43*u,fold=.008*cos(36*u+t);
  const n=.106*t+fold;
  return [s*((.054+n)*sin(a)+.02*t),.013-t*(.29+.09*sin(u*PI)+.061*u+.019*cos(4*PI*u)),
   (.101+.674*n)*cos(a)];
 };
 for(let i=0;i<20;i++){
  ribbon(m,8,(t,k)=>flap((i+.5+.5*k)/20,t),i<3?wine:i%5===0?plum:purple,BROCADE);
 }
 // Bronze lappets pinned individually to the robe.
 for(let j=0;j<7;j++){
  const u=(j+.5)/7,k=j%2?.581:.651;
  const pt=(d,t)=>{
   const a=PI*(u+.062*d);
   return shift(flap(u+.062*d,t),s*.013*sin(a),0,.017*cos(a));
  };
  ribbon(m,9,(t,d)=>pt(d,k*t-.05*d*d*t),j%2?enamel:verdigris,ENAMEL);
  for(const d of both)chain(m,row(5,t=>pt(d,t*(k-.05))),.0027,copper);
  const edge=[pt(-1,k-.05),pt(0,k),pt(1,k-.05)];
  chain(m,edge,.003,gilt);
  bead(m,pt(0,k-.095),.008,amber);
 }
 for(const [h,c] of [[.85,gold],[.916,amber],[.977,gilt]]){
  ribbon(m,20,(u,k)=>shift(flap(u,h+k*(h===.916?.038:.011)),s*.004*sin(PI*u),0,.004*cos(PI*u)),c,h===.916?CLOTH:METAL);
 }
}
export function mantle(m){
 const fold=(u,v)=>{
  const w=u*2-1;
  const foot=.77+.078*cos(PI*w)+.035*cos(12*w);
  // Ease the silk over the top of the fluted cuirass at the shoulder
  // blades; the lining still meets the neck roll and both pauldrons.
  const ease=(.042*cos(PI*.5*Math.min(1,v/.201))+.038*sin(PI*Math.min(1,v/.37)))*(1-w*w);
  return [w*(.149+.348*v)-.049*v+.021*v*sin(9*u),.401-foot*v+.026*v*sin(9*u),
   -.096-.144*v-.315*v*v+.027*cos(37*u+v*1.72)*(.56+v)+.03*w*w-ease];
 };
 for(let i=0;i<30;i++)for(let j=0;j<18;j++){
  const a=i/30,b=(i+1)/30,t=j/18,v=(j+1)/18;
  const edge=i===0||i===29||j===17||j===15;
  const col=edge?gold:j===16?amber:blend(plum,silk,.58+.2*cos(i*1.21)-.09*sin(v*6));
  m.quad(fold(a,t),fold(b,t),fold(b,v),fold(a,v),col,edge?METAL:BROCADE);
 }
 const sew=embroidery(m,30,18,fold);
 const line=(points,r=.005,c=gilt,z=.0018)=>satin(sew,points,r,c,z);
 // A large embroidered bell reads from the normal tactical angle. Its
 // threads bend along the weave in the same dynamic mesh as the silk.
 for(const s of both){
  const p=(u,v)=>[.5+s*u,v];
  const arch=[p(0,.229),p(.089,.259),p(.134,.335),p(.155,.46),p(.187,.52),p(.227,.558)];
  line(arch,.018,gold);line(arch,.006,light,.0028);
  line([p(.19,.254),p(.226,.329),p(.236,.402)],.006);
  line([p(.254,.207),p(.31,.339),p(.301,.451)],.004);
  line([p(.017,.274),p(.058,.363),p(.061,.48)],.006,amber);
  for(let j=0;j<7;j++){
   const t=.195+j*.093;
   sew([p(.389,t-.027),p(.419,t),p(.389,t+.027),p(.355,t)],j%2?gold:gilt);
  }
 }
 for(const y of [.524,.574])line([[.278,y],[.722,y]],.009,gilt,.0036);
 for(const [r,y] of [[.042,.193],[.052,.622]]){
  line(row(16,t=>[.5+r*sin(TAU*t),y+.77*r*cos(TAU*t)]),.01,gilt,.0023);
 }
}
export function sash(m,i){
 const at=(u,v)=>{
  const t=u-.055*u**5*(1-Math.abs(v)),side=i?1:-1;
  return [side*(.099+t*(.233+.106*sin(t*PI)))-.061*t+.048*v*sin(5*t+i),
   .402-.04*i-.225*t+.062*t*cos(7*t+i)+.046*v*cos(5.47*t+i),-.088-t*(i?.86:.948)+.011*v*sin(6*t)];
 };
 for(let j=0;j<6;j++){
  const c=j===0||j===5?gilt:i?j%2?russet:amber:j%2?verdigris:enamel;
  ribbon(m,18,(u,v)=>at(u,(j+.5+v*.5)/3-1),c,j===0||j===5?METAL:BROCADE);
 }
 for(const t of [.736,.788,.889]){
  ribbon(m,6,(u,k)=>shift(at(t+.008*k,2*u-1),0,-.001),gilt,METAL);
 }
}
