// Reedmarket • a floating town built over old ferry decks.
// Coordinates are in the same world units as Mara and the battle cameras.
import * as T from './vendor/three.module.min.js';
import {Forge,PI,TAU,sin,cos,min,rng,add,mul,lerp,shift,spin,arc,tint,rgb,group,
 STONE,METAL,GLOW,CLOTH,WOOD,GLAZE,LEAF,MOSAIC,gold,gilt,brass,ivory,ink,zero} from './forge.mjs';
import {leaf} from './garden.mjs';

export const townView={look:[0,1.935,.39],span:15.91,yaw:-.112,pitch:.366};
export const tavernView={look:[-3.85,2.557,-.06],span:9.18,yaw:.315,pitch:.327};
export const marketView={look:[3.65,2.628,.56],span:9.42,yaw:-.34,pitch:.372};
export const townAnchors={tavern:[-3.63,.851,2.48],market:[3.30,.855,3.15]};

const oak=['613622','75422b','7f4b32','975535','5b3325','855034'];
const wood=['9a6745','8b573b','96694c','a57953','80583d','926341'];
const slate=['393448','404657','443e49','57434a','555963','3c4050'];
const brick=['a75135','884730','b05936','c06439','76412e','b2754a'];
const limestone=['c39d72','af9677','bea07b','d8c29a','ac8767','ac8e6e'];
const poppy=['de3d17','86201a','b72713','f35a1d','af180c','782824','fe9b24','b94a19'];
const cobalt=['254357','234564','245373','315878','2a5265','162f4b','273c51'];
const amber=['ff9c34','ffaf42','ffa437','ffb648','fec25f','f37522'];
const salt='dfc9a1',saffron='c6812d',wine='8e201e',navy='123047',verdigris='296064',rail='482a21';
const polar=(p,d,a,z=0)=>shift(p,cos(a)*d,sin(a)*d,z);
const local=(p,yaw=0)=>(x=0,y=0,z=0)=>add(p,spin([x,y,z],yaw));
const beam=(m,a,b,w,c=brass,material=METAL,n=5)=>m.rod(a,b,w,w,c,material,n,false);
const face=(m,p,w,h,c,mat=STONE)=>m.quad(shift(p,-w/2,-h/2),shift(p,w/2,-h/2),shift(p,w/2,h/2),shift(p,-w/2,h/2),c,mat);
const disk=(m,p,d,c,mat=METAL,n=14)=>m.fan(Array.from({length:n},(_,i)=>polar(p,d,i*TAU/n)),c,mat,p);
function place(m,p,yaw,k,draw){
 const q=new Forge();draw(q);m.stamp(q,p,yaw,k);
}
function ribbon(m,a,b,w,sag,c='936d49',mat=WOOD){
 const points=Array.from({length:11},(_,i)=>shift(lerp(a,b,i/10),0,-sin(i*PI*.1)*sag));
 m.tube(points,w,c,mat,4);
}
function stone(m,r,p,w,d,h,c,yaw=0,ch=.084){
 const x=w*.5,z=d*.5,o=()=>min(ch,x*.38,z*.38)*r(.53,1.3);
 const path=[[-x,-z+o()],[-x,z-o()],[-x+o(),z],[x-o(),z],[x,z-o()],[x,-z+o()],[x-o(),-z],[-x+o(),-z]];
 const P=local(p,yaw),top=path.map(([u,v])=>P(u,0,v));
 m.fan(top,c);
 m.join(top,top.map(q=>shift(q,0,-h)),tint(c,.73));
}
function star(m,p,d,c=gilt,n=8){
 for(let i=0;i<n;i++){
  const t=TAU*i/n,a=PI/n;
  m.quad(p,polar(p,d*.305,t-a),polar(p,d*(i%2?.661:1),t),polar(p,d*.305,t+a),c,METAL);
 }
}
function crown(m,p,d,c=gilt){
 const f=(x,y)=>shift(p,x*d,y*d);
 for(const s of [-1,1]){
  m.quad(f(0,.03),f(.364*s,.03),f(.402*s,.15),f(0,.15),c,METAL);
  m.tri(f(0,.124),f(.249*s,.124),f(0,.636),c,METAL);
  m.tri(f(.132*s,.144),f(.401*s,.144),f(.58*s,.492),c,METAL);
  m.quad(f(.247*s,.376),f(.312*s,.47),f(.24*s,.561),f(.167*s,.47),c,METAL);
 }
}
function roundel(m,p,d,c=navy,n=24){
 disk(m,p,d,c,GLAZE,n);
 m.ring(shift(p,0,0,.013),d*.9,d,gold,METAL,n,'xy');
 m.ring(shift(p,0,0,.02),d*.774,d*.81,gilt,METAL,n,'xy');
 for(let i=0;i<12;i++){
  const a=i*PI/6;
  m.tri(polar(p,d*.76,a,.026),polar(p,d*.893,a-.079,.026),polar(p,d*.893,a+.079,.026),gilt,METAL);
 }
}
function arch(m,r,p,ri,ro,a,b,depth,colors,mat=STONE,n=13){
 for(let j=0;j<n;j++){
  const t=a+(b-a)*(j+.012)/n,u=a+(b-a)*(j+.988)/n;
  const path=z=>[polar(p,ri,t,z),polar(p,ro,t,z),polar(p,ro,u,z),polar(p,ri,u,z)];
  const f=path(0),back=path(-depth),c=Array.isArray(colors)?r.pick(colors):colors;
  m.quad(...f,c,mat);m.join(f,back,tint(c,.77),mat);m.quad(...back.reverse(),tint(c,.76),mat);
 }
}
function lamp(m,p,k=1,lit=true){
 const P=(d,t,h)=>arc(p,t,d*k,h*k);
 const profile=[[0,.095],[.046,.151],[.089,.125],[.314,.125],[.368,.16],[.413,.084],[.448,.046]].map(([h,d])=>[h*k,d*k]);
 m.lathe(p,profile,j=>[brass,gold,lit?'ffb439':navy,gold,verdigris,gilt][j],METAL,6,PI/6);
 for(let i=0;i<6;i++){
  const a=(i+.5)*TAU/6,b=a+TAU/6;
  beam(m,P(.131,a,.074),P(.131,a,.336),.014*k,brass,METAL,4);
  m.quad(P(.13,a,.095),P(.13,a,.302),P(.13,b,.302),P(.13,b,.095),lit?'ffba42':'45586b',lit?GLOW:GLAZE);
 }
 m.rod(P(0,0,.43),P(0,0,.506),.038*k,.004*k,gilt,METAL,5);
}
function candle(m,p,h=.17){
 m.rod(p,shift(p,0,h),.034,.03,'f5ce92',STONE,6);
 m.rod(shift(p,0,h),shift(p,.016,h+.105),.031,.003,'ffcc52',GLOW,5,false);
}
function post(m,p,h,w=.084){
 m.rod(shift(p,0,-.183),shift(p,0,h),w*1.17,w,rail,WOOD,7);
 for(const [y,c] of [[h-.148,'bf8947'],[h-.098,'9d744e'],[h-.037,gold]])m.rod(shift(p,0,y),shift(p,0,y+.031),w*1.105,w*1.107,c,METAL,7,false);
}
function pennant(m,r,p,h,yaw,color='c72e13'){
 const P=local(p,yaw);
 beam(m,p,P(0,h),.026,'69361f',WOOD);
 beam(m,P(-.276,h-.039),P(.276,h-.039),.019,gold);
 m.rod(P(0,h),P(0,h+.179),.061,.004,gilt,METAL,6);
 const fray=Array.from({length:9},()=>r(.01,.132));
 const f=(i,j)=>P(.059*(i-4)+.139*j*j,h-.068-j*.904-(j===1?fray[i]:0),.044*sin(i*.88-5*j)+.047+j*j*.063);
 for(let i=0;i<8;i++)for(let j=0;j<7;j++){
  const a=j/7,b=(j+1)/7;
  m.quad(f(i,a),f(i+1,a),f(i+1,b),f(i,b),i===0||i===7?gold:j===1||j===5?tint(color,.73):color,CLOTH);
 }
 place(m,P(.023,h-.644,.124),yaw,.319,q=>crown(q,zero,1));
}
function ivy(m,r,p,h,n=4){
 for(let i=0;i<n;i++){
  const x=r(-.13,.13),a=r(0,6),len=r(.42,1.02)*h;
  const F=t=>shift(p,x+.054*sin(t*9+a),-len*t,.026+.07*t);
  m.tube([F(0),F(.51),F(1)],.007,'5e4d21',WOOD,3);
  const count=Math.ceil(9*len);
  for(let j=0;j<count;j++){
   const q=F(j/count),c=r()<.5?r.pick(poppy):r.pick(['9a631f','c97819','846521','984d22','705b24']);
   leaf(m,q,shift(q,(j%2?1:-1)*r(.07,.17),-r(.064,.196),r(.021,.071)),r(.029,.053),r(-1,1),c);
  }
 }
}
function cask(m,r,p,k=1){
 const B=h=>shift(p,0,h*k),d=.203*k,c=r.pick(oak);
 m.lathe(p,[[0,d*.911],[.26*k,d*1.086],[.534*k,d*.94]],(j,i)=>i%2?c:tint(c,1.12),WOOD,10);
 for(const [y,w] of [[.038,.961],[.239,1.105],[.464,1.018]])m.rod(B(y),B(y+.031),d*w,d*w,'5b5040',METAL,10,false);
 m.rod(B(.529),B(.547),d*.836,d*.832,'af7b49',WOOD,10);
}
function urn(m,p,k,c='a74a28'){
 m.lathe(p,[[0,.121],[.047,.149],[.21,.2],[.308,.178],[.394,.083],[.432,.089],[.446,.113]].map(([h,d])=>[k*h,k*d]),i=>i===2?gold:c,GLAZE,9,0,.25);
 m.rod(shift(p,0,.445*k),shift(p,0,.45*k),k*.079,k*.079,ink,STONE,8);
}
function crate(m,r,p,w,d,h){
 const F=local(p);
 m.box(F(0,.031),[w,.062,d],r.pick(oak),WOOD);
 for(const s of [-1,1]){
  const y=h*.53;
  m.box(F(0,y,d*s*.5),[w,.66*h,.043],r.pick(wood),WOOD);
  m.box(F(w*s*.5,y),[.034,.79*h,d],r.pick(oak),WOOD);
  for(const a of [-1,1])m.box(F((w-.026)*a*.5,h*.5,d*s*.5),[.046,h,.056],r.pick(oak),WOOD);
 }
}

