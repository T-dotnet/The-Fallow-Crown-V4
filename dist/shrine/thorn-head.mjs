// The Glassfen Thornback's head. The snout, crown and eye sockets follow
// the neck. The lower lip and both ivory tusks follow the articulated jaw.
import {TAU,PI,sin,cos,rng,shift,lerp,blend,METAL,GLOW} from './forge.mjs';
import {FUR,HORN,LEATHER,ENAMEL} from './materials.mjs';
import {nosePad,nostril,mandible} from './beast-carving.mjs';
import {both,mirror,fluted,inset,lock,lozenge,leaf,gilt,brass,shade,navy,teal,dark,red,ivory}
 from './thorn-craft.mjs';

const black='100e17',umber='3c2422',hide='52302a',muzzle='6c3a2f';
const stitch=(m,p,r=.004,c=leaf)=>m.tube(p,r,c,METAL,5);

function snout(m){
 // Flattened shield of the nose with separately recessed, oblique nares.
 const face=(x,y,d=0)=>[x,-.045+y,.319-.307*y-.792*x*x+d];
 const oval=Array.from({length:18},(_,i)=>{
  const t=TAU*i/18;
  return face(.117*cos(t)*(1-.123*sin(t)),.059*sin(t)-.006*cos(4*t));
 });
 const back=oval.map(([x,y,z])=>[.73*x,y-.004,z-.091]);
 m.join(back,oval.map(p=>shift(p,0,0,-.017)),i=>i%4?'47252b':'60332b',LEATHER);
 m.join(oval.map(p=>shift(p,0,0,-.017)),oval,'865047',LEATHER);
 nosePad(m,oval,'593037',face(0,0,.005));
 for(const s of both){
  const at=(u,v,d)=>face(s*(.055+u),.003+v+.236*u,d);
  nostril(m,at,.031,.023,'8c4a40');
  // The boar roots through the reeds with the same cheek every time.
  // A pair of pale, healed scratches interrupts that side of the muzzle.
  if(s<0)for(const y of [.028,.036]){
   m.tri(at(-.038,y,.011),at(-.032,y+.006,.011),at(-.011,y+.003,.011),'bc7762',LEATHER);
  }
  for(let i=0;i<5;i++){
   const x=.074+.017*(i%3);
   m.rod(face(s*x,-.027-i*.003,.002),face(s*(x+.022),-.031-i*.006,.006),.0025,0,
    i%2?hide:'a3664d',FUR,4,false);
  }
  m.oval(face(s*.024,-.027,.007),[.009,.008,.008],brass,METAL,6,3);
 }
 const ring=Array.from({length:15},(_,j)=>{
  const a=PI*.177+j*PI*1.646/14;
  return face(.039*sin(a),-.065+.041*cos(a),.017);
 });
 m.tube(ring,.008,leaf,METAL,6);
 m.tube(ring.slice(3,10).map(p=>shift(p,0,.003,.006)),.0024,gilt,METAL,4);
}

function visor(m){
 const V=(x,h,d=0)=>[x,.007+h,.269-.924*h+d];
 const outline=[V(0,-.009),V(.059,.073),V(.094,.128),V(.043,.164),V(0,.176),
  V(-.043,.164),V(-.094,.128),V(-.059,.073)];
 inset(m,outline,V(0,.102,.018),navy,ENAMEL,gilt);
 // A winged water bird hammered into the chamfron. Keep the central
 // feather broad enough to read when the animal fills one tactical square.
 const P=(x,y)=>V(x,y,.021-.17*Math.abs(x));
 for(const s of both){
  const p=(u,v)=>P(u*s,v);
  for(let i=0;i<3;i++){
   const h=.046+i*.016,w=.053+i*.006;
   lozenge(m,p(.005,h),p(w*.44,h+.022),p(w,h+.038),p(.031,h+.013),
    shift(p(.029,h+.021),0,.003,.002),[brass,leaf,gilt,leaf]);
  }
 }
 lozenge(m,P(0,.019),P(-.012,.076),P(0,.111),P(.012,.076),P(0,.069),[brass,gilt,leaf,shade]);
 m.oval(P(0,.118),[.015,.013,.013],leaf,METAL,7,3);
 const halo=Array.from({length:14},(_,j)=>P(.024*cos(j*TAU/13),.117+.019*sin(j*TAU/13)));
 stitch(m,halo,.0034,gilt);
 // Keep the tip exact. Both the charge and the shield reaction use it.
 fluted(m,[[0,.127,.106],[0,.17,.118],[0,.212,.126],[0,.254,.119],
  [0,.298,.092],[0,.339,.052],[0,.365,.018],[0,.383,-.009]],
  [.053,.048,.042,.034,.025,.014,.007,.001],'prow',10);
}

