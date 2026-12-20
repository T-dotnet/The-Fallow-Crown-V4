// The two overshot mills use one tooth pitch. The little countershaft turns
// in the opposite direction. Its phase is tied to the large wheel even when
// the player skips the film, loads a journal or redirects one side by hand.
import {PI,TAU,shift,zero,sin,group,METAL,GLAZE,ENAMEL,WOOD,GLOW} from '../../shrine/forge.mjs';
import {strut,ray,stamp,oak} from '../../shrine/road-craft.mjs';
import {ear,jewel,wheel,both} from '../../shrine/foreshore-granary-relief.mjs';
import {rim} from '../../lantern/land-tools.mjs';
import {stream,spray,froth} from './hunger-land-water.mjs';

export const pitchRadius=1.944,bigTeeth=36,smallTeeth=15;
const pinionRadius=pitchRadius*smallTeeth/bigTeeth,contact=.918,centres=pitchRadius+pinionRadius;
const gold='df8d26',leaf='ffdf82',hot='fff0b6',iron='1b1b33',copper='aa4720',brass='794326',
 wine='7e1620',red='c82e1c',marine='0f4450',lapis='1a3055',cold='54e1e4';
const datum=[6.72,3.45,-3.84],tilt=.138;
export const millOrigin=s=>[datum[0]*s,datum[1],datum[2]];
const cogAngle=s=>s<0?PI-contact:contact;

export function gearing(s,time,side,drive){
 const turn=.269*time+.048*sin(1.461*time)+side.engaged*1.746+drive.crown*.846+
  drive.freedom*1.927+.299*drive.curse+.247*drive.rage;
 const mill=-s*turn,angle=cogAngle(s);
 return {mill,counter:angle+PI-PI/smallTeeth+(angle-mill)*bigTeeth/smallTeeth};
}