function casement(m,r,p,w,h,rich=false,lit=true){
 const P=local(p),radius=w*.5,run=h-radius;
 const light=lit?r.pick(amber):'314e5b',mat=lit?GLOW:GLAZE;
 const c=P(0,run,.015);
 face(m,P(0,run*.5,.014),w,run,light,mat);
 for(let i=0;i<10;i++){
  const a=i*PI/10,b=a+PI/10;
  m.tri(c,polar(c,radius,a),polar(c,radius,b),rich&&i%3===0?'cc4c1a':light,mat);
 }
 for(const s of [-1,1]){
  m.box(P(s*radius,run*.5,.032),[.054,run,.094],rail,WOOD);
  if(rich)m.box(P(s*(radius+.038),run*.5,.049),[.033,run+.041,.132],gold,METAL);
 }
 m.box(P(0,run*.5,.047),[.026,run,.035],rail,WOOD);
 m.box(P(0,run,.047),[w,.033,.035],brass,METAL);
 m.box(P(0,0,.041),[w+.162,.064,.186],rich?gold:'76492d',rich?METAL:WOOD);
 if(!rich){
  const ring=Array.from({length:9},(_,i)=>polar(c,radius,PI*i/8,.031));
  m.tube(ring,.037,rail,WOOD,4);
  m.box(P(0,run*.492,.053),[w,.026,.026],rail,WOOD);
  return;
 }
 arch(m,r,shift(c,0,0,.085),radius-.006,radius+.082,0,PI,.109,[gold,brass,saffron],METAL,10);
 for(let i=1;i<6;i++)beam(m,shift(c,0,0,.036),polar(c,radius,PI*i/6,.036),.013,rail,METAL,4);
 for(const s of [-1,1])for(let i=0;i<2;i++){
  const q=P(s*w*.25,run*(i+.5)*.5,.052),a=shift(q,-w*.22),b=shift(q,0,run*.228),d=shift(q,w*.22),e=shift(q,0,-run*.228);
  m.quad(a,b,d,e,i%2?'f49d31':'ffda72',GLOW);
  m.quad(shift(q,-.044,0,.006),shift(q,0,.069,.006),shift(q,.044,0,.006),shift(q,0,-.069,.006),i%2?'b5471a':'a65313',GLOW);
  for(const [u,v] of [[a,b],[b,d],[d,e],[e,a]])beam(m,u,v,.011,'814327',METAL,3);
 }
}
function chimney(m,r,p,h,w){
 m.box(shift(p,0,h*.5),[w,h,w],r.pick(brick));
 for(let j=0;j<4;j++)for(const s of [-1,1])
  m.box(shift(p,s*.24*w,h-.21-.126*j,.502*w),[w*.47,.112,.021],r.pick(brick));
 m.box(shift(p,0,h-.108),[1.16*w,.108,1.16*w],r.pick(limestone));
 m.box(shift(p,0,h),[1.26*w,.126,1.26*w],rail);
 m.box(shift(p,0,h+.062),[w*.847,.02,w*.847],ink);
}
function signBoot(m,p,k){
 // Boot, sole, welt and spur on a fired-blue inn roundel.
 place(m,p,0,k,q=>{
  roundel(q,zero,.623,'194670',30);
  const F=(x,y)=>[x,y,.042];
  const outline=[[-.229,.304],[.092,.303],[.076,.102],[.139,-.043],[.292,-.087],[.377,-.143],[.391,-.214],[.358,-.251],[.047,-.249],[-.046,-.205],[-.089,-.204],[-.119,-.256],[-.268,-.253],[-.253,-.146],[-.194,.024]];
  q.fan(outline.map(([x,y])=>F(x,y)),gilt,METAL,F(-.065,-.123));
  q.quad([-.248,.242,.051],[.121,.247,.051],[.144,.333,.051],[-.264,.331,.051],'ffcf61',GLOW);
  q.quad([-.154,.121,.055],[-.084,.18,.055],[-.014,.117,.055],[-.086,.041,.055],'a12c16',GLAZE);
  q.tube([[.38,-.217,.058],[.076,-.217,.058],[-.045,-.178,.058],[-.186,-.177,.058],[-.256,-.183,.058]],.016,brass,METAL,4);
  star(q,[-.213,-.049,.064],.102,'904c21',8);
  for(let i=0;i<3;i++)q.quad([.05+i*.02,.037-.047*i,.05],[-.054+i*.018,-.003-.047*i,.05],[-.044+i*.018,-.023-.047*i,.05],[.058+i*.02,.013-.047*i,.05],brass,METAL);
 });
}

