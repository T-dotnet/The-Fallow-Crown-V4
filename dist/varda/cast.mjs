import {createCompanion} from '../v2/recruits.mjs';
// Lida and Marko share the medic and shieldbearer skeletons. Their likenesses,
// work clothes and tools are modelled on the joints, including the swinging hem.
// This module also runs in the wardrobe, where there is no active battlefield.
import {zero,arc,shift,cos,sin,PI,TAU,tint,blend,METAL,STEEL,ENAMEL,
 BROCADE,CLOTH,WOOD,GLOW,FUR,brass,gold,gilt} from '../shrine/forge.mjs';
import {recruit as cut} from '../shrine/companions.mjs';
import {clothPaint,coatGrid,textileUV,raincoatChart} from '../shrine/companion-weave.mjs';
import {wave,collar} from './watch-finery.mjs';
import {animate} from '../shrine/motion.mjs';
import {engrave,remake,direct,drop,bezel,line,sides} from '../v2/glassfen/foes-craft.mjs';
import {disc,wire,livery} from './cast-regalia.mjs';
import {complexions as faces,features,portraitMaterial,shadeNeck} from './cast-portrait.mjs';
import {rainBrim,bridgeShield,civicKit} from './civic-kit.mjs';
export {dress} from './cast-regalia.mjs';

const red='ca2c15',rust='771424',ink='15101b',blue='142447',river='33788e',
 cream='ffe9a9',iron='536b7c',frost='a3ebeb',orange='fc761c';

