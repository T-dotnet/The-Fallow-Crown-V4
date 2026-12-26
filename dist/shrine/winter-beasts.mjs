// The winter charge uses the same articulated jaw, eyes, neck, shoulder,
// hock and ground solver as Glassfen. These new meshes are sculpted at the
// animation pivots, so hooves, claws and horn tips settle against the floor.
import {add,sub,cross,unit,mul,Forge,PI,TAU,sin,cos,shift,arc,lerp,zero,rng,tint,blend,METAL,GLOW,CLOTH,gold,gilt,brass} from './forge.mjs';
import {star,stamp} from './road-craft.mjs';
import {fluted,lock} from './thorn-craft.mjs';
import {hasGraphicsChoice} from '../v5/graphics.mjs';
import {brows,cranium,markings,beard} from '../v5/foes/winter.mjs';
import {stretch} from './thorn.mjs';
import {nosePad,nostril,mandible} from './beast-carving.mjs';

import {LEATHER,ENAMEL,BROCADE,STEEL,FUR,HORN} from './materials.mjs';

const both=[-1,1],bone='f8e6bd',dark='140e19';
const rosters={
 scales:['ram','e2c39a','593826'],furrow:['hart','a3512d','eed799'],orchard:['boar','3a1c24','892b17'],
 weir:['wolf','a9c5cd','3c5361'],mill:['ox','63241c','f8ecd1'],letter:['hound','b5813a','362237'],
 rope:['ibex','766465','ebe3cd'],honey:['bear','633927','da9044'],saltroad:['ram','ddd3b1','382c42'],gorge:['hound','202135','535774'],
 ford:['hound','9b4b26','f1bd70'],ferry:['hound','252e47','94b2bc']
};
const hoof=kind=>['hart','ram','ox','ibex','boar'].includes(kind);
const canine=kind=>kind==='wolf'||kind==='hound';
// Ram, hart and ibex carry a narrow face that tapers to a small, soft nose,
// apart from the broad snouts of the boar and the ox.
const fine=kind=>['ram','hart','ibex'].includes(kind);
const slim=kind=>fine(kind)?.82:1;
const reach=kind=>hasGraphicsChoice()&&brows[kind]?brows[kind].length:canine(kind)?.354:kind==='boar'?.343:kind==='bear'?.254:.284;
const Q=s=>(x,y,z)=>[x*s,y,z];
const mesh=part=>part.children.find(o=>o.isMesh);
const wire=(m,path,w,c=gold,n=5)=>m.tube(path,w,c,METAL,n);
function remodel(obj,name,draw){
 const model=new Forge();draw(model);
 obj.geometry.dispose();obj.geometry=model.geometry();
 obj.name=name;
}
function enamel(m,points,peak,c,trim=gold){
 const edge=points.map(q=>lerp(q,peak,.122));
 m.join(points,edge,trim,METAL);
 m.fan(edge,c,c===gold||c===gilt?METAL:ENAMEL,peak);
}
// Cross-sections in the animal's long axis. Relatively few continuous
// facets on the cheek, more pigment variation and short strokes at the ruff.
function loft(m,profile,c,n=18){
 const rows=profile.map(([z,x,y,h])=>
  Array.from({length:n},(_,i)=>[x*sin(i*TAU/n),h+y*cos(i*TAU/n),z]));
 // Blend each facet towards the curve of the hide, as on the company's
 // armour, so the flanks read as broad painted planes.
 const smooth=rows.map((row,j)=>row.map((_,i)=>unit(cross(
  sub(rows[Math.min(j+1,rows.length-1)][i],rows[Math.max(0,j-1)][i]),
  sub(row[(i+1)%n],row[(i+n-1)%n])))));
 m.fan([...rows[0]].reverse(),typeof c==='function'?c(0,0):c,FUR);
 for(let j=1;j<rows.length;j++)for(let i=0;i<n;i++){
  const k=(i+1)%n,a=rows[j-1],b=rows[j];
  const flat=unit(cross(sub(a[k],a[i]),sub(b[k],a[i])));
  const soft=[smooth[j-1][i],smooth[j-1][k],smooth[j][k],smooth[j][i]].map(v=>unit(lerp(flat,v,.6)));
  m.quad(a[i],a[k],b[k],b[i],typeof c==='function'?c(i,j):c,FUR,soft);
 }
 m.fan(rows.at(-1),typeof c==='function'?c(0,profile.length-1):c,FUR);
}
function fur(m,r,root,tip,w,c){
 const q=shift(lerp(root,tip,.46),0,.014,.013);
 const a=shift(root,w,r(-.007,.009),-.006),b=shift(root,-w,.007,.006);
 m.tri(a,b,q,c,FUR);m.tri(a,q,tip,tint(c,.87),FUR);m.tri(b,q,tip,tint(c,1.126),FUR);
}
function horn(m,path,radii,kind='crown'){
 // A continuous grooved sweep, including the inner turn of the ram's
 // spiral. Round longer bends between the existing knots and keep the tips.
 const knots=[],width=[];
 for(let i=0;i<path.length;i++){
  if(i&&path.length<10){
   const a=path[i-1],b=path[i],lo=path[i-2]||a,hi=path[i+1]||b;
   knots.push(a.map((v,j)=>(9*(v+b[j])-lo[j]-hi[j])/16));
   width.push((radii[i-1]+radii[i])*.5);
  }
  knots.push(path[i]);width.push(radii[i]);
 }
 fluted(m,knots,width,kind,9);
}
function antlers(m,p,kind,s){
 const F=Q(s);
 if(kind==='ram'){
  const spiral=Array.from({length:16},(_,i)=>{
   const a=TAU*(i/16+.093),t=i/15,r=.189-.071*t*t;
   return F(.149+.209*sin(t*2.166),.082+r*sin(a),-.033+r*cos(a));
  });
  spiral[0]=F(.102,.122,.043);
  spiral[1]=F(.166,.212,.077);
  horn(m,spiral,spiral.map((a,i)=>.078*(1-i/15)**.67+.003));
 }else if(kind==='ibex'){
  const arc=[F(.093,.113,.029),F(.141,.224,.042),F(.184,.349,-.019),F(.237,.486,-.156),
   F(.272,.562,-.311),F(.281,.566,-.459),F(.298,.534,-.597),F(.313,.468,-.687)];
  horn(m,arc,[.068,.068,.054,.041,.039,.027,.014,.001]);
  for(let j=1;j<6;j++){
   const h=.058-j*.005;
   m.rod(arc[j],shift(arc[j],s*.016,h,.039),h,.009,brass,METAL,6);
  }
  for(let j=0;j<=2;j++)m.rod(F(.019*j,-.116,.199),F(.013*j,-.297,.113+.014*j),.021,0,p.fur,FUR,5);
 }else if(kind==='hart'){
  const beam=[F(.114,.112,.01),F(.188,.266,-.018),F(.299,.379,-.09),F(.409,.471,-.201),F(.456,.601,-.263)];
  horn(m,beam,[.043,.038,.025,.013,.002]);
  for(let j=1;j<4;j++){
   const q=beam[j];
   m.tube([q,shift(q,-.042*s,.11,.061),shift(q,-.071*s,.186,.121)],[.022,.017,.001],bone,HORN,6);
   if(j===2)m.tube([q,shift(q,.071*s,.081,.017),shift(q,.166*s,.146,.11)],[.021,.014,.001],bone,HORN,6);
  }
 }else if(kind==='ox'){
  horn(m,[F(.102,.082,.021),F(.196,.167,.011),F(.312,.214,.06),F(.401,.271,.153),F(.422,.38,.213),F(.391,.491,.187)],
   [.098,.089,.065,.044,.023,.001]);
 }
}
// The black planum narrows towards the lip. Each nostril opens out
// sideways under a soft, overhanging wing, with no rim across the slit.
function canineNose(m,w,z){
 const ink='090913',nose='151824',sky='60768b';
 const painted=globalThis.document?.documentElement?.dataset?.edition==='v3';
 const at=(u,v,d=0)=>[w*1.14*u,-.042+.044*v,z+.047-.043*u*u-.011*v*v-.008*Math.max(0,v)**3+d];
 const rows=[[-1,.09],[-.83,.34],[-.65,.53],[-.41,.7],[-.17,.862],[.09,.973],[.32,.996],[.53,.967],[.71,.868],[.835,.656],[.906,.365],[.928,.109]];
 let last;
 for(const [v,x] of rows){
  const row=Array.from({length:17},(_,j)=>at(x*(j/8-1),v,j===8?-.001:0));
  if(last)m.join(last,row,i=>blend(nose,sky,Math.max(0,v)**3*(painted?.19+.23*sin(i*1.32)**2:.22)),LEATHER,false);
  last=row;
 }
 for(const s of both){
  const P=(u,v,d=0)=>at(s*u,v,d);
  const rim=rows.map(([v,x])=>P(x,v));
  const back=rows.map(([v,x])=>P(x*.93,v*1.1,-.068+.029*x*x));
  for(let i=1;i<rim.length;i++)m.quad(rim[i-1],rim[i],back[i],back[i-1],i<6?ink:nose,LEATHER);
  const upper=[],lower=[],wing=[],root=[],lip=[];
  // Paired upper/lower curves wrap onto the side of the muzzle.
  for(const [u,high,low] of [[.18,.091,.013],[.21,.257,-.088],[.27,.354,-.153],[.374,.429,-.168],[.482,.418,-.123],
   [.583,.344,-.061],[.668,.173,-.032],[.747,.135,.004],[.831,.094,.025],[.961,.063,.036]]){
   const h=high-low;
   upper.push(P(u,high,.003+.011*h));
   lower.push(P(u,low,.002));
   wing.push(P(u,high+.236*h,.003+.009*h));
   root.push(P(u,high+.47*h,-.001));
   lip.push(P(u,low-.159*h,.001));
  }
  for(let i=1;i<upper.length;i++){
   const stripe=(a,b,c)=>m.quad(a[i-1],a[i],b[i],b[i-1],c,LEATHER);
   stripe(upper,lower,'03030a');
   stripe(upper,wing,i===4?'99a7ae':blend(nose,sky,i>2&&i<6?.68:.27));
   stripe(wing,root,blend(nose,sky,.18));
   stripe(lower,lip,i<6?'28333e':nose);
  }
  for(let i=0;i<17;i++){
   const u=.042+.042*i,v=.82-.37*u*u-.083*sin(i*1.72)**2;
   m.tri(P(u,v,.0012),P(u+.019,v+.008,.0012),P(u+.02,v+.04,.0012),i%3?sky:'a4afbd',LEATHER);
  }
  // Keep the philtrum attached to the upper lip even with the jaw open.
  m.quad(P(0,.63),P(.019,-.21,.0012),P(.047,-.966,.001),P(0,-1),ink,LEATHER);
  m.tube([P(.06,-.83),P(.1,-1),P(.24,-1.23,-.01),P(.5,-1.49,-.034)],[.002,.003,.003,.004],ink,LEATHER,5);
  for(const v of [-1,.928]){
   const x=v<0?.09:.109;
   m.quad(P(0,v),P(x,v),P(.93*x,v*1.1,-.068+.029*x*x),P(0,v*1.1,-.068),nose,LEATHER);
  }
 }
}