function loaf(m,p,k,c='d27729'){
 m.oval(p,mul([.166,.077,.093],k),c,GLAZE,7,3);
 for(let i=0;i<3;i++){
  const q=shift(p,(i-1)*.067*k,.069*k);
  m.quad(shift(q,-.031*k,0,-.043*k),shift(q,-.012*k,0,-.047*k),shift(q,.036*k,0,.043*k),shift(q,.019*k,0,.043*k),'f4b859',GLAZE);
 }
}
function onion(m,r,p,k=1){
 const c=r.pick(['c5712a','df8731','f2af43','bf672a','de9038','b34726']);
 m.lathe(p,[[0,.044],[.033,.079],[.096,.076],[.15,.022],[.178,.01]].map(([h,d])=>[h*k,d*k]),(j,i)=>i%2?c:tint(c,.87),GLAZE,6,0,.29,null,false);
 const t=shift(p,.011,.151*k);
 m.tri(shift(t,-.024),shift(t,.017),shift(t,r(-.041,.051),.081*k,.018),'a59a49',LEAF);
}
function fish(m,p,k,hue,mat=GLAZE){
 const P=(x,y,z=0)=>shift(p,x*k,y*k,z*k);
 m.quad(P(-.46,0),P(-.17,.169),P(.365,.022),P(-.124,-.151),hue,mat);
 m.tri(P(.179,0),P(.452,.172),P(.439,-.164),tint(hue,.851),mat);
 m.tri(P(-.119,.09),P(.079,.229),P(.096,.074),hue,mat);
 m.tri(P(-.17,.169),P(.301,.031,.011),P(-.44,0,.011),tint(hue,.73),mat);
 m.tri(P(-.424,-.01,.021),P(-.129,-.146,.021),P(.226,-.021,.021),tint(hue,1.3),mat);
 m.tri(P(-.102,.003,.026),P(.061,-.121,.026),P(.016,.047,.026),tint(hue,.7),mat);
 m.quad(P(-.302,.027,.023),P(-.27,.064,.023),P(-.238,.023,.023),P(-.268,-.006,.023),ink);
}
function canopy(m,r,w,d,h,rise,primary=lapis,secondary=salt,count=13){
 const z=d*.5;
 for(const s of [-1,1])for(const a of [-1,1]){
  const p=[s*w*.49,0,a*d*.482];
  beam(m,p,shift(p,0,h),.045,rail,WOOD,6);
  for(const y of [.107,h-.132,h-.242])m.rod(shift(p,0,y),shift(p,0,y+.045),.065,.063,gold,METAL,6,false);
  beam(m,shift(p,0,h-.351),shift(p,-s*.348,h-.029),.025,oak[2],WOOD,5);
 }
 for(const s of [-1,1]){
  const x=s*w*.5;
  beam(m,[x,h+.044,z],[x,h+rise,-.132*d],.033,gold);
  beam(m,[x,h,-z],[x,h+rise,-.132*d],.03,brass);
  beam(m,[-x,h,s*z],[x,h,s*z],.037,rail,WOOD,5);
 }
 beam(m,[-w*.53,h+rise,-.132*d],[w*.53,h+rise,-.132*d],.052,gold,METAL,6);
 for(let i=0;i<count;i++){
  const color=i%2?secondary:r.pick(primary);
  const F=(u,t,y=0)=>[(i+u-count*.5)*w/count,h+rise*(1-t)-.128*sin(PI*t)+.028*cos(TAU*u)+y,d*(.632*t-.132)];
  const G=(u,t)=>[(i+u-count*.5)*w/count,h+rise*(1-t)-.092*sin(PI*t)+.028*cos(TAU*u),d*(-.368*t-.132)];
  for(let j=0;j<3;j++){
   const u=j/3,v=(j+1)/3;
   for(let a=0;a<4;a++)m.quad(F(u,a/4),F(v,a/4),F(v,(a+1)/4),F(u,(a+1)/4),color,CLOTH);
   m.quad(G(u,0),G(v,0),G(v,.5),G(u,.5),tint(color,.82),CLOTH);
   m.quad(G(u,.5),G(v,.5),G(v,1),G(u,1),color,CLOTH);
   const edge=u=>F(u,1,-.101-.083*sin(u*PI));
   const hem=u=>shift(edge(u),0,-.026,.009);
   m.quad(F(u,1),edge(u),edge(v),F(v,1),color,CLOTH);
   m.quad(edge(u),hem(u),hem(v),edge(v),gold,METAL);
   m.quad(F(u,.91,.008),F(u,.938,.008),F(v,.938,.008),F(v,.91,.008),gold,METAL);
  }
  if(!(i%2)){
   const t=F(.5,1.007,-.082);
   m.quad(shift(t,-.039),shift(t,0,.046),shift(t,.039),shift(t,0,-.061),gilt,METAL);
  }
 }
}
function stall(m,r){
 mosaic(m,r);
 for(const s of [-1,1]){
  const x=s*1.694;
  pier(m,r,[x,0,.828],1.893,.097);
  lamp(m,[x,1.158,1.064],.882);
  beam(m,[x,1.792,.834],[x,1.867,-.887],.052,gold);
 }
 const sign=[-1.719,1.979,1.082];
 beam(m,[-1.694,1.883,.828],[-1.708,2.316,1.064],.023,brass);
 for(const s of [-1,1]){
  beam(m,[s*1.69,1.823,.071],[s*.846,1.834,.071],.023,brass);
  beam(m,[s*.846,1.834,.071],[s*1.486,2.093,-.758],.017,gold);
  m.oval([s*.846,1.834,.071],[.051,.083,.051],gilt,METAL,5,2);
 }
 roundel(m,sign,.353,navy);
 fish(m,shift(sign,0,0,.039),.576,'fac665',METAL);
 m.box([0,.381,-.784],[3.139,.723,.158],navy,WOOD);
 m.box([0,.844,-.783],[3.151,.072,.326],wood[0],WOOD);
 for(let i=0;i<7;i++)urn(m,[(i-3)*.455,.89,-.751],r(.48,.97),r.pick(['346459','743f21','8f4224','95833c','24547c']));

 m.box([0,.341,.726],[2.991,.564,.539],rail,WOOD);
 m.box([0,.674,.731],[3.162,.094,.654],wood[1],WOOD);
 for(let j=0;j<13;j++){
  const p=[(j-6)*.221,.356,1.008];
  face(m,p,.201,.472,j%2?'236272':'15415a',CLOTH);
  m.tri(shift(p,-.102,-.227),shift(p,.102,-.227),shift(p,0,-.314),gold,METAL);
  if(j%3===0)star(m,shift(p,0,0,.012),.089,gilt);
 }
 for(let i=-1;i<=1;i++){
  const x=i*.978;
  crate(m,r,[x,.724,.729],.938,.49,.156);
  if(i===1){
   for(let j=0;j<14;j++)onion(m,r,[x+r(-.336,.336),.844+r(-.03,.047),.723+r(-.172,.174)],r(.77,1.089));
   continue;
  }
  for(let j=0;j<5;j++){
   const f=new Forge(),c=r.pick(['7db0ae','6594ad','b3d2c8','d28b6b','6f9cba']);
   fish(f,zero,1,c);
   m.stamp(f,[x+(j-2)*.164,.884,.745],i===0?1.26:1.75,.508,-1.16);
  }
 }
 // Hanging dried fish and bundled strings of onions.
 for(let i=0;i<3;i++){
  const x=-1.426+i*.205,h=1.573-i*.079;
  beam(m,[x,1.834,.073],[x,h,.084],.007,'deab63',WOOD,3);
  const q=new Forge();fish(q,zero,1,i%2?'97613c':'488392');
  m.stamp(q,[x,h-.209,.103],.145,.468,0,1.479);
 }
 for(let i=0;i<2;i++){
  const x=1.04+.261*i;
  beam(m,[x,1.834,.071],[x,1.073,.039],.009,'deab63',WOOD,3);
  for(let j=0;j<5;j++)onion(m,r,[x+.056*(j%2?1:-1),1.054+.115*j,.043],.832);
 }
}