function cheek(m,s,rand){
 const p=mirror(s);
 // Broad swept ear with a red inner fold behind the bronze brow.
 inset(m,[p(.144,.108,-.038),p(.259,.147,-.046),p(.31,.154,-.118),
  p(.279,.069,-.111),p(.212,.022,-.076),p(.157,.012,-.06)],p(.237,.09,-.019),'452527',FUR,brass);
 m.tri(p(.181,.074,-.021),p(.272,.127,-.066),p(.227,.057,-.033),'8d3f32',LEATHER);
 // The guard hairs overlap in two sweeps, following the jowl past the
 // cheek-piece. Leave the tips of the ears free above the heavier locks.
 for(let i=0;i<24;i++){
  const u=(i%12)/11,high=i<12;
  const root=p(.16+rand(-.012,.013),.095-.174*u,high?.109:.047);
  const tip=p((high?.241:.287)+rand(-.019,.018),root[1]-.052-.047*u,root[2]-.164+rand(-.02,.021));
  lock(m,root,tip,[s*.76,.37,.62],rand(.018,.033),blend(dark,'a9532e',rand(.13,.42)),.16);
 }
 // Vermilion cheek-piece with a rolled edge, studs and a slung silk tie.
 const path=[p(.062,.001,.241),p(.127,-.022,.222),p(.206,.008,.135),
  p(.226,.032,.006),p(.21,-.076,-.034),p(.133,-.109,.164)];
 inset(m,path,p(.193,-.049,.135),teal);
 const strap=[p(.094,-.046,.231),p(.172,-.058,.177),p(.218,-.044,.117),p(.234,-.025,.043),p(.223,-.027,-.038)];
 m.tube(strap,.014,red,LEATHER,6);
 for(const i of [1,2,3])m.oval(shift(strap[i],s*.009,.002,.006),[.01,.01,.01],leaf,METAL,5,3);
 for(let i=0;i<4;i++){
  const a=.105+i*.016;
  const root=p(.112,-.001+i*.01,.226-i*.005);
  lock(m,root,p(.218+rand(0,.043),-.073+i*.007,a),[s*.7,.32,.82],.016,umber,.39);
 }
 // The eye is framed from above and below, but left exposed to a raised
 // camera. Its long upper edge dips inward towards the nose.
 const lower=[p(.078,.021,.236),p(.124,.005,.242),p(.172,.015,.221),p(.202,.054,.178)];
 m.tube(lower,[.011,.013,.014,.008],black,FUR,6);
 stitch(m,lower.map(v=>shift(v,0,-.008,.005)),.004,brass);
 const ridge=[p(.067,.041,.239),p(.117,.067,.234),p(.173,.084,.214),p(.226,.123,.119),p(.226,.108,.043)];
 const mask=[...ridge,p(.194,.134,-.026),p(.084,.169,.021),p(.045,.127,.146)];
 inset(m,mask,p(.141,.127,.159),navy,ENAMEL,leaf);
 m.tube(ridge,[.011,.013,.015,.013,.008],leaf,METAL,6);
 stitch(m,ridge.slice(0,4).map(q=>shift(q,0,.005,.008)),.0038,gilt);
 const P=p;
 lozenge(m,P(.086,.073,.212),P(.139,.099,.192),P(.205,.125,.139),
  P(.133,.083,.212),P(.137,.103,.207),[brass,gilt,leaf,brass]);
 // Horns splay first and curl inwards at their tips. The inner channel
 // stays dark, distinct from the white, upward-curving lower tusks.
 const root=p(.121,.108,.034),bend=p(.158,.157,.052);
 // A rolled socket beds each horn in the chamfron. The second sweep
 // also supports the forked rack carried by the older boar in V2.
 m.tube([shift(root,-.019*s,-.022),root,lerp(root,bend,.46)],[.067,.083,.079],shade,LEATHER,10);
 fluted(m,[root,bend,p(.208,.181,.067),p(.252,.196,.053),
  p(.297,.215,.014),p(.32,.259,-.047),p(.321,.307,-.108),p(.294,.351,-.175)],
  [.077,.078,.064,.053,.041,.028,.016,.001]);
 const knot=[p(.14,.154,.111),p(.142,.193,.094),p(.178,.222,.039),p(.205,.207,-.028)];
 m.tube(knot,.0081,'bc2415',LEATHER,5);
}

