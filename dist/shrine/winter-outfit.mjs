// Loafbridge. Borin wears the mark he punches into his wheel shoes. Zora
// uses a swallow on her map flags so the delivery crews know who set them.
import {Forge,PI,TAU,sin,cos,shift,lerp,spin,zero,rng,
  CLOTH,METAL,WOOD,gilt,gold,brass,ivory} from './forge.mjs';
import {STEEL,LEATHER,ENAMEL,BROCADE,FUR} from './materials.mjs';
import {courses} from './gilding.mjs';

const iron='354454',steel='798c9a',silver='d4e4e6',flame='dd3219',
 hide='69301e',oxblood='873323',bronze='b47535',shoe='26343e',
 teal='125c63',night='122d3e',saffron='ef9220',lemon='ffd876',milk='fff0cb';
const row=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n,i));
const wire=(m,path,d=.003,c=gold,mat=METAL)=>m.tube(path,d,c,mat,5);
const beam=(m,a,b,w,c=gold,mat=METAL)=>m.rod(a,b,w,w,c,mat,7,false);
const rivet=(m,p,r=.006,c=gilt)=>m.oval(p,[r,r,r*.75],c,METAL,6,3);
export const winterCuts={
 smith:{main:'b4361c',shade:'562022',light:'ec5f23',trim:'ffc356',skin:'7e4234',size:1.101,width:1.21,length:.546,tip:.844},
 scout:{main:teal,shade:night,light:'358c84',trim:saffron,skin:'bc7048',size:.996,width:.958,length:.687,tip:1.305}
};

function ear(m,P,w=1){
 const q=(x,y,z=0)=>P(x*w,y*w,z*w);
 wire(m,[q(0,-.074),q(0,.077)],.002*w,gold);
 for(const s of [-1,1])for(let i=0;i<4;i++){
  const h=i*.029-.057;
  m.quad(q(0,h),q(s*.024,h+.011,.002),q(s*(.031-.002*i),h+.042),q(s*.004,h+.025),i%2?gold:gilt,METAL);
 }
 m.quad(q(0,.046),q(.009,.062,.002),q(0,.096),q(-.009,.062,.002),gilt,METAL);
}
function swallow(m,P,w=1){
 const q=(x,y,z=0)=>P(x*w,y*w,z*w);
 for(const s of [-1,1]){
  m.tri(q(0,-.003),q(.014*s,-.013),q(.031*s,-.061),gold,METAL);
  m.quad(q(0,-.022),q(.035*s,.037),q(.081*s,.052),q(.053*s,.017),gilt,METAL);
  for(let i=0;i<3;i++)m.tri(q(0,-.018),q(s*(.052-.008*i),.026-.01*i),q(s*(.066-.013*i),.012-.014*i),i%2?ivory:gold,METAL);
  m.tri(q(0,.036),q(.018*s,.006,.003),q(0,-.033),milk,METAL);
 }
 rivet(m,q(0,.031),.009*w,gilt);
 m.tri(q(.001,.036),q(.021,.034),q(.002,.028),gold,METAL);
}