function deck(m,r,p,w,d){
 const P=local(p),n=Math.ceil(d/.226);
 for(let i=0;i<n;i++)m.box(P(0,-.057,(i+.5)*d/n-d*.5),[w+r(-.054,.058),.11,d/n-.009],r.pick(slate),STONE);
 for(const s of [-1,1]){
  m.box(P(0,-.215,s*d*.469),[w+.083,.245,.178],r.pick(oak),WOOD);
  m.box(P(s*w*.484,-.211),[.154,.245,d],rail,WOOD);
  for(let i=0;i<5;i++){
   const x=(i-2)*w*.246;
   post(m,[p[0]+x,0,p[2]+s*d*.48],p[1]+.158,.085);
  }
  for(const z of [-.316,-.142,.1,.326])post(m,[p[0]+s*w*.49,0,p[2]+d*z],p[1]+.128,.089);
 }
}
function bridge(m,r){
 const P=(u,y,z)=>[u*1.72,.536+.376*(1-u*u)+y,1.346+z];
 for(let j=0;j<16;j++){
  const u=j/8-1,t=u+.122;
  m.quad(P(u,0,-.506),P(t,0,-.506),P(t,0,.506),P(u,0,.506),r.pick(oak),WOOD);
  for(const s of [-1,1]){
   const z=s*.49;
   m.quad(P(u,0,z),P(t,0,z),P(t,-.183,z),P(u,-.183,z),wine,WOOD);
   m.quad(P(u,-.031,z+.006),P(t,-.031,z+.006),P(t,-.048,z+.006),P(u,-.048,z+.006),gold,METAL);
   if(j%2===0)beam(m,P(u,-.079,z),P(u,.378,z),.041,wine,WOOD);
   beam(m,P(u,.374,z),P(t,.374,z),.052,'bc391d',WOOD,6);
   beam(m,P(u,.405,z),P(t,.405,z),.018,gilt,METAL,5);
  }
 }
 for(const s of [-1,1])for(const a of [-1,1]){
  const p=P(s*.851,.084,a*.481);
  post(m,[p[0],0,p[2]],p[1]+.427);
  lamp(m,shift(p,0,.426),.716);
 }
}

export function buildTown(art){
 const m=new Forge(),r=rng(307126),root=group(art.solids),effects=group(art.hidden);
 const inn=[-3.98,.61,-.94],exchange=[3.45,.622,.14];
 const put=(p,a,k,make)=>place(m,p,a,k,q=>make(q,r));
 deck(m,r,[-3.97,.61,-.013],5.071,5.861);
 deck(m,r,[4.17,.622,.07],5.542,6.419);
 put(inn,.206,1,gildedInn);put(exchange,-.188,1,stall);
 bridge(m,r);
 for(const [x,z,h,w,cap] of [[-6.184,-1.268,1.489,1.46,false],[6.423,-1.816,1.063,1.474,true],[5.562,-2.841,1.471,1.451,false],[-2.15,-3.142,1.39,1.369,false],[-3.933,-3.846,1.455,1.812,false],[1.534,-3.114,1.24,1.183,false]]){
  stone(m,r,[x,.495,z],w+.357,w+.391,.855,r.pick(slate));
  put([x,.493,z],x<0?.29:-.121,1,q=>tower(q,r,h,w,cap));
 }
 put([5.819,.619,1.166],-.481,.818,blueStall);
 const craft=[];
 for(const [x,z,yaw,scale,len,width,sail] of [[.033,-1.517,-.186,1,3.737,1.319,true],[4.488,4.618,-1.72,1,3.073,1.08,false],[-5.924,3.908,1.218,.851,3.015,1.027,false]]){
  const q=new Forge();ferry(q,r,len,width,sail);
  const boat=q.bake(root,art.paint,[x,0,z]);boat.scale.setScalar(scale);boat.rotation.y=yaw;
  boat.name=sail?'Royal ferry':'Market punt';
  craft.push({boat,x,yaw});
 }
 const ready=valley(art,effects);
 const posts=[[-5.647,2.72],[-1.587,-.678],[5.87,3.124],[1.637,2.586],[6.634,.273]];
 for(const [x,z] of posts){
  post(m,[x,0,z],1.471,.082);lamp(m,[x,1.471,z],.998);
 }
 willow(m,r,[-6.777,.503,.596]);
 furnishings(m,r);
 const light=quayLights(art,effects,posts,inn,exchange);
 const mesh=m.bake(root,art.paint);
 mesh.name='Reedmarket · the low quays';
 function tick(seconds,view=townView,reduce=false){
  const u=art.u,t=reduce?0:seconds;
  light(t);
  for(const {boat,x,yaw} of craft){
   boat.position.y=.036*sin(1.323*t+x);
   boat.rotation.set(.017*cos(t*1.16+x),yaw+.012*cos(t*.815+x),.024*sin(t*1.56+x),'YXZ');
  }
  if(!u)return;
  u.night.value=.558;u.veil.value=.022;u.sea.value=0;u.tide.value=0;
  u.flame.value.set(-3.29,1.694,.991);u.energy.value.set(.728,.347,.085);u.spell.value.set(3.191,1.812,1.428);
  u.beacon.value=.853+.059*sin(t*4.4);u.hit.value=0;u.focus.value=.153;
 }
 return {root,effects,ready,tick,anchors:townAnchors,view:townView,close:{tavern:tavernView,market:marketView}};
}

