// The officer and the workshop share the same physical weapons. Reforging
// retains the key bit on the sword hilt and the keyhole on the buckler.
import {Forge,PI,TAU,zero,arc,shift,sin,cos,tint,METAL,STEEL,LEATHER,ENAMEL,
 HORN,FUR,brass,gold,gilt} from '../shrine/forge.mjs';
import {bezel,direct,drop,engrave,line,remake,sides,wire} from '../v2/glassfen/foes-craft.mjs';

const blue='132850',azure='1d5777',red='c92923',jade='199087',ink='251526',
 ivory='ffe3af',steel='8fb1c8',light='eaf4ed',hide='884524',umber='46221d',tan='cc8545';
const stud=(m,p,r,c=gilt,tag=METAL)=>m.oval(p,[r,r,r*.544],c,tag,8,4,.47);

function grip(m,horn){
 m.lathe(zero,[[-.105,.022],[-.081,.019],[.081,.017],[.11,.032]],umber,LEATHER,9);
 for(let j=0;j<11;j++){
  const at=t=>arc(zero,t*TAU,.019,-.091+.016*(j+t));
  wire(m,line(10,at),.003,j%3?hide:gilt);
 }
 m.ring([0,-.126,0],.016,.032,gold,METAL,16,'xy');
 m.ring([0,-.126,.009],.016,.021,gilt,METAL,16,'xy');
 for(const s of sides){
  const P=(x,y,h=0)=>[s*x,.108+y,h];
  const bow=[P(.004,0),P(.049,-.004),P(.108,.017),P(.131,.071)];
  m.tube(bow,[.03,.022,.015,.004],brass,METAL,8);
  wire(m,[P(.008,.018,.012),P(.052,.011,.017),P(.11,.025,.013),P(.131,.071,.003)],
   [.009,.008,.006,.003],gilt);
  // A warded key, two long teeth and a short middle tooth.
  for(let i=0;i<3;i++){
   const x=.068+.017*i;
   m.box(P(x,-.011+.006*i),[.012,i===1?.036:.055,.015],i===1?brass:gold,METAL);
  }
  const seal=[0,.111,s*.034];
  stud(m,seal,.042,gold);
  stud(m,shift(seal,0,0,s*.012),.031,horn?jade:red,ENAMEL);
  stud(m,shift(seal,-.008,.009,s*.029),.006,ivory);
 }
}

export function watchSword(m,horn=false){
 grip(m,horn);
 // The forged curve returns to the established contact point, including
 // the V1 spell solver and the V2 close-up on the cutting edge.
 const section=(u,v,d)=>{
  const taper=u>.816?(1-u)/.184:1;
  const width=(horn?.039+.016*sin(PI*u):.039-.009*u)*taper;
  const bend=horn?-.079*sin(PI*u)*(.429+.91*u):0;
  const h=(horn?.019:.017)*taper*(1-.76*Math.abs(v));
  return [bend+width*v,.125+.719*u,h*d];
 };
 const steps=horn?22:10;
 for(const d of sides)for(const s of sides){
  const path=(u,v)=>section(u,v*s,d);
  const colors=horn?[azure,ivory,'c09357',gilt]:[blue,steel,'556f87',light];
  const bands=[0,.124,.59,.732,1];
  for(let i=0;i<steps;i++)for(let j=0;j<4;j++){
   const t=i/steps,q=(i+1)/steps,l=bands[j],r=bands[j+1];
   const tone=tint(colors[j],s*d<0&&j!==3?.83:1);
   const mat=j===0?ENAMEL:horn&&j<3?HORN:horn?METAL:STEEL;
   const a=path(t,l),b=path(t,r);
   if(i===steps-1)m.tri(a,b,[0,.844,0],tone,mat);
   else m.quad(a,b,path(q,r),path(q,l),tone,mat);
  }
  // The heel is solid between the two ground faces.
  const edge=k=>line(steps,q=>section(q,s,k));
  if(d===1)m.join(edge(1),edge(-1),horn?gilt:light,horn?METAL:STEEL,false);
  if(horn){
   const surge=(u,offset)=>{
    const wave=.31*sin(10.65*PI*u)+.099*sin(21.3*PI*u);
    return shift(section(.064+u*.836,wave+offset,d),0,0,.004*d);
   };
   // Two parallel inlays trace the wave rather than a straight fuller.
   if(s>0){
    wire(m,line(58,t=>surge(t,0)),.0046,jade,ENAMEL);
    wire(m,line(58,t=>surge(t,.157)),.0026,gilt);
   }
  }else for(let j=0;j<3;j++){
   const t=.093+j*.038;
   wire(m,[path(t,.17),path(t+.012,.37),path(t+.027,.17)].map(p=>shift(p,0,0,.002*d)),.0027,gilt);
  }
 }
}