// The boar has a broad rooting plate, and the ox has wide, flaring nares.
function muzzle(m,kind,w,z){
 if(canine(kind))return canineNose(m,w,z);
 const ox=kind==='ox',boar=kind==='boar';
 const breed=hasGraphicsChoice()&&brows[kind];
 const c=boar?'9d5857':ox?'865452':breed?kind==='bear'?'18121d':'312631':'4d3132';
 const h=boar?.068:breed&&ox?.058:breed&&kind==='bear'?.052:.047;
 const at=(u,v,d=0)=>[w*u,-.041-(breed?.drop||0)+h*v,z+.041-.029*u*u+.004*v-.007*v*v+d];
 const ring=(scale,d)=>Array.from({length:28},(_,i)=>{
  const a=i*TAU/28,v=sin(a);
  return at(scale*cos(a)*(1+v*(boar?-.09:.16)),scale*v,d);
 });
 const rim=ring(1,-.009),front=ring(.911,0);
 const roll=ring(1.075,-.028);
 m.join(ring(.959,-.077),roll,i=>tint(c,i<14?.74:.53),LEATHER);
 m.join(roll,rim,i=>tint(c,i<14?.92:.6),LEATHER);
 m.join(rim,front,i=>tint(c,i<14?1.27:.85),LEATHER);
 nosePad(m,front,c,at(0,0,.002));
 for(const s of both){
  const naris=(x,y,d)=>at(s*(.423+x/w),.022+(y+x*(boar?.15:.41))/h,d);
  nostril(m,naris,w*(ox?.28:.248),h*(boar?.421:.387),blend(c,'cb9080',.21));
 }
 m.tube([at(0,.229,.003),at(0,-.496,.005),at(0,-.947,.002)],[.0007,.002,.003],dark,LEATHER,5);
 for(let i=0;i<32;i++){
  const t=i/31,x=1.49*t-.746,y=.766-.36*x*x+.04*sin(i*1.72);
  m.tri(at(x,y,.002),at(x+.026,y+.042,.002),at(x+.017,y+.087,.002),i%3?blend(c,bone,.25):tint(c,.67),LEATHER);
 }
}