function pinion(m,r,count,field){
 // A trapezoidal shoulder and a narrow, flat crown on each tooth. The
 // root is below the pitch circle by the same amount as the tooth rises.
 const step=TAU/count;
 rim(m,zero,r-.199,r-.094,.122,field,count*2);
 m.ring([0,0,.009],r-.195,r-.161,gold,METAL,count*2,'xy');
 for(let i=0;i<count;i++){
  const p=(u,v,z=0)=>ray(zero,r+v,(i+u)*step,z);
  const tooth=z=>[p(-.294,-.103,z),p(-.184,.084,z),p(.184,.084,z),p(.294,-.103,z)];
  const face=tooth(0),back=tooth(-.121);
  m.quad(...face,i%3?gold:leaf,METAL);m.join(back,face,j=>j===1?leaf:brass,METAL);
  m.quad(...back.reverse(),copper,METAL);
  m.tri(p(0,-.076,.007),p(-.168,.034,.007),p(.168,.034,.007),copper,METAL);
  jewel(m,p(.5,-.136,.008),.028,.028,leaf);
 }
}
function spoon(m,i){
 const n=24,a=i*TAU/n;
 const P=(u,r,z)=>ray([0,0,z],r,a+u*TAU/n);
 // A sloping oak scoop with two iron cheeks and a brass wear edge.
 for(const d of both){
  const z=d*.331;
  m.quad(P(-.38,2.284,z),P(-.334,2.694,z),P(.044,2.667,z),P(.399,2.274,z),i%2?copper:brass,METAL);
  m.tri(P(-.257,2.369,z*1.021),P(-.212,2.601,z*1.021),P(.182,2.379,z*1.021),leaf,METAL);
 }
 m.quad(P(-.393,2.697,-.342),P(.106,2.266,-.342),P(.106,2.266,.342),P(-.393,2.697,.342),
  oak[(i*3)%oak.length],WOOD);
 m.quad(P(-.393,2.697,-.347),P(-.321,2.733,-.347),P(-.321,2.733,.347),P(-.393,2.697,.347),gold,METAL);
}
function paddleWheel(m){
 for(let i=0;i<24;i++)spoon(m,i);
 for(const d of both){
  const z=d*.336;
  rim(m,[0,0,z],2.098,2.382,.099,d<0?brass:copper,48,WOOD);
  for(const u of [2.089,2.336])m.ring([0,0,z+.011],u,u+.057,gold,METAL,48,'xy');
  rim(m,[0,0,z*.572],1.049,1.199,.134,wine,36,GLAZE);
  m.ring([0,0,z*.572+.011],1.129,1.185,leaf,METAL,36,'xy');
 }
 for(let i=0;i<24;i++){
  const t=i*PI/12,q=(r,a=0,z=.347)=>ray([0,0,z],r,t+a);
  const point=height=>[q(2.162,-.104,height),q(2.312,-.084,height),q(2.312,.084,height),q(2.162,.104,height)];
  m.quad(...point(.35),i%3?marine:wine,ENAMEL);
  jewel(m,q(2.239,0,.355),.059,.063,i%2?leaf:gold);
  if(i%2)continue;
  const plank=z=>[q(.229,-.16,z),q(2.331,-.074,z),q(2.331,.074,z),q(.229,.16,z)];
  const face=plank(.167),back=plank(-.232);
  m.quad(...face,i%3?'9d4827':'7a2c20',WOOD);
  m.join(face,back,brass,METAL);
  m.quad(...back.reverse(),brass,WOOD);
  // A pierced, enameled bar between adjacent spokes. The unpainted
  // gaps let the eye follow the rotation against the dark stone behind.
  for(const s of both){
   const path=[q(.473,.061*s,.184),q(.927,.092*s,.169),q(1.394,.204*s,.193),
    q(1.709,.222*s,.22),q(1.924,.176*s,.248),q(2.172,.044*s,.269)];
   m.tube(path,[.047,.063,.068,.059,.052,.041],s===-1?leaf:gold,METAL,5);
   for(let j=1;j<path.length;j++){
    const a=path[j-1],b=path[j];
    m.quad(a,b,shift(b,0,0,-.117),shift(a,0,0,-.117),marine,GLAZE);
   }
  }
  ear(m,q(1.201,0,.2),q(1.781,0,.227),.638,3,leaf);
  m.tri(q(.643,0,.187),q(1.033,-.071,.201),q(1.033,.071,.201),leaf,METAL);
 }
 // The new oak is bound in a gilded annulus. It shares the inner
 // countershaft's tooth pitch, not the larger outer bucket spacing.
 pinionAt(m,zero,pitchRadius,bigTeeth,lapis,.543);
 wheel(m,[0,0,.46],.527,.716,brass,METAL,20);
 for(const [r,w,tone] of [[.548,.061,gold],[.42,.079,marine],[.334,.063,leaf]]){
  m.ring([0,0,.491],r-w,r,tone,METAL,32,'xy');
 }
 for(let i=0;i<12;i++){
  const p=ray([0,0,.503],.438,i*TAU/12);
  m.rod(p,shift(p,0,0,.045),.039,.028,leaf,METAL,6);
 }
}
function pinionAt(m,p,r,n,field,d){
 stamp(m,shift(p,0,0,d),0,1,g=>pinion(g,r,n,field));
}
function crownGear(m){
 pinion(m,pinionRadius,smallTeeth,marine);
 for(let i=0;i<5;i++){
  const t=i*TAU/5,p=(r,v,z=0)=>ray([0,0,z],r,t+v);
  m.quad(p(.106,-.112),p(.677,-.194),p(.677,.194),p(.106,.239),copper,METAL);
  m.tri(p(.156,0,.019),p(.526,-.124,.016),p(.526,.124,.016),leaf,METAL);
  m.rod(p(.151,0,-.092),p(.589,0,-.092),.061,.12,brass,METAL,6);
 }
 wheel(m,[0,0,.061],.22,.911,brass,METAL,14);
 m.ring([0,0,.074],.154,.213,gold,METAL,14,'xy');
 jewel(m,[0,0,.089],.132,.132,leaf);
}