// A shallow river hull. Each strake broadens towards the gunwale and narrows
// along the keel. The stem rises clear of the canal at both ends.
function ferry(m,r,length,width,sailing=false){
 const n=14;
 const F=(s,u,y,w=1)=>{
  const t=u*2-1;
  return [s*width*w*(.024+.974*(1-t*t))*.5,y+.21*t*t,.5*length*t];
 };
 for(const s of [-1,1]){
  const levels=[[-.186,.45],[.039,.738],[.163,.873],[.281,.978],[.321,1.008],[.364,.983],[.391,.992]];
  for(let i=0;i<n;i++){
   const a=i/n,b=(i+1)/n;
   for(let j=1;j<levels.length;j++){
    const [y,w]=levels[j-1],[h,z]=levels[j];
    const c=j===6?gold:j===5?'a1301f':j===4?salt:j===3?sailing?navy:'7d3523':oak[j];
    m.quad(F(s,a,y,w),F(s,b,y,w),F(s,b,h,z),F(s,a,h,z),c,j===6?METAL:WOOD);
   }
   m.quad(F(0,a,.258),F(s,a,.258,.984),F(s,b,.258,.984),F(0,b,.258),r.pick(oak),WOOD);
  }
  for(const z of [.22,.376,.53,.754]){
   const a=F(1,z,.341,.908);
   if(s===1)m.box([0,a[1],a[2]],[a[0]*2,.042,.113],r.pick(wood),WOOD);
  }
  const q=F(0,s<0?0:1,.247);
  m.rod(q,shift(q,0,.303,.096*s),.046,.029,brass,METAL,5);
  m.oval(shift(q,0,.312,.097*s),[.041,.063,.042],gilt,METAL,5,2);
 }
 if(!sailing){
  crate(m,r,[0,.385,.276],width*.66,length*.285,.243);
  for(let i=0;i<5;i++){
   const q=new Forge();fish(q,zero,1,r.pick(['6485a5','75a387','b28768','b4b1a6']));
   m.stamp(q,[(i-2)*.119,.566,.315],.15,.577,-1.23,.287);
  }
  cask(m,r,[.052,.398,-.331],.656);
  urn(m,[-.134,.413,-.774],.743,'923a1b');
  lamp(m,[0,.527,length*.451],.612);
  for(const s of [-1,1]){
   const a=[s*.722,.503,-.742],b=[s*.15,.338,.668];
   beam(m,a,b,.018,wood[1],WOOD);
   beam(m,a,lerp(a,b,.245),.039,oak[1],WOOD);
  }
  return;
 }
 const mast=[0,.338,-.285],spire=[0,3.015,-.285];
 m.rod(mast,spire,.052,.026,rail,WOOD,8);
 m.rod(spire,shift(spire,0,.194),.056,.008,gold,METAL,6);
 for(const x of [-1,1])ribbon(m,[0,2.978,-.283],[0,.481,x*length*.46],.012,.079,'9d7444');
 for(const s of [-1,1]){
  const q=F(s,.125,.402,.753);
  lamp(m,q,.59);
 }
 // The lateen is sewn in narrow strips, with wind in its belly. The gold
 // morning star follows that same curvature rather than floating in front.
 const sail=(u,v,k=0)=>[(u-.518)*1.71+v*.112,2.131+.71*u-v*(1.281+.477*u),
  -.181+.134*u+sin(PI*u)*(.213+.179*sin(v*PI))-.051*sin(PI*v)+k];
 for(let i=0;i<12;i++){
  const a=i/12,b=(i+1)/12;
  for(let j=0;j<10;j++){
   const h=j/10,k=(j+1)/10,c=i===0||i===11?'b42b18':j===0||j===9?'bd6523':i===1||i===10?'edba59':i%2?'f0d7a4':'d6bc8d';
   m.quad(sail(a,h),sail(b,h),sail(b,k),sail(a,k),c,CLOTH);
  }
 }
 for(const v of [0,1])beam(m,sail(-.051,v),sail(1.034,v),.033,rail,WOOD);
 const mark=(a,d,k)=>sail(.562+d*cos(a)*.903,.545+d*sin(a),k);
 for(let i=0;i<24;i++){
  const a=i*TAU/24,b=(i+1)*TAU/24;
  m.quad(mark(a,.188,.021),mark(a,.208,.021),mark(b,.208,.021),mark(b,.188,.021),wine,CLOTH);
  if(i%2===0)m.tri(mark(a,.069,.023),mark(b,i%4?.174:.243,.023),mark(a+PI/6,.069,.023),wine,CLOTH);
  m.tri(mark(a,0,.034),mark(a,.071,.034),mark(b,.071,.034),gold,METAL);
 }
 for(let i=0;i<9;i++){
  const pt=(t,w)=>shift(spire,-.867*t,.059+.041*sin(t*7)-w*(1-t*.982),.036*sin(t*9));
  m.quad(pt(i/9,0),pt(i/9,.141),pt((i+1)/9,.141),pt((i+1)/9,0),i===0?gold:'be1b16',CLOTH);
 }
 cask(m,r,[-.186,.398,-.632],.599);urn(m,[.154,.353,.579],.7);
}