// A curved guard lock, rooted in shadow and splitting into two lighter
// tips. The edge follows the comb, independent of the side of the skull.
function tuft(m,root,tip,out,width,c,light,roll=0){
 const axis=unit(sub(tip,root)),edge=unit(cross(axis,out)),rise=unit(cross(edge,axis));
 const at=(t,u,d)=>add(lerp(root,tip,t),add(mul(edge,width*(u+roll*sin(PI*t))),mul(rise,d*width)));
 const a=at(0,-.56,-.1),b=at(0,.61,-.13),l=at(.33,-1,.29),r=at(.33,.86,.27);
 const top=at(.34,-.1,.62),base=at(.02,0,.1);
 const left=at(.7,-.53,.28),right=at(.67,.46,.32),crest=at(.7,-.08,.531);
 m.quad(a,l,top,base,tint(c,.87),FUR);
 m.quad(base,top,r,b,tint(c,.71),FUR);
 m.quad(l,left,crest,top,c,FUR);
 m.quad(top,crest,right,r,tint(c,.91),FUR);
 m.tri(left,tip,crest,blend(c,light,.41),FUR);
 m.tri(crest,tip,right,blend(c,light,.23),FUR);
 m.tri(at(.36,.03,.627),at(.36,-.21,.615),at(.99,0,.035),blend(c,light,.68),FUR);
 m.tri(left,crest,at(.91,-.41,.138),blend(c,light,.25),FUR);
}