// Insets are drawn directly on the same ruled surface as the cloth so that
// the emblems bend with their stitched borders during a stride or a fall.
export function winterCape(m,id,p){
 const smith=id==='smith',half=smith?.296:.314;
 const cloth=(x,h,d=0)=>{
  const wave=.011*sin(13*x+h*3)+.014*cos(8*x-h*2);
  const scallop=smith?.018*cos(x*10):.127*Math.abs(x)**3-.072*x;
  return [x*(.17+h*(half-.17))+(smith?.012:-.116)*h*h,.392-p.length*h+h**3*scallop,
   -.162-.202*h-.122*h*h+wave*(.64+.48*h)+.061*x*x-d];
 };
 for(let i=0;i<28;i++)for(let j=0;j<20;j++){
  const c=Math.min(i,27-i),x=i/14-1,y=j/20;
  const border=c===0||j===19,hem=c===1||j===18;
  m.quad(cloth(x,y),cloth(x+1/14,y),cloth(x+1/14,y+.05),cloth(x,y+.05),
   border?gold:hem?smith?oxblood:saffron:i%7===4?p.light:p.main,border?METAL:CLOTH);
 }
 for(let i=-6;i<=6;i++){
  const x=i*.124;
  m.quad(cloth(x,.762,.003),cloth(x+.039,.812,.003),cloth(x,.883,.003),cloth(x-.039,.812,.003),i%2?gilt:gold,METAL);
 }
 const medallion=(x,y,d=0)=>cloth(x/.215,.451-y/p.length,.008+d);
 for(const r of [.134,.155]){
  wire(m,row(32,t=>medallion(r*sin(TAU*t),r*cos(TAU*t))),r<.14?.005:.003,gilt);
 }
 for(let i=0;i<16;i++){
  const a=i*PI/8;
  const q=(u,r)=>medallion(r*sin(a+u),r*cos(a+u));
  m.quad(q(0,.137),q(-.063,.144),q(0,i%2?.164:.198),q(.063,.144),i%2?gold:gilt,METAL);
 }
 if(smith)ear(m,medallion,1.3);
 else swallow(m,medallion,1.45);
}

