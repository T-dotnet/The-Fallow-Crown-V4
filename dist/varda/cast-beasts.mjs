// The four-leg solver owns the shoulder, jaw, tail and all four hooves.
// These profiles are cut on those pivots so the original charge still lands.
import {Forge,PI,TAU,sin,cos,zero,shift,tint,lerp,gold,gilt,brass,METAL,
 ENAMEL,FUR,HORN,STEEL,GLOW,LEATHER,BROCADE} from '../shrine/forge.mjs';
import {direct,remake,drop,line,sides,bezel} from '../v2/glassfen/foes-craft.mjs';
import {wire} from './cast-regalia.mjs';
import {prism} from './cast-helms.mjs';

const dark='211826',bone='ffecc4';
const coats={
 // Coat, chin, breadth, snout length and saddle cut.
 feast:['bf6c25','ffcd7d',1.06,.324,4],
 witness:['473344','dbc497',.93,.351,2],
 dye:['272153','928cc4',.98,.34,3],
 cistern:['b1885c','7b4827',1.11,.323,5],
 glass:['c8e1ef','fbf3e0',.99,.365,3],
 hospice:['534653','b9a091',.9,.345,2],
 courier:['d0965b','fff0c5',.83,.391,1],
 salvage:['51473c','9f8364',1.04,.333,4],
 toll:['582e24','a45e37',1.02,.346,3]
};