function blueStall(m,r){
 canopy(m,r,2.158,1.733,1.842,.476,lapis,'1a3749',9);
 m.box([0,.349,.365],[1.932,.63,.508],verdigris,WOOD);
 m.box([0,.687,.375],[1.973,.063,.558],'ad7444',WOOD);
 for(const s of [-1,1]){
  crate(m,r,[s*.481,.712,.378],.897,.506,.177);
  for(let i=0;i<3;i++)for(let j=0;j<2;j++){
   const p=[s*.481+(i-1)*.233,.917,.281+j*.218];
   if(s===1)loaf(m,p,.763);
   else m.oval(p,[.103,.119,.084],r.pick(['c93219','b13f1f','d4922d','94aa43']),GLAZE,5,2);
  }
  lamp(m,[s*1.044,1.223,.794],.734);
  urn(m,[s*.918,0,.993],1.27,s===1?'9d482b':'2d7068');
 }

}
// The low chapel roofs turn into faceted drums above the older tiled vaults.
const lapis=['1d3654','1b2c45','253653','162b43','253746','27364e','123748'];
const oldGold=['b77931','a85c20','dc9b39','b77b35','e8be70','b6924c'];
function cornice(m,p,w,d){
 for(const [h,a,b,c,mat] of [[-.157,.123,.119,'403337',STONE],[-.086,.164,.049,gold,METAL],[-.031,.207,.081,'ad8e68',STONE],[.038,.248,.041,'e3b465',METAL]]){
  m.box(shift(p,0,h),[w+a,b,d+a],c,mat);
 }
}
function cupola(m,r,p,radius,h,c=gold){
 const n=14;
 const F=(t,a)=>arc(p,a,radius*cos(t*PI*.483),h*sin(t*PI*.49));
 for(let j=0;j<n;j++){
  const a=TAU*j/n,b=TAU*(j+1)/n;
  for(let i=0;i<6;i++){
   const t=i/6,v=(i+1)/6,tone=c===gold?r.pick(oldGold):tint(c,r(.67,1.04));
   m.quad(F(t,a),F(t,b),F(v,b),F(v,a),tone,c===gold?METAL:STONE);
  }
  m.tube(Array.from({length:7},(_,i)=>F(i/6,a)),.021*radius,gilt,METAL,4);
 }
 m.lathe(p,[[-.081,radius*1.03],[-.042,radius*1.046],[.046,radius*1.013]],gold,METAL,n);
 const top=shift(p,0,h);
 m.lathe(top,[[-.053,.091],[.057,.069],[.106,.037],[.375,.008]],gold,METAL,7);
 beam(m,shift(top,-.104,.219),shift(top,.104,.219),.021,gilt);
}
function tiled(m,r,p,w,d,h){
 const F=(u,v,t)=>shift(p,u*w*.5*(1-t*.335),h*t,v*d*.5*(1-t*.444));
 for(const s of [-1,1]){
  for(let j=0;j<12;j++){
   const a=j/6-1,b=(j+1)/6-1;
   for(let i=0;i<3;i++){
    const t=i/3,z=(i+1)/3;
    m.quad(F(a,s,t),F(b,s,t),F(b,s,z),F(a,s,z),r.pick(lapis));
    m.quad(F(s,a,t),F(s,b,t),F(s,b,z),F(s,a,z),r.pick(cobalt));
   }
  }
  for(const a of [-1,1])beam(m,F(s,a,0),F(s,a,1),.027,gold);
  beam(m,F(-1,s,0),F(1,s,0),.032,gold);
 }
 m.box(shift(p,0,h-.031),[w*.667,.064,d*.558],r.pick(lapis));
}
function pier(m,r,p,h,w){
 m.box(shift(p,0,h*.5),[w*2,h,w*1.92],r.pick(lapis));
 m.lathe(shift(p,0,0,w),[[0,w],[.117,w*1.1],[.197,w*.86],[h-.211,w*.761],[h-.129,w*1.066],[h-.038,w]],i=>i===1||i===3?gold:'957c5b',STONE,7);
 for(const y of [.11,h-.118])m.box(shift(p,0,y,0),[w*2.479,.084,w*2.42],r.pick(oldGold),METAL);
 m.box(shift(p,0,h-.037),[w*2.74,.083,w*2.68],r.pick(limestone));
}
function tower(m,r,h,w,cap=false){
 m.box([0,h*.5,0],[w,h,w*.899],r.pick(lapis));
 for(const s of [-1,1]){
  m.box([s*w*.458,h*.5,w*.449],[.116,h,.121],'826a52');
  const q=[s*w*.218,.257,.451*w];
  casement(m,r,q,.289*w,min(h-.464,1.13),false,r()>.094);
  place(m,[s*w*.513,.271,0],s*PI/2,1,k=>casement(k,r,zero,w*.328,min(h-.476,1.08)));
 }
 cornice(m,[0,h,0],w,w*.92);
 if(cap){
  m.lathe([0,h,0],[[0,w*.563],[.139,w*.499],[.162,w*.439],[.604,w*.413],[.715,w*.488]],i=>i===2?navy:brass,STONE,10);
  for(let i=0;i<10;i++){
   const a=i*TAU/10;
   place(m,arc([0,h+.191,0],a,w*.439),a,1,q=>casement(q,r,zero,.156*w,.376));
  }
  cupola(m,r,[0,h+.683,0],w*.476,w*.431,w>1.4?'215777':gold);
 }else tiled(m,r,[0,h+.05,0],w+.262,w+.121,.412);
}
function gildedInn(m,r){
 const w=3.595,h=2.066,d=2.309,P=local([0,0,d*.5]);
 m.box([0,h*.5,0],[w,h,d],'152e45');
 cornice(m,[0,h,0],w,d);
 tiled(m,r,[0,h+.058,0],w+.341,d+.358,.485);
 for(const s of [-1,1]){
  pier(m,r,P(1.746*s,0,.043),h,.112);
  pier(m,r,P(.598*s,0,.126),h,.096);
  place(m,[s*w*.501,0,0],s*PI/2,1,q=>{
   for(const a of [-1,1])casement(q,r,[.51*a,.29,.031],.64,1.328,true);
  });
  const x=s*1.144;
  casement(m,r,P(x,.319,.035),.71,1.358,true);
  arch(m,r,P(x,1.32,.154),.411,.516,0,PI,.169,limestone,STONE,10);
  m.box(P(x,.198,.094),[.944,.127,.225],brass,METAL);
  lamp(m,P(1.652*s,1.072,.281),.981);
  star(m,P(x,1.821,.129),.124,gilt);
  for(let j=0;j<8;j++){
   const p=P(x+(j-3.5)*.117,.212,.234);
   m.tri(p,shift(p,.052,.079),shift(p,-.054,.079),gold,METAL);
  }
 }
 // The gilded drum is off-centre. It sits above the former royal landing.
 const roof=[-.414,2.447,-.119];
 m.lathe(roof,[[0,1.051],[.081,1.069],[.113,.85],[.621,.84],[.704,.899]],i=>i===2?'1a3249':gold,STONE,12);
 for(let i=0;i<12;i++){
  const t=TAU*i/12;
  place(m,arc(roof,t,.865,.135),t,1,q=>casement(q,r,zero,.219,.418));
 }
 cupola(m,r,shift(roof,0,.688),.926,.748);
 chimney(m,r,[1.162,2.27,-.54],.955,.32);
 const q=P(0,2.218,.17);
 disk(m,q,.774,navy,STONE,22);
 arch(m,r,shift(q,0,0,.068),.681,.851,0,PI,.253,limestone,STONE,15);
 arch(m,r,shift(q,0,0,.081),.848,.891,0,PI,.276,gold,METAL,15);
 signBoot(m,shift(q,0,0,.117),1.027);
 crown(m,shift(q,0,.655,.122),.314);
 m.box(P(0,.71,.086),[.913,1.42,.083],'681f23',WOOD);
 for(const s of [-1,1]){
  const x=s*.224;
  face(m,P(x,.671,.133),.417,1.336,'742423',GLAZE);
  for(const a of [-1,1])m.box(P(x+.172*a,.694,.151),[.027,1.18,.031],brass,METAL);
  for(let i=0;i<3;i++){
   const y=.114+i*.511;
   m.box(P(x,y,.157),[.416,.029,.041],gold,METAL);
   if(i!==2)star(m,P(x,y+.247,.193),.144,gold);
  }
 }
 casement(m,r,P(0,1.193,.16),.824,.578,true);
 for(let i=0;i<3;i++)stone(m,r,P(0,.165-.056*i,.303+i*.157),1.097+.144*i,.279,.136,r.pick(limestone));
 const B=local(P(-1.081,0,.687));
 m.box(B(0,.431),[1.048,.09,.561],wood[0],WOOD);
 for(const i of [-1,1])m.box(B(.421*i,.243),[.072,.438,.408],rail,WOOD);
 loaf(m,B(-.213,.55),1.142);loaf(m,B(.116,.535),.821,'b95721');candle(m,B(.383,.482,-.108),.248);
 cask(m,r,P(-1.742,0,.783),1.172);cask(m,r,P(1.674,0,.808),1.061);
 urn(m,P(1.218,0,.812),1.095,verdigris);
 for(const s of [-1,1]){
  ivy(m,r,P(1.823*s,2.138,.231),1.42,4);
  pennant(m,r,P(1.616*s,.074,.42),2.416,.074*s,'861a1d');
 }
}
function mosaic(m,r){
 // The old ferrymen set an icon of Vesna over the weigh-house.
 const p=[0,2.496,-.906],R=1.286;
 m.box([0,1.183,-1.248],[3.851,2.414,.628],navy);
 const P=(u,a)=>polar(p,R*u,a,.014);
 const tex=t=>[.5+.499*cos(t),.5+.499*sin(t)];
 for(let j=0;j<44;j++){
  const a=j*TAU/44,b=(j+1)*TAU/44;
  m.tri(shift(p,0,0,.014),P(1,a),P(1,b),ivory,MOSAIC,null,[[.5,.5],tex(a),tex(b)]);
 }
 arch(m,r,shift(p,0,0,.069),R-.019,R+.064,0,TAU,.244,oldGold,METAL,36);
 arch(m,r,shift(p,0,0,.012),R+.071,R+.237,0,TAU,.388,limestone,STONE,32);
 arch(m,r,shift(p,0,0,.057),R+.238,R+.273,0,TAU,.445,gold,METAL,36);
 for(const s of [-1,1]){
  const x=s*1.544;
  pier(m,r,[x,0,-.871],2.804,.195);
  cupola(m,r,[x,2.798,-.871],.247,.354,'246378');
  pennant(m,r,[x*1.079,.411,-.631],2.368,.112*s,'87201c');
  ivy(m,r,[x,2.808,-.673],1.134,3);
  casement(m,r,[x*.51,.516,-.84],.606,.826);
 }
}