function collar(m,smith,lined){
 const r=rng(smith?934:501),w=smith?.164:.174,round=lined?.94:.44;
 const edge=(a,h=0,offset=0)=>[(w+offset)*sin(a),.385+h-.033*cos(a)+.008*sin(3*a),((smith?.088:.123)+offset)*cos(a)];
 m.join(row(32,t=>edge(t*TAU,-.025)),row(32,t=>edge(t*TAU,.029,-.035)),ivory,FUR,false);
 for(let i=0;i<40;i++){
  const a=i*TAU/40;
  const c=r.pick(smith?[ivory,milk,'e6c696','efdbab']:['9bb5b3','d2dbcf','bcc8be',milk]);
  const top=edge(a,r(.011,.033),-.007),tip=edge(a+r(-.06,.08),r(-.041,-.015),.009);
  m.oval(top,[.027,.023,.025],c,FUR,6,3,round);
  m.rod(top,tip,.019,.005,c,FUR,5,false);
  m.oval(lerp(top,tip,.54),[.019,.02,.021],c,FUR,6,3,round);
 }
}
function apron(m){
 // Three iron splints are held by two rows of brass rivets. The scorched
 // leather bib sits over the armour, below the sheepskin neck roll.
 for(let i=0;i<3;i++){
  const y=.079+.072*i,w=.122+.014*i,d=.109+.012*i;
  m.lathe(zero,[[y,w,d],[y+.008,w+.009,d+.004],[y+.074,w,d],[y+.083,w-.005,d]],
   j=>j===0?steel:j===1?iron:shoe,STEEL,18,0,.24,(v,t)=>shift(v,0,-.016*cos(t)));
 }
 const cloth=(x,h,z=0)=>[x*(.118-.032*h),.076+.246*h-.02*(1-x*x)*h,.132+.024*h-.035*x*x+z];
 for(let i=0;i<10;i++)for(let j=0;j<4;j++){
  const x=i/5-1,h=j/4;
  m.quad(cloth(x,h),cloth(x+.2,h),cloth(x+.2,h+.25),cloth(x,h+.25),j?oxblood:hide,LEATHER);
 }
 for(const s of [-1,1]){
  const strap=[cloth(s,0),cloth(s,.9),[.116*s,.347,.107],[.089*s,.387,.059]];
  wire(m,strap,.014,hide,LEATHER);wire(m,strap.map(q=>shift(q,0,0,.013)),.0025,gold);
  for(const h of [.097,.41,.763,.967])rivet(m,cloth(s,h,.015),.006);
  for(let i=0;i<13;i++){
   const h=.024+.073*i;
   m.quad(cloth(.757*s,h,.0017),cloth(.786*s,h,.0017),cloth(.791*s,h+.043,.0017),cloth(.764*s,h+.037,.0017),bronze,LEATHER);
  }
 }
 const seam=row(12,t=>cloth(t*2-1,1,.003));
 wire(m,seam,.005,brass);
 const center=[0,.194,.154];
 // The steel manufacturer's stamp has a real bevel and a skirt deep
 // enough to be let into the curved hide at the sides.
 const press=(r,z)=>Array.from({length:24},(_,j)=>shift(center,r*sin(PI*j/12),r*cos(PI*j/12),z));
 m.join(press(.069,-.027),press(.069,-.002),iron,STEEL);
 m.join(press(.069,-.002),press(.065,.001),gold,METAL);
 m.join(press(.065,.001),press(.061,-.001),gilt,METAL);
 m.fan(press(.061,-.001),shoe,ENAMEL,center);
 ear(m,(x,y,z)=>shift(center,x,y,z+.003),.685);
 const tongs=new Forge();
 for(const s of [-1,1])wire(tongs,[[s*.029,-.11,0],[s*.008,-.019,0],[-s*.016,.021,0],[-s*.034,.052,0],[-s*.017,.084,0]],.008,steel,STEEL);
 rivet(tongs,[0,0,.011],.011,gold);
 m.stamp(tongs,[-.139,.004,.094],-.62,1,.11,-.29);
}
function chart(m){
 const roll=new Forge();
 roll.lathe(zero,[[-.183,.041],[-.161,.043],[.168,.044],[.182,.041]],hide,LEATHER,12);
 for(const y of [-.187,-.128,.134,.167])roll.lathe(zero,[[y,.047],[y+.016,.047]],y<0?bronze:gold,METAL,12);
 roll.rod([0,.182,0],[0,.213,0],.033,.032,ivory,CLOTH,12);
 for(let i=0;i<3;i++)roll.ring([0,.215,0],.005+.01*i,.007+.01*i,hide,CLOTH,12);
 for(let i=0;i<3;i++){
  const a=spin([0,0,.038],i*.9),b=shift(a,.063,.323+.072*i,.028);
  beam(roll,a,b,.006,brass,WOOD);
  const q=(h,t)=>shift(lerp(a,b,h),t,-.034*t,.027*sin(t*24));
  roll.tri(q(.73,0),q(1,0),q(.9,.123),i===2?flame:'b51e16',BROCADE);
  wire(roll,[q(.73,0),q(.9,.123),q(1,0)],.002,gilt);
 }
 m.stamp(roll,[-.151,.049,-.116],-.12,.816,-.169,.349);
 const brooch=[-.016,.305,.173];
 m.oval(brooch,[.053,.052,.016],night,ENAMEL,12,5);
 m.ring(shift(brooch,0,0,.007),.048,.053,gold,METAL,16,'xy');
 swallow(m,(x,y,z)=>shift(brooch,x,y,z+.018),.57);
}
export function winterKit(m,id,lined){
 if(id==='smith')apron(m);
 else chart(m);
 collar(m,id==='smith',lined);
}

