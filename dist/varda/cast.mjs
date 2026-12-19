// Lida and Marko share the medic and shieldbearer skeletons. Their likenesses,
// work clothes and tools are modelled on the joints, including the swinging hem.
// This module also runs in the wardrobe, where there is no active battlefield.
import {zero,arc,shift,cos,sin,PI,TAU,tint,METAL,STEEL,ENAMEL,
 BROCADE,CLOTH,LEATHER,WOOD,GLOW,SKIN,FUR,brass,gold,gilt} from '../shrine/forge.mjs';
import {recruit as cut} from '../shrine/companions.mjs';
import {animate} from '../shrine/motion.mjs';
import {engrave,remake,direct,drop,bezel,line,sides} from '../v2/glassfen/foes-craft.mjs';
import {disc,wire,livery} from './cast-regalia.mjs';
import {complexions as faces,features,portraitMaterial} from './cast-portrait.mjs';
export {dress} from './cast-regalia.mjs';

const red='ca2c15',rust='771424',ink='15101b',blue='142447',river='33788e',
 cream='ffe9a9',iron='536b7c',frost='a3ebeb',orange='fc761c';

function likeness(m,role){
 const C=faces[role],lamp=role==='torch',width=lamp?.94:1.078;
 features(m,lamp);
 for(const s of sides){
  const X=(x,y,z)=>[s*x*width,y,z];
  m.oval(X(.094,.091,.004),[.017,.028,.014],C.skin,SKIN,9,5);
  if(lamp){
   const jewel=X(.102,.065,.014);
   m.ring(jewel,.009,.013,gilt,METAL,12,'xy');
   drop(m,shift(jewel,0,-.022),.007,.012,orange);
  }else{
   // Swept and forked above the gorget, with ochre in the curled tips.
   for(let i=0;i<6;i++){
    const P=(x,y,z)=>X(x,y+.00195*i,z+.00068*i);
    wire(m,[P(.002,.06,.101),P(.019,.059,.102),P(.039,.052,.089),
      P(.05,.052+.0016*i,.081),P(.057,.063+.0012*i,.076)],
     [.0034,.0057,.0048,.0028,.0007],i===4?C.glint:C.hair,FUR);
   }
  }
 }
 if(lamp){
  // Wool knots frame the face under a wide, waxed rain hat.
  for(let i=0;i<17;i++){
   const a=.974+4.34*i/16;
   const p=arc([0,.135,-.021],a,.09,.014*cos(3*i));
   m.oval(p,[.037,.046,.037],tint(C.hair,i%2?.92:1.24),FUR,7,5);
   wire(m,line(11,t=>arc(p,t*TAU,.027,.033*cos(3*t))),.0028,C.glint,FUR);
  }
  m.lathe(zero,[[.164,.107,.114],[.225,.103,.119],[.258,.083,.095],[.27,.033,.047]],
   i=>i===0?rust:red,BROCADE,19,0,.52);
  const hat=(a,r,h=0)=>[sin(a)*r,.179-.27*(r-.11)+h+.012*cos(3*a),cos(a)*r];
  m.join(line(30,t=>hat(TAU*t,.102)),line(30,t=>hat(TAU*t,.154)),red,CLOTH,false);
  wire(m,line(30,t=>hat(TAU*t,.154)),.006,gold);
  for(let i=0;i<12;i++){
   const a=i*TAU/12;
   wire(m,[hat(a,.113,.006),hat(a,.118,.032),[.079*sin(a),.258,.096*cos(a)]],.0024,gold);
  }
  drop(m,[0,.212,.122],.023,.035,orange);
  m.oval([0,.273,0],[.024,.012,.024],gilt,METAL,9,5);
 }else{
  m.lathe(zero,[[.145,.119,.119],[.173,.125,.13],[.229,.112,.12],[.273,.075,.083],[.348,.007,.012]],
   (j,i)=>j===0?gold:i%3===0?iron:blue,STEEL,18,0,.24);
  for(let i=0;i<9;i++){
   const a=TAU*i/9;
   wire(m,line(11,t=>arc(zero,a,.129*(1-t*t)+.008,.173+t*.17)),.0046,i%3?gold:gilt);
   m.oval(arc(zero,a,.125,.159),[.006,.007,.006],gilt,METAL,7,4);
  }
  m.rod([0,.33,0],[0,.375,0],.017,0,gilt,METAL);
  for(const s of sides){
   const P=(x,y,z)=>[s*x,y,z];
   const cheek=[P(.098,.161,.07),P(.124,.157,-.018),P(.118,.043,.006),P(.091,.016,.067),P(.072,.052,.083)];
   bezel(m,cheek,P(.117,.093,.056),blue,iron);
   wire(m,cheek,.0037,gilt);
  }
  drop(m,[0,.177,.138],.021,.039,river);
 }
}
function raincoat(m,lamp){
 const base=lamp?red:blue,shade=lamp?rust:'080e2d';
 const P=(x,t,h=0)=>[x*(.148+t*.143)+.04*t*t,.396-t*(lamp?.758:.643)+.04*x*x*t*t+.018*cos(9*x)*t*t*t,
  -.112-.254*t-.123*t*t+.067*x*x+.026*sin(13*x+1.5*t)-h];
 for(let i=0;i<32;i++){
  const x=i/16-1;
  for(let j=0;j<16;j++){
   const t=j/16,u=(j+1)/16,edge=i===0||i===31||j===15;
   const c=edge?gold:j===14||i===2||i===29?shade:tint(base,1+.18*cos(i*.79));
   m.quad(P(x,t),P(x+.0625,t),P(x+.0625,u),P(x,u),c,edge?METAL:BROCADE);
  }
 }
 for(const s of sides)wire(m,line(18,t=>P(s,t,.004)),.005,gilt);
 for(const h of [.832,.908])wire(m,line(40,t=>P(2*t-1,h,.006)),.004,gold);
 // Sew the household seal through the pleats, in garment coordinates.
 const Q=(x,y)=>P(x,.463-y,.009);
 for(const r of [.456,.511])wire(m,line(44,t=>Q(sin(TAU*t)*r,cos(TAU*t)*r*.34)),.0049,gold);
 for(let i=0;i<8;i++){
  const a=i*TAU/8;
  const x=sin(a),y=cos(a);
  const p=(u,v)=>Q(.47*x*u+y*v,.163*y*u-x*v*.31);
  bezel(m,[p(.24,0),p(.58,.091),p(.87,0),p(.58,-.091)],p(.56,0),lamp?orange:river,gilt);
 }
 for(let i=-3;i<=3;i++){
  const x=i*.22;
  wire(m,[P(x-.11,.885,.008),P(x,.842,.008),P(x+.11,.885,.008)],.0033,gilt);
 }
}
function firebasket(m){
 m.lathe(zero,[[-.165,.014],[-.142,.023],[.111,.019],[.144,.037],[.177,.088],[.19,.085]],gold,METAL,12);
 for(let i=0;i<8;i++){
  const a=TAU*i/8;
  const P=(r,y)=>arc(zero,a,r,y);
  wire(m,[P(.045,.154),P(.082,.181),P(.103,.298),P(.118,.313)],[.006,.009,.006,.009],i%2?gilt:brass);
  drop(m,P(.085,.204),.01,.019,red);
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
 const edge=[[0,.483,0],[-.048,.577,0],[-.034,.679,0],[0,.751,0],[.072,.659,0],[.116,.62,0],[.104,.515,0],[.08,.597,0],[.029,.58,0]];
 for(const s of sides){
  const center=[.008,.608,.021*s];
  for(let i=0;i<edge.length-1;i++)m.tri(edge[i],edge[i+1],center,i%2?iron:frost,STEEL);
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
 a.root.traverse(o=>{if(o.isMesh)o.material=art.paint});
 livery(a.root,lamp?red:blue,lamp?rust:ink,lamp?orange:river);
 a.root.name=lamp?'Lida Wick':'Marko Quay';
 a.recruit=id;
 a.root.scale.setScalar(lamp?1.024:1.068);
 const head=direct(a.neck);
 remake(head,m=>likeness(m,id));
 head.material=portraitMaterial(art.paint,id);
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