function bearing(m,s,r){
 m.rod([0,0,-1.69],[0,0,.648],.236,.238,brass,METAL,12);
 wheel(m,[0,0,.641],.341,.158,lapis,GLAZE,24);
 m.ring([0,0,.649],.299,.348,gold,METAL,24,'xy');
 const p=[0,0,.671];
 ear(m,shift(p,0,-.229),shift(p,0,.25),.529,3,leaf);
 // Bearing supports, one on the far face of each fan.
 const a=ray([0,0,-1.396],centres,cogAngle(s));
 strut(m,a,shift(a,0,0,1.629),.122,iron,METAL,9);
 strut(m,[0,0,-1.33],a,.174,copper,METAL,8);
 for(const d of both){
  const k=[d*1.779,-3.562,-1.211],cap=[d*.119,.106,-1.182];
  m.rod(k,cap,.279,.168,oak[d+2],WOOD,8);
  strut(m,shift(k,0,0,.154),shift(cap,0,0,.129),.059,gold);
  m.box([d*1.88,-3.109,-1.204],[.888,.891,1.422],r.pick(['9d7970','be8a62','98624e']));
  m.box([d*1.88,-2.61,-1.211],[.984,.151,1.477],brass,METAL);
 }
 // Upper sluice, open to the right of the roof on the east machine.
 const x=s*2.236;
 m.box([x,3.098,-.938],[1.022,.297,1.471],marine,GLAZE);
 for(const d of both){
  m.box([x+d*.461,3.267,-.874],[.093,.372,1.462],copper,METAL);
  strut(m,[x+d*.452,3.459,-1.601],[x+d*.452,3.459,-.141],.032,leaf);
 }
}
function machinery(ctx,index){
 const s=both[index],{make,r,updates}=ctx;
 const origin=millOrigin(s),angle=cogAngle(s),key=ctx.board.wheels[index];
 const hull=ctx.landmark('Fallow mill · '+key,origin,m=>bearing(m,s,r));
 hull.rotation.y=-s*tilt;
 const mill=make('Waterwheel · '+key,zero,paddleWheel,hull);
 const cog=make('Countershaft · '+key,ray([0,0,.543],centres,angle),crownGear,hull);
 const sealed=make('Wheat seal · '+key,[0,0,.684],m=>{
  m.ring(zero,.217,.289,red,METAL,20,'xy');
  for(let i=0;i<8;i++){
   const a=i*PI/4,p=(r,u)=>ray(zero,r,a+u);
   m.tri(p(.277,-.049),p(.341,0),p(.277,.049),leaf,METAL);
  }
 },hull);
 const open=make('Blue bearing · '+key,[0,0,.711],m=>{
  m.ring(zero,.247,.286,cold,GLOW,32,'xy');
  for(let i=0;i<16;i++){
   const a=TAU*i/16,p=(r,d)=>ray(zero,r,a+d);
   m.quad(p(.319,-.048),p(.424,-.072),p(.387,.041),p(.358,.053),i%2?cold:hot,GLOW);
  }
 },hull);
 updates.push((time,state,view,still)=>{
  const drive=ctx.drive,c=drive.sides[index],{mill:turn,counter}=gearing(s,time,c,drive);
  mill.rotation.z=turn;cog.rotation.z=counter;
  sealed.rotation.z=.246*turn;
  sealed.visible=c.engaged<.913;
  sealed.scale.setScalar(1-.991*c.engaged);
  open.visible=c.engaged>.13;
  open.rotation.z=-turn;
  open.scale.setScalar(.658+.342*c.engaged);
 });
 // The foam is down at the waterline. Including its width in the
 // gatehouse's cutaway would hide the entire mill from the home camera.
 const race=group(ctx.root,origin);
 race.rotation.y=hull.rotation.y;
 updates.push(()=>{race.visible=hull.visible});
 const pressure=d=>.618+.298*d.sides[index].engaged+.082*d.freedom;
 stream(ctx,race,'Cataract · '+key,[
  [[2.219*s,3.271,-1.26],[2.239*s,3.297,-.251],.923,'227f89',.015,.976],
  [[2.239*s,3.297,-.298],[2.198*s,1.18,.106],.818,'178894',.047,.938],
  [[2.402*s,1.53,.097],[2.686*s,-.813,.139],.659,'2d9597',.041,1.108],
  [[2.344*s,1.821,.146],[2.429*s,-1.81,.351],.246,'198591',.063,1.382],
  [[2.501*s,-.47,.112],[2.362*s,-3.453,.906],.981,'157883',.071,1.441],
  [[2.121*s,-1.321,.174],[1.875*s,-3.438,.753],.396,'29868e',.021,1.251],
  [[2.756*s,-.731,.171],[2.893*s,-3.449,1.103],.163,'278695',.093,1.147]
 ],pressure);
 spray(ctx,race,'Counterfoam · '+key,[
  [[s*2.202,1.473,.204],.724,30,.49,s],
  [[s*2.649,-.797,.304],.683,26,.36,s],
  [[s*2.46,-3.398,1.016],1.681,58,.421,s],
  [[s*-1.581,-2.017,.317],.691,17,.348,-s]
 ],pressure);
 froth(ctx,race,'Crest · '+key,[
  [[s*2.414,-3.367,.911],1.021,.441],
  [[s*2.621,-.831,.267],.393,.152]
 ],pressure);
}
export function wheels(ctx){
 machinery(ctx,0);machinery(ctx,1);
}
