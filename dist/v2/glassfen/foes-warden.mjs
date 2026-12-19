// The Warden kept both halves of a shattered bronze aureole. One tooth
// has snapped away, and a copper staple holds the split above the temple.
import {Forge,PI,sin,cos,zero,shift,lerp,METAL,GLOW} from '../../shrine/forge.mjs';
import {ENAMEL,STEEL} from '../../shrine/materials.mjs';
import {direct,engrave,reflect,wire,reed,bezel,drop,line,sides,
 gilt,gold,brass,copper,teal,jade,lapis,red,wine,coal} from './foes-craft.mjs';

function aureole(m){
 for(const s of sides){
  const F=reflect(s);
  const P=(a,r,z=0)=>F(r*sin(a),.106+r*cos(a),-.125+.049*sin(a)+z);
  // A pair of hinge straps actually bridge the gap to the cheek bosses.
  wire(m,[F(.102,.099,.037),F(.112,.101,-.049),P(1.53,.168)],[.016,.013,.012],brass);
  wire(m,[F(.014,.226,-.025),F(.038,.24,-.085),P(.284,.17)],.009,copper);
  for(let i=0;i<7;i++){
   const a=.227+.208*i;
   const point=(k,r,d)=>P(a+.095*k,r,d);
   const p=[point(-1,.147),point(-1,.19),point(1,.19),point(1,.147)];
   m.panel(p,brass,METAL,.014,copper);
   const inner=[point(-.94,.155,.002),point(-.94,.184,.002),
    point(.94,.184,.002),point(.94,.155,.002)];
   m.fan(inner,i%2?teal:lapis,ENAMEL,point(.06,.172,.008));
   drop(m,point(0,.17,.008),.006,.009,i%2?red:jade);
   if(s<0&&i===3){
    const seam=[point(.21,.149,.007),point(-.19,.166,.012),point(.01,.176,.01),point(-.31,.19,.004)];
    wire(m,seam,.0027,coal,STEEL,3);
    wire(m,[point(-.76,.18,.01),point(.54,.18,.011)],.003,gilt);
    continue;
   }
   const outside=.202+.036*sin(PI*(i+.48)/7)+(i%2?.012:0);
   const fluke=[point(.14,.178,.009),point(-.77,.202,.004),point(.66,outside,-.014),point(.73,.202,.004)];
   m.fan(fluke,i%2?gold:brass,METAL,point(.06,.203,.013));
   m.tri(point(.06,.203,.014),point(.66,outside,-.013),point(-.35,.206,.01),gilt,METAL);
  }
  for(const r of [.149,.189])wire(m,line(14,t=>P(.131+1.442*t,r,.004)),.0034,gilt);
  // Short tears of wine-red glass hang just inside the bronze arc.
  for(const i of [0,1]){
   const p=P(1.54,.155+.028*i,.004);
   const q=shift(p,0,-.045-.024*i,.007);
   wire(m,[p,q],.0024,gold);
   drop(m,q,.009,.017,i?teal:red);
  }
 }
}

function shrine(m){
 const p=new Forge();
 for(const s of sides){
  const F=reflect(s);
  const edge=[F(.083,.337,.036),F(.147,.292,.028),F(.19,.225,.019),
   F(.21,.131,.014),F(.208,-.019,.015),F(.19,-.138,.018),F(.14,-.253,.027),F(.069,-.361,.038),F(0,-.443,.038)];
  // The field of the icon remains clear. Chased leaves turn around the
  // edges of the wood, with a turquoise cabochon at every other nail.
  for(let j=1;j<edge.length-1;j++){
   const a=edge[j],b=edge[j+1];
   const r=(u,v,d=0)=>shift(lerp(a,b,v),s*.007*u,.003*u,.004+.009*d);
   reed(p,r,j%2?gold:brass);
   if(j%2===0)drop(p,shift(a,0,0,.005),.007,.014,teal);
  }
  const corner=F(.161,.244,.042);
  bezel(p,[shift(corner,-s*.014,.031),shift(corner,s*.021,.003),
   shift(corner,s*.005,-.043),shift(corner,-s*.019,.004)],shift(corner,0,0,.011),wine);
  // Riveted corner repairs run through to the unpainted reverse.
  for(let j=0;j<3;j++){
   const h=-.088+j*.117;
   const q=(x,y,z)=>F(.169+x,h+y,-.04+z);
   p.panel([q(-.027,-.008,0),q(.044,-.016,0),q(.048,.011,0),q(-.028,.009,0)],copper,METAL,.008);
   p.rod(q(-.012,0,.001),q(-.012,0,-.016),.009,.006,gold,METAL,6);
  }
 }
 // The little lamp beneath the image catches light even at battle scale.
 p.oval([0,-.164,.131],[.005,.009,.003],'ffad40',GLOW,6,3);
 m.stamp(p,zero,.16);
}
function cope(m,s){
 const F=reflect(s);
 // Overlap four blackened leaves on each shoulder. Raised gold veins face
 // outward, with the point of each vane falling clear of the elbow.
 for(let j=0;j<4;j++){
  const z=(j-1.5)*.045;
  const P=(u,v,d=0)=>{
   const y=.017-v*(.166-.031*Math.abs(j-1.5));
   return F(.123+.027*sin(v*PI)-1.96*z*z+.017*d,y,z+.031*u-.022*v);
  };
  const path=[P(0,0),P(-1,.29),P(-.65,.72),P(.07,1),P(1,.44)];
  m.fan(path,j%2?lapis:coal,STEEL,P(.02,.42,.51));
  wire(m,[path[2],path[3],path[4]],.0033,gold);
  reed(m,(u,v,d)=>P(.49*u,.133+.68*v,.53+(d||0)),j%2?teal:gold,j%2?ENAMEL:METAL);
 }
}
function sockets(m){
 for(const s of sides){
  const F=reflect(s);
  const stem=[F(.011,.857,0),F(.055,.907,-.008),F(.084,.971,-.006),F(.076,1.05,0)];
  wire(m,stem,[.015,.013,.009,.001],brass);
  wire(m,stem.map(v=>shift(v,0,0,.007)),[.006,.004,.002,.001],gilt);
  const seat=F(.058,.959,.007);
  drop(m,seat,.012,.026,teal);
 }
}
export function armWarden(a){
 engrave(direct(a.neck),aureole);
 engrave(a.guard,shrine);
 engrave(a.sword,sockets);
 for(const {shoulder,sign} of a.arms)engrave(direct(shoulder),m=>cope(m,sign));
 a.sword.userData.tipY=1.305;
 a.sword.name='Reed lance';a.guard.name='Reliquary of the ford';
}