function insignia(m,p,r){
 const Q=(x,y,z=0)=>shift(p,r*x,r*y,r*z);
 m.ring(Q(0,.39),.322*r,.489*r,gold,METAL,24,'xy');
 m.ring(Q(0,.39,.029),.351*r,.431*r,gilt,METAL,24,'xy');
 stud(m,Q(0,.39,.023),.194*r,red,ENAMEL);
 stud(m,Q(-.052,.444,.117),.036*r,ivory);
 for(const y of [-.09,-.76])m.box(Q(0,y),[r*.241,r*.132,r*.12],gilt,METAL);
 m.box(Q(0,-.481),[r*.147,r*.869,r*.085],gold,METAL);
 for(const h of [-.419,-.688])m.box(Q(.213,h),[r*.349,r*.142,r*.092],gilt,METAL);
}

export function watchShield(m){
 const corners=[[-.23,.24],[-.157,.306],[.157,.306],[.23,.24],[.219,-.056],[.148,-.224],
  [0,-.349],[-.148,-.224],[-.219,-.056]];
 const Q=(x,y,z=0)=>[x,y,.074-.66*x*x+z];
 const rim=(r,d)=>corners.map(([x,y])=>Q(x*r,y*r,d));
 m.fan(rim(1,-.068),umber,LEATHER,[0,0,.014]);
 m.join(rim(1,-.068),rim(1,0),brass,METAL);
 m.join(rim(1,0),rim(.933,.017),gilt,METAL);
 m.join(rim(.933,.017),rim(.876,.012),azure,ENAMEL);
 m.fan(rim(.876,.012),blue,STEEL,Q(0,0,.026));
 for(const s of sides){
  const P=(x,y,h=.029)=>Q(s*x,y,h);
  const arch=line(17,t=>P(.16*sin(PI*t/2),.101+.115*cos(PI*t/2)));
  wire(m,arch,.008,gilt);
  wire(m,[P(.16,.102),P(.153,-.054),P(.109,-.151),P(0,-.253)],.011,gold);
  for(let i=0;i<4;i++)stud(m,P(.177,.135-.058*i,.027),.007,gilt);
  drop(m,P(.141,.209,.023),.017,.027,red);
 }
 for(const p of rim(.96,.017))stud(m,p,.01,gilt);
 insignia(m,[0,.002,.13],.182);
}
function buckler(m){
 const P=(a,r,h=0)=>[sin(a)*.256*r,cos(a)*.256*r,.091-.07*r*r+h];
 const ring=(r,h)=>line(32,t=>P(TAU*t,r,h));
 m.fan(ring(1,-.041),umber,LEATHER,[0,0,-.031]);
 m.join(ring(1,-.041),ring(1,.025),brass,METAL,false);
 m.join(ring(1,.025),ring(.919,.021),gilt,METAL,false);
 m.join(ring(.919,.021),ring(.681,.014),hide,LEATHER,false);
 m.join(ring(.681,.014),ring(.617,.018),gold,METAL,false);
 m.fan(ring(.617,.018),blue,ENAMEL,[0,0,.108]);
 for(let i=0;i<24;i++){
  const a=i*TAU/24;
  for(const s of sides)wire(m,[P(a-s*.096,.72,.019),P(a,.807,.037),P(a+s*.096,.901,.027)],
   .006,s===1?tan:ivory,LEATHER);
  stud(m,P(a,.951,.033),i%3?.006:.011,i%3?brass:gilt);
  if(i%3===0)drop(m,P(a,.57,.029),.009,.013,red);
 }
 for(const r of [.661,.705,.904,.99])wire(m,ring(r,.027),.0045,gilt);
 insignia(m,[0,0,.128],.126);
}

