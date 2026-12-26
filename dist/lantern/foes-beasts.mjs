// The seam bull walks on cloven brass sabots. The wolf has a hollow ice
// coat: its spine and the ridges of its ribs can be seen through the pelt.
import {PI,TAU,sin,cos,zero,shift,lerp,tint,blend,rgb,clamp,unit,add,mul,ENAMEL,METAL,GLOW,
 HORN,FUR,STONE,gold,gilt} from '../shrine/forge.mjs';
import {figure,sides,eye,night,ice,spark,crystal,stud,seal,link,hinge,line,frost} from './foes-work.mjs';
import {egg,bone,carve,mottle,grain,sweep,turned,leaf} from '../v3/command/spirit-sculpt.mjs';
import {mould,onto,cord,tuft,spun} from './foes-sculpt.mjs';

import {hasGraphicsChoice} from '../v5/graphics.mjs';
import {oxLegs} from '../v5/foes/herd.mjs';

const shale='342642',slate='584969',ochre='905143',ember='ffaf41',vein='cf8bff',
 geode=['431771','9846c8','f2b5ff'],citrine=['96352d','ef7422','ffe497'],
 navy='11265c',azure='126596',snow='edffff',glacier=[navy,'319cca',ice];

function geodes(m){
 // Broken concentric layers of agate bed the crystal cluster.
 for(const s of sides){
  const P=(u,r,h)=>[s*(.235-.022*r*r+h),.063+.157*cos(u)*r,.046+.249*sin(u)*r];
  const row=(r,h)=>line(15,t=>P(t*TAU,r,h)).slice(1);
  const levels=[[1.22,-.039],[1.08,.015],[1,.029],[.856,.036],[.747,.027],[.643,.046],[.484,.057]];
  for(let i=1;i<levels.length;i++){
   const c=[shale,'4a3547',gold,ochre,'e7722f','ffd985','792655'][i];
   m.join(row(...levels[i-1]),row(...levels[i]),j=>tint(c,.89+.16*sin(1.64*j)),i===2?METAL:STONE);
  }
  m.fan(row(.484,.057),shale,ENAMEL,P(0,0,.04));
  for(let i=0;i<6;i++){
   const p=P(TAU*i/6,.36,.042);
   crystal(m,p,shift(p,s*(i%2?.089:.069),.033,.033*cos(i)),.042,i%3?geode:citrine,i);
  }
 }
 // The central amethyst is taller than the horn tips. Its flanking
 // crystals lean away from one another like the leaves of a crown.
 for(let i=0;i<5;i++){
  const z=.243-.118*i,r=.127-.017*Math.abs(i-1);
  crystal(m,[.014*sin(i),.203,z],[.046*cos(i*4),.797-.055*(i-1)**2,z-.102],r,i===3?citrine:geode,i,true);
  for(const s of sides){
   crystal(m,[s*.113,.15,z],[s*(.28+.045*sin(i*2)),.537+.137*cos(i*1.7),z-.107],r*.746,
    i%2?geode:citrine,s*i);
   crystal(m,[s*.145,.171,z],[s*.321,.352+.062*sin(i*6),z+.035],r*.473,geode,-s*i);
  }
 }
}
// The barrel is one moulded mass: withers, brisket and haunches.
function shell(m,bull){
 const k=bull?1:.68;
 const P=(x,y,z)=>[x*k,y*k,z];
 const R=(x,y,z)=>[x*k,y*k,z];
 const solids=[egg(P(0,0,.01),R(.228,.228,.4),0),
  egg(P(0,.07,.17),R(.222,.215,.215),.09),egg(P(0,-.03,.29),R(.17,.19,.145),.08),
  egg(P(0,.025,-.22),R(.2,.205,.19),.08),egg(P(0,-.065,-.02),R(.205,.18,.3),.08)];
 for(const s of sides)solids.push(egg(P(s*.125,.05,.18),R(.115,.17,.15),.06),
  egg(P(s*.11,.02,-.23),R(.11,.16,.15),.06));
 const f=mould(m,solids,bull?.024:.018);
 f.skin(m,([x,y,z],[,ny])=>{
  const wash=mottle(x*9,y*9,z*7),stroke=mottle(x*23,y*23,z*9);
  if(!bull){
   // Glacial streaks running back along the pelt.
   const pale=clamp(.34+.3*ny+1.4*(stroke-.5)+.5*(wash-.5));
   return blend(azure,ice,pale*.82);
  }
  const vein=Math.abs(mottle(x*8+4,y*8,z*6)-.5)<.022&&y<.12;
  if(vein)return tint(ochre,.82);
  return lerp(rgb(shale),rgb(slate),clamp(.3+.45*ny+1.3*(wash-.5)+.6*(stroke-.5)));
 },bull?STONE:ENAMEL);
 if(bull){
  for(const s of sides){
   const ridge=line(8,t=>onto(f,[s*(.062+.145*sin(t*PI)),.265-t*.44,.34]));
   cord(m,ridge,[.018,.034,.04,.034,.044,.038,.034,.024,.016],ochre,STONE,8);
   cord(m,ridge.map(p=>shift(p,0,.004,.036)),.008,gold);
  }
  geodes(m);
 }
}
function heart(m){
 // A cyan void between ribs, edged with a row of floating ice needles.
 cord(m,[[0,.085,-.38],[0,.117,-.2],[0,.13,.076],[0,.16,.287]],
  [.017,.029,.049,.065],spark,GLOW,9);
 for(const s of sides)for(let i=-2;i<4;i++){
  const z=.093*i;
  cord(m,[[0,.153,z],[.119*s,.095,z-.008],[s*.132,-.016,z-.041],[s*.076,-.109,z-.014]],
   [.013,.022,.013,.004],i%2?ice:'3697f9',ENAMEL);
 }
 for(let i=0;i<9;i++){
  const z=.346-i*.079;
  crystal(m,[0,.095,z],[0,.236+.142*Math.max(0,cos(.411*i)),z-.158],.049,glacier,4*i);
 }
}
function horns(m,s){
 // The sweep reads a step past either end to find its heading.
 const p=v=>{const t=Math.max(0,v);return [s*(.112+.27*sin(t*2.236)),.094+.389*t**1.76+.056*(1-t)**2,
  .102+.07*sin(t*TAU)-.156*t-.047*(1-t)**3]};
 const r=t=>.082*Math.max(0,1-t)**.8+.002;
 // Growth ridges crowd towards the root; the gilding climbs into ember.
 sweep(m,p,u=>{const k=r(u)*(1+.07*Math.max(0,sin(u*88))*(1-u));return [k,k]},
  u=>u>.86?ember:u%.14<.07?blend(gold,ochre,.55-u*.5):blend(gold,gilt,u),HORN,{seg:52,n:14});
 for(let i=0;i<4;i++){
  const t=.05+i*.11,a=p(t),b=p(t+.022);
  sweep(m,[a,b],()=>[r(t)+.008,r(t)+.008],i%2?ochre:gilt,METAL,{seg:3,n:14});
 }
 const p0=p(.316);
 m.ring(shift(p0,0,-.086,.011),.044,.059,gold,METAL,24,'xy');
 crystal(m,shift(p0,0,-.125,.011),shift(p0,0,-.219,.01),.029,geode,s);
}
function muzzle(m,n,d){
 // The heavy ox's velvety lip frames the articulated lower jaw.
 const q=(x,y,z)=>[d*x,y,n+z];
 m.oval(q(0,-.023,.024),[d,.056,.044],'221c29',ENAMEL,28,14,.95,
  ([x,y,z])=>[x*(1+.21*y/.056),y,z]);
 for(const s of sides){
  const cut=(u,v,h=0)=>{
   const x=.49+u*.284,y=v*.017+u*.009;
   return q(x*s,-.016+y,.026+.044*Math.sqrt(Math.max(0,1-x*x-((.007+y)/.056)**2))+h);
  };
  const lip=(k,z)=>line(16,t=>cut(k*cos(TAU*t),k*sin(TAU*t),z)).slice(1);
  const ridge=lip(.758,.007);
  m.join(lip(1,-.002),ridge,i=>i<8?'764337':'392731',ENAMEL);
  m.fan(ridge,'060c1b',FUR,cut(0,0,.002));
  const edge=[q(.85*s,-.061,.012),q(1.062*s,-.069,-.021),q(.958*s,-.051,-.079),q(1.04*s,-.061,.15-n)];
  cord(m,edge,[.004,.008,.006,.001],night,FUR,7);
  cord(m,edge.map(x=>shift(x,.002*s,.008)),[.002,.005,.004,.001],ember,STONE,6);
  // Pale whisker roots in three groups, sunk into the cheek.
  for(let i=0;i<3;i++){
   const p=q(s*1.08,-.035+i*.006,-.022-i*.016);
   cord(m,[p,shift(p,s*.04*d,.012,-.006),shift(p,s*.079*d,.01,-.02)],[.0035,.0022,.0005],slate,FUR,5);
  }
 }
 cord(m,[q(0,-.066,.045),q(0,-.037,.064),q(0,-.011,.066)],[.001,.0035,.001],slate,ENAMEL);
}
function ruff(m){
 // Three coats of narrow, pointed guard hair, each a step shorter.
 for(const [count,reach,back,width,root,tip,pale,under] of [
  [28,.226,-.19,.031,'102548','4288ad','536a83','c3deda'],
  [28,.2,-.135,.03,'0e1f3e','35709a','6b8299','b4d0d2'],
  [24,.17,-.08,.028,'0b1830','2a567c','5c7690','98b9bf']])
  for(let i=0;i<count;i++){
   const a=TAU*(i+(back<-.1&&back>-.15?0:.5))/count,u=sin(a),v=cos(a),end=reach+.034*cos(5*a+back*9)+.02*sin(11*a);
   tuft(m,[u*.08,.03+v*.086,.094],[u*end,-.018+v*end,back+.04*sin(7*a+back*13)],width,
    [u,v,.47],[u*.045,v*.039-.022,.018],v<-.45?pale:root,v<-.45?under:tip,FUR,.4,reach>.2?11:8);
  }
}
// Amber under a dark, sloping lid. The iris disappears under both lids,
// with the light reflected on the same side of each eye.
function wolfEye(m,s){
 const P=(u,v,d)=>[s*(.071+.811*u+.585*d),.051+v+.268*u,.192-.585*u+.811*d];
 const row=(w,h,depth,taper=0,offset=0)=>line(24,t=>{
  const u=cos(t*TAU),v=sin(t*TAU);
  const height=v>0&&w<.05?.69*h:h;
  return P(u*w+offset,v*height*(1-taper*Math.abs(u)),depth-.014*u*u*(w/.055)**2);
 }).slice(1);
 const shadow=row(.068,.042,-.009,.28),rim=row(.055,.029,.009,.42);
 const lid=row(.043,.019,.016,.48),iris=row(.019,.016,.02,.16,-.006),pupil=row(.01,.012,.024,.1,-.007);
 const upper=i=>i<11||i===23;
 m.join(shadow,rim,i=>upper(i)?'203551':'415a73',FUR);
 m.join(rim,lid,'08132a',ENAMEL);
 m.join(lid,iris,i=>upper(i)?'2c1519':'b45422',ENAMEL);
 m.join(iris,pupil,i=>upper(i)?'984118':i%2?'ffe892':'ffb92a',GLOW);
 m.fan(pupil,'060d1a',ENAMEL,P(-.007,0,.026));
 const u=-.007-s*.004;
 m.quad(P(u-.003,.004,.028),P(u,.008,.028),P(u+.003,.004,.028),P(u,.001,.028),snow,GLOW);
}
function wolfEar(m,s){
 const p=(x,y,z)=>[x*s,y,z],face=[s*.22,0,1];
 // A cupped outer ear, a pale rim and a warm hollow laid inside it.
 const spine=[p(.09,.09,.045),p(.118,.2,.012),p(.157,.305,-.04)];
 sweep(m,spine,u=>[.066*(1-u**2.2)+.002,.024*(1-u)+.002],
  (u,a)=>sin(a)>.2?blend('93bacc','efe0b0',u):blend('213451','46607c',u),FUR,{seg:18,n:16,face});
 sweep(m,spine.map((q,i)=>shift(q,0,0,.019-.004*i)),u=>[.045*(1-u**2)*(1-.25*u),.007*(1-u)+.001],
  u=>blend('201f37','624651',u),FUR,{seg:14,n:12,face});
 for(let j=0;j<4;j++){
  const q=p(.062+j*.022,.11,.072);
  tuft(m,q,p(.075+.024*j,.2-.017*j,.073),.011,[s*.23,0,1],[s*.008,0,.008],'496384','e4e6d3');
 }
}
// The stop, orbital arch and whisker pads are one moulded skull. The
// broadest section sits behind the eyes. A pale bib wraps under the jaw.
function wolfSkull(m){
 const solids=[egg([0,.026,.035],[.142,.13,.125],0),egg([0,.072,.09],[.118,.07,.085],.05),
  egg([0,.001,.19],[.086,.076,.075],.05),bone([0,.0,.21],[0,-.018,.31],.064,.044,.035),
  egg([0,.033,.24],[.04,.034,.075],.03)];
 for(const s of sides)solids.push(egg([s*.088,-.022,.085],[.076,.074,.08],.04),
  egg([s*.04,-.028,.255],[.04,.038,.065],.025),
  bone([s*.022,.09,.165],[s*.13,.115,.075],.022,.024,.022));
 for(const s of sides)solids.push(carve(egg([s*.101,.054,.234],[.062,.038,.044],.016)));
 const f=mould(m,solids,.0105);
 f.skin(m,([x,y,z])=>{
  const cheek=Math.abs(x);
  const brow=clamp((y-.08)/.094),pale=clamp((.056-y-.37*cheek+1.9*Math.max(0,z-.205)-.003)/.048);
  const mask=blend('183355','517a93',brow);
  const cream=blend('738e9f','ece6cf',clamp((y+.075)/.087));
  const c=lerp(mask,cream,pale);
  return mul(c,.9+.22*mottle(x*55,y*55,z*26));
 },FUR);
 // A broad dark nose, rounded over the end of the muzzle.
 const nose=mould(m,[egg([0,.003,.336],[.046,.03,.031],0),egg([0,-.012,.338],[.022,.022,.022],.014),
  ...sides.map(s=>carve(egg([s*.027,.005,.366],[.013,.01,.014],.005)))],.006);
 nose.skin(m,([x,y,z],[,ny])=>{
  if(Math.hypot((Math.abs(x)-.027)/.02,(y-.005)/.017,(z-.362)/.022)<1)return '06091a';
  return lerp(rgb('0c182b'),rgb('33475e'),clamp(ny*.9-.1+.4*(mottle(x*140,y*140,z*140)-.5)));
 },ENAMEL);
 for(const s of sides){
  const p=(x,y,z)=>[s*x,y,z];
  wolfEar(m,s);
  const backing=p(.83,0,.58);
  for(let i=0;i<7;i++){
   const height=.126-i*.034,warm=i>2;
   tuft(m,p(.098,height,.09),p(.192+.042*sin(PI*i/6),.178-i*.069,-.138-.028*cos(4*i)),.038,backing,
    p(.031,.009-.008*i,.025),warm?'61768b':'152948',warm?'d3e2d4':'70abca',FUR,.4,12);
  }
  for(let i=0;i<5;i++){
   const y=.054-i*.024;
   tuft(m,p(.073,y,.15),p(.198+.02*sin(i),y-.031*i,.001-.014*i),.025,p(.69,0,.72),
    p(.024,-.008,.016),i?'8198a6':'122b46',i?'f6e8cd':'6083a2',FUR,.4,11);
  }
  wolfEye(m,s);
  // The upper lid folds over the iris from brow to temple.
  cord(m,[p(.028,.056,.226),p(.066,.085,.222),p(.112,.088,.182),p(.135,.074,.15)],
   [.004,.012,.011,.003],'263752',FUR,9);
  cord(m,[p(.028,.068,.232),p(.072,.103,.206),p(.112,.118,.15),p(.131,.125,.1)],
   [.001,.006,.003,.0004],gilt,METAL,6);
  const lip=[p(.022,-.05,.332),p(.046,-.053,.298),p(.058,-.047,.252),p(.072,-.046,.212),p(.09,-.028,.17)];
  cord(m,lip,[.004,.007,.009,.007,.002],'15182a',FUR,8);
  for(const [z,x,r,length] of [[.285,.046,.012,.056],[.25,.052,.008,.024],[.222,.06,.01,.028]]){
   const q=p(x,-.048,z);
   cord(m,[q,shift(q,.003*s,-length*.37,.003),shift(q,.002*s,-length*.77,-.002),shift(q,-.003*s,-length,-.011)],
    [r,r*.83,r*.48,.0005],'f1dda9',HORN,8);
  }
  for(let j=0;j<5;j++){
   const q=p(.058+.002*sin(j),-.02+.005*(j%2),.296-.012*j);
   cord(m,[q,shift(q,s*.014,.003,-.006),shift(q,s*.03,.001,-.018)],[.0022,.0014,.0004],'8a94a8',FUR,4);
  }
 }
 cord(m,[[0,-.012,.366],[0,-.036,.349],[0,-.052,.328]],[.0015,.0025,.001],night,FUR);
 stud(m,[0,.138,.162],.023,.047,'1896a7');
}
function wolfJaw(m){
 const f=mould(m,[egg([0,-.02,.012],[.075,.044,.06],0),bone([0,-.022,.04],[0,-.016,.185],.044,.022,.035),
  carve(egg([0,.026,.11],[.045,.022,.09],.012))],.01);
 f.skin(m,([x,y,z])=>y>-.004&&Math.abs(x)<.04&&z>.03?'7d2a3e':
  blend('283451','cecbbc',clamp(1-(z-.02)*9+(z-.15)*26)*(.88+.24*mottle(x*60,y*60,z*30))),FUR);
 sweep(m,[[0,.002,.03],[0,.005,.11],[0,.012,.175]],u=>[.03-.012*u,.008],'8f3348',FUR,{seg:12,n:10,face:[0,1,0],cap:true});
 for(const s of sides)cord(m,[[s*.033,-.004,.165],[s*.037,.024,.175],[s*.035,.048,.174]],[.011,.007,.0006],'efe1bb',HORN,9);
}
// The eyes sit behind the rims of the sockets. Keep the wide, horizontal
// pupil of an ox and let the overhanging lid cut across the amber.
function oxEye(m,s){
 const P=(u,v,d)=>[s*(.115+.77*u+.638*d),.066+v+.19*u,.193-.638*u+.77*d];
 const contour=(w,h,depth,taper,offset=0)=>line(30,t=>{
  const u=cos(t*TAU),v=sin(t*TAU),x=w*u+offset;
  return P(x,v*h*(v>0?.69:1)*(1-taper*Math.abs(u)),depth-4.9*x*x);
 }).slice(1);
 const socket=contour(.069,.048,-.022,.19),fold=contour(.061,.036,.006,.26);
 const rim=contour(.055,.029,.012,.38),eye=contour(.043,.021,.011,.44);
 const iris=contour(.025,.018,.014,.19,-.003),pupil=contour(.016,.01,.017,.05,-.004);
 const upper=i=>i<14||i===29;
 m.join(socket,fold,i=>upper(i)?'523039':'603745',STONE);
 m.join(fold,rim,i=>upper(i)?'311e2e':'985539',FUR);
 m.join(rim,eye,'150f1e',ENAMEL);
 m.join(eye,iris,i=>upper(i)?'411a13':'b3571b',ENAMEL);
 m.join(iris,pupil,i=>upper(i)?'9e3912':i%2?'fca022':'ffdb79',GLOW);
 m.fan(pupil,'080916',ENAMEL,P(-.004,0,.019));
 const x=-.004-.008*s;
 m.quad(P(x-.004,.003,.021),P(x,.008,.021),P(x+.004,.003,.021),P(x,-.001,.021),snow,GLOW);
}
function oxSkull(m){
 const w=.18,n=.256;
 // Poll, brow ledge, jowls and the long bridge run into one another.
 const solids=[egg([0,.035,.045],[.172,.158,.142],0),egg([0,.105,.09],[.158,.062,.085],.045),
  egg([0,-.012,.155],[.132,.096,.1],.06),egg([0,-.02,.228],[.128,.064,.062],.04),
  bone([0,.08,.14],[0,.012,.245],.055,.04,.04)];
 for(const s of sides)solids.push(egg([s*.098,-.045,.07],[.092,.095,.095],.05),
  egg([s*.07,-.038,.21],[.062,.056,.065],.03),
  bone([s*.045,.11,.17],[s*.165,.122,.085],.026,.022,.025));
 for(const s of sides)solids.push(carve(egg([s*.147,.069,.232],[.066,.044,.042],.018)));
 const f=mould(m,solids,.0125);
 f.skin(m,([x,y,z],[,ny])=>{
  const wash=mottle(x*14,y*14,z*14),grainy=mottle(x*46,y*46,z*24);
  return lerp(rgb(shale),rgb(slate),clamp(.18+.5*ny+1.2*(wash-.5)+.8*(grainy-.5)));
 },STONE);
 muzzle(m,n,.111);
 for(const s of sides){
  const p=(x,y,z)=>[s*x,y,z];
  horns(m,s);
  // A soft, drooping ear with a coppery hollow.
  const spine=[p(.14,.045,.08),p(.215,.052,.055),p(.3,-.02,.02)];
  sweep(m,spine,u=>[.052*sin(PI*clamp(.18+.82*u))+.002,.02*(1-u)+.002],
   (u,a)=>sin(a)>.3?blend(ochre,'b56532',u):shale,FUR,{seg:16,n:14,face:[0,.3,1]});
  sweep(m,spine.map((q,i)=>shift(q,0,0,.018-.004*i)),u=>[.03*sin(PI*clamp(.18+.82*u)),.006*(1-u)+.001],
   '552338',FUR,{seg:12,n:10,face:[0,.3,1]});
  oxEye(m,s);
  const brow=[p(.032,.082,.214),p(.062,.099,.222),p(.094,.112,.214),
   p(.128,.122,.19),p(.158,.122,.153),p(.18,.104,.11)];
  cord(m,brow,[.006,.013,.017,.019,.017,.009],'6b3736',FUR,10);
  cord(m,brow.map((q,i)=>shift(q,.005*s,.006,[.008,.014,.017,.018,.015,.01][i])),
   [.001,.005,.008,.007,.004,.001],gilt,METAL,7);
  for(let i=0;i<3;i++)cord(m,[p(.103+i*.02,.012,.21-i*.016),
   p(.117+i*.024,-.03,.19-i*.019),p(.097+i*.021,-.088,.13-i*.016)].map(q=>onto(f,q,[-s*.5,0,-1],.001)),
   [.002,.01,.001],i===1?'804630':slate,STONE,7);
  const cheek=[p(w*.43,.022,.24),p(w*.74,.012,.2),p(w*.95,.012,.125),p(w*1.04,.04,.045)]
   .map(q=>onto(f,q,[-s*.6,0,-1],.004));
  cord(m,cheek,[.002,.007,.008,.001],ochre,METAL,7);
  cord(m,cheek.map(q=>shift(q,s*.004,.002,.006)),[.001,.002,.004,.001],gold,METAL,6);
 }
 // The nose ring points forward even as the head digs for the charge.
 cord(m,line(24,t=>[.068*sin(t*TAU),-.099+.068*cos(t*TAU),n+.071]),
  .01,gold,METAL,10);
 for(const s of sides)m.oval([s*.045,-.054,n+.063],[.019,.019,.016],gold,METAL,14,9);
 seal(m,[0,.146,.204],.067,vein,8,true);
}
function oxJaw(m){
 const f=mould(m,[egg([0,-.028,.04],[.108,.044,.075],0),egg([0,-.022,.105],[.09,.036,.055],.04),
  carve(egg([0,.022,.085],[.07,.022,.075],.012))],.0125);
 f.skin(m,([x,y,z])=>y>-.012&&Math.abs(x)<.066&&z>.02?'721f3d':
  lerp(rgb(shale),rgb(slate),clamp(.5+1.4*(mottle(x*30,y*30,z*30)-.5))),STONE);
 sweep(m,[[0,-.006,.02],[0,-.004,.08],[0,.002,.145]],u=>[.042-.008*u,.008],'8f2a48',FUR,{seg:12,n:12,face:[0,1,0],cap:true});
}
function oxMane(m){
 for(let i=0;i<16;i++){
  const a=TAU*i/16;
  const v=(r,y,z)=>[r*sin(a),r*cos(a)+y,z];
  crystal(m,v(.16,.043,-.037),v(.283,.021,-.095),.064,i%5?['25192c','573844','906b53']:citrine,i);
 }
}
// Sagittal two-link gait. A front knee bends forwards and the hock on
// a hind leg folds back. The sole holds its pitch through the landing.
function leg(r,s,fore,bull){
 const {part,base}=r;
 const x=(bull?.154:.107)*s,z=(fore?.227:-.243),color=bull?slate:azure;
 const skin=(root,tip,k)=>(u,a)=>blend(root,tip,clamp(.5+.3*cos(a*2+u*3)+k*(u-.5)));
 const thigh=part(base,fore?'Shoulder':'Haunch',zero,m=>{
  const R=bull?.135:.089,mat=bull?STONE:FUR,behind=fore?-1:1;
  // Muscle swells to one side: forward at the shoulder, back at the rump.
  turned(m,[[-.305,R*.44,R*.44],[-.22,R*.6,R*.7,0,-behind*R*.06],[-.124,R*.9,R*.98,0,-behind*R*.1],
   [-.03,R*1.05,R*1.16,0,-behind*R*.08],[.045,R*.86,R*.96],[.098,R*.26,R*.28]],
   skin(bull?shale:'0d2a63',color,.7),mat,{seg:24,n:20});
  for(let j=0;j<3;j++){
   const d=j*.043,r=R-j*.007;
   spun(m,zero,[[-.048-d,r*1.04,r*1.2],[-.04-d,r*1.1,r*1.29],[-.02-d,r*1.11,r*1.3],[-.008-d,r*1.04,r*1.2]],
    k=>k===1?bull?ochre:navy:bull?gold:ice,limbFinish(bull),28);
  }
  m.oval([s*R*1.08,-.064,.016],[R*.2,R*.226,R*.226],bull?ember:ice,ENAMEL,14,9);
  if(!bull)for(let i=0;i<5;i++){
   const a=(fore?PI:0)+(i-2)*.5,u=sin(a),v=cos(a);
   tuft(m,[u*R*.66,-.17,v*R*.75],[u*R*.95,-.3-.02*(i%2),v*R*1.1],.02,[u,0,v],[u*.012,0,v*.012],
    '17396f','a9d4ea');
  }
 });
 const shin=part(base,'Cannon',zero,m=>{
  turned(m,[[-.286,.03,.03],[-.262,.047,.05],[-.212,.037,.04],[-.175,.052,.056],[-.068,.047,.049],
   [-.008,.062,.066],[.022,.052,.052],[.04,.022,.022]],
   (u,a)=>Math.abs(u-.3)<.035?gilt:blend(color,bull?shale:navy,clamp(.5-.5*sin(a)+.3*cos(u*9))),
   bull?HORN:ENAMEL,{seg:28,n:16});
  for(const y of [-.092,-.119])
   spun(m,[0,y,0],[[0,.052],[.004,.06],[.015,.06],[.019,.052]],bull?gold:ice,limbFinish(bull),24);
 });
 const sole=part(base,bull?'Cloven shoe':'Frost paw',zero,m=>{
  const n=bull?2:3;
  for(let i=0;i<n;i++){
   const dx=(i-(n-1)/2)*(bull?.081:.038),w=bull?.038:.019;
   if(bull){
    // A wall of horn with a rounded front, flat where it meets the road.
    spun(m,[dx,0,.012],[[0,w,.095],[.008,w*1.05,.101],[.034,w*.98,.094],[.058,w*.82,.078],[.079,w*.62,.06]],
     j=>j?color:night,HORN,24);
   }else{
    spun(m,[dx,0,.026],[[0,w*.7,.064],[.006,w*.92,.077],[.018,w,.08],[.038,w*.95,.07],[.058,w*.76,.053],[.08,w*.46,.032]],
     j=>j<1?night:blend(color,ice,clamp(j*.2-.3)),FUR,18);
    cord(m,[[dx,.04,.105],[dx,.031,.14],[dx,.004,.158]],[.012,.008,.0008],ice,HORN,8);
   }
  }
  turned(m,[[.048,.05,.052],[.078,.062,.064],[.108,.056,.058],[.126,.042,.044]],
   u=>u>.3&&u<.75?gold:color,limbFinish(bull),{seg:14,n:18});
 });
 return (y,t,move,wind,push,fall,shiftZ)=>{
  const beat=t+(fore?0:PI)+(s===1?0:PI),lift=Math.max(0,sin(beat));
  const A=[x,y-.035,z+shiftZ];
  const B=[x*(1+.47*fall),.082+.113*move*lift,z-.153*move*cos(beat)+.077*push-(fore?.07:-.087)*fall];
  const knee=hinge(A,B,.298,.274,[0,0,fore?1:-1]);
  knee[1]=Math.max(.078,knee[1]);
  link(thigh,A,knee,.298);link(shin,knee,B,.274);
  sole.position.set(B[0],B[1]-.082,B[2]);
  sole.rotation.x=.163*lift*move;
 };
}
const limbFinish=bull=>bull?METAL:ENAMEL;