function whiskers(m,F,s,p,kind,nose,length){
 const dog=canine(kind),boar=kind==='boar',bear=kind==='bear';
 if(!dog&&!boar&&!bear)return;
 const pad=dog?.044:boar?.026:.048;
 const centre=F(nose*.68,-.076,length-.055);
 const c=boar?blend(p.fur,p.mark,.23):blend(p.fur,bone,bear?.49:.67);
 m.oval(centre,[pad,.041,.086],(j,i)=>blend(c,p.fur,j<5?.19:.69),FUR,16,8,.75);
 for(let j=0;j<3;j++)for(let i=0;i<5;i++){
  const t=(i+.28*(j%2))/5,z=.048-.071*t,h=.016-.011*j-.012*t*t;
  const x=pad*Math.sqrt(1-(h/.041)**2-(z/.086)**2);
  const a=shift(centre,s*x,h,z),b=shift(a,s*.002,0,.001);
  const v=.0023+.001*cos(5*i+2*j);
  m.fan([shift(a,0,v),shift(a,0,0,v),shift(a,0,-v),shift(a,0,0,-v)],dark,LEATHER,b);
  if((i+j)%3===1)continue;
  const bend=shift(b,s*(.033+.007*j),.003-.009*j,-.015-.011*i);
  const tip=shift(b,s*(.086-.014*t+.014*sin(i)),.012-.024*j-.012*t,-.04-.077*t);
  m.quad(shift(b,0,-.00089),shift(b,0,.00089),shift(bend,0,.0006),bend,blend(c,bone,.43),FUR);
  m.tri(bend,shift(bend,0,.0006),tip,bone,FUR);
 }
 const edge=[F(nose*.56,-.108,length+.011),F(nose*.86,-.119,length-.039),
  F(nose*.98,-.113,length-.092),F(.112,-.096,.163),F(.141,-.075,.127)];
 m.tube(edge,[.004,.008,.01,.009,.001],dark,LEATHER,7);
}
// Both canthi are fixed in the skull. The thin iris and its reflection
// follow the blinking mesh. Its pivot is 19 mm above the skull origin.
function eye(m,F,p,kind,blink=false){
 const dog=canine(kind),boar=kind==='boar',grazer=hoof(kind)&&!boar;
 const cx=boar?.146:dog?.125:.139,cy=boar?.026:.029,cz=dog?.166:.162;
 const w=boar?.024:p.river?.035:.03,h=boar?.0105:p.river?.017:dog?.012:.013;
 const at=(u,v,d)=>F(cx+w*.806*u+.592*d,cy+(dog?.007:.004)*u+h*v-(blink?.019:0),cz-w*.592*u+.806*d);
 const loop=(w,h,d,y=0,taper=.32)=>Array.from({length:20},(_,i)=>{
  const a=TAU*i/20,u=cos(a);
  return at(w*u,y+h*sin(a)*(1-taper*Math.abs(u)),d-.002*u*u);
 });
 if(!blink){
  const hood=loop(1.38,1.96,.004,.046),rim=loop(1.13,1.27,.006),edge=loop(.979,1,.004);
  const shade=blend(p.fur,dark,.72),hair=blend(p.fur,bone,dog?.42:.18);
  const root=loop(1.96,2.95,-.041);
  // Back the far corner of the eye in profile as well as head-on.
  m.join(loop(2.17,4.51,-.079),root,i=>i<10?p.fur:shade,FUR);
  m.join(root,hood,i=>i<10?shade:hair,FUR);
  m.join(hood,rim,i=>i<10?blend(shade,dark,.4):shade,LEATHER);
  m.join(rim,edge,i=>i<10?dark:blend(shade,'aa7b6b',.28),LEATHER);
  m.fan(edge,dark,LEATHER,at(0,0,-.012));
  m.tube([at(-1.29,.34,-.004),at(-.81,1.91,-.002),at(-.18,2.33,.001),at(.44,2.6,.001),at(1.36,2.73,-.012),F(.162,.091,.04)],
   [.003,.008,.009,.012,.013,.002],blend(p.fur,p.mark,.32),FUR,8);
  for(let i=0;i<7;i++){
   const k=i/6,q=at(-1.42+.59*k,2.11-.61*k,.006);
   tuft(m,q,at(.53+1.23*k,3.48-1.53*k,-.004),[0,.21,1],.005,blend(hair,p.fur,k),bone);
   const v=at(-.96+.252*i,-1.34+.42*k,.001);
   tuft(m,v,at(-.67+.34*i,-3.32+.52*k,-.004),[0,-.1,1],.0047,blend(shade,hair,k),hair);
  }
  return;
 }
 const sclera=loop(.99,1,.0041),iris=loop(.534,.992,.005,.056,.11);
 const irisLight=loop(.451,.856,.0058,.018,.065);
 const pupil=loop(grazer?.414:.261,grazer?.309:.657,.0063,.084,0);
 const tone=boar?'d98139':blend(p.lamp,gold,dog?.145:.48);
 m.join(sclera,iris,i=>i<10?'160e16':'443535',LEATHER);
 m.join(iris,irisLight,i=>tint(tone,i<10?.147:.322),ENAMEL);
 m.join(irisLight,pupil,i=>tint(tone,(.85-.44*sin((i+.5)*TAU/20))*(i%2?.79:1)),p.river?GLOW:ENAMEL);
 m.fan(pupil,'090812',LEATHER,at(0,0,.007));
 m.fan(loop(.094,.189,.009,.41,0).map(q=>shift(q,-.003,.0001,.004)),bone,GLOW);
 m.tri(at(.27,-.49,.008),at(.32,-.37,.008),at(.35,-.52,.008),p.glint,GLOW);
}
// Turn the inner ear towards the road. The raised lip folds back over
// a dark hollow, with short, pale hairs along the leading edge.
function ear(m,F,p,kind){
 const dog=canine(kind),bear=kind==='bear',boar=kind==='boar';
 const bearEar=bear&&hasGraphicsChoice();
 const at=(u,v,d)=>bearEar?F(.184+.074*u+.008*v+.33*d,.066+.167*v,.019-.026*u+.93*d):
  bear?F(.148+.068*u+.013*v+.31*d,.066+.157*v,.006-.024*u+.93*d):
  dog?F(.141+.078*u+.06*v+.44*d,.056+.222*v-.018*u,.009-.042*u-.067*v+.89*d):
  F(.131+.184*v+.44*d,.062+.06*u+(boar?.172:.091)*v,-.007-.132*v+.89*d);
 const contour=Array.from({length:26},(_,i)=>{
  const a=i*TAU/26,v=.5+.5*cos(a);
  return [sin(a)*(bear?1:1.28-.97*v),v];
 });
 const ring=(w,h,d)=>contour.map(([u,v])=>at(w*u,.4+h*(v-.4),d));
 const back=ring(1,1,-.018),rim=ring(.94,.955,.008);
 const lip=ring(.736,.779,.012),cup=ring(.556,.551,-.014);
 const russet=blend(p.mark,'75302a',.66);
 m.fan(back,p.fur,FUR,at(0,.412,-.053));
 m.join(back,rim,i=>tint(p.fur,i<7?.81:1.046),FUR);
 m.join(rim,lip,i=>blend(p.fur,bone,i<7?.16:.4),FUR);
 m.join(lip,cup,i=>tint(russet,i<7?.76:1.11),LEATHER);
 m.fan(cup,blend(russet,dark,.72),LEATHER,at(0,.334,-.027));
 for(let i=4;i<23;i++){
  const [u,v]=contour[i];
  const tip=at(.33*u,.116+.91*v,.004+.009*cos(i));
  tuft(m,lip[i],tip,[0,.02,1],.004+.003*(1+sin(i*2.7)),blend(p.fur,bone,dog?.42:.13),bone,.29);
 }
}

