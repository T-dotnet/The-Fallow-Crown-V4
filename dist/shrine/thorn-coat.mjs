// The same small Queen carried by the Fen Warden is mounted under a
// chased arch on each flank. Brush colours use the campaign dye swatches.
import {PI,TAU,cos,sin,shift,lerp,tint,blend,rng,METAL,MOSAIC} from './forge.mjs';
import {BROCADE,LEATHER,HORN,ENAMEL,STEEL} from './materials.mjs';
import {both,lock,lozenge,leaf,gilt,brass,shade,dark} from './thorn-craft.mjs';

const garnet='831817',red='e13017',navy='111727',enamel='1a354c',mail='295365';
const wire=(m,path,r=.005,col=leaf)=>m.tube(path,r,col,METAL,4);

function flank(m,s){
 // A coffer bowed to the shoulder. Projecting the panel from the same
 // curved surface as its bezel keeps the painted icon clear of the scales.
 const P=(u,v,h=0)=>[s*(.372-.314*u*u-.322*v*v+h),.073+v*.625,-.046-s*u*.625];
 const edge=(r,d)=>[...Array.from({length:15},(_,j)=>{
  const t=PI*j/14;
  return P(r*cos(t),.133+r*sin(t),d);
 }),P(-r,-.036,d),P(-.654*r,-.089,d),P(0,-.128+(.134-r)*.675,d),P(.654*r,-.089,d),P(r,-.036,d)];
 const rim=[edge(.202,-.054),edge(.202,-.016),edge(.181,.002),edge(.168,.009),
  edge(.154,.009),edge(.138,.015),edge(.134,.014)];
 for(let j=1;j<rim.length;j++)m.join(rim[j-1],rim[j],[null,navy,brass,gilt,enamel,leaf,shade][j],j===1?STEEL:j===4?ENAMEL:METAL);
 const c=P(0,.098,.022),face=rim.at(-1);
 const uv=p=>[.5-s*(p[2]+.046)*3.82,.33+(p[1]-.073)*3.82];
 for(let i=0;i<face.length;i++){
  const a=face[i],b=face[(i+1)%face.length];
  m.tri(c,a,b,gilt,MOSAIC,null,[uv(c),uv(a),uv(b)]);
 }
 for(let i=0;i<15;i+=2){
  const t=PI*i/14;
  const q=(w,r,d)=>P(cos(t+w)*r,.133+sin(t+w)*r,d);
  lozenge(m,q(0,.143,.012),q(-.092,.162,.016),q(0,.185,.008),q(.092,.162,.016),
   q(0,.163,.025),[brass,gilt,gilt,leaf]);
 }
 for(const sign of both){
  const Q=(u,v,d)=>P(sign*u,v,d);
  wire(m,[Q(.171,-.046,.012),Q(.204,.018,.009),Q(.204,.116,.005),Q(.192,.178,.003)]);
  for(const height of [-.038,.041,.117]){
   lozenge(m,Q(.19,height,.006),Q(.197,height+.054,.006),Q(.244,height+.088,.003),
    Q(.236,height+.036,.002),Q(.217,height+.049,.015));
  }
 }
}

function mantle(m,s){
 // The red brocade falls in pinched valleys between four fastenings.
 const hem=(u,v,w=0)=>{
  const crest=cos(PI*u*3);
  const x=.354+.011*v-.019*u*u+.021*crest*(.24+.76*v)+w;
  const y=.091-v*(.236+.026*cos(u*PI*.52)+.014*crest);
  return [s*x,y,-.066+.147*u+.036*v*(.75-u*u)];
 };
 for(let i=0;i<18;i++){
  const a=i/9-1,b=(i+1)/9-1;
  for(const [lo,hi,r,col] of [[0,.627,0,garnet],[.627,.67,.001,brass],[.67,.886,0,red],[.886,.932,.002,gilt],[.932,1,.001,garnet]]){
   m.quad(hem(a,lo,r),hem(b,lo,r),hem(b,hi,r),hem(a,hi,r),
    col,i%6===1&&col===brass?METAL:BROCADE);
  }
  if(i%3===1){
   const u=(a+b)*.5;
   lozenge(m,hem(u,.686,.004),hem(u-.067,.755,.005),hem(u,.872,.005),
    hem(u+.067,.755,.005),hem(u,.745,.012));
  }
 }
 for(const j of [-3,-1,1,3]){
  const u=j/3;
  const root=hem(u,.056,.021);
  const tail=shift(hem(u,.948,.014),.018*s,-.056,-.035);
  m.tube([root,hem(u,.425,.017),hem(u,.948,.014),tail],
   [.009,.007,.012,.003],garnet,BROCADE,5);
  m.oval(hem(u,.878,.016),[.012,.013,.012],leaf,METAL,5,3);
  for(let i=-1;i<=1;i++){
   const q=shift(tail,s*.007,-.021,.009*i);
   m.tri(shift(tail,0,.011,-.01),q,shift(tail,0,.009,.009),i?red:garnet,BROCADE);
  }
 }
}