export function beast(art,bull){
 const r=figure(art,bull?'Fault ox':'The glass wolf'),{base,part}=r;
 const body=part(base,bull?'Crown of amethyst':'Rime ribs',zero,bull?m=>shell(m,true):heart);
 if(!bull)part(body,'Clear winter pelt',zero,m=>shell(m,false),frost(art.paint));
 const neck=part(body,'Ruff',[0,.082,.261],bull?oxMane:ruff);
 const head=part(neck,'Brow',[0,.018,.112],bull?oxSkull:wolfSkull);
 const jaw=part(head,'Jaw',[0,-.073,.119],bull?oxJaw:wolfJaw);
 const tail=part(body,'Brush',[0,.021,-.354],m=>{
  if(bull){
   cord(m,[[0,0,0],[0,-.02,-.136],[0,-.232,-.156],[0,-.305,-.147]],
    [.032,.019,.012,.021],ochre,FUR,10);
   for(let i=-1;i<2;i++)tuft(m,[0,-.291,-.153],[i*.047,-.463+i*.023,-.173],.024,[0,0,-1],[i*.012,0,-.008],
    '431771','f2b5ff');
  }else for(let j=0;j<7;j++){
   const t=j*TAU/7;
   tuft(m,[0,0,0],[.044*sin(t),.09+.036*cos(t),-.418],.06,[sin(t),cos(t),0],
    [.052*sin(t),.057*cos(t)-.111,.012],'11265c',j===0?snow:'9fe2f4',FUR,.34,14);
  }
 });
 r.planted=bull&&hasGraphicsChoice();
 const legs=r.planted?oxLegs(r):sides.flatMap(s=>[true,false].map(f=>leg(r,s,f,bull)));
 r.contact=r.socket(head,[0,bull?.233:-.037,bull?.182:.364]);
 r.pose=({t,move,wind,push,hit,fall,guard,outer})=>{
  const step=t*(bull?9.6:12),y=(bull?.603:.544)+.009*sin(t*2)*(1-fall)+.025*move*cos(2*step)
   -.085*wind-.014*push-.237*fall-.055*guard;
  const z=-.041+.127*push-.058*wind-.058*hit;
  body.position.set(0,y,z);
  body.rotation.set(.086*sin(step)*move+.171*wind-.147*hit,-.083*hit,.308*fall);
  neck.rotation.set(.56*wind+(bull?.359:-.288)*push+.33*guard+(bull?.594:.557)*fall,
   .093*sin(t*1.72)*(1-fall),.063*sin(step)*move-.187*hit);
  head.rotation.x=.057*sin(t*2.3)*(1-fall)-.29*hit+(bull?-.214:.04)*push;
  jaw.rotation.x=.07+(.02+.14*wind+.438*push)*(bull?.36:1);
  tail.rotation.set(.094*sin(t*3.1)*(1-fall)+.38*push+(r.planted?.745:bull?.611:-.41)*fall,
   .379*sin(t*2.66)*(1-fall)+.316*move+.64*fall,0);
  for(const pose of legs){
   if(r.planted)pose(y,z,step,move,wind,push,fall,guard,outer);
   else pose(y,step,move,wind,push,fall,z);
  }
 };
 return r;
}