// The orchard animal wears a garnet between two sheaves of autumn barley.
// Hounds carry two fine silver crescents and the long blades of the weir.
function frontlet(m,p,w,length,kind){
 const dog=canine(kind),boar=kind==='boar';
 const P=(u,v,d=0)=>[u,.133+.73*v+.684*d,.164-.684*v+.73*d];
 const bead=(point,r,c)=>m.oval(point,[r,r,r],c,METAL,7,4,.63);
 const ring=(r,d)=>Array.from({length:24},(_,i)=>{
  const t=TAU*i/24,k=boar?1+.119*cos(6*t):1;
  return P(r*k*sin(t),r*k*cos(t)*(dog?1.54:1),d);
 });
 const radius=boar?.035:dog?.023:.03;
 const bezel=ring(radius,.002),inner=ring(radius*.792,.005);
 m.join(ring(radius,-.022),bezel,brass,METAL);
 m.join(bezel,inner,i=>i%3?gilt:p.trim,METAL);
 const crown=ring(radius*.51,.012);
 m.join(inner,crown,i=>tint(boar?'ba1726':p.mail,i%3?.91:1.524),ENAMEL);
 m.fan(crown,p.lamp,GLOW,P(0,0,.015));
 for(const s of both){
  const F=Q(s);
  const goldwork=dog?'f6e1aa':gold;
  const arc=[P(s*.01,-.014,-.008),F(.048,.132,.153),F(.089,.136,.111),F(.136*w,.129,.054),F(.143*w,.122,-.015)];
  wire(m,arc,[.005,.008,.008,.006,.003],goldwork,7);
  const arm=[P(s*.014,-.017,-.008),F(.041,.114,.163),F(.073,.111,.139),F(.121*w,.113,.109),F(.15*w,.108,.037)];
  wire(m,arm,[.003,.004,.004,.005,.002],brass,6);
  for(let i=0;i<5;i++){
   const k=i/4;
   const source=lerp(arc[1],arc[2],k),end=shift(source,s*(.009+.038*k),.036+.017*sin(PI*k)-.017*k,-.045-.043*k);
   const stem=shift(lerp(source,end,.49),s*.004,.009,.009);
   const wing=t=>shift(stem,s*t*.011,.001,.005);
   const ridge=shift(stem,0,.008,.01);
   m.quad(source,wing(-1),end,ridge,i%2?goldwork:p.mail,i%2?METAL:ENAMEL);
   m.quad(source,ridge,end,wing(1),i%2?brass:p.armor,i%2?METAL:ENAMEL);
   bead(shift(source,0,.004,.003),.0035,gilt);
  }
  if(dog){
   const moon=Array.from({length:13},(_,i)=>{
    const a=PI*(i/12-.52);
    return P(s*(.012+.023*cos(a)),.046*sin(a)+.002,-.004);
   });
   wire(m,moon,moon.map((_,i)=>.001+.004*sin(PI*i/12)),goldwork,6);
  }else if(boar){
   const rein=[F(.153,.092,.091),F(.169,.071,.061),F(.179,.038,.045),F(.19,-.014,.042),F(.187,-.106,.037)];
   m.tube(rein,.014,p.dark,LEATHER,8);
   wire(m,rein.map(q=>shift(q,.008*s,0,.01)),.004,gold,6);
   for(const i of [1,2,3])bead(shift(rein[i],.01*s,0,.013),.008,p.trim);
  }else{
   wire(m,[P(.015*s,-.013,-.012),F(.012,.065,.185),F(0,.039,length-.061)],[.004,.003,.001],gilt);
  }
 }
}
function cheek(m,r,kind,p,s){
 const F=Q(s),boar=kind==='boar',dog=canine(kind),wolf=kind==='wolf';
 const base=boar?'3e1920':dog?'263448':p.fur;
 const pale=boar?'bb5531':dog?'fff2d6':blend(p.mark,bone,.38);
 // The long mantle sits behind the jaw. Each shorter course sweeps over
 // the roots of the previous one, leaving the corners of the eyes clear.
 const sleek=hoof(kind)&&!boar,courses=sleek?2:4,count=sleek?10:15;
 for(let j=0;j<courses;j++)for(let i=0;i<count;i++){
  const t=(i+r(.02,.94))/count,u=j/3;
  const ear=.061-.164*t;
  const q=F((dog?.157:.174)-.034*u-.019*t+.009*sin(t*PI),ear+.014*u,.042+.078*u+r(-.008,.009));
  const l=r(.071,.139)*(1-.37*u)*(wolf?1.41:sleek?.56:1);
  const tip=shift(q,s*l*(.59+.42*t),l*(.268-.984*t),-l*(1.17-.53*t));
  const c=blend(base,p.fur,r(.32,.85));
  const lit=blend(c,pale,(boar?.08:dog?.23:.14)+.46*u*t+.09*sin(i+j));
  tuft(m,q,tip,[s,.18,.65],r(.009,.021),lit,pale,r(-.51,.44));
 }
 // A dark streak breaks the pale cheek below the eye and runs to the jaw.
 for(let i=0;i<14;i++){
  const k=i/13,root=F(.092+.035*k,-.008-.061*k,.173-.031*k);
  const end=shift(root,s*(.047+.017*k),.013-.042*k,-.071);
  tuft(m,root,end,[s,.068,1],.008,blend(base,pale,.067+.67*k),pale,-.37);
 }
}
function head(m,r,kind,p){
 const hound=canine(kind),ox=kind==='ox',boar=kind==='boar',bear=kind==='bear';
 const breed=hasGraphicsChoice()&&brows[kind];
 const w=hound?.858:breed&&bear?1.218:bear||ox?1.113:1;
 const length=reach(kind);
 const nose=breed?breed.pad:boar?.106:ox?.124:bear?.107:hound?.058:fine(kind)?.058:.076;
 const {fur:coat,mark}=p;
 // Taper the bridge into the nose without a sharp step at the jowls.
 const sides=36;
 loft(m,breed?cranium(kind,w):[[-.128,.128*w,.132,.029],[-.057,.178*w,.166,.019],[.043,.183*w,.143,.017],
  [.123,.147,.122,.003],[.169,.107,.081,-.021],[(length+.125)*.5,.058+nose*.5,.076,-.038],
  [length-.044,nose,.079,-.048],[length,nose*.908,.059,-.064]],
  (i,j)=>tint(j>4&&cos((i+.5)*TAU/sides)<0?mark:coat,.936+.093*cos((i+.5)*TAU/sides)),sides);
 muzzle(m,kind,nose,length);
 for(const s of both){
  const F=Q(s);
  if(breed)markings(m,kind,p,s);
  whiskers(m,F,s,p,kind,nose,length);
  eye(m,F,p,kind);
  cheek(m,r,kind,p,s);
  ear(m,F,p,kind);
  if(!hound&&!boar&&!bear)antlers(m,p,kind,s);
  const sleek=hoof(kind)&&!boar,crest=sleek?12:26;
  for(let j=0;j<crest;j++){
   const k=j/(crest-1);
   const q=F(.013+.062*k,.136-.032*k,.068-.063*k-r(0,.047));
   const tip=shift(q,s*r(.014,.059),r(.041,.107)*(boar?1.8:sleek?.5:1),-r(.128,.237)*(sleek?.6:1));
   tuft(m,q,tip,[s*.46,1,.11],r(.008,.021),boar?blend(coat,p.mark,r(.31,1)):coat,boar?'e27931':bone,r(-.42,.34));
  }
 }
 if(ox){
  const loop=Array.from({length:23},(_,j)=>[.056*cos(j*TAU/22),-.096-(breed?.drop||0)+.056*sin(j*TAU/22),length+.029]);
  wire(m,loop,.01,gold,6);
 }
 frontlet(m,p,w,length,kind);
}
function jaw(m,kind,p){
 const w=kind==='ox'||kind==='boar'?.118:kind==='bear'?.104:fine(kind)?.064:.083,z=(reach(kind)-.054)/2;
 const breed=hasGraphicsChoice()&&brows[kind];
 mandible(m,w,z*2,p.mark);
 if(breed)beard(m,kind,p);
 for(const s of both){
  const F=Q(s);
  if(kind==='boar'){
   // Sweep the ivory outside the eye line in a three-quarter close-up.
   horn(m,[F(.077,-.017,.204),F(.136,.006,.232),F(.231,.067,.228),F(.268,.119,.175),F(.258,.191,.126)],
    [.039,.046,.032,.018,.001],'tusk');
  }else if(canine(kind)||kind==='bear'){
   for(let i=0;i<5;i++){
    const q=F(w*(.865-i*.083),.003,z*(1.015+i*.141));
    m.rod(q,shift(q,0,i===3?.077:.043,.006),i===3?.017:.01,0,bone,HORN,6,false);
   }
  }
 }
}