function spiral(m,s,hydraulic){
 const p=t=>[s*(.136+.177*sin(t*2.19)),.119+(.198-.127*t)*sin(t*5.86),
  .043+(.181-.077*t)*cos(t*5.86)];
 const radius=t=>.064*(1-t)+.004;
 m.tube(line(21,p),line(21,radius),hydraulic?'ce7d37':bone,hydraulic?METAL:HORN,8);
 for(let i=1;i<16;i++){
  const t=i/19,r=radius(t)+.004;
  m.rod(p(t),p(t+.018),r,r-.002,i%4?hydraulic?brass:'b18955':gilt,i%4&&!hydraulic?HORN:METAL,8,false);
 }
 if(hydraulic){
  // A piston feeds each scroll, terminating in a bright working band.
  const a=[s*.144,.171,-.012],b=p(.268);
  m.rod(a,b,.026,.026,bone,STEEL,9);
  m.rod(a,lerp(a,b,.62),.045,.039,brass,METAL,10);
  m.rod(lerp(a,b,.59),lerp(a,b,.69),.044,.044,gilt,METAL,10);
 }
}
function mane(m,wolf){
 // A two-tier collar of swept locks around the ears and beneath the jaw.
 const count=wolf?13:19;
 for(let i=0;i<count;i++){
  const a=(i/count-.5)*TAU;
  if(wolf&&Math.abs(a)<.66)continue;
  const P=(u,r,z)=>[sin(a+u)*r,.031+cos(a+u)*r*.93,z];
  const d=(i%2?.285:.318)-(wolf?.016:0);
  const root=P(0,.13,.156),tip=P(.066,d,-.076+.02*cos(i*4)),fold=P(0,.226,.114);
  for(const s of sides){
   const c=wolf?s<0?'7695af':'eefbff':s<0?'9a451e':i%2?'f39724':'ffca54';
   const mid=P(s*.185,.224,.04);
   m.tri(root,mid,fold,c,FUR);m.tri(mid,tip,fold,c,FUR);
   m.tri(mid,tip,P(0,.115,-.091),tint(c,.68),FUR);
  }
  wire(m,[root,fold,tip],[.008,.017,.001],wolf?'e2faff':gilt,wolf?FUR:METAL,4);
 }
}
function skull(m,id,colors,coat,ram){
 const [field,shade,trim]=colors,[fur,chin,width,nose]=coat;
 const lion=id==='feast',wolf=id==='glass',saluki=id==='courier',heavy=id==='cistern';
 const material=lion?'bb7022':fur;
 m.oval([0,.033,.065],[.17*width,.179,.208],material,FUR,16,8,.67);
 m.oval([0,-.031,nose-.111],[.108*width,.079,.128],chin,FUR,13,6,.73);
 m.oval([0,-.014,nose+.014],[.069*width,.041,.033],dark,LEATHER,9,5,.57);
 if(lion||wolf)mane(m,wolf);
 for(const s of sides){
  const P=(x,y,z)=>[s*x,y,z];
  if(ram)spiral(m,s,heavy);
  else if(saluki||id==='hospice'){
   // Feathered, pendant ears, tied at the root on the messenger dogs.
   for(let i=-1;i<3;i++){
    const a=P(.117,.144,.079),b=P(.187,.083,.03*i);
    const c=P(.214,-.034,.018*i-.048),d=P(.174,-.16+.023*i,-.128);
    wire(m,[a,b,c,d],[.028,.036,.031,.002],i===2?chin:saluki?'774319':shade,FUR,6);
   }
   m.rod(P(.153,.102,.033),P(.169,.079,.027),.062,.066,saluki?gold:shade,METAL,9);
  }else if(lion){
   m.oval(P(.154,.184,.04),[.079,.081,.051],gold,FUR,9,5);
   m.oval(P(.157,.185,.079),[.043,.052,.024],'6f2417',FUR,9,4);
  }else{
   const peak=wolf?P(.221,.353,-.057):id==='witness'?P(.251,.161,-.156):
    id==='toll'?P(.15,.289,-.03):P(.204,.251,-.146);
   const ear=[P(.056,.124,.078),peak,P(.176,.062,.025)];
   m.fan(ear,fur,FUR,P(.141,.147,-.041));
   bezel(m,ear,P(.146,.166,.054),shade,chin);
   wire(m,ear,[.014,.004,.013],fur,FUR);
  }
  const ridge=[P(.031,.115,.244),P(.109*width,.109,.199),P(.172*width,.061,.085)];
  wire(m,ridge,[.015,.017,.012],gold);
  wire(m,[P(.039,.013,nose-.026),P(.088*width,.046,.214),P(.102*width,.116,.125)],
   .011,shade,LEATHER);
  // Recessed nostrils and the two sides of the chased cheek strap. Keep
  // the orbit clear of the independently animated eyes and lower jaw.
  const nostril=P(.033,-.009,nose+.042);
  m.oval(nostril,[.014,.012,.005],'100d19',LEATHER,6,3);
  wire(m,[P(.018,.001,nose+.045),P(.033,.009,nose+.041),P(.046,.003,nose+.038)],
   [.001,.004,.002],chin,FUR,4);
  const Q=(u,v,h=0)=>P((.156-v*.013+h)*width,.034+u*.05,.165+v*.027+h*.52);
  bezel(m,[Q(1,0),Q(0,1),Q(-1,0),Q(0,-1)],Q(0,0,.014),field,gilt);
  wire(m,[P(.16*width,.086,.142),Q(.6,0),Q(-.9,0),P(.134*width,-.061,.124)],
   [.006,.004,.007,.009],gold,METAL,4);
  if(id==='toll'||id==='witness'){
   // A stamped brass witness or a weighted scale at the temple.
   const p=P(.17,.034,.11);
   m.rod(shift(p,0,.016),shift(p,0,-.044),.007,.007,gold,METAL,6);
   m.oval(shift(p,0,-.05),[.024,.043,.044],id==='toll'?gilt:field,id==='toll'?METAL:ENAMEL,8,4);
  }
  if(wolf)prism(m,P(.071,.124,.071),P(.123,.306,.066),.042,trim);
 }
 // All charges share the same gilded striking point on the brow.
 const tip=[0,.383,-.009],w=heavy?.13:saluki?.063:.102;
 const q=[[-w,.124,.114],[0,.105,.262],[w,.124,.114],[0,.179,-.043]];
 bezel(m,q,[0,.247,.132],field,gilt);
 const r=heavy?.072:lion?.051:.039;
 wire(m,[[0,.139,.201],[0,.223,.122],tip],[r,.86*r,.004],gilt,METAL,7);
 if(heavy){
  m.rod([0,.327,.03],tip,.061,.05,brass,METAL,10);
  m.rod([0,.37,0],tip,.064,.066,gilt,METAL,10);
 }else if(id==='dye'){
  for(const s of sides)wire(m,[[s*.037,.174,.13],[s*.105,.257,.048],[s*.079,.336,-.021]],
   [.014,.032,.002],trim,ENAMEL,6);
 }
 drop(m,[0,.154,.244],.031,.042,trim);
}
function harness(m,id,colors,coat,pack){
 const [field,shade,trim]=colors,[fur,,width,,plates]=coat;
 const ram=id==='cistern'||id==='salvage',lean=id==='courier';
 const R=(lean?.223:.248)*width;
 m.oval(zero,[R,.251,.455],fur,FUR,18,9,.58,([x,y,z])=>[x,y+(lean?.058:0)*Math.max(0,-z*2),z]);
 // A shaped saddle follows the coat. Each visible edge curves down
 // towards the spine, so the lames catch the light from both flanks.
 const at=(t,z,h=0)=>{
  const a=(t-.5)*(lean?3.38:4.08);
  const r=Math.sqrt(1-z*z/.235);
  const skirt=(id==='hospice'?.086:id==='witness'?.054:.016)*Math.abs(sin(a))**3;
  return [sin(a)*(R*r+.027+h),cos(a)*(.249*r+.023+h)-skirt,z];
 };
 const rim=(z,h)=>line(14,t=>at(t,z,h));
 const start=lean?-.221:-.365,step=(.216-start)/plates;
 for(let i=0;i<plates;i++){
  const z=start+i*step,h=.008+(ram?.022:0);
  const rows=[rim(z,0),rim(z+step*.51,h),rim(z+step,h+.008)];
  m.join(rows[0],rows[1],i%2?shade:field,ram?STEEL:BROCADE,false);
  m.join(rows[1],rows[2],i%2?field:shade,ram?STEEL:BROCADE,false);
  wire(m,rows[2],ram?.014:.009,gold);
  for(const t of [.12,.88]){
   const p=at(t,z+step*.47,h+.007),coin=id==='toll';
   const r=coin?.052:lean?.021:.034;
   m.oval(p,[.017,r,r],coin?gilt:trim,coin?METAL:ENAMEL,7,4);
   if(coin)m.oval(shift(p,t<.5?-.011:.011),[.011,.029,.029],brass,METAL,7,4);
   // Both flanks catch light from above. Fold each lozenge into the
   // saddle curvature, with the high point over the seam of its plate.
   const Q=(u,v,d=0)=>at((t<.5?.268:.732)+u*.092,z+step*(.51+.364*v),h+.008+d);
   bezel(m,[Q(-1,0),Q(0,1),Q(1,0),Q(0,-1)],Q(0,0,.022),ram?shade:trim,gilt);
   for(const s of sides){
    const a=Q(s*.695,0,.013),b=Q(s*.203,-.107,.018),c=Q(s*.203,.107,.018);
    m.tri(a,b,c,ram?trim:field,ENAMEL);
   }
  }
 }
 for(const t of [0,1])wire(m,line(12,u=>at(t,start+(.216-start)*u,.019)),.01,gilt);
 if(id==='glass'){
  for(let i=-1;i<=1;i++)prism(m,[.071*i,.225,-.04],[.135*i,i?.363:.445,-.173],.054,trim);
 }else if(id==='feast'||id==='toll'){
  const p=[0,.276,-.086];
  m.lathe(p,[[-.039,.071],[.004,.101],[.031,.094],[.048,.044]],i=>i===1?field:gilt,METAL,12);
  if(id==='feast'){
   for(let i=-2;i<=2;i++){
    const x=.038*i;
    wire(m,[[x,.282,-.037],[x,.365,-.082],[x,.434-.032*Math.abs(i),-.192]],
     [.013,.032,.002],i%2?field:gilt,BROCADE);
   }
  }else{
   m.ring(shift(p,0,.09),.048,.072,gilt,METAL,18,'xy');
   wire(m,[shift(p,0,.031),shift(p,0,.071)],.019,gold);
  }
 }else{
  const kit=new Forge();
  pack(kit,id,colors);
  // Roll long cylinders across the saddle, and tie the pack down
  // independently of the jaw and tail pivots.
  const flat=ram||lean||id==='witness';
  const p=[id==='dye'?-.04:0,ram?.363:.319,-.112];
  m.stamp(kit,p,0,id==='witness'||id==='salvage'?.707:.848,0,flat?-PI/2:0);
  for(const s of sides){
   const x=flat?.066:.088,y=p[1];
   wire(m,[[s*x,y-.105,-.204],[s*x,y+.042,-.167],[s*x,y+.052,-.062],[s*x,y-.092,.003]],
    .012,brass,LEATHER,6);
  }
 }
}
function train(m,id,coat){
 const [fur,chin]=coat;
 if(id==='salvage'||id==='cistern'){
  wire(m,[zero,[0,.079,-.114],[0,.041,-.197],[0,-.053,-.188]],
   [.04,.057,.045,.007],fur,FUR,7);
 }else if(id==='feast'){
  const p=[.136,.336,-.278];
  wire(m,[zero,[.011,.139,-.197],p,shift(p,-.018,.067,.029)],[.027,.024,.019,.01],fur,FUR,8);
  m.oval(p,[.056,.093,.047],'883318',FUR,10,5);
 }else if(id==='courier'||id==='glass'){
  const wolf=id==='glass';
  const path=line(13,t=>[.144*t*t,.088*sin(PI*t)+.227*t,-.408*t+.041*t*t]);
  wire(m,path,line(13,t=>.009+(wolf?.091:.043)*sin(t*PI)+.024*(1-t)),fur,FUR,8);
  for(const s of sides)wire(m,path.map((p,i)=>shift(p,.022*s,-.039*sin(PI*i/13))),
   line(13,t=>.004+(wolf?.061:.042)*sin(t*PI)),chin,FUR,6);
 }else{
  const height={dye:.336,hospice:.172,witness:.244,toll:.29}[id];
  wire(m,[zero,[0,.118,-.119],[.034,height,-.269],[.044,height+.054,-.196]],
   [.041,.061,.052,.002],fur,FUR,8);
 }
}
// With the hounds the ankle tapers into four padded toes. The two rams
// retain their split hooves. All soles still meet the solver's -.074 plane.
function legs(a,id,[field,shade,trim],[fur,chin,width],ram){
 const lean=id==='courier',long=id==='glass'||id==='feast',heavy=id==='cistern';
 for(const {thigh,shank,foot,front,side} of a.legs){
  const f=front?1:-1,k=lean?.76:width;
  remake(direct(thigh),m=>{
   const r=(front?.096:.113)*k;
   m.lathe(zero,[[-.264,.042*k,.059*k],[-.192,.065*k,.083*k,0,f*.018],
    [-.112,r,r*1.26,0,f*.016],[.024,r*1.04,r*1.29],[.075,r*.74,r*.98],[.116,.018,.038]],
    (j,i)=>i===5&&j<2?chin:fur,FUR,10,0,.67);
   // Enamel shoulder pieces return to the saddle colours. Leave a narrow
   // gold fold where the plate meets the fur below it.
   const P=(y,h,z)=>[side*r*y,h,z*r];
   if(ram||front){
    const row=[P(.74,.057,-1),P(1.08,.086,.08),P(.72,.044,.983),
     P(.87,-.092,.93),P(.81,-.174,0),P(.75,-.093,-.973)];
    bezel(m,row,P(1.37,-.055,0),ram?shade:field,gilt);
    const a=P(1.37,-.055,0);
    m.rod(shift(a,-.011*side),shift(a,.018*side),.039,.034,gold,METAL,8);
    m.rod(shift(a,.018*side),shift(a,.024*side),.026,.017,trim,ENAMEL,8);
   }
   if(long)for(let i=-1;i<=1;i++){
    wire(m,[P(.91,-.055,.5*i),P(.99,-.139,.485*i),P(.62,-.214,-.309+.526*i)],
     [.016,.031,.002],i?fur:chin,FUR,5);
   }
  });
  remake(direct(shank),m=>{
   m.lathe(zero,[[-.245,.041*k,.046*k],[-.17,.045*k,.05*k],[-.097,.054*k,.057*k,0,-.008*f],
    [-.046,.061*k,.063*k],[.019,.064*k,.07*k],[.039,.046*k,.05*k]],j=>j===0?chin:fur,FUR,9,0,.68);
   const r=(ram?.078:.061)*k;
   m.lathe(zero,[[-.177,r*.761],[-.168,r],[-.146,r*.938],[-.129,r*.924],[-.108,r*1.076]],
    j=>j===1?heavy?brass:shade:j===2?trim:gold,METAL,10);
   if(ram){
    m.rod([0,-.103,0],[0,-.057,0],r,r*1.116,heavy?'bd6026':field,STEEL,10);
    m.rod([0,-.057,0],[0,-.047,0],r*1.146,r*1.146,gilt,METAL,10);
   }
  });
  if(!ram)remake(direct(foot),m=>{
   m.lathe(zero,[[-.073,.045*k,.048*k,0,.019],[-.049,.065*k,.074*k,0,.018],
    [-.013,.057*k,.059*k,0,.008],[.028,.042*k,.041*k]],fur,FUR,9,0,.61);
   for(let i=0;i<4;i++){
    const x=i-1.5,z=(.09-.014*x*x)*k;
    const toe=[x*.031*k,-.047,z];
    m.oval(toe,[.019*k,.027,.034*k],chin,FUR,6,4,.58);
    m.rod(shift(toe,0,.003,.023*k),shift(toe,0,-.018,.046*k),.009,0,dark,HORN,5);
   }
  });
 }
}
export function beast(a,id,colors,pack){
 if(id==='lastkey')id='toll';
 const coat=coats[id],ram=id==='cistern'||id==='salvage';
 const [,chin,width,nose]=coat;
 legs(a,id,colors,coat,ram);
 remake(direct(a.neck),m=>skull(m,id,colors,coat,ram));
 remake(a.eyes,m=>{
  for(const s of sides){
   const p=[.102*width*s,.044,.212];
   m.oval(p,[.03,.021,.023],dark,FUR,8,5);
   m.oval(shift(p,.006*s,0,.013),[.016,.011,.017],colors[2],GLOW,7,4);
  }
 });
 remake(direct(a.jaw),m=>{
  m.oval([0,.01,nose*.374],[.095*width,.042,nose*.392],chin,FUR,11,5);
  for(const s of sides)m.rod([s*.072*width,.022,nose*.527],[s*.082*width,.074,nose*.619],.016,0,bone,HORN);
 });
 remake(direct(a.body),m=>harness(m,id,colors,coat,pack));
 remake(direct(a.tail),m=>train(m,id,coat));
 a.neck.name=ram?'Toll ram · spiral horns':'Crown hound · gold muzzle';
 a.body.name='Laminated harness';
}
