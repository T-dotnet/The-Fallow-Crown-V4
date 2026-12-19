// Lida and Marko share the medic and shieldbearer skeletons. Their likenesses,
// work clothes and tools are modelled on the joints, including the swinging hem.
// This module also runs in the wardrobe, where there is no active battlefield.
import {zero,arc,shift,cos,sin,PI,TAU,tint,METAL,STEEL,ENAMEL,
 BROCADE,CLOTH,LEATHER,WOOD,GLOW,FUR,brass,gold,gilt} from '../shrine/forge.mjs';
import {recruit as cut} from '../shrine/companions.mjs';
import {clothPaint,coatGrid,textileUV} from '../shrine/companion-weave.mjs';
import {lock} from '../shrine/foreshore-veyra-craft.mjs';
import {animate} from '../shrine/motion.mjs';
import {engrave,remake,direct,drop,bezel,line,sides} from '../v2/glassfen/foes-craft.mjs';
import {disc,wire,livery} from './cast-regalia.mjs';
import {complexions as faces,features,portraitMaterial,shadeNeck} from './cast-portrait.mjs';
export {dress} from './cast-regalia.mjs';

const red='ca2c15',rust='771424',ink='15101b',blue='142447',river='33788e',
 cream='ffe9a9',iron='536b7c',frost='a3ebeb',orange='fc761c';