// Behind the modeled skyline, a depth-tested frieze of the eastern valley.
// Screen-relative sampling keeps the painted ridge visible in the close shots.
function valley(art,parent){
 const map={value:null},viewport=art.u?.viewport||{value:new T.Vector2(1,1)};
 const mural=new T.Mesh(new T.PlaneGeometry(64,22),new T.ShaderMaterial({
  uniforms:{plate:map,viewport},transparent:true,depthWrite:false,
  vertexShader:`
   varying vec3 town;
   void main(){
    vec4 p=modelMatrix*vec4(position,1.);
    town=p.xyz;
    gl_Position=projectionMatrix*viewMatrix*p;
   }`,
  fragmentShader:`
   uniform sampler2D plate;
   uniform vec2 viewport;
   varying vec3 town;
   void main(){
    vec2 uv=gl_FragCoord.xy/viewport;
    float width=min(.954,viewport.x/viewport.y*.856);
    vec2 tex=vec2(.5+width*(uv.x-.5),.988-(1.-uv.y)*1.527);
    vec3 col=texture2D(plate,clamp(tex,.003,.997)).rgb;
    float depth=smoothstep(.03,1.344,town.y);
    float alpha=depth*smoothstep(.163,.426,tex.y);
    col=mix(col,vec3(.39,.281,.227),.217*(1.-depth));
    gl_FragColor=vec4(col*vec3(.98,.927,.871),alpha);
   }`
 }));
 mural.visible=false;mural.name='The eastern valley · gold-leaf frieze';
 mural.position.set(0,10.971,-5.737);mural.renderOrder=-2;parent.add(mural);
 if(typeof document==='undefined')return Promise.resolve();
 return new T.TextureLoader().loadAsync(new URL('./art/valley.webp',import.meta.url).href).then(texture=>{
  texture.anisotropy=4;map.value=texture;mural.visible=true;
 });
}
function willow(m,r,p){
 stone(m,r,p,1.016,1.158,.792,slate[1],.286,.162);
 const P=local(p);
 const bark='60301e',colors=['d54f0c','fd8c11','90300f','ad230a','c44009','ec8020','c9570c'];
 const trunk=[P(0,-.116),P(-.168,.524),P(.107,1.168),P(-.213,1.868),P(.144,2.391),P(.037,2.895),P(.37,3.407)];
 m.tube(trunk,[.315,.266,.219,.174,.136,.096,.042],bark,WOOD,8,true);
 for(let i=0;i<8;i++){
  const a=i*PI/4;
  m.tube([P(-.12,.536),arc(p,a,.329,.177),arc(p,a+.58,.491,.109),arc(p,a+.93,.844,-.412)],[.092,.071,.056,.008],bark,WOOD,4);
 }
 for(let i=0;i<13;i++){
  const origin=trunk[2+i%4],d=i%4?1:-1,z=r(-.81,1.231);
  const a=shift(origin,d*r(.307,.799),r(.336,.731),z*.56);
  const b=shift(a,d*r(.294,.798),r(.103,.57),z*.32);
  const end=shift(b,d*r(.155,.39),r(.047,.326),z*.16);
  m.tube([origin,a,b,end],[.086,.059,.038,.009],i%3?bark:'4f241d',WOOD,5);
  for(let j=0;j<7;j++){
   const root=shift(lerp(a,end,r(.09,1.21)),r(-.19,.22),r(-.16,.19),r(-.291,.336));
   const h=r(.369,1.394),s=r(-.141,.186),c=r.pick(colors);
   const v=t=>shift(root,s*t+.144*sin(t*2.15),-h*t*t+.052*sin(t*6),.136*t);
   m.tube([root,v(.51),v(1)],[.013,.011,.003],bark,WOOD,3);
   for(let q=0;q<12;q++){
    const a=v(q/12),b=shift(a,r(-.113,.146),(q/12)*-.14-r(.142,.266),r(-.136,.122));
    leaf(m,a,b,r(.034,.074),r(-1.5,1.5),tint(q%3?c:r.pick(colors),r(.79,1.24)));
   }
  }
 }
}

// These stitched runners used to mark the ferry's gangway. The fronts of
// both quays remain clear to act as the touch targets for the two shops.
function furnishings(m,r){
 for(const [x,y,z,w] of [[-3.97,.61,2.918,5.071],[4.17,.622,3.279,5.542]]){
  const F=local([x,y,z]);
  m.box(F(0,-.116,-.053),[w+.068,.193,.123],navy,GLAZE);
  for(const a of [-.208,-.034])m.box(F(0,a,.017),[w+.073,.027,.039],gold,METAL);
  for(let i=0;i<27;i++){
   const k=w*((i+.5)/27-.5);
   m.quad(F(k-.069,-.119,.024),F(k,-.059,.024),F(k+.069,-.119,.024),F(k,-.173,.024),r.pick(oldGold),METAL);
  }
  for(const s of [-1,1]){
   const a=F(s*w*.494,.003,-.346),b=F(s*w*.494,.003,-1.92);
   for(const k of [.069,.151])beam(m,shift(a,-k*s),shift(b,-k*s),.012,brass);
   const p=F(s*w*.469,.023,-.111);
   m.ring(p,.089,.147,'c29046',METAL,12);
   ivy(m,r,F(s*w*.46,-.117,.03),.411,2);
  }
  for(let i=0;i<35;i++){
   const a=F(r(-.44,.44)*w,.016,r(-.942,-.137));
   m.tri(a,shift(a,.055,.003,-.01),shift(a,.088,.001,.04),r.pick(poppy),CLOTH);
  }
 }
 for(const [x,y,z,k,a,c] of [[-3.55,.615,.935,1.97,.123,'821e1d'],[3.401,.627,1.397,1.764,-.141,'19505a']]){
  const F=local([x,y,z],a);
  const mark=(x,z,w,d,h,c,mat=METAL)=>m.quad(F(x-w,h,z-d),F(x+w,h,z-d),F(x+w,h,z+d),F(x-w,h,z+d),c,mat);
  mark(0,k/2,.683,k/2,0,c,CLOTH);
  for(const s of [-1,1]){
   mark(.628*s,k/2,.013,k/2,.003,gilt);
   mark(.493*s,k/2,.009,k/2,.003,gold);
   for(let j=0;j<12;j++){
    const z=(j+.5)*k/12,t=.557*s;
    m.quad(F(t,.007,z-.059),F(t-.052,.007,z),F(t,.007,z+.057),F(t+.05,.007,z),j%2?gold:brass,METAL);
   }
  }
  const p=F(0,.01,k*.438);
  m.ring(p,.271,.288,gold,METAL,32);
  for(let j=0;j<12;j++){
   const t=j*PI/6;
   m.quad(arc(p,t,.031,.001),arc(p,t-.181,.106,.001),arc(p,t,j%2?.198:.332,.001),arc(p,t+.181,.1,.001),j%2?brass:gold,METAL);
  }
  for(let i=-13;i<=13;i++)mark(i*.048,k+.044,.014,r(.029,.095),.005,i%2?brass:gold);
 }
 for(const [x,z] of [[-2.484,2.957],[2.28,3.31]]){
  for(let j=0;j<4;j++){
   const p=[x,.482-.121*j,z+.12+j*.209];
   stone(m,r,p,1.052+j*.036,.245,.242,r.pick(limestone),0,.031);
   m.box(shift(p,0,-.012,.11),[1.029+j*.032,.035,.026],brass,METAL);
  }
  for(const s of [-1,1]){
   const p=[x+.62*s,0,z+.85];
   post(m,p,.489,.073);
   ribbon(m,[x+s*.551,.73,z],shift(p,0,.409),.017,.09);
  }
 }
 for(const [a,b] of [[[3.41,.63,4.866],[4.16,.692,3.172]],[[5.877,.732,4.426],[5.49,.738,3.193]],[[-4.763,.573,4.336],[-3.997,.701,2.855]],[[-6.964,.643,3.509],[-6.39,.729,2.827]]])ribbon(m,a,b,.018,.213);
 for(const [x,y,z,h] of [[-6.109,.618,1.73,.802],[-1.826,.618,2.148,.783],[6.253,.625,2.606,1.219],[5.834,.625,2.622,.708]]){
  cask(m,r,[x,y,z],h);
  candle(m,[x,y+.557*h,z],.2*h);
 }
 crate(m,r,[1.992,.632,1.763],.498,.544,.304);
 for(let i=0;i<8;i++)onion(m,r,[r(1.819,2.161),r(.891,.969),r(1.632,1.921)],.87);
 for(const [x,z] of [[-7.271,2.797],[-3.997,3.522],[-1.211,3.882],[1.592,4.362],[3.467,3.735],[6.613,3.877],[6.927,1.626],[.213,5.559]]){
  for(let i=0;i<28;i++){
   const a=[x+r(-.55,.55),.026,z+r(-.231,.246)];
   m.tri(a,shift(a,.053,.001,-.017),shift(a,r(.055,.122),.003,.034),r.pick(poppy),LEAF);
  }
 }
}