export function millHammer(m){
 // Octagonal cheeks, chisel flats, collars and an inlaid maker’s ear.
 m.rod([0,-.127,0],[0,.773,0],.022,.028,hide,WOOD,10);
 for(let i=0;i<9;i++){
  const a=[0,-.118+i*.039,0];
  beam(m,a,shift(a,0,.021),.024,i%3?bronze:gold,i%3?LEATHER:METAL);
 }
 m.oval([0,-.118,0],[.032,.023,.032],brass,METAL,9,4);
 for(const y of [.269,.516,.558,.59])beam(m,[0,y,0],[0,y+.024,0],.034,gold);
 for(const s of [-1,1])wire(m,row(25,t=>[s*.028*sin(TAU*t),.279+.292*t,s*.028*cos(TAU*t)]),.003,gilt);
 const head=new Forge();
 const profile=[[-.211,.076],[-.197,.095],[-.165,.095],[-.133,.075],[-.116,.075],[-.104,.097],[-.098,.097],
  [-.094,.081],[.093,.081],[.097,.097],[.105,.097],[.117,.076],[.135,.076],[.158,.098],[.194,.098],[.209,.083]];
 courses(head,zero,profile,(j,i)=>[steel,iron,steel,shoe,brass,gold,brass,i%2?iron:shoe,brass,gold,brass,shoe,steel,iron,silver][j],
  [STEEL,STEEL,STEEL,STEEL,METAL,METAL,METAL,STEEL,METAL,METAL,METAL,STEEL,STEEL,STEEL,STEEL],8,PI/8);
 for(const s of [-1,1]){
  const center=[0,0,.077*s];
  head.ring(center,.061,.066,gold,METAL,24,'xy');
  head.ring(center,.052,.061,teal,ENAMEL,24,'xy');
  for(let j=0;j<12;j++){
   const p=(u,r)=>shift(center,r*cos(j*PI/6+u),r*sin(j*PI/6+u),.0008*s);
   head.tri(p(0,.06),p(-.103,.053),p(.103,.053),gilt,METAL);
  }
  ear(head,(x,y,z)=>shift(center,-y,x,z*s+.002*s),.61);
  for(const j of [-1,1])for(const i of [-1,1])rivet(head,shift(center,.027*i,.075*j),.006,gilt);
 }
 m.stamp(head,[0,.714,0],.112,1,0,-PI/2);
 m.lathe([0,.765,0],[[0,.046],[.033,.053],[.047,.041],[.069,.017],[.079,.004]],j=>j===1?gilt:brass,METAL,8);
}

export function iceHook(m){
 m.rod([0,-.605,0],[0,1.048,0],.017,.02,night,WOOD,9);
 m.rod([0,-.64,0],[0,-.567,0],.004,.026,steel,STEEL,8);
 for(const h of [-.574,-.508,-.063,.118,.332,.588,.798,.863,.918,.963]){
  beam(m,[0,h,0],[0,h+.016,0],.026,h===.918?flame:gold);
 }
 for(let j=0;j<3;j++){
  wire(m,row(15,t=>[.021*sin(TAU*t),.574+.111*j+.105*t,.021*cos(TAU*t)]),.005,flame,CLOTH);
 }
 const tip=[0,1.305,0];
 for(const d of [-1,1]){
  const edge=[[-.043,1.076,0],[-.041,1.167,0],tip,[.074,1.115,0],[.026,1.056,0],[0,.98,0]];
  const mid=[.004,1.135,.027*d];
  for(let j=0;j<edge.length;j++)m.tri(edge[j],edge[(j+1)%edge.length],mid,[steel,iron,silver,steel,iron,steel][j],STEEL);
  wire(m,[[0,.98,.009*d],mid,tip],.0035,gilt);
 }
 const spine=[[-.014,1.153,0],[-.079,1.123,0],[-.122,1.061,0],[-.109,.999,0],[-.08,.975,0]];
 wire(m,spine,[.018,.021,.017,.011,.0006],silver,STEEL);
 wire(m,spine.map(q=>shift(q,-.008,0,.01)),.0028,gold);
 courses(m,[0,.96,0],[[0,.034],[.023,.041],[.039,.028],[.079,.031],[.099,.02]],
  [gold,teal,gold,teal],[METAL,ENAMEL,METAL,ENAMEL],10);
 for(const s of [-1,1]){
  const at=t=>[s*(.026+.043*t+.029*sin(PI*t)),.917-(s>0?.222:.147)*t,-.048*t-.014*sin(7*t)];
  const stitches=row(10,t=>at(t));
  m.join(stitches,stitches.map(q=>shift(q,.022*s,0,.006)),s<0?flame:'c02519',BROCADE,false);
  wire(m,stitches,.0023,lemon);
 }
}