function likeness(m,role){
 const C=faces[role],lamp=role==='torch',width=lamp?.94:1.078;
 features(m,role);
 for(const s of sides){
  const X=(x,y,z)=>[s*x*width,y,z];
  if(lamp){
   const jewel=X(.102,.065,.014);
   disc(m,X(.102,.079,.015),.0052,gilt);
   m.ring(jewel,.009,.013,gilt,METAL,12,'xy');
   drop(m,shift(jewel,0,-.022),.007,.012,orange);
   // A half turn of wool escapes the brim in front of each ear.
   lock(m,[X(.047,.185,.076),X(.083,.151,.063),X(.091,.125,.041),
    X(.082,.111,.05),X(.083,.096,.066),X(.096,.083,.059),X(.089,.074,.045)],
    [.009,.013,.013,.011,.007,.004,.001],C.hair,C.glint,s,14,FUR);
  }else{
   // Swept and forked above the gorget, with ochre in the curled tips.
   for(let i=0;i<6;i++){
    const P=(x,y,z)=>X(x,y+.00195*i,z+.00068*i);
    lock(m,[P(.001,.06,.102),P(.019,.058,.103),P(.038,.051,.093),
      P(.051,.051+.0016*i,.085),P(.057,.064+.0012*i,.079)],
     [.0033,.0054,.0046,.0028,.0007],tint(C.hair,.89+.065*i),i===4?C.glint:null,s,8,FUR);
   }
  }
 }
 if(lamp){
  // Wool knots frame the face under a wide, waxed rain hat.
  m.oval([0,.12,-.048],[.109,.089,.092],C.hair,FUR,16,8,.81);
  for(let i=0;i<16;i++){
   const a=.975+4.33*i/15,side=i<8?1:-1;
   const P=(r,h,d=0)=>arc([0,0,-.017],a+side*d,r,h+.006*cos(3*i));
   lock(m,[P(.059,.174),P(.083,.148,.1),P(.111,.123,.14),P(.113,.102,.035),
    P(.099,.089,-.09),P(.086,.101,-.17),P(.088,.113,-.126)],
    [.022,.025,.023,.018,.013,.008,.002],tint(C.hair,i%2?.91:1.17),i%3?C.glint:null,side,12,FUR);
  }
  m.lathe(zero,[[.164,.107,.114],[.225,.103,.119],[.258,.083,.095],[.27,.033,.047]],
   i=>i===0?rust:red,BROCADE,19,0,.52);
  const hat=(a,r,h=0)=>[sin(a)*r,.179-.27*(r-.11)+h+.012*cos(3*a),cos(a)*r];
  const brim=m.tags.length;
  m.join(line(36,t=>hat(TAU*t,.102)),line(36,t=>hat(TAU*t,.154)),red,BROCADE,false);
  coatGrid(m,brim,36,1,'brocade',{repeat:4});
  wire(m,line(30,t=>hat(TAU*t,.154)),.006,gold);
  wire(m,line(36,t=>hat(TAU*t,.143,-.0016)),.0019,brass);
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
  m.lathe(zero,[[.145,.119,.119],[.173,.125,.13],[.229,.112,.12],[.273,.075,.083],[.348,.007,.012]],
   (j,i)=>j===0?gold:i%3===0?iron:blue,STEEL,18,0,.24);
  coatGrid(m,crown,18,1,'etch',{repeat:3});
  for(const [y,w,d] of [[.146,.12,.121],[.173,.127,.131]])
   wire(m,line(36,t=>[w*sin(TAU*t),y,d*cos(TAU*t)]),.0029,gilt);
  for(let i=0;i<9;i++){
   const a=TAU*i/9;
   const route=[[.125,.173,.131],[.112,.229,.12],[.075,.273,.083],[.007,.348,.012]];
   wire(m,route.map(([x,y,z])=>[x*sin(a),y,z*cos(a)]),.0041,i%3?gold:gilt);
   m.oval(arc(zero,a,.125,.159),[.006,.007,.006],gilt,METAL,7,4);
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
 coatGrid(m,weave,32,16,'brocade',{cape:true});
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
  for(const s of sides)wire(m,[L(.14,0,.004),L(.84,1.51*s)],.0036,gold,METAL,4);
 }
 for(const [y,r] of [[.178,.083],[.202,.088],[.282,.103],[.3,.111]])wire(m,line(16,t=>arc(zero,t*TAU,r,y)),.0065,gilt);
 for(let i=0;i<7;i++){
  const a=TAU*i/7;
  const F=(r,y,d=0)=>arc(zero,a+d,r,y);
  const ray=[F(.022,.18),F(.062,.257,-.14),F(.057,.304,.22),F(.047,.331+.052*sin(i*4),.49)];
  wire(m,ray,[.012,.031,.022,.001],i%2?'ffb33e':orange,GLOW,6);
 }
 m.lathe(zero,[[.198,.048],[.268,.062],[.335,.021],[.39,.004,0,.016,0]],'ffed87',GLOW,9);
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
function buckler(m){
 const P=(t,r,h=0)=>[sin(t)*.23*r,cos(t)*.27*r,.089-.081*r*r+h];
 const rim=(r,h)=>line(24,u=>P(TAU*u,r,h));
 m.fan(rim(1,-.041),ink,LEATHER,[0,0,-.045]);
 m.join(rim(1,-.041),rim(1,.012),brass,METAL,false);
 for(let i=0;i<7;i++)m.join(rim(i/7,0),rim((i+1)/7,0),i===6?gold:i===5?river:blue,i===6?METAL:ENAMEL,false);
 for(const r of [.731,.845,.988])wire(m,rim(r,.01),.006,gilt);
 for(let i=0;i<12;i++)disc(m,P(i*TAU/12,.914,.017),.009,gilt);
 knot(m,[0,0,.107],.136);
 for(const s of sides)wire(m,[[.017*s,.016,.103],[.103*s,.127,.064],[.129*s,.104,.059]],.007,gold);
}
export function recruit(id,art){
 if(!Object.hasOwn(faces,id))return cut(id,art);
 const lamp=id==='torch';
 // Skip the original model’s portrait card and garment swatches. Each
 // replacement has its own portrait fitted to the new sculpt.
 const a=cut(lamp?'healer':'guard',{actors:art.actors,paint:{}});
 // The bell-foundry's red damask and the ferry watch's blue etched trim
 // fit the same seams. Keep the new household seals in raised brass.
 const work=clothPaint(lamp?'smith':'guard',art.paint);
 if(work!==art.paint){
  const release=()=>{
   work.removeEventListener('dispose',release);
   work.uniforms.vesture.value.dispose();
  };
  work.addEventListener('dispose',release);
 }
 a.root.traverse(o=>{if(o.isMesh)o.material=work});
 livery(a.root,lamp?red:blue,lamp?rust:ink,lamp?orange:river);
 shawl(direct(a.torso));
 shadeNeck(direct(a.torso),id,a.neck.position.y);
 a.root.name=lamp?'Lida Wick':'Marko Quay';
 a.recruit=id;
 a.root.scale.setScalar(lamp?1.024:1.068);
 const head=direct(a.neck);
 remake(head,m=>likeness(m,id));
 head.material=portraitMaterial(work,id);
 head.name=lamp?'Waxed rain hat and amber earrings':'The bridge watch · peaked helmet';
 remake(a.cape,m=>raincoat(m,lamp));
 remake(a.sword,lamp?firebasket:boathook);
 a.sword.name=lamp?'Lida’s fire basket':'Marko’s river hook';
 a.sword.userData.tipY=lamp?.282:.751;
 if(!lamp)remake(a.guard,buckler);
 engrave(direct(a.torso),m=>{
  const seam=line(19,t=>[.15*sin((t-.5)*PI),.378-.14*sin(t*PI),.149*sin(t*PI)+.018]);
  wire(m,seam,.011,gold);
  wire(m,seam.map(p=>shift(p,0,.028)),.007,gilt);
  if(lamp)drop(m,[0,.243,.174],.023,.049,orange);
  else knot(m,[0,.258,.182],.052);
 });
 animate(a,0);
 return a;
}