function shoulder(m,s,r,sp){
 // Dark guard hair along the leading edge and below the harness.
 for(let i=0;i<44;i++){
  const a=r(.84,1.94),z=r(.169,.294);
  const p=sp(a,z,.038);
  const q=shift(p,s*r(.052,.109),r(-.128,-.036),r(-.097,-.02));
  const streak=i%7===0?'cb9760':'97543a';
  lock(m,p,q,[s*.78,.094,.82],r(.017,.041),blend(dark,streak,r(.11,.61)),r(.064,.35));
 }
 for(let i=0;i<25;i++){
  const p=sp(r(1.605,1.842),r(-.319,.148),.024);
  const q=shift(p,s*r(.016,.052),r(-.156,-.091),r(-.092,-.041));
  lock(m,p,q,[s,.18,0],r(.016,.035),r.pick([dark,'382327','453539','59332a']),r(.027,.217));
 }
 // A high blue pauldron with a gold leaf springing from each half of a
 // carved stem. The viewer can still read its contour from above.
 const at=(u,v,h=.069)=>sp(.659+u*.512,.284+.071*v,h-.019*v);
 const edge=[at(-.895,.58),at(-.75,-.186),at(.118,-.914),at(.918,-.571),at(1,.721),
  at(.322,1.037),at(-.174,1)];
 const center=at(.124,.253,.107);
 const border=edge.map(p=>lerp(p,center,.133));
 m.join(edge,border,leaf,METAL);
 m.fan(border,enamel,ENAMEL,center);
 for(const i of [1,3,5]){
  const a=lerp(center,border[i],.801);
  const b=lerp(center,border[(i+1)%border.length],.577);
  const tip=lerp(center,border[(i+1)%border.length],.88);
  const heart=shift(lerp(a,b,.537),s*.004,.007,.004);
  lozenge(m,center,a,tip,b,heart);
 }
 const edgeLine=[sp(1.47,.221,.067),sp(1.274,.186,.078),sp(.84,.192,.076),sp(.381,.252,.076)];
 m.tube(edgeLine,.014,red,LEATHER,6);
 wire(m,edgeLine.map(p=>shift(p,.011*s,.008,0)),.004,gilt);
 for(let i=0;i<3;i++)m.oval(shift(edgeLine[i],s*.016,.007,.01),[.012,.012,.012],leaf,METAL,5,3);
}

export function fittings(m,s,sp){
 const r=rng(s===1?7621:4413);
 shoulder(m,s,r,sp);
 mantle(m,s);
 flank(m,s);
}

// Each hoof has a high heel, two splayed weight-bearing toes and a small
// rear dewclaw. The bottom stays at the original solver's -.075 plane.
export function hoof(m){
 const painted=globalThis.document?.documentElement?.dataset?.edition==='v3';
 const horn=['251b21','af8759','5f3c2e','73412f','995c39','482629'];
 m.lathe([0,0,.017],[[-.074,.074,.076],[-.046,.089,.092],
  [-.01,.087,.089],[.034,.071,.061],[.053,.052,.044]],
  i=>['271e22','453539','2e2530','38242b'][i],LEATHER,9);
 for(const side of both){
  const pt=[side*.052,0,.102];
  // Darken the cleft between the toes, leaving the worn front edge
  // pale where the animal plants its weight.
  const nails=(k,j)=>{
   if(!painted)return ['382427','ac8257','674230',j%3?'81513b':'916441',j%3?'a67854':'8c5c37','54362b'][k];
   const a=TAU*(j+.5)/8;
   return tint(horn[k],.784+.266*cos(a)+.253*side*sin(a));
  };
  const nail=m.lathe(pt,[[-.075,.041,.076,side*.008,.009],[-.067,.049,.084,side*.006,.011],
   [-.061,.05,.085,side*.005,.011],[-.056,.051,.081,side*.003,.01],[-.033,.05,.077,0,.004],
   [-.004,.042,.065,-side*.009,-.018],[.022,.031,.047,-side*.011,-.038]],
   nails,HORN,8);
  for(const i of [0,1,7]){
   const q=nail[3][i],d=lerp(q,nail[3][(i+1)%8],.094);
   m.tri(shift(q,0,0,.001),shift(d,0,0,.001),shift(nail[5][i],0,0,.003),'e6b874',HORN);
  }
  m.rod([.047*side,-.004,-.043],[.056*side,-.033,-.092],.021,.001,'b7804d',HORN,6);
  for(let i=0;i<4;i++){
   const x=(.015+.018*i)*side;
   lock(m,[x,.025,.048],[x*1.22,-.027,.129-.006*i],[0,.65,1],.017,'472924',.179);
  }
 }
}
export function gaiter(m,s){
 const p=(u,v,h=0)=>[s*u*.081,-.125+.073*v,.089+h-.038*u*u];
 const edges=[p(-.912,.462),p(-.643,.933),p(0,1.077),p(.643,.933),p(.912,.462),p(.721,-.472),p(0,-.934),p(-.721,-.472)];
 const c=p(0,.121,.023),inner=edges.map(a=>lerp(a,c,.14));
 m.join(edges,inner,leaf,METAL);m.fan(inner,navy,ENAMEL,c);
 lozenge(m,p(0,-.593,.014),p(-.4,.091,.022),p(0,.812,.011),p(.4,.091,.022),
   p(0,.138,.029),[brass,gilt,gilt,leaf]);
 const edge=Array.from({length:7},(_,i)=>[.088*sin(PI*i/6),-.079-.018*i/6,.093*cos(PI*i/6)]);
 m.tube(edge.map(a=>[s*a[0],a[1],a[2]]),.008,red,LEATHER,4);
 m.oval(p(.97,.316,.003),[.012,.013,.01],leaf,METAL,5,3);
}

export function plume(m){
 const r=rng(61318);
 for(let i=0;i<34;i++){
  const a=i/34*TAU;
  const p=[.031*cos(a)+.03,.158+.025*sin(a),-.173-r(0,.052)];
  const tip=[.053*cos(a)+.016,.134+.047*sin(a)+r(-.006,.018),r(-.34,-.277)];
  lock(m,p,tip,[cos(a),sin(a),0],.021,blend(dark,'884332',r(.01,.71)),r(.06,.274));
 }
}