function likeness(m,role){
 const C=faces[role],lamp=role==='torch',width=lamp?.94:1.078;
 features(m,role);
 for(const s of sides){
  const X=(x,y,z)=>[s*x*width,y,z];
  if(lamp){
   // Pierce the low fold of the ear. Carry both loops on the same stud.
   const jewel=X(.100,.059,.009);
   disc(m,shift(jewel,0,.013),.0056,gilt);
   m.ring(jewel,.009,.013,gilt,METAL,12,'xy');
   // A rolled suspension wire turns the hoop into the light even in profile.
   wire(m,line(12,t=>[jewel[0]+s*.0054*sin(TAU*t),jewel[1]+.0117*cos(TAU*t),
    jewel[2]+.0094*sin(TAU*t)]),.0014,gilt,METAL,4);
   drop(m,shift(jewel,0,-.022),.007,.012,orange);
   // A half turn of wool escapes the brim in front of each ear.
   wave(m,[X(.047,.185,.076),X(.083,.151,.063),X(.091,.125,.041),
    X(.082,.111,.05),X(.083,.096,.066),X(.096,.083,.059),X(.089,.074,.045)],
    [.009,.013,.013,.011,.007,.004,.001],C.hair,C.glint,s,12,1.32);
   // A narrow copper-lit curl tapers over the temple into the earring.
   wave(m,[X(.056,.166,.081),X(.076,.144,.073),X(.079,.118,.057),
    X(.081,.094,.069),X(.094,.076,.057),X(.085,.055,.037),X(.085,.039,.05)],
    [.002,.007,.007,.005,.004,.0024,.0003],'682e18','c08047',s,15,2.3);
   wire(m,[X(.083,.105,.068),X(.087,.095,.074),X(.098,.082,.068),X(.09,.073,.054)],
    [.0004,.0011,.001,.0002],'874324',FUR,4);
  }else{
   // The short moustache is sculpted into the lip plane. These two
   // swept locks run under the cheek guards, right behind the eyes.
   for(let i=0;i<2;i++)wave(m,[X(.056,.177,.085),X(.069,.144,.063),
    X(.083,.119,.043-i*.014),X(.083,.097,.042-i*.015),X(.08,.078,.037-i*.013)],
    [.006,.016,.012,.008,.0004],i?'432515':'56311d',i?'ae8358':'dfb985',s,9,i+1);
  }
 }
 if(lamp){
  // Wool knots frame the face under a wide, waxed rain hat.
  m.oval([0,.124,-.055],[.103,.089,.092],C.hair,FUR,16,8,.81);
  for(let i=0;i<14;i++){
   const a=1.032+(TAU-2.064)*i/13,side=i<7?1:-1;
   const P=(r,h,d=0)=>arc([0,0,-.017],a+side*d,r,h+.006*cos(3*i));
   // Sweep the locks beside the ear upward so the lobe can carry the drop.
   const high=i<=1||i>=12?.018:0;
   wave(m,[P(.059,.174),P(.083,.148,.1),P(.111,.123+high*.54,.14),P(.113,.102+high,.035),
    P(.099,.089+high,-.09),P(.086,.101+high,-.17),P(.088,.113+high,-.126)],
    [.022,.025,.023,.018,.013,.008,.002],tint(C.hair,i%2?.91:1.17),C.glint,side,9,i*3.13);
  }
  const cap=m.tags.length;
  m.lathe(zero,[[.164,.107,.114],[.225,.103,.119],[.258,.083,.095],[.27,.033,.047]],
   i=>i===0?rust:red,BROCADE,20,0,.52);
  coatGrid(m,cap,20,3,'brocade',{repeat:4});
  const hat=(a,r,h=0)=>[sin(a)*r,.179-.27*(r-.11)+h+.012*cos(3*a),cos(a)*r];
  rainBrim(m);
  for(let i=0;i<12;i++){
   const a=i*TAU/12;
   wire(m,[hat(a,.113,.006),[.109*sin(a),.22,.121*cos(a)],[.084*sin(a),.258,.097*cos(a)]],.0024,gold);
   const Q=(u,y)=>[.108*sin(a+u),.205+y,.119*cos(a+u)];
   bezel(m,[Q(.07,-.011),Q(.26,-.004),Q(.45,-.011),Q(.26,-.019)],Q(.26,-.01),orange,gold);
  }
  wire(m,line(24,t=>[.107*sin(TAU*t),.225,.121*cos(TAU*t)]),.0034,gold);
  drop(m,[0,.212,.122],.023,.035,orange);
  disc(m,[0,.215,.14],.0044,cream,ENAMEL);
  m.oval([0,.273,0],[.024,.012,.024],gilt,METAL,9,5);
 }else{
  const crown=m.tags.length;
  m.lathe(zero,[[.145,.119,.119],[.173,.125,.13],[.203,.122,.128],[.229,.112,.12],[.273,.075,.083],[.348,.007,.012]],
   (j,i)=>j===0?gold:i%4===0||i%4===3?'192b46':'224460',STEEL,36,0,.92);
  coatGrid(m,crown,36,1,'etch',{repeat:3});
  // Two chased arches per rib. Each painted swatch contains four.
  coatGrid(m,crown+36*6,36,4,'etch',{repeat:9/2});
  for(const [y,w,d] of [[.146,.12,.121],[.173,.127,.131]])
   wire(m,line(36,t=>[w*sin(TAU*t),y,d*cos(TAU*t)]),.0029,gilt);
  for(let i=0;i<9;i++){
   const a=TAU*i/9;
   const route=[[.125,.173,.131],[.122,.203,.128],[.112,.229,.12],[.075,.273,.083],[.007,.348,.012]];
   wire(m,route.map(([x,y,z])=>[x*sin(a),y,z*cos(a)]),.0041,i%3?gold:gilt);
   m.oval(arc(zero,a,.125,.159),[.006,.007,.006],gilt,METAL,6,3);
   // A narrow kingfisher feather set between each pair of ribs. Split
   // the leaf at the shoulder of the bowl so it follows the metal.
   const vane=(u,h,d=0)=>{
    const b=a+PI/9+u,t=h<0?-h:0,r=h>0?h:0;
    return [(.115+.015*t-.037*r+d)*sin(b),.229-.056*t+.044*r,
     (.123+.012*t-.037*r+d)*cos(b)];
   };
   for(const s of sides){
    const tip=vane(0,.82),foot=vane(0,-.8),rim=vane(.124*s,0),mid=vane(0,0,.006);
    const lip=vane(.086*s,0,.001),end=vane(0,-.63,.002);
    m.tri(tip,rim,lip,s<0?gold:gilt,METAL);
    m.quad(rim,foot,end,lip,s<0?brass:gold,METAL);
    m.tri(tip,lip,mid,s<0?'21566b':'5bbbc5',ENAMEL);
    m.tri(mid,lip,end,s<0?'133651':river,ENAMEL);
    m.tri(end,vane(.018*s,.01,.006),mid,gilt,METAL);
   }
  }
  m.rod([0,.33,0],[0,.375,0],.017,0,gilt,METAL);
  for(const s of sides){
   const P=(x,y,z)=>[s*x,y,z];
   const cheek=[P(.098,.161,.07),P(.124,.157,-.018),P(.118,.043,.006),P(.091,.016,.067),P(.072,.052,.083)];
   bezel(m,cheek,P(.117,.093,.056),blue,iron);
   wire(m,[...cheek,cheek[0]],.0037,gilt);
   const hinge=P(.117,.133,.054);
   disc(m,hinge,.015,gold);disc(m,shift(hinge,0,0,.006),.01,river,ENAMEL);
   wire(m,[P(.119,.118,.059),P(.112,.085,.066),P(.094,.051,.076)],.0027,gold);
   drop(m,P(.095,.056,.078),.007,.015,river);
  }
  drop(m,[0,.177,.138],.021,.039,river);
  disc(m,[0,.18,.154],.0047,frost,ENAMEL);
 }
}
function raincoat(m,lamp){
 const base=lamp?red:blue,shade=lamp?rust:'080e2d';
 const P=(x,t,h=0)=>[x*(.148+t*.143)+.04*t*t,.396-t*(lamp?.758:.643)+.04*x*x*t*t+.018*cos(9*x)*t*t*t,
  -.112-.254*t-.123*t*t+.067*x*x+.026*sin(13*x+1.5*t)-h];
 const weave=m.tags.length;
 for(let i=0;i<32;i++){
  const x=i/16-1;
  for(let j=0;j<16;j++){
   const t=j/16,u=(j+1)/16,edge=i===0||i===31||j===15;
   const c=edge?gold:j===14||i===2||i===29?shade:tint(base,1+.18*cos(i*.79));
   m.quad(P(x,t),P(x+.0625,t),P(x+.0625,u),P(x,u),c,edge?METAL:BROCADE);
  }
 }
 coatGrid(m,weave,32,16,raincoatChart(lamp?'torch':'marshal'),{cape:true});
 for(const s of sides)wire(m,line(18,t=>P(s,t,.004)),.005,gilt);
 for(const h of [.832,.908])wire(m,line(40,t=>P(2*t-1,h,.006)),.004,gold);
 // Sew the household seal through the pleats, in garment coordinates.
 const Q=(x,y)=>P(x,.463-y,.009);
 for(const r of [.456,.511])wire(m,line(44,t=>Q(sin(TAU*t)*r,cos(TAU*t)*r*.34)),.0049,gold);
 for(let i=0;i<8;i++){
  const a=i*TAU/8;
  const x=sin(a),y=cos(a);
  const p=(u,v)=>Q(.47*x*u+y*v,.163*y*u-x*v*.31);
  bezel(m,[p(.5,0),p(.654,.084),p(.87,0),p(.654,-.084)],p(.65,0),lamp?orange:river,gilt);
 }
 // A wick rising from a cup and an endless ferryman's knot. Sample each
 // stitch on the pleats so that the back reads at a high camera angle.
 const E=(x,y,d=0)=>P(x*.221,.463-y*.078,.013+d);
 if(lamp){
  wire(m,line(10,t=>E(t*1.34-.67,-.73+.31*cos(t*TAU))),.0056,gilt);
  wire(m,[E(0,-.64),E(0,.132)],.009,cream,BROCADE,7);
  bezel(m,[E(0,.125),E(-.281,.365),E(.195,.96),E(.331,.474)],
   E(.098,.441,.011),orange,cream);
 }else{
  wire(m,line(32,t=>E(.886*sin(TAU*t),.571*sin(TAU*2*t),.006*cos(TAU*t))),.0057,gilt);
  for(const s of sides)wire(m,[E(0,s*.636),E(0,s*.912)],.0049,frost,ENAMEL);
 }
 for(let i=-3;i<=3;i++){
  const x=i*.22;
  wire(m,[P(x-.11,.885,.008),P(x,.842,.008),P(x+.11,.885,.008)],.0033,gilt);
 }
}
function shawl(mesh){
 // Lay the embroidery along the upper folds only. Existing tailored
 // swatches already have their own coordinates elsewhere in the coat.
 const {surface,position:p,uv}=mesh.geometry.attributes;
 for(let i=0;i<surface.count;i++){
  if(surface.getX(i)!==BROCADE||uv.getX(i)>1.5)continue;
  const u=Math.min(1,Math.max(0,.5+2.51*p.getX(i)));
  const v=Math.min(1,Math.max(0,2-4.11*p.getY(i)));
  uv.setXY(i,...textileUV('brocade',u,v));
 }
 uv.needsUpdate=true;
}
function firebasket(m){
 m.lathe(zero,[[-.165,.014],[-.142,.023],[.111,.019],[.144,.037],[.177,.088],[.19,.085]],gold,METAL,12);
 for(let i=0;i<8;i++){
  const a=TAU*i/8;
  const P=(r,y)=>arc(zero,a,r,y);
  wire(m,[P(.045,.154),P(.082,.181),P(.103,.298),P(.118,.313)],[.006,.009,.006,.009],i%2?gilt:brass);
  // Alternating garnet and carnelian lancets catch the firelight.
  const L=(v,u,d=0)=>arc(zero,a+u*.246,.094+v*.007+d,.242+v*.039);
  bezel(m,[L(-1,0),L(-.126,1),L(1,0),L(-.126,-1)],L(0,0,.011),i%2?rust:red,gilt);
  // Eight interlocking ogees in beaten gold. The spaces between the
  // carnelian settings stay open to the wick as the hand turns.
  for(const s of sides)wire(m,[L(-1,0),L(-.36,1.08*s,.002),
    L(.29,1.31*s,.004),L(.63,1.12*s,.004),L(1,0)],
    [.0022,.0038,.0031,.0029,.0021],s<0?gold:gilt,METAL,4);
 }
 for(const [y,r,w] of [[.178,.083,.006],[.202,.088,.004],[.282,.103,.004],[.3,.111,.006]])
  wire(m,line(20,t=>arc(zero,t*TAU,r,y)),w,gilt,METAL,4);
 // All hot vertices stay contiguous for civicTick's reversible wind and
 // casting motion. Each curved tongue changes width, drift and heat along
 // its length, with a bright inner curl and a cooler vermilion tip.
 const tongue=(i,height)=>{
  const core=i===0,a=TAU*i/5+.3,phase=1.86*i;
  const start=m.tags.length,base=core?.188:.201;
  const rows=line(10,t=>{
   // Ease the wind out at the tip. Even the shortest flame ends upwards.
   const flow=t*t*(3-2*t),neck=t*t;
   const wind=flow*(core?.039+.026*sin(flow*TAU*1.53):.014+.021*sin(flow*TAU*1.53-phase));
   const radius=core?0:.05+.012*sin(4*flow+phase)+.008*sin(flow*PI);
   const drift=core?0:a+.36*sin(4.5*flow+phase);
   const r=(core?.055:.03)*(.55+.72*sin(t*PI)+.13*sin(3*PI*t+phase))*(1-neck)+.0003;
   return [base+(height-base)*t,r,.83*r,radius*sin(drift)+wind,
    radius*cos(drift)+flow*.014*sin(flow*TAU+phase)];
  });
  m.lathe(zero,rows,'ffde65',GLOW,7,0,.84,null,false);
  for(let k=3*start;k<m.pos.length;k+=3){
   const t=(m.pos[k+1]-base)/(height-base);
   const edge=.5+.5*sin(71*m.pos[k]+39*m.pos[k+2]+t*4);
   const color=core?blend('fffcc3','ff6314',t**3*(.68+.32*edge)):
    blend('ffb51f','dd2107',.3*edge+.7*t*t);
   m.tone[k]=color[0];m.tone[k+1]=color[1];m.tone[k+2]=color[2];
  }
 };
 [.39,.344,.363,.321,.352,.329].forEach((height,i)=>tongue(i,height));
 for(let i=0;i<5;i++){
  const p=arc(zero,1.13*i,.081,.331+.009*i),d=.0033+.001*cos(5*i);
  const rim=[0,1,2,3].map(j=>arc(p,PI*j*.5,d));
  m.fan(rim,'ffb52e',GLOW,shift(p,.003,2*d,0));
  m.fan(rim.reverse(),'ff7c15',GLOW,shift(p,0,-d,0));
 }
}
function boathook(m){
 m.rod([0,-.271,0],[0,.535,0],.019,.015,'693315',WOOD,10);
 for(const y of [-.282,-.205,.102,.419,.482,.512])m.lathe([0,y,0],[[-.012,.019],[0,.025],[.011,.019]],gilt,METAL,10);
 wire(m,line(32,t=>arc(zero,t*TAU*5,.018,.133+.261*t)),.0048,cream,BROCADE,4);
 const edge=[[0,.483,0],[-.048,.577,0],[-.034,.679,0],[0,.751,0],[.041,.659,0],[.029,.58,0]];
 // The beak's concave underside stays open in silhouette.
 const hook=[edge[4],[.124,.628,0],[.104,.515,0],[.081,.59,0],edge[5]];
 for(const s of sides){
  const center=[.008,.608,.021*s];
  for(let i=0;i<edge.length;i++)m.tri(edge[i],edge[(i+1)%edge.length],center,i%2?iron:frost,STEEL);
  m.fan(hook,iron,STEEL,[.097,.613,.016*s]);
  wire(m,[edge[4],[.097,.613,.016*s],hook[2]],[.007,.006,.0015],gilt);
  wire(m,[edge[0],[0,.593,.026*s],edge[3]],[.008,.01,.002],gilt);
  drop(m,[0,.553,.021*s],.019,.034,river);
 }
}
function knot(m,p,r){
 for(const s of sides){
  const Q=(x,y,z=0)=>shift(p,s*x*r,r*y,r*z);
  wire(m,line(24,t=>Q(.31+.52*cos(TAU*t),.58*sin(TAU*t),.103*cos(TAU*t*2+s*.84))),r*.068,s===1?cream:gold);
 }
}
export function recruit(id,art){
 if(!Object.hasOwn(faces,id))return createCompanion(id,art);
 const lamp=id==='torch';
 // Skip the original model’s portrait card and garment swatches. Each
 // replacement has its own portrait fitted to the new sculpt.
 const refit=globalThis.document?.documentElement?.dataset?.edition==='v3';
 const a=cut(lamp?'healer':'guard',{actors:art.actors,paint:{}},{refit,customHead:true});
 // The bell-foundry's red damask and the ferry watch's blue etched trim
 // fit the same seams. Keep the new household seals in raised brass.
 const work=clothPaint(lamp?'smith':'guard',art.paint,id);
 a.root.traverse(o=>{if(o.isMesh)o.material=work});
 livery(a.root,lamp?red:blue,lamp?rust:ink,lamp?orange:river);
 // V3 has already followed the rolled seams in the base pattern.
 if(!refit)shawl(direct(a.torso));
 a.root.name=lamp?'Lida Wick':'Marko Quay';
 a.recruit=id;
 a.root.scale.setScalar(lamp?1.024:1.068);
 const head=direct(a.neck);
 remake(head,m=>likeness(m,id));
 head.material=portraitMaterial(work,id);
 shadeNeck(direct(a.torso),id,a.neck.position.y);
 a.ready=head.material?.userData?.ready;
 head.name=lamp?'Waxed rain hat and amber earrings':'The bridge watch · peaked helmet';
 remake(a.cape,m=>raincoat(m,lamp));
 remake(a.sword,lamp?firebasket:boathook);
 a.sword.name=lamp?'Lida’s fire basket':'Marko’s river hook';
 a.sword.userData.tipY=lamp?.282:.751;
 if(!lamp)remake(a.guard,bridgeShield);
 engrave(direct(a.torso),m=>{
  const seam=line(19,t=>[.15*sin((t-.5)*PI),.378-.14*sin(t*PI),.149*sin(t*PI)+.018]);
  wire(m,seam,.011,gold);
  wire(m,seam.map(p=>shift(p,0,.028)),.007,gilt);
  if(lamp)drop(m,[0,.243,.174],.023,.049,orange);
  else knot(m,[0,.258,.182],.052);
 });
 civicKit(a,lamp,refit);
 engrave(direct(a.torso),m=>collar(m,lamp,a.neck.position.y));
 animate(a,0);
 return a;
}