// Draped saddle textile follows the curvature of the ribs. Draw individual
// bells, embroidery and fringe on its lower hem where they read in profile.
function saddle(m,p,s,kind,id,w,h){
 const F=Q(s),wolf=kind==='wolf';
 const at=(u,v,d=0)=>{
  const fall=(wolf?1.2:1.34)+(wolf?.34:.58)*(1-Math.abs(u));
  const a=v*fall,z=u*(wolf?.132:.168)-.048;
  const r=wolf?.889+.087*u:.93+.04*u*u;
  return F(sin(a)*(w*r+.012+d),(wolf?.096:.066)+cos(a)*(h*r+.014+d),z);
 };
 for(let i=0;i<6;i++)for(let j=0;j<5;j++){
  const u=i/3-1,v=j/5;
  m.quad(at(u,v),at(u+1/3,v),at(u+1/3,v+.2),at(u,v+.2),
   j===4?i%2?p.dark:p.armor:j===2&&i%2?p.edge:p.cloth,j===4?CLOTH:BROCADE);
 }
 // Echo the pointed windows of the winter priory in the woven hem.
 // Thread follows the ribs even where the cloth curves under the belly.
 for(let i=0;i<12;i++){
  const u=(i+.5)/6-1;
  const left=at(u-.07,.936,.005),peak=at(u,.829,.005),right=at(u+.07,.936,.005);
  const mid=at(u,.895,.006);
  m.tri(left,peak,mid,i%2?p.trim:gilt,METAL);
  m.tri(mid,peak,right,i%2?brass:gold,METAL);
 }
 for(const v of [.797,.974]){
  wire(m,Array.from({length:7},(_,j)=>at(j/3-1,v,.003)),.004,gilt);
 }
 for(let j=0;j<=6;j++){
  const q=at(j/3-1,.973,.004);
  m.rod(q,shift(q,.036*s,j%2?-.023:-.057,-.024),.014,.004,j%2?p.edge:gold,CLOTH,5);
 }
 if(id==='saltroad'){
  // Two wax-stamped salt panniers tied to the caravan animal.
  const bag=F(w+.048,.143,-.118);
  m.box(bag,[.153,.201,.275],p.dark,LEATHER);
  m.box(shift(bag,0,.098,0),[.17,.029,.291],p.cloth,LEATHER);
  for(const z of both){
   m.box(shift(bag,0,.008,.093*z),[.173,.232,.021],gold,METAL);
  }
  stamp(m,shift(bag,s*.082,0,0),PI*.5*s,1,t=>{
   t.oval(zero,[.048,.052,.017],'ae2a16',ENAMEL);
   star(t,[0,0,.018],.037,gilt,6);
  });
 }else if(id==='ford'||id==='ferry'){
  // These two saddles already carry the alder leaves or signal lamps.
  for(let i=-2;i<=2;i++){
   const u=i*.344;
   enamel(m,[at(u-.16,.41),at(u,.203),at(u+.16,.41),at(u,.65)],at(u,.41,.023),
    i%2?p.mail:p.edge,gilt);
  }
 }else if(kind==='hound'||kind==='wolf'){
  const night=id==='gorge';
  for(let i=0;i<6;i++){
   const k=i/5,root=F(w*(1.027-.34*k),.1+.156*k,.183-.12*k);
   const end=shift(root,s*((wolf?.104:.184)-.028*k),.031+(wolf?.165:.242)*k,-.236-.061*k);
   const fold=shift(lerp(root,end,.471),.022*s,.034,.021);
   const upper=shift(fold,-.021*s,.039,.037),lower=shift(fold,-.018*s,-.067,-.051);
   enamel(m,[root,upper,end,lower],
    fold,night?i%2?p.armor:p.mail:kind==='wolf'?i%2?p.mail:bone:i%2?gold:gilt,night?gilt:p.trim);
   // Each vane is folded along its midrib. The raised barbs sit on
   // the two different slopes so they catch the light as the wolf turns.
   wire(m,[root,fold,end],[.001,.005,.0008],gilt);
   for(const side of [upper,lower])for(let n=0;n<3;n++){
    const root=lerp(fold,end,.038+n*.162);
    const tip=lerp(side,end,.32+n*.176);
    const ridge=shift(lerp(root,tip,.45),.004*s,.001,.001);
    m.quad(root,ridge,tip,lerp(fold,end,.106+n*.162),n%2?p.trim:gilt,METAL);
   }
  }
 }else{
  const face=at(0,.655,.038);
  enamel(m,[at(0,.31),at(.68,.601),at(0,.934),at(-.68,.601)],face,p.armor,gilt);
  stamp(m,face,PI*.5*s,1,t=>star(t,[0,0,.002],.039,p.glint,kind==='bear'?6:8));
 }
}
function trunk(m,r,kind,p,id,lift){
 const wolf=kind==='wolf';
 const slight=kind==='hart'||kind==='ibex'||kind==='hound',big=kind==='bear'||kind==='ox';
 const w=wolf?.219:slight?.239:big?.317:.294,h=wolf?.211:slight?.217:big?.285:.254;
 // At the same hip and shoulder pivots, tuck the wolf's waist behind a
 // deep breast and lift the withers above its hips.
 loft(m,wolf?[[-.436,.088,.115,.051],[-.354,.162,.178,.068],[-.229,.195,.181,.094],
  [-.109,.158,.136,.125],[.027,.192,.189,.083],[.171,.219,.237,.081],[.262,.193,.212,.105],[.356,.126,.159,.124]]:
  [[-.47,w*.14,h*.2,.052],[-.439,w*.46,h*.53,.036],[-.356,w*.79,h*.82,.048],[-.239,w*.91,h*.91,.063],
  [-.109,w*.83,h*.79,.092],[.027,w*.96,h*.95,.068],[.171,w,h*1.07,.045],[.262,w*.83,h*.94,.029],
  [.341,w*.524,h*.594,-.021],[.366,w*.16,h*.2,-.028]],
  (i,j)=>tint(i>=7&&i<=11?p.mark:p.fur,1+.035*sin(i*3+j*.31)));
 if(wolf){
  // Taper the white bib into the breast, clear of the rotating jaw.
  m.lathe([0,0,.273],[[-.137,.083,.061,0,-.013],[-.086,.126,.097],[-.011,.159,.119],
   [.091,.168,.132],[.169,.151,.124],[.244,.113,.096]],(j,i)=>i===0||i===15?p.mark:p.fur,FUR,16,0,.67);
  for(const s of both)for(let i=0;i<16;i++){
   const a=i/11,k=.015*sin(i*1.95),x=sin(a),z=cos(a);
   const root=[s*.157*x,.075+k,.273+.129*z];
   const tip=[s*(.12*x+.027*x*x),-.118+.037*x+k,.271+.109*z];
   tuft(m,root,tip,[s*x,0,z],.017,blend(p.fur,bone,.5-.28*x),bone,.21);
  }
 }else if(lift>.109){
  // The grazing hart carries its head above the shoulders. The neck tapers
  // into the skull so the lower jaw still has room to open on a charge.
  m.lathe([0,0,.273],[[-.047,.168,.132],[.061,.177,.146],[lift*.82,.138,.124,0,.008],[lift+.048,.118,.101,0,.02]],
   (j,i)=>i===0||i===15?p.mark:p.fur,FUR,16,0,.48);
  for(const s of both)wire(m,[[.13*s,.071,.358],[.086*s,.133,.391],[0,.106,.428]],.011,gold);
 }
 for(const s of both){
  const F=Q(s);
  saddle(m,p,s,kind,id,w,h);
  // Lay overlapping locks along the ribs, sweeping back into the mantle.
  // A high wolf ruff and a bear's heavy shoulders break the saddle line.
  const count=wolf?16:big?30:20,shag=wolf||kind==='bear';
  for(let j=0;j<count;j++){
   const t=-.88+(j+.5)*2.31/count+r(-.034,.034),x=cos(t),y=sin(t);
   const length=r(.096,.159)*(wolf?.84+.23*y:shag?1.18:slight?.84:1);
   const q=F(w*x*.932,(wolf?.107:.054)+h*y*.929,(j%2?.133:.219)+r(-.016,.016));
   const tip=shift(q,s*length*x*.782,length*(y-(shag?.143:.324)),-length*.874);
   const color=blend(p.fur,p.mark,r(.052,.42)),rise=[s*x,y,.28];
   tuft(m,q,tip,rise,r(.029,.045),color,p.mark,.23);
   for(let i=0;i<3;i++){
    const edge=shift(q,s*.009,.019*i-.017,.018);
    const end=shift(tip,s*r(-.02,.024),r(-.029,.026),r(-.058,.01));
    tuft(m,edge,end,rise,r(.007,.017),blend(color,p.mark,r(.05,.4)),p.mark,.39);
   }
  }
  for(let j=0;j<7;j++){
   const q=F(.082+j*.018,r(-.137,-.092),.236);
   const tip=shift(q,r(.014,.047)*s,-r(.072,.144),r(.046,.097));
   lock(m,q,tip,[s*.47,.02,1],.033,blend(p.mark,p.fur,r(.11,.61)),.157);
  }
  if(kind==='boar'){
   for(let j=0;j<12;j++){
    const z=.233-j*.053,y=.273+.084*cos(4*z);
    const q=F(r(.012,.065),y-.051,z);
    for(let i=0;i<4;i++)tuft(m,q,shift(q,s*r(.019,.059),.044+r(.067,.179)*cos(3*z),-r(.135,.214)),
     [s,.571,.18],r(.019,.043),j%3?p.mark:dark,'e06b25',.27);
   }
  }
  const harness=wolf?[F(.063,.208,-.338),F(.164,.183,-.24),F(.212,.146,-.137),F(.222,.137,.064),F(.225,.121,.177),F(.145,-.079,.294),F(0,-.149,.337)]:
   [F(.063,.21,-.343),F(w*.812,.176,-.275),F(w*.89+.016,.108,-.177),F(w+.012,.122,.069),F(w+.018,.094,.177),F(.197,-.112,.294),F(0,-.183,.339)];
  m.tube(harness,.023,p.dark,LEATHER,8);
  wire(m,harness.map(q=>shift(q,.012*s,.016,.009)),.008,gold);
  for(let j=1;j<6;j++){
   const a=shift(harness[j],.014*s,.011,.014);
   m.oval(a,[.014,.014,.014],j===3?p.glint:gilt,METAL,6,3);
  }
 }
 enamel(m,[[0,-.119,.354],[.074,-.187,.342],[0,-.275,.343],[-.074,-.187,.342]],[0,-.19,.376],p.armor,gilt);
 star(m,[0,-.19,.38],.042,p.glint,kind==='bear'?6:8);
}
function legs({thigh,shank,foot,side,front},kind,p){
 const wolf=kind==='wolf';
 const F=Q(side),w=wolf?.066:kind==='bear'||kind==='ox'?.108:kind==='hart'||kind==='ibex'?.069:.089;
 remodel(mesh(thigh),kind+' haunch',m=>{
  // A broad ham behind the saddle, a narrower blade over the foreleg.
  // The tendon narrows before the bend at the original -.222 joint.
  const dir=front?1:-1;
  m.lathe(zero,[[-.262,w*.52,w*.57],[-.218,w*.83,w*.84,0,-dir*.009],
   [-.153,w*.923,w*1.065],[-.087,w*1.157,w*1.39,0,dir*.012],
   [.019,w*(front?1.11:1.23),w*1.34,0,dir*.019],[.107,w*.74,w*.92],[.132,w*.36,w*.51]],
   (j,i)=>tint(p.fur,i>3&&i<8?.8:j===4?1.08:1),FUR,11,0,.64);
  if(!front)return;
  enamel(m,[F(w*.81,.076,0),F(w,.012,.114),F(w*1.11,-.108,.109),F(w,-.211,.011),
   F(w,-.1,-.116),F(w,.008,-.11)],F(w*1.438,-.061,.014),p.armor,gold);
  for(const s of both){
   wire(m,[F(w*1.153,-.106,s*.081),F(w*1.455,-.07,0),F(w*1.132,.01,s*.048)],.005,gilt);
  }
 });
 remodel(mesh(shank),kind+' hock',m=>{
  m.lathe(zero,[[-.248,w*.612],[-.186,w*.637],[-.114,w*.547],[-.068,w*.835],[.003,w*.943],[.048,w*.575]],j=>j<2?p.mark:p.fur,FUR,9,0,.42);
  m.lathe(zero,[[-.203,w*.777],[-.182,w*.763],[-.109,w*.816],[-.098,w*.85]],j=>j===1?p.armor:gold,STEEL,9);
  // Uneven cuffs of hair above each greave, independent of the hoof pivot.
  for(let i=0;i<7;i++){
   const a=TAU*(i+.22*side)/7;
   m.tri(arc(zero,a-.32,w*.85,-.058),arc(zero,a+.32,w*.85,-.058),
    arc(zero,a+.1,w*.92,-.105-.014*(i%3)),blend(p.fur,p.mark,i%2?.29:.56),FUR);
  }
 });
 remodel(mesh(foot),kind+' '+(hoof(kind)?'hoof':'paw'),m=>{
  if(hoof(kind)){
   for(const s of both){
    // The two tips splay from a common heel. Both bear weight on the
    // solver's -.074 plane. The rear dewclaws sit above that plane.
    m.lathe([w*.389*s,0,.014],[[-.074,w*.349,w*.976,s*.005,.021],
     [-.065,w*.387,w*1.027,s*.004,.019],[-.047,w*.419,w*.97,s*.003,.014],
     [-.009,w*.372,w*.782,-s*.004],[.029,w*.318,w*.599,-s*.013,-.008]],
     (j,i)=>j===0?'39262a':j===1?'80583e':j===2&&i%4?'543d38':'2f2026',HORN,8);
    m.rod([w*.361*s,.015,-.032],[w*.433*s,-.028,-.08],.015,0,'674036',HORN,5,false);
   }
  }else{
   const bear=kind==='bear',count=bear?5:4;
   m.lathe([0,0,.018],[[-.074,w*.74,.061],[-.056,w,.084],[-.009,w*.91,.074],[.037,w*.64,.051]],
    j=>j?p.mark:dark,FUR,8,0,.52);
   for(let j=0;j<count;j++){
    const k=2*j/(count-1)-1,q=[k*w*.766,0,(wolf?.088:.108)-.033*k*k],r=1.185*w/count;
    m.lathe(q,[[-.074,r*.787,.034],[-.052,r,.049],[-.019,r,.044],[.004,r*.61,.027,0,-.013]],
     j=>j?tint(p.fur,1-.118*k*k):dark,FUR,7,0,.53);
    const claw=shift(q,0,-.036,.038);
    m.tube([claw,shift(claw,.005*k,-.008,wolf?.017:.031),shift(claw,.012*k,-.032,wolf?.027:bear?.066:.05)],
     wolf?[.01,.007,.001]:[.014,.011,.001],bear?'836248':wolf?'57434a':bone,HORN,5);
   }
  }
 });
}
function tail(m,r,kind,p){
 const dog=canine(kind),ox=kind==='ox',boar=kind==='boar';
 if(boar){
  m.tube(Array.from({length:21},(_,j)=>[j*.003,.056+.073*sin(j*.462),-.107+.106*cos(j*.462)]),.014,p.mark,FUR,7);
  return;
 }
 const path=kind==='wolf'?[zero,[0,.033,-.124],[0,.012,-.232],[0,-.044,-.334],[0,-.121,-.414],[0,-.149,-.507]]:
  dog?[zero,[0,.034,-.077],[0,.124,-.173],[0,.249,-.222],[0,.324,-.19],[0,.374,-.098]]:
  ox?[zero,[0,-.034,-.072],[0,-.113,-.128],[0,-.172,-.136],[0,-.217,-.141],[0,-.264,-.166]]:
  [zero,[0,.036,-.074],[0,.072,-.128],[0,.096,-.153],[0,.126,-.17],[0,.136,-.17]];
 m.tube(path,ox?[.036,.022,.017,.016,.031,.004]:[.052,.066,.059,.044,.032,.002],p.fur,FUR,8);
 for(let i=0;i<18;i++){
  const j=ox?4:Math.floor(r(1,5)),a=shift(path[j],r(-.032,.032),0,0);
  if(kind==='wolf'){
   const outward=[sin(i*2.39),cos(i*2.39),0];
   const root=add(path[j],mul(outward,.052));
   const tip=add(path[j+1],mul(outward,j===4?.029:.077));
   tuft(m,root,tip,outward,.024,j===4?p.mark:p.fur,bone);
  }
  else fur(m,r,a,shift(a,r(-.059,.059),ox?-.124:r(.03,.083),r(-.093,-.012)),.031,j>2?p.mark:p.fur);
 }
}
export function winterBeast(a,id,palette){
 const [kind,coat,mark]=rosters[id];
 const r=rng(9812+Object.keys(rosters).indexOf(id)),p={...palette,fur:coat,mark,river:id==='ford'||id==='ferry'};
 const lift={hart:.216,ibex:.152,ram:.099,hound:.079,wolf:.198,boar:.026,ox:.061,bear:.115}[kind];
 for(const part of [mesh(a.neck),a.jaw,a.eyes])part.position.y+=lift;
 remodel(mesh(a.body),id+' '+kind,m=>trunk(m,r,kind,p,id,lift));
 remodel(mesh(a.neck),kind+' head',m=>head(m,r,kind,p));
 remodel(mesh(a.jaw),kind+' jaw',m=>jaw(m,kind,p));
 remodel(mesh(a.tail),kind+' tail',m=>tail(m,r,kind,p));
 remodel(a.eyes,kind+' eyes',m=>{
  for(const s of both)eye(m,Q(s),p,kind,true);
 });
 for(const part of [mesh(a.neck),a.jaw,a.eyes]){
  (part.isMesh?part:mesh(part)).geometry.scale(slim(kind),1,1);
 }
 const breed=hasGraphicsChoice()&&brows[kind];
 if(breed)a.jaw.position.y-=breed.drop*.33;
 if(breed)mesh(a.jaw).geometry.rotateX(breed.drop*.7/(reach(kind)-.054));
 for(const leg of a.legs)legs(leg,kind,p);
 stretch(a.legs);
}
