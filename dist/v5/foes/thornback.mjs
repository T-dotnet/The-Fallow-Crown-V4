// The older boars: keep the striking horn, nose ring, cheek plates,
// animated lids and tusks on their own joints. Grow a second, shorter
// coat through the gaps around the eyes and along the jaw.
import {PI,TAU,sin,cos,shift,lerp,blend,rng,tint,FUR,HORN,GLOW,LEATHER,ENAMEL,ivory} from '../../shrine/forge.mjs';
import {mirror,both,lock} from '../../shrine/thorn-craft.mjs';
import {direct,engrave,remake,line} from '../../v2/glassfen/foes-craft.mjs';

import {fitStride} from './stride.mjs';

const black='120f19';
const coats={
 glassfen:['22202c','45393b','958174'],
 archive:['3e404d','827e78','eadcbc'],
 kiln:['291d2a','663127','dd8446'],
 gate:['192333','343c48','768484']
};

function stare(m){
 for(const s of both){
  const at=(x,y,d=0)=>[s*(.131+x),.017+y,.235-.37*x-.27*y+d];
  const rim=[at(-.053,-.01),at(-.024,-.019),at(.008,-.019),at(.039,-.004),at(.062,.017),
   at(.036,.018),at(.004,.016),at(-.027,.009)];
  const mid=at(.001,-.001,.017);
  m.fan(rim,black,FUR,mid);
  m.fan(rim.map(q=>shift(lerp(q,mid,.22),0,0,.002)), '9a4a22',ENAMEL,shift(mid,0,0,.005));
  const ring=(w,h,z)=>line(12,t=>at(w*cos(TAU*t),h*sin(TAU*t),z)).slice(0,-1);
  const iris=ring(.015,.013,.021),pupil=ring(.007,.009,.024);
  m.join(iris,pupil,i=>i<6?'e79530':'ffce6a',GLOW);
  m.fan(pupil,black,FUR,at(0,0,.027));
  m.oval(at(-.006*s,.004,.027),[.004,.003,.002],'fff9e7',GLOW,6,3);
 }
}

function bristles(m,small,pelt){
 const rand=rng(4242);
 for(const s of both){
  const p=mirror(s);
  // The whisker bed runs back into the cheek. Its top edge follows the
  // socket and stays below the brow through a full blink.
  m.tube([p(.072,-.032,.26),p(.116,-.033,.244),p(.157,-.041,.211),p(.181,-.047,.163)],
   [.028,.048,.046,.022],pelt[0],FUR,9);
  const n=small?10:20;
  for(let i=0;i<n;i++){
   const t=i/(n-1),y=-.071+.067*t;
   const root=p(.087+rand(0,.031),y,.264+rand(-.011,.007));
   lock(m,root,p(.173+rand(-.017,.024),y-.049,.194+rand(.008,.036)),[s*.51,0,1],
    rand(.013,.02),blend(pelt[0],pelt[1],rand(0,1)),.12);
   const q=p(.141+t*.052,-.027+.06*t,.22-.018*t);
   lock(m,q,p(.259+rand(.009,.045),q[1]-.042+rand(-.021,.031),.118+rand(-.026,.023)),
    [s*.51,0,1],rand(.012,.021),tint(pelt[1],rand(.64,1.11)),.14);
  }
  for(let i=0;i<(small?4:9);i++){
   const x=.082+rand(.004,.028),y=-.048+rand(-.016,.036);
   m.tube([p(x,y,.286),p(x+.027,y+.003,.306),p(x+.067,y-.002,.312),p(x+rand(.092,.144),y-.016-i*.004,.28)],
    [.0026,.0022,.0016,.00025],i%4?pelt[2]:pelt[1],FUR,4);
  }
  m.tube([p(.068,.016,.257),p(.119,.008,.249),p(.163,.014,.238),p(.192,.038,.212)],
   [.009,.01,.009,.002],pelt[1],FUR,7);
  m.tube([p(.07,.035,.251),p(.114,.05,.25),p(.151,.059,.235),p(.213,.078,.187)],
   [.007,.012,.013,.002],black,FUR,7);
  for(let i=0;i<7;i++){
   const t=i/7,root=p(.066+.078*t,.022+.029*t,.239+.013*sin(PI*t));
   lock(m,root,shift(root,s*.063,.063,-.029),[s*.3,0,1],.01,pelt[1],.18);
  }
  // Dense, swept ears through the ceremonial headpiece.
  for(let i=0;i<n;i++){
   const t=i/n,root=p(.175,.075+.109*t,.037-.029*t);
   lock(m,root,p(.277+rand(.011,.075),.105+.157*t,-.094+rand(-.02,.034)),
    [s*.58,.4,1],rand(.019,.037),tint(pelt[1],rand(.59,1.06)),.19);
  }
  const nostril=t=>{
   const x=.055+.034*cos(t),y=.003+.025*sin(t)+.236*(x-.055);
   return p(x,-.045+y,.329-.307*y-.792*x*x);
  };
  m.tube(line(11,t=>nostril(PI*(.035+t*1.04))),[.002,.004,.007,.009,.009,.008,.007,.006,.005,.004,.003,.001],
   '995548',LEATHER,6);
  for(let i=0;i<3;i++){
   const h=.002+.012*i;
   m.tube([p(0,h,.308-.013*i),p(.034,h+.004,.305-.015*i),p(.077,h-.005,.298-.017*i),p(.094,h-.028,.29-.018*i)],
    [.005,.011,.009,.001],blend('994939',pelt[0],.39+i*.19),FUR,6);
  }
 }
}
function beard(m,small,pelt){
 const rand=rng(9193);
 for(const s of both){
  const p=mirror(s);
  m.tube([p(0,-.022,.246),p(.067,-.026,.237),p(.113,-.024,.208),p(.125,-.013,.142)],
   [.011,.021,.029,.021],pelt[0],FUR,8);
  m.tube([p(.023,.012,.232),p(.065,.019,.226),p(.105,.028,.192)],
   [.008,.014,.006],'763231',LEATHER,7);
  for(let i=0;i<4;i++){
   const a=p(.029+i*.019,.012,.234-i*.006);
   m.tube([a,shift(a,s*.002,.021,.006),shift(a,s*.006,.037+i*.003,.002)],
    [.01,.009,.0015],ivory,HORN,6);
  }
  const n=small?10:21;
  for(let i=0;i<n;i++){
   const x=.119*(i+.5)/n,y=rand(-.045,-.022),z=.249-.037*(x/.12)**2;
   const source=p(x,y,z),tip=p(x*1.32+.006,rand(-.116,-.092)-.04*(1-x/.119),z-rand(.017,.075));
   lock(m,source,tip,[s*.43,0,1],rand(.012,.027),tint(pelt[1],rand(.6,1)),.11);
  }
 }
}
export function bristleBoar(actor,company,small){
 const coat=coats[company];if(!coat)return;
 const head=direct(actor.neck);
 engrave(head,m=>bristles(m,small,coat));
 engrave(direct(actor.jaw),m=>beard(m,small,coat));
 if(company!=='glassfen')actor.jaw.position.y-=.025;
 remake(actor.eyes,stare);
 for(const {foot} of actor.legs)direct(foot).name='Hoof';
 const [base,light,hair]=coat;
 fitStride(actor,{coat:base,light,leg:light,pale:hair,strap:'56251c',metal:'d99742'},
  small,{rise:.078,stance:.211,span:.247,width:1.44,depth:1.21,spread:.041});
}