export function skull(m){
 const rand=rng(6132);
 // A deep, boar-shaped wedge. The keystone near the nose stays below
 // both sockets to leave room for the raised eyelids.
 const rows=[[-.077,.142,.118,.023],[.017,.202,.131,.012],[.107,.197,.118,.003],
  [.181,.164,.099,-.005],[.246,.112,.076,-.023],[.287,.108,.051,-.051]];
 let back;
 for(const [z,x,y,h] of rows){
  const ring=Array.from({length:16},(_,j)=>[x*sin(j*TAU/16),h+y*cos(j*TAU/16),z]);
  if(back)m.join(back,ring,i=>i>5&&i<12?umber:i%3?hide:muzzle,FUR);
  back=ring;
 }
 m.fan(back,black,LEATHER);
 for(const s of both){
  const P=mirror(s);
  for(let i=0;i<21;i++){
   const k=i/21;
   const a=P(.056+k*.128,.097-k*.156,.201-k*.107+rand(0,.017));
   lock(m,a,shift(a,s*rand(.025,.061),-.046+rand(-.024,.014),-.054),[s*.635,.22,.93],
    rand(.011,.021),blend(dark,'935333',rand(.26,.62)),.116);
  }
  cheek(m,s,rand);
 }
 visor(m);snout(m);
}

export function gaze(m){
 for(const s of both){
  const at=(x,y,z=0)=>[s*(.132+x),.017+y,.231-.352*x-.327*y+z];
  const rim=[at(-.048,-.008),at(-.031,.009),at(-.011,.02),at(.011,.026),at(.043,.024),
   at(.061,.015),at(.036,-.006),at(.017,-.018),at(-.003,-.021),at(-.027,-.018)];
  m.fan(rim,black,LEATHER,at(0,0,.002));
  const iris=rim.map(p=>lerp(p,at(.004,.001,.025),.24));
  m.fan(iris,'da580e',GLOW,at(.003,.002,.013));
  for(let j=0;j<12;j++){
   const q=(i,r,z)=>at(.001+r*cos(i*TAU/12),r*.915*sin(i*TAU/12),z);
   m.tri(q(j,.018,.012),q(j+1,.018,.012),at(.001,0,.021),j%3?'ffe28c':'f6aa26',GLOW);
   m.tri(at(.009*cos(j*TAU/12),.016*sin(j*TAU/12),.017),
    at(.009*cos((j+1)*TAU/12),.016*sin((j+1)*TAU/12),.017),at(0,0,.024),black,LEATHER);
  }
  for(const [x,y,r,c] of [[-.007,.009,.0056,'fff9dc'],[.007,-.008,.0027,ivory]]){
   m.fan(Array.from({length:6},(_,i)=>at(x+r*cos(i*PI/3),y+r*sin(i*PI/3),.024)),c,GLOW);
  }
 }
}

export function jaw(m){
 const rand=rng(7213);
 mandible(m,.134,.254,umber,1.28);
 for(const s of both){
  const p=mirror(s);
  // A broad paired sweep, almost white at the exposed tip. Keep the
  // curve outside the eyes so a direct frontal view reads both pupils.
  fluted(m,[p(.078,-.027,.144),p(.113,-.019,.178),p(.149,-.009,.204),
   p(.195,.011,.217),p(.226,.046,.217),p(.243,.096,.2),
   p(.242,.143,.171),p(.226,.187,.134),p(.208,.208,.122)],
   [.041,.052,.049,.043,.036,.027,.018,.01,.001],'tusk',10);
  const a=p(.112,-.022,.174),b=p(.136,-.014,.193);
  m.rod(a,b,.053,.054,brass,METAL,9,false);
  m.rod(lerp(a,b,.58),b,.055,.055,gilt,METAL,9,false);
  for(let i=0;i<4;i++){
   const x=.074-.017*i,z=.187+.012*i;
   m.rod(p(x,.005,z),p(x,.049,z+.001),.01,0,ivory,HORN,6,false);
  }
  for(let i=0;i<15;i++){
   const x=rand(.018,.091),z=rand(.085,.186);
   const from=p(x,-.047,z);
   lock(m,from,p(x+rand(.004,.029),-.108-rand(.001,.036),z-.027),[s*.45,.09,1],
    rand(.012,.026),rand.pick([dark,umber,hide,'69382b']),rand(.02,.23));
  }
 }
}
