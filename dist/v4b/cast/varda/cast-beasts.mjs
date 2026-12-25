// The four-leg solver owns the shoulder, jaw, tail and all four hooves.
// These profiles are cut on those pivots so the original charge still lands.
import {Forge,PI,TAU,sin,cos,zero,shift,tint,lerp,normal,gold,gilt,brass,METAL,
 ENAMEL,FUR,HORN,STEEL,LEATHER,BROCADE} from '../../../shrine/forge.mjs';
import {direct,remake,line,sides,bezel,reed} from '../../../v2/glassfen/foes-craft.mjs';
import {spline} from '../../../shrine/foreshore-quarry-craft.mjs';
import {wire} from '../../../varda/cast-regalia.mjs';
import {stretch} from '../shrine/thorn.mjs';
import {prism} from '../../../varda/cast-helms.mjs';
import {animalFace,faceEyes,faceJaw,eyeHeight} from '../../../varda/cast-muzzles.mjs';
import {chamfron} from '../../../varda/cast-chamfron.mjs';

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
 const p=t=>[s*(.143+.177*sin(t*2.19)),.148+(.198-.127*t)*sin(t*5.86),
  .018+(.181-.077*t)*cos(t*5.86)-.048*Math.max(0,1-4*t)**2];
 const radius=t=>.064*(1-t)+.004;
 // The open end of each spiral fits into a chased socket on the skull.
 const bed=[.116*s,.127,.093];
 m.tube([bed,p(0),p(.061)],[.079,.074,.061],hydraulic?brass:'70401d',METAL,10);
 m.rod(p(0),p(.022),.077,.075,gold,METAL,10,false);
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
 const painted=globalThis.document?.documentElement?.dataset?.edition==='v3';
 for(let i=0;i<count;i++){
  const a=(i/count-.5)*TAU;
  if(wolf&&Math.abs(a)<.66)continue;
  const P=(u,r,z)=>[sin(a+u)*r,.031+cos(a+u)*r*.93,z];
  const d=(i%2?.285:.318)-(wolf?.016:0);
  const root=P(0,.13,.156),tip=P(.066,d,-.076+.02*cos(i*4)),fold=P(0,.226,.114);
  for(const s of sides){
   const c=wolf?s<0?'7695af':'eefbff':s<0?'9a451e':i%2?'f39724':'ffca54';
   const mid=P(s*.185,.224,.04);
   if(painted){
    const base=tint(c,.584),lit=tint(c,1.11),end=tint(c,.779+.15*sin(i*2.4));
    const a=normal(root,mid,fold),b=normal(mid,tip,fold);
    m.v(root,a,base,FUR);m.v(mid,a,end,FUR);m.v(fold,a,lit,FUR);
    m.v(mid,b,end,FUR);m.v(tip,b,c,FUR);m.v(fold,b,lit,FUR);
   }else{
    m.tri(root,mid,fold,c,FUR);m.tri(mid,tip,fold,c,FUR);
   }
   m.tri(mid,tip,P(0,.115,-.091),tint(c,.68),FUR);
   // A shorter layer turns out from under each folded lock. Stagger the
   // ends and turn some back to break up the even outline of the collar.
   for(let j=0;j<3;j++){
    const u=(.05+.055*j)*s,arc=.043*sin(i*3+j);
    const lip=P(u,.142,.134),edge=P(u+.061*s,.186,.103);
    const bend=P(u+.029*s,.214+.019*cos(i+j),.126+.017*j);
    const point=P(u+arc+.042*s,.269+.025*sin(2*i+j),.008+.021*j);
    const shade=tint(c,.78+.17*cos(i*2+j));
    m.tri(lip,edge,bend,shade,FUR);
    m.tri(bend,point,edge,tint(c,.857),FUR);
    m.tri(lip,point,bend,tint(c,1+.115*cos(i*3-j)),FUR);
    m.tri(lerp(bend,lip,.16),shift(bend,0,.002,.003),lerp(point,bend,.177),wolf?bone:'ffe09b',FUR);
   }
  }
  wire(m,[root,fold,tip],[.004,.009,.001],wolf?'e2faff':gilt,wolf?FUR:METAL,4);
 }
}
function skull(m,id,colors,coat,ram){
 const [field,shade,trim]=colors,[fur,chin]=coat;
 const lion=id==='feast',wolf=id==='glass',saluki=id==='courier',heavy=id==='cistern';
 animalFace(m,id,colors,coat,ram);
 if(lion||wolf)mane(m,wolf);
 for(const s of sides){
  const P=(x,y,z)=>[s*x,y,z];
  if(ram){
   spiral(m,s,heavy);
   // A low-set folded ear projects behind the horn, lined in pale wool.
   const ear=[P(.124,.107,.024),P(.202,.092,-.029),P(.285,.049,-.147),
    P(.223,.004,-.077),P(.141,.013,.014)];
   const fold=P(.208,.049,-.019);
   m.fan(ear,tint(fur,.75),FUR,P(.197,.042,-.088));
   const inner=ear.map(v=>shift(lerp(v,fold,.246),0,0,.008));
   m.join(ear,inner,fur,FUR);
   m.fan(inner,tint(chin,.79),FUR,fold);
   for(let i=0;i<6;i++){
    const p=P(.183+i*.008,.037+.019*cos(i),-.031-.006*i);
    const end=shift(p,.023*s,-.027-.008*cos(i),-.038);
    m.tri(p,shift(p,.018*s,.002,0),end,tint(fur,1+.15*sin(i)),FUR);
   }
  }
  else if(saluki||id==='hospice'){
   // Feathered, pendant ears, tied at the root on the messenger dogs.
   const ear=saluki?'7e391a':shade;
   for(let i=-2;i<3;i++){
    const a=P(.119,.135,.081),b=P(.185,.119,.076+.013*i);
    const c=P(.226,.063,.036+.017*i),d=P(.237,-.048,-.048+.023*i);
    const e=P(.2,-.171+.019*i,-.158+.015*i);
    wire(m,[a,b,c,d,e],[.036,.035,.024,.029,.001],tint(ear,1+.109*i),FUR,6);
    if(i%2===0)wire(m,[P(.238,.055,c[2]),shift(d,.028*s),e],[.002,.005,.0001],chin,FUR,4);
   }
   const mount=P(.201,.096,.064);
   m.rod(mount,shift(mount,.016*s,-.02,-.011),.059,.059,gold,METAL,9);
   m.rod(shift(mount,.009*s,-.013,-.006),shift(mount,.013*s,-.017,-.009),.06,.06,field,ENAMEL,9,false);
  }else if(lion){
   m.oval(P(.154,.184,.04),[.079,.081,.051],gold,FUR,9,5);
   m.oval(P(.157,.185,.079),[.043,.052,.024],'6f2417',FUR,9,4);
  }else{
   const peak=wolf?P(.221,.353,-.057):id==='witness'?P(.251,.161,-.156):
    id==='toll'?P(.15,.289,-.03):P(.204,.251,-.146);
   // A curled outer ear, with a pale inner ridge and a dark return.
   // Both sides converge at the tapered peak without reversing a tube.
   const root=P(.056,.124,.078),base=P(.176,.062,.025);
   const ear=[root,shift(lerp(root,peak,.478),-.027*s,.034,.018),peak,
    shift(lerp(base,peak,.638),.019*s,.006,.028),base];
   const middle=shift(lerp(lerp(root,base,.51),peak,.307),.019*s,0,.028);
   const ring=(k,z)=>ear.map(p=>shift(lerp(p,middle,k),0,0,z));
   m.fan(ear,fur,FUR,shift(middle,-.021*s,0,-.086));
   m.join(ear,ring(.152,.014),i=>i<2?chin:fur,FUR);
   m.join(ring(.152,.014),ring(.311,.006),i=>i<2?fur:chin,FUR);
   const inner=ring(.311,.006);
   m.fan(inner,wolf?'673c48':shade,FUR,shift(middle,0,0,-.006));
   // Soft down along the pinna, laid against the inner fold.
   for(let i=0;i<7;i++){
    const t=i/7,q=shift(lerp(inner[4],inner[3],t),0,0,.002);
    const tip=shift(lerp(q,inner[1],.169+.154*sin(1.726*i)**2),-.006*s,.009,.007);
    m.tri(q,shift(q,.008*s,.014,-.004),tip,i%2?chin:fur,FUR);
   }
  }
  if(id==='toll'||id==='witness'){
   // A stamped brass witness or a weighted scale at the temple.
   const p=P(.17,.034,.11);
   m.rod(shift(p,0,.016),shift(p,0,-.044),.007,.007,gold,METAL,6);
   m.oval(shift(p,0,-.05),[.024,.043,.044],id==='toll'?gilt:field,id==='toll'?METAL:ENAMEL,8,4);
  }
  if(wolf)prism(m,P(.071,.124,.071),P(.123,.306,.066),.042,trim);
 }
 chamfron(m,id,colors,ram);
 if(id==='dye'){
  for(const s of sides)wire(m,[[s*.037,.174,.13],[s*.105,.257,.048],[s*.079,.336,-.021]],
   [.014,.032,.002],trim,ENAMEL,6);
 }
}
function harness(m,id,colors,coat,pack){
 const [field,shade,trim]=colors,[fur,,width,,plates]=coat;
 const ram=id==='cistern'||id==='salvage',lean=id==='courier';
 const R=(lean?.223:.248)*width;
 // The loin draws in behind a deep breast. The back stays level and the
 // belly rises, as it does on a running hound.
 const tuck=z=>Math.exp(-(((z+.11)/.15)**2));
 const waist=([x,y,z])=>{
  const k=tuck(z);
  return [x*(1-(ram?.11:.19)*k),(y<0?y*(1-(ram?.16:.3)*k):y)+(lean?.058:0)*Math.max(0,-z*2),z];
 };
 m.oval(zero,[R,.251,.455],fur,FUR,18,9,.58,waist);
 // A shaped saddle follows the coat. Each visible edge curves down
 // towards the spine, so the lames catch the light from both flanks.
 const at=(t,z,h=0)=>{
  const a=(t-.5)*(lean?2.7:3.2);
  const r=Math.sqrt(1-z*z/.235);
  const skirt=(id==='hospice'?.086:id==='witness'?.054:.016)*Math.abs(sin(a))**3;
  const [x,y]=waist([sin(a)*R*r,cos(a)*.249*r,z]);
  return [x+sin(a)*(.016+h),y+cos(a)*(.014+h)-skirt,z];
 };
 const rim=(z,h)=>line(ram?14:20,t=>at(t,z,h));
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
    // A pair of chased leaves between each lozenge and the saddle hem.
    if(!ram)reed(m,(x,y,d=0)=>at(t+(t<.5?1:-1)*(.021+.051*y),
     z+step*(.467+s*(.066+.221*y+.062*x)),h+.015+.024*d),gilt);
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
  const knots=[zero,[.011,.139,-.197],p,shift(p,-.018,.067,.029)];
  wire(m,line(12,t=>spline(knots,t)),line(12,t=>.027-.017*t*t),fur,FUR,10);
  m.oval(p,[.056,.093,.047],'883318',FUR,10,5);
  for(const s of sides)wire(m,[shift(p,s*.013,-.069),shift(p,s*.044,.005),shift(p,s*.018,.091,.022)],
   [.009,.018,.002],fur,FUR,5);
 }else if(id==='courier'||id==='glass'){
  const wolf=id==='glass';
  const path=line(13,t=>[.144*t*t,.088*sin(PI*t)+.227*t,-.408*t+.041*t*t]);
  wire(m,path,line(13,t=>.009+(wolf?.091:.043)*sin(t*PI)+.024*(1-t)),fur,FUR,12);
  for(const s of sides)wire(m,path.map((p,i)=>shift(p,.022*s,-.039*sin(PI*i/13))),
   line(13,t=>.004+(wolf?.061:.042)*sin(t*PI)),chin,FUR,6);
 }else{
  const height={dye:.336,hospice:.172,witness:.244,toll:.29}[id];
  // Follow the four existing knots. The two pale locks run round the
  // turn and taper with the brush, anchored entirely to the tail joint.
  const knots=[zero,[0,.118,-.119],[.034,height,-.269],[.044,height+.054,-.196]];
  const width=t=>.002+.039*(1-t)+.037*sin(t*PI);
  wire(m,line(15,t=>spline(knots,t)),line(15,width),fur,FUR,11);
  for(const s of sides)wire(m,line(10,t=>shift(spline(knots,t),s*width(t)*.87,-.006*sin(PI*t))),
   line(10,t=>.002+.018*sin(PI*t)),chin,FUR,5);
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
    (j,i)=>i===(ram?5:6)&&j<2?chin:fur,FUR,ram?10:12,0,.67);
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
    if(!ram)for(const tip of row){
     reed(m,(x,y,d=0)=>shift(lerp(a,tip,.31+.438*y),side*(.004+.028*d),
      x*.108*tip[2],-x*.108*(tip[1]-a[1])),gold);
    }
   }
   if(!front&&!long&&!ram)for(let i=-1;i<=1;i++){
    wire(m,[P(.83,.043,i*.41),P(1.01,-.052,i*.43),P(.89,-.144,i*.46-.26)],
     [.01,.017*k,.002],i?tint(fur,1.19):chin,FUR,5);
   }
   if(long)for(let i=-1;i<=1;i++){
    wire(m,[P(.91,-.055,.5*i),P(.99,-.139,.485*i),P(.62,-.214,-.309+.526*i)],
     [.016,.031,.002],i?fur:chin,FUR,5);
   }
  });
  remake(direct(shank),m=>{
   m.lathe(zero,[[-.245,.041*k,.046*k],[-.17,.045*k,.05*k],[-.097,.054*k,.057*k,0,-.008*f],
    [-.046,.061*k,.063*k],[.019,.064*k,.07*k],[.039,.046*k,.05*k]],j=>j===0?chin:fur,FUR,ram?9:12,0,.68);
   const r=(ram?.078:.061)*k;
   m.lathe(zero,[[-.177,r*.761],[-.168,r],[-.146,r*.938],[-.129,r*.924],[-.108,r*1.076]],
    j=>j===1?heavy?brass:shade:j===2?trim:gold,METAL,10);
   if(ram){
    m.rod([0,-.103,0],[0,-.057,0],r,r*1.116,heavy?'bd6026':field,STEEL,10);
    m.rod([0,-.057,0],[0,-.047,0],r*1.146,r*1.146,gilt,METAL,10);
   }else{
    const pin=[side*r,-.14,0];
    bezel(m,[shift(pin,0,.03),shift(pin,0,0,.022),shift(pin,0,-.03),shift(pin,0,0,-.022)],
     shift(pin,side*.013),field,gilt);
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
 legs(a,id,colors,coat,ram);
 stretch(a.legs);
 remake(direct(a.neck),m=>skull(m,id,colors,coat,ram));
 a.eyes.position.y=eyeHeight;
 remake(a.eyes,m=>faceEyes(m,id,coat,ram));
 remake(direct(a.jaw),m=>faceJaw(m,id,coat,ram));
 remake(direct(a.body),m=>harness(m,id,colors,coat,pack));
 remake(direct(a.tail),m=>train(m,id,coat));
 a.neck.name=ram?'Toll ram · spiral horns':'Crown hound · gold muzzle';
 a.body.name='Laminated harness';
}