// A single, depth-tested pass. Wind carries the hearth smoke and leaves in the
// same direction. Candle trails stay at sea level as the visitor zooms in.
function quayLights(art,parent,posts,inn,exchange){
 const r=rng(646208),xyz=[],shape=[],colors=[],corner=[];
 function mark(p,kind,radius,c,alpha,phase=r(0,TAU)){
  for(const [x,y] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){
   xyz.push(...p);corner.push(x,y);colors.push(...rgb(c));shape.push(kind,radius,phase,alpha);
  }
 }
 function glow(p,k=1){
  mark(p,0,.78*k,'ffa037',.47);
  mark(p,0,.34*k,'ffcf72',.57);
 }
 const home=local(inn,.206),market=local(exchange,-.188);
 for(const [x,z] of posts){
  glow([x,1.677,z],1.041);
  mark([x,.024,z],1,1.096,'ff9c36',.79);
 }
 for(const s of [-1,1]){
  for(const z of [.865,1.827])glow([s*1.464,1.318,z],.795);
  glow(home(1.652*s,1.298,1.451),.912);
  glow(market(1.694*s,1.343,1.107),.83);
  mark(home(1.111*s,.957,1.38),0,1.348,'f8852a',.284);
 }
 glow(home(-.693,.723,1.753),.631);
 for(const [x,z,h] of [[-6.109,1.73,.802],[-1.826,2.148,.783],[6.253,2.606,1.219],[5.834,2.622,.708]]){
  glow([x,.909+.56*h,z],.563);
 }
 for(const x of [-4.791,3.126]){
  glow([x,.692,x<0?4.296:4.869],.61);
  mark([x,.026,x<0?4.423:4.967],1,.827,'ffb858',.74);
 }
 for(let i=0;i<15;i++)mark(home(1.162,3.284,-.541),2,r(.256,.467),'f9d59e',.678,i/15);
 for(let i=0;i<84;i++){
  const p=[r(-7.216,-4.533),r(2.911,4.731),r(-1.154,3.12)];
  mark(p,3,r(.032,.068),r.pick(poppy),.917);
 }
 for(let i=0;i<17;i++)mark([r(-8,8),r(.198,.904),r(-5.43,-3.756)],4,r(.99,2.145),'efc174',.164);
 for(let i=0;i<47;i++)mark([r(-7.572,7.27),r(.582,2.897),r(.029,4.348)],5,r(.013,.029),'ffba46',.887);
 const geometry=new T.BufferGeometry();
 for(const [name,list,d] of [['position',xyz,3],['corner',corner,2],['shape',shape,4],['pigment',colors,3]])
  geometry.setAttribute(name,new T.Float32BufferAttribute(list,d));
 const clock={value:0},mat=new T.ShaderMaterial({
  uniforms:{clock,grain:art.u?.grain||{value:null}},transparent:true,depthWrite:false,forceSinglePass:true,side:T.DoubleSide,
  blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,
  vertexShader:`
   attribute vec2 corner;
   attribute vec3 pigment;
   attribute vec4 shape;
   uniform float clock;
   varying vec4 tone;
   varying vec4 v;
   void main(){
    float t=clock,slot=shape.x,k=shape.y,a=shape.z,amp=shape.w;
    vec3 p=position;
    vec2 screen=vec2(0.);
    v=vec4(corner,slot,a);tone=vec4(pigment,0.)*amp;
    if(slot<.5){
     screen=corner*k*(1.+.036*sin(t*7.+a)+.022*cos(t*11.+a));
     p.y+=.018*sin(t*6.+a);
    }else if(slot<1.5){
     vec2 axis=normalize(vec2(viewMatrix[0][2],viewMatrix[2][2]));
     p.xz+=k*(vec2(-axis.y,axis.x)*corner.x*.737+axis*(corner.y+1.)*1.644);
    }else if(slot<2.5){
     float f=fract(a+.282*t);
     p+=vec3(.771*f*f+.037*sin(t*3.+f*12.),1.8*f,-.122*f);
     screen=corner*k*(.226+f*1.24);
     tone=vec4(pigment,1.)*amp*smoothstep(0.,.157,f)*(1.-smoothstep(.334,1.,f));
    }else if(slot<3.5){
     float f=fract(a+.141*t);
     float j=f*11.+a*7.;
     p+=vec3(3.57*f-.57+.258*sin(j),-position.y*f,.316*cos(j*1.341));
     vec2 cut=corner*vec2(1.,.452*sin(t*4.+a));
     screen=k*mat2(cos(j),sin(j),-sin(j),cos(j))*cut;
     tone=vec4(pigment,1.)*amp*smoothstep(0.,.127,f)*(1.-smoothstep(.948,1.,f));
    }else if(slot<4.5){
     p.x+=.487*sin(t*.366+a);
     screen=k*corner*vec2(1.,.341);
     tone=vec4(pigment,1.)*amp;
    }else{
     p+=vec3(.381*sin(t*.47+a),.223*sin(t*.8+a),.27*cos(t*.62-a));
     screen=corner*k;
     tone*=.61+.39*sin(t*2.7+a);
    }
    vec4 projected=viewMatrix*vec4(p,1.);
    projected.xy+=screen;
    gl_Position=projectionMatrix*projected;
   }`,
  fragmentShader:`
   uniform sampler2D grain;
   uniform float clock;
   varying vec4 tone;
   varying vec4 v;
   void main(){
    vec2 p=v.xy;
    float slot=v.z,a=v.w,d=max(0.,1.-length(p));
    vec4 c=tone;
    if(slot<.5)c*=d*d*d;
    else if(slot<1.5){
     float wave=sin(p.y*58.+clock*2.81+p.x*1.77)+.459*sin(p.y*137.-clock*4.147);
     float line=exp(-abs(p.x+.139*wave)*4.85)*smoothstep(.51,1.337,wave);
     c*=line*max(0.,1.-p.y*p.y);
    }else if(abs(slot-3.)<.5)c*=1.-smoothstep(.704,1.04,abs(p.x)+abs(p.y));
    else if(slot<4.5){
     vec3 tex=texture2D(grain,p*.248+vec2(-.041,-.137)*clock+v.w).rgb;
     c*=d*smoothstep(.193,.88,tex.r*.57+tex.g*.44);
    }else c*=min(1.,d*2.);
    gl_FragColor=c;
   }`
 });
 const hull=new T.Mesh(geometry,mat);
 hull.name='Reedmarket · kitchen smoke and candle paths';hull.frustumCulled=false;hull.renderOrder=3;parent.add(hull);
 return time=>{clock.value=time};
}