function mantle(actor){
 // The pelt comes down over one shoulder and across the cape. Keep its
 // two moving parts on their own joints and its badge fixed to the chest.
 const shoulder=direct(actor.arms[0].shoulder),cape=actor.cape;
 engrave(shoulder,m=>{
  const P=(u,t)=>[(-.024-.144*sin(u)*t)/shoulder.scale.x,
   .106-.208*t*t+.011*sin(u*7)*t*t,.158*cos(u)*t/shoulder.scale.z];
  for(let i=0;i<20;i++){
   const a=i*TAU/20,b=(i+1)*TAU/20;
   const tone=i%3?'904c2a':'ac6735';
   for(let k=0;k<5;k++){
    const t=k/5,v=t+.2;
    if(!k)m.tri(P(a,t),P(a,v),P(b,v),tone,FUR);
    else m.quad(P(a,t),P(a,v),P(b,v),P(b,t),tone,FUR);
   }
   const tip=shift(P((a+b)*.5,1),-.013,-.052-.019*cos(a*4),0);
   m.tri(P(a,1),P(b,1),tip,i%3?tan:ivory,FUR);
   wire(m,[P(a,.34),P(a,.64),P(a,.87),tip],[.009,.018,.014,.001],i%5?hide:tan,FUR,5);
  }
 });
 engrave(cape,m=>{
  const Q=(a,t)=>[-.067-.139*a-.045*t,.412-.583*t+.126*a*a*t,
   -.173-.388*t-.024*cos(a*8)*t+.032*a*a];
  for(let i=0;i<16;i++){
   const x=i/8-1,y=(i+1)/8-1;
   for(let j=0;j<9;j++){
    const t=j/9,v=(j+1)/9;
    m.quad(Q(x,t),Q(x,v),Q(y,v),Q(y,t),i%4?hide:tan,LEATHER);
   }
   const tip=shift(Q((x+y)*.5,1),-.013,-.094+.034*sin(i*3.14*.69),-.01);
   wire(m,[Q(x,.81),Q(x,.963),tip],[.011,.021,.002],i%3?tan:ivory,FUR,5);
  }
  for(const s of sides)wire(m,line(14,t=>Q(s,t)),.007,ivory,LEATHER);
 });
 engrave(direct(actor.torso),m=>{
  const p=[-.112,.319,.186];
  wire(m,[[-.223,.366,.062],p,[-.019,.279,.186],[.112,.238,.149],[.179,.191,.074]],
   [.041,.047,.034,.026,.012],umber,LEATHER,7);
  stud(m,p,.061,brass);
  for(let i=0;i<12;i++){
   const point=(a,r,z=0)=>shift(p,sin(a)*r,cos(a)*r,z);
   const a=i*TAU/12;
   m.tri(point(a-.293,.046,.021),point(a,i%2?.063:.079,.027),point(a+.293,.046,.021),gilt,METAL);
  }
  m.ring(shift(p,0,0,.038),.031,.049,gilt,METAL,20,'xy');
  stud(m,shift(p,0,0,.04),.03,jade,ENAMEL);
  for(const s of sides)wire(m,[shift(p,.033*s,-.042,.021),shift(p,.044*s,-.075,.018),shift(p,.021*s,-.117,.025)],
   [.009,.011,.001],ivory,HORN,6);
 });
 // A little hand guard of bound hide preserves the fist contact socket
 // for Bash and Parry without leaving Mara carrying a second escutcheon.
 remake(actor.guard,m=>{
  const q=[0,0,.036];
  m.oval(q,[.093,.111,.061],umber,LEATHER,12,6);
  m.oval(shift(q,0,0,.021),[.083,.091,.061],hide,LEATHER,12,6);
  m.ring(shift(q,0,0,.066),.049,.061,gold,METAL,16,'xy');
  drop(m,[0,0,.114],.026,.044,jade);
 });
}
export function workshop(actor,weapon,shield){
 if(weapon==='watchblade'||weapon==='hornblade'){
  const horn=weapon==='hornblade';
  remake(actor.sword,m=>watchSword(m,horn));
  actor.sword.name=horn?'Rainfang':'Watch Sword';
  actor.sword.geometry.rotateY(-.94);
  actor.sword.userData.gearRoll=-.94;
  actor.sword.userData.tipY=.844;
 }
 if(shield==='fenhide'){
  mantle(actor);actor.guard.name='Houndskin Mantle';
 }else if(shield==='ringguard'||shield==='watchshield'){
  remake(actor.guard,shield==='ringguard'?buckler:watchShield);
  actor.guard.name=shield==='ringguard'?'Gilded Buckler':'Guard Shield';
 }
}

export function officerSword(actor,art){
 const m=new Forge();
 watchSword(m);
 const sword=m.bake(actor.rig,art.paint,[.182,.122,.081]);
 sword.name='Watch Sword';
 sword.scale.setScalar(.839);
 sword.geometry.rotateY(.581);
 const rest=.987,cant=.131,length=.844*sword.scale.y;
 sword.rotation.set(rest,0,PI+cant);
 // The belt ring turns as the officer falls backward. Resolve the
 // clearance in hip space so the blade can swing without lifting the
 // skeleton, changing the palm grips or moving the pickup point.
 const {rig,tick}=actor,up=sword.position.clone(),inverse=rig.quaternion.clone();
 actor.tick=(time,reduce,pose)=>{
  tick(time,reduce,pose);
  if(!pose?.dead&&pose?.action!=='death'){sword.rotation.x=rest;return}
  up.set(0,1,0).applyQuaternion(inverse.copy(rig.quaternion).invert());
  const height=rig.position.y+up.dot(sword.position);
  const reach=length*cos(cant)*Math.hypot(up.y,up.z);
  const drop=height+length*sin(cant)*up.x-.012;
  const limit=Math.atan2(up.z,up.y)+Math.acos(Math.min(1,Math.max(-1,drop/reach)));
  // Round off the instant the tip first touches stone.
  const d=limit-rest;
  sword.rotation.x=rest+(d<-.05?0:d>.05?d:(d+.05)**2/.2);
 };
 return sword;
}

export function purse(actor,art){
 const m=new Forge();
 m.lathe(zero,[[-.076,.023,.019],[-.051,.064,.045],[.01,.068,.048],[.043,.038,.033],[.061,.052,.047]],
  j=>j===2?umber:hide,LEATHER,10,0,.54);
 m.rod([0,.038,0],[0,.049,0],.048,.046,gilt,METAL,10);
 wire(m,[[-.041,.051,0],[-.037,.107,-.016],[.032,.108,-.02],[.042,.046,0]],.009,umber,LEATHER);
 stud(m,[0,.006,.048],.03,gold);
 stud(m,[0,.006,.056],.021,steel,STEEL);
 const bag=m.bake(actor.rig,art.paint,[-.143,.021,.119]);
 bag.name='Apothecary’s purse';
 return bag;
}
