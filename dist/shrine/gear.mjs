// Mara's interchangeable weapons and shields. Keep the actual hand meshes
// and their transforms so the strike solver, guard flashes and trails all
// sample the same local points as her original kit.
import {
 Forge,PI,TAU,sin,cos,shift,tint,blend,zero,
 METAL,GLOW,gold,gilt,brass,ivory
} from './forge.mjs';
import {ENAMEL,LEATHER,STEEL} from './materials.mjs';
import {bevel,chase,handloop} from './gilding.mjs';
import {winterWeapons,winterShields} from './winter-smith.mjs';

const both=[-1,1];
const ink='111d30',enamel='1d3f60',leather='4b2421',bronze='844520',
 silver='c6d6d7',frost='f8f6df',steel='5b7988',lagoon='0f4959',jade='1bc7bf';

function replace(mesh,smith){
 const m=new Forge();
 smith(m);
 const old=mesh.geometry;
 mesh.geometry=m.geometry();
 old.dispose();
}
function wire(m,points,r,c=gold,material=METAL){
 m.tube(points,r,c,material,5);
}
function pearl(m,p,r,c=gold){
 m.oval(p,[r,r,r],c,METAL,6,3,.43);
}
function collar(m,y,r,c=gold){
 m.lathe([0,y,0],[[-.009,r*.8],[-.004,r],[.005,r],[.009,r*.8]],c,METAL,9,0,.24,null,false);
}
// Two-tone, high-set cut stones. The smaller crown facets catch light
// independently of the polished mounting.
function stone(m,p,w,h,d,c,light,trim=gold){
 const side=p[2]<0?-1:1;
 const ring=(r,k)=>Array.from({length:8},(_,j)=>{
  const t=j*PI/4;
  return shift(p,w*r*sin(t),h*r*cos(t),d*k*side);
 });
 m.join(ring(1,-.28),ring(.99,.16),trim,METAL);
 m.join(ring(.99,.16),ring(.82,.31),tint(trim,1.21),METAL);
 m.join(ring(.82,.31),ring(.56,.82),i=>i<3?c:tint(c,i%2?.63:.8),ENAMEL);
 m.fan(ring(.56,.82),light,ENAMEL,shift(p,0,0,d*side));
}
function grip(m,staff){
 const c=staff?ink:leather;
 m.rod([0,-.116,0],[0,.113,0],.021,.02,c,LEATHER,9);
 for(let i=0;i<9;i++){
  const y=-.086+i*.021;
  m.lathe([0,y,0],[[0,.021],[.005,.023],[.013,.0215]],i%2?c:tint(c,1.32),LEATHER,9,0,0,
    (v,a)=>shift(v,0,.006*sin(a)),false);
 }
 for(const y of [-.097,.089])collar(m,y,.027);
 m.lathe(zero,[[-.142,.007],[-.133,.026],[-.119,.032],[-.107,.023],[-.098,.024]],
  i=>[gilt,gold,brass,gold][i],METAL,10);
 for(const side of both)stone(m,[0,-.12,.028*side],.012,.013,.005,staff?jade:'d63814',staff?'acfff1':'ff9733');
}

function sabre(m){
 grip(m,false);
 // A swept bow passes around the gloved knuckles and meets the pommel.
 const guard=[[-.125,.141,0],[-.11,.121,0],[-.077,.098,0],[0,.104,0],[.072,.124,0],[.109,.091,0],
              [.112,.035,0],[.103,-.041,0],[.074,-.092,0],[.025,-.119,0]];
 m.tube(guard,[.005,.013,.014,.026,.018,.014,.012,.009,.009,.011],gold,METAL,8);
 m.tube([[.073,.117,0],[.077,.075,.011],[.099,.044,0],[.109,.018,0]],[.012,.006,.007,.004],gilt,METAL,5);
 pearl(m,guard[0],.012,gilt);
 for(const s of both){
  const at=(x,y,z)=>[x,y,s*z];
  const base=[at(-.079,.101,.01),at(-.024,.142,.019),at(0,.202,.019),at(.031,.133,.018),at(.081,.121,.011),at(.017,.091,.022),at(-.026,.082,.021)];
  m.fan(base,brass,METAL,at(0,.118,.035));
  wire(m,[...base,base[0]],.004,gilt);
  m.oval(at(0,.118,.034),[.019,.025,.009],'bc1c0c',ENAMEL,8,4);
  m.oval(at(0,.12,.042),[.009,.013,.004],'ff5213',GLOW,7,3);
 }
 // The broad cutting edge is separate from the dark hollow ground face.
 // Its spine curves back to the exact strike point at (0, .844, 0).
 const rows=[
  [.113,0,.039,.014],[.151,-.009,.047,.016],[.213,-.014,.042,.014],
  [.296,-.008,.038,.013],[.382,.011,.04,.013],[.464,.038,.043,.013],
  [.536,.064,.047,.013],[.606,.08,.05,.012],[.666,.083,.05,.012],
  [.724,.073,.043,.011],[.777,.049,.03,.008],[.812,.024,.016,.005]
 ];
 const tip=[0,.844,0];
 for(const side of both){
  let previous;
  for(const [y,x,w,d] of rows){
   const profile=[[-1,0],[-.88,.63],[-.665,1],[-.48,.93],[.435,.93],[.59,.98],[.82,.58],[1,0]];
   const now=profile.map(([u,z])=>[x+u*w,y,z*d*side]);
   if(previous)bevel(m,previous,now,[ivory,gold,'50261c',ink,bronze,'948065',gilt],
    [STEEL,METAL,STEEL,STEEL,METAL,STEEL,METAL]);
   previous=now;
  }
  for(let i=0;i<previous.length-1;i++)m.tri(previous[i],previous[i+1],tip,i<2?gilt:i<5?ink:silver,METAL);
  // Engraving follows the curve of the fuller on both faces.
  const mark=(distance,u,h=.0016)=>{
   const j=Math.floor(distance),t=distance-j;
   const [y,x,w,d]=rows[j].map((v,i)=>v+(rows[j+1][i]-v)*t);
   return [x+u*w,y,(d*.93+h)*side];
  };
  const path=(pts,r=.0037,c='fb360d')=>wire(m,pts.map(([v,u])=>mark(v,u)),r,c,GLOW);
  path(Array.from({length:18},(_,i)=>[1.47+.478*i,-.716]),.0028,'ff5912');
  path([[1.82,0],[2.25,-.28],[2.68,0],[2.25,.25],[1.82,0]]);
  path([[2.93,0],[3.86,0]]);
  path([[3.54,-.27],[3.22,0],[3.54,.25]]);
  path([[4.72,-.3],[4.12,-.25],[4.75,.24],[4.15,.22]]);
  path([[5.12,.005],[6.24,0]]);
  path([[5.88,-.25],[5.53,0],[5.87,.23]]);
  path([[6.59,.01],[7.15,-.25],[7.74,0],[7.15,.26],[6.59,.01]]);
  path([[7.98,0],[9.72,0]],.0033,'ff781d');
 }
}

function sceptre(m){
 grip(m,true);
 // Two intertwined branches support a pierced sun. The strongest ray is
 // aligned to +Y, so a spell still originates at the tip of the weapon.
 const shaft=t=>[.033*sin(t*TAU)-.014*sin(t*PI),.094+.475*t,.009*sin(t*PI)];
 const steps=Array.from({length:18},(_,i)=>i/17);
 m.tube(steps.map(shaft),steps.map(t=>.02+.006*cos(t*TAU)),gold,METAL,9);
 for(const s of both){
  wire(m,steps.map(t=>shift(shaft(t),.012*sin(t*PI*3),0,s*(.02+.005*cos(t*TAU)))),.005,lagoon,ENAMEL);
  const branch=steps.map(t=>shift(shaft(t),s*.055*sin(t*PI)*sin(t*PI*2.35),0,s*.01*sin(t*PI)));
  m.tube(branch,steps.map(t=>.006+.004*t),s===1?gilt:brass,METAL,6);
 }
 for(const k of [.132,.35,.507]){
  const p=shaft((k-.094)/.475);
  m.lathe(p,[[-.015,.022],[0,.033],[.012,.023]],gilt,METAL,9);
 }
 for(const s of both){
  const leaf=(x,y)=>[s*x,y,0];
  m.tube([leaf(0,.476),leaf(.049,.528),leaf(.098,.553),leaf(.127,.599)],[.01,.021,.014,.002],gold,METAL,7);
  m.tube([leaf(0,.489),leaf(.028,.547),leaf(.066,.587)],[.013,.011,.004],gilt,METAL,6);
 }
 const point=(t,r,z=0)=>[sin(t)*r,.68+cos(t)*r,z];
 const ring=(r,z)=>Array.from({length:32},(_,i)=>point(i*TAU/32,r,z));
 m.join(ring(.079,-.014),ring(.079,.014),brass,METAL);
 m.join(ring(.105,-.012),ring(.105,.012),gold,METAL);
 for(const s of both){
  const R=(r,z)=>ring(r,z*s);
  m.join(R(.079,.014),R(.087,.023),gilt,METAL);
  m.join(R(.087,.023),R(.095,.023),enamel,ENAMEL);
  m.join(R(.095,.023),R(.105,.012),gold,METAL);
 }
 for(let i=0;i<16;i++){
  const t=i*TAU/16;
  const r=i===0?.164:i%2?.124:i%4?.147:.159;
  const points=[point(t-.164,.099),point(t,r),point(t+.164,.099)];
  for(const s of both){
   const center=point(t,.106,.019*s);
   m.tri(points[0],points[1],center,gilt,METAL);
   m.tri(points[1],points[2],center,gold,METAL);
   m.tri(points[2],points[0],center,brass,METAL);
   if(i%2===0)pearl(m,point(t,.091,.024*s),.006,ivory);
  }
 }
}
// The crystal is a free child of the shaft with a real air gap inside the
// halo. Its movement follows the renderer clock, including paused frames.
function crystal(a,art){
 const m=new Forge();
 const ring=(r,h)=>Array.from({length:7},(_,i)=>[r*sin(TAU*i/7),h,r*cos(TAU*i/7)]);
 const bottom=ring(.031,-.018),top=ring(.038,.011);
 for(let i=0;i<7;i++){
  const j=(i+1)%7;
  m.tri([0,-.06,0],bottom[i],bottom[j],['056d86','19c8bf','54edcd'][i%3],GLOW);
  m.quad(bottom[i],bottom[j],top[j],top[i],['6affdf','1ee2de','1598ad','8dffee'][i%4],GLOW);
  m.tri(top[i],top[j],[0,.059,0],i%2?'c1fff7':'52dfce',GLOW);
  if(i%2)wire(m,[top[i],[0,.059,0]],.0014,'ddffff',GLOW);
 }
 const gem=m.bake(a.sword,art.paint,[0,.68,0]);
 gem.name='Sun crystal';
 gem.onBeforeRender=()=>{
  const t=art.u?.clockTime?.value??0;
  gem.position.y=.68+.007*sin(t*2.7);
  gem.rotation.y=t*.87;
  gem.updateMatrixWorld(true);
 };
}

// A rolled edge, inset face and leather backing follow each escutcheon's
// outline. Relief is projected onto the same convex surface as the enamel.
function shell(m,outline,at,mirror){
 const outer=mirror?silver:gold,bright=mirror?frost:gilt,dark=mirror?steel:brass;
 const ring=(r,h)=>outline.map(([x,y])=>at(x*r,y*r,h));
 const lip=ring(1,.004),back=outline.map(([x,y])=>[x,y,-.022]);
 m.join(back,lip,dark,METAL);
 m.join(lip,ring(.947,.016),outer,METAL);
 m.join(ring(.947,.016),ring(.89,.014),bright,METAL);
 chase(m,ring(.947,.016),ring(.89,.014),mirror?lagoon:bronze);
 m.join(ring(.89,.014),ring(.864,.005),dark,METAL);
 m.join(ring(.864,.005),ring(.841,0),ink,METAL);
 m.fan(back.reverse(),leather,LEATHER,[0,0,-.015]);
 const n=outline.length;
 for(let j=0;j<7;j++){
  const color=i=>{
   const t=i/n;
   if(mirror)return blend('0b293a','397881',.45+.22*cos(t*TAU*3)+.19*sin(t*TAU*5)+.095*j/7);
   return blend('164269','437da0',.38+.17*cos(t*TAU*4)+.24*j/7);
  };
  if(!j)m.fan(ring(.841/7,0),mirror?lagoon:enamel,ENAMEL,at(0,0,0));
  else m.join(ring(j*.841/7,0),ring((j+1)*.841/7,0),color,ENAMEL);
 }
 const binding=ring(.813,.005);
 wire(m,[...binding,binding[0]],.0033,outer);
 for(const s of both){
  const strap=[[-.077,s*.095,-.024],[-.038,s*.089,-.038],[.041,s*.089,-.038],[.084,s*.095,-.024]];
  handloop(m,strap,'7c4328');
  for(const p of [strap[0],strap[3]])pearl(m,shift(p,0,0,-.006),.008,dark);
 }
}

// A folded, tapering metal feather with a raised central quill.
function feather(m,at,from,to,bend,width,c,d){
 const x=to[0]-from[0],y=to[1]-from[1],l=Math.hypot(x,y);
 const pt=(t,k,h)=>{
  const off=bend*sin(PI*t)+k*width*Math.pow(sin(PI*t),.78);
  return at(from[0]+x*t-y/l*off,from[1]+y*t+x/l*off,h);
 };
 for(let i=0;i<6;i++){
  const a=i/6,b=(i+1)/6;
  for(const s of both){
   const u=pt(a,0,.019),v=pt(b,0,.019);
   const p=pt(a,s,.007),q=pt(b,s,.007);
   m.quad(u,v,q,p,s>0?c:d,METAL);
  }
 }
}
function kite(m){
 const half=[[0,.272],[.068,.249],[.143,.224],[.203,.186],[.233,.149],[.231,.097],[.219,.037],[.20,-.036],
  [.167,-.111],[.13,-.178],[.081,-.25],[.036,-.311],[0,-.357]];
 const outline=[...half,...half.slice(1,-1).reverse().map(([x,y])=>[-x,y])];
 const at=(x,y,h=0)=>[x,y,.097-.99*x*x-.48*y*y+h];
 shell(m,outline,at,false);
 for(const s of both){
  const P=(u,y,h)=>at(s*u,y,h);
  for(const i of [1,3,5,7,9,11]){
   const [x,y]=half[i];
   pearl(m,P(.941*x,.941*y,.017),i===3?.009:.006,brass);
  }
  // Layered feathers descend to the tip, leaving a blue field between barbs.
  for(let i=0;i<5;i++){
   const start=[s*(.023-.003*i),-.01-i*.056];
   const end=[s*[.181,.175,.149,.124,.084][i],[.061,-.006,-.07,-.136,-.209][i]];
   feather(m,at,start,end,-s*.014,.015-.0012*i,s>0?gilt:gold,s>0?gold:gilt);
  }
  const ridge=[[0,.05],[.061,.081],[.094,.139],[.124,.168],[.108,.099],[.095,.055],[.082,.031],[0,.01]];
  const base=ridge.map(([x,y])=>P(x,y,.016));
  m.fan(base,gold,METAL,P(.064,.061,.029));
  wire(m,[P(.084,.034,.022),P(.105,.077,.022),P(.124,.168,.022)],.0045,gilt);
  const corners=[P(.045,.065,.037),P(.051,.149,.023),P(.083,.084,.026)];
  m.tri(...corners,gilt,METAL);
  pearl(m,P(.051,.151,.023),.009,gold);
  pearl(m,P(.124,.168,.018),.01,gilt);
  const point=P(.087,.054,.03);
  stone(m,point,.01,.014,.006,'942822','f5561f');
 }
 feather(m,at,[0,-.282],[0,.02],0,.011,brass,gold);
 // The high crown carries a garnet under a five-point ornament.
 const band=Array.from({length:11},(_,i)=>at((i-5)*.018,.021+.015*Math.abs(i-5)/5,.026));
 wire(m,band,.0082,gilt);
 stone(m,at(0,.072,.032),.033,.048,.022,'ad2811','ff7435');
 const C=(x,y)=>at(x,y,.025);
 m.fan([C(0,.214),C(.025,.164),C(0,.115),C(-.025,.164)],gilt,METAL,C(0,.165));
 stone(m,C(0,.164),.011,.019,.009,ink,jade);
 stone(m,at(0,-.007,.029),.025,.031,.023,lagoon,jade);
 stone(m,at(0,-.23,.019),.014,.028,.012,ink,jade);
}

function mirror(m){
 const at=(x,y,h=0)=>[x,y,.094-1.11*(x*x+y*y)+h];
 const circle=(a,r)=>[r*cos(a),r*sin(a)];
 const outline=Array.from({length:48},(_,i)=>circle(i*TAU/48,.239+.008*cos(i*TAU/4)));
 shell(m,outline,at,true);
 const rim=(a,r,h)=>at(...circle(a,r),h);
 for(let i=0;i<24;i++){
  const a=i*TAU/24;
  if(i%3===0)stone(m,rim(a,.216,.019),.013,.013,.011,lagoon,jade,silver);
  else{
   const r=.218+.007*cos(12*a);
   m.quad(rim(a-.056,r,.021),rim(a,r+.008,.017),rim(a+.056,r,.021),rim(a,r-.008,.017),steel,STEEL);
  }
 }
 // The crescent is an open, silver repoussé band. The two arcs share
 // their tips, while the central ridge is lifted above the darker field.
 const a0=1.04,R=.156,cx=-.016,x0=cx+R*cos(a0),h=R*sin(a0);
 const moon=(t,u,rise)=>{
  const a=a0+(TAU-2*a0)*t,b=PI*(.5+t);
  const x=cx+R*cos(a),y=R*sin(a);
  return at(x+(x0+h*cos(b)-x)*u,y+(h*sin(b)-y)*u,.011+rise);
 };
 const levels=[[0,0],[.09,.009],[.36,.026],[.88,.014],[1,0]];
 for(let i=0;i<28;i++){
  const t=i/28,v=(i+1)/28;
  for(let j=0;j<levels.length-1;j++){
   const a=levels[j],b=levels[j+1];
   const c=[steel,silver,frost,'94b3c9'][j];
   m.quad(moon(t,...a),moon(v,...a),moon(v,...b),moon(t,...b),tint(c,.87+.13*cos(t*11)),STEEL);
  }
 }
 for(const s of both){
  const end=at(x0,s*h,.02);
  pearl(m,end,.006,frost);
  for(let i=0;i<3;i++){
   const p=at([.095,.131,.154][i],s*(.099-i*.035),.014);
   pearl(m,p,.006-i*.0007,i===1?jade:ivory);
  }
 }
 const center=[.039,.002];
 const star=(a,r,b)=>at(center[0]+sin(a)*r,center[1]+cos(a)*r,b);
 for(let i=0;i<8;i++){
  const t=i*PI/4,p=star(t,i%2?.057:.097,.01),q=star(t,.021,.036);
  m.tri(p,star(t-.49,.034,.018),q,silver,METAL);
  m.tri(p,star(t+.49,.034,.018),q,i%2?steel:frost,METAL);
 }
 stone(m,at(...center,.033),.035,.04,.021,'05898b','66f4d0',silver);
 for(let i=-1;i<=1;i++)pearl(m,at(-.108,.048*i,.041),i===0?.009:.006,steel);
}

// The Drowned Bell's rewards retain the blue glass, fractured gilt halo,
// turquoise tears and crossed seals of the original reliquary.
function vesper(m){
 const cyan='57f5ee',ocean='116976',iron='263644',amber='e6a233';
 // The little bell replaces the usual pommel. Its flared lip, hollow
 // underside and clapper all remain within the wrist's ground clearance.
 m.rod([0,-.091,0],[0,.113,0],.021,.02,ink,LEATHER,9);
 for(let i=0;i<8;i++){
  const y=-.086+.022*i;
  m.lathe([0,y,0],[[0,.021],[.005,.023],[.013,.0215]],i%2?lagoon:ink,LEATHER,9,0,0,
   (v,a)=>shift(v,0,.005*sin(a)),false);
 }
 for(const y of [-.084,.089])collar(m,y,.029);
 m.lathe(zero,[[-.139,.034],[-.137,.041],[-.131,.04],[-.127,.034],[-.116,.028],[-.099,.025],[-.094,.019],[-.087,.013]],
   i=>[bronze,gilt,gold,brass,gold,gilt,brass][i],METAL,12,0,.21,null,false);
 m.rod([0,-.129,0],[0,-.114,0],.031,.025,bronze,METAL,12);
 pearl(m,[0,-.14,0],.009,gilt);
 for(const side of both)stone(m,[0,-.112,.028*side],.007,.011,.003,lagoon,jade);

 // The pierced guard is a surviving arc of the queen's halo.
 const polar=(a,r,z=0)=>[sin(a)*r,.201+cos(a)*r,z];
 const ring=(r,z)=>Array.from({length:36},(_,i)=>polar(i*TAU/36,r,z));
 m.join(ring(.062,-.017),ring(.062,.017),brass,METAL);
 m.join(ring(.096,-.012),ring(.096,.012),amber,METAL);
 for(const f of both){
  const R=(r,z)=>ring(r,z*f);
  m.join(R(.062,.017),R(.069,.025),gilt,METAL);
  m.join(R(.069,.025),R(.086,.024),i=>i%3===0?ocean:ink,ENAMEL);
  m.join(R(.086,.024),R(.096,.012),gold,METAL);
  for(let i=0;i<12;i++){
   const a=TAU*i/12;
   const q=polar(a,.078,.026*f);
   if(i%3===0)pearl(m,q,.008,gilt);
   else m.fan([polar(a-.141,.079,.025*f),polar(a,.069,.025*f),polar(a+.141,.079,.025*f),polar(a,.087,.025*f)],
    i%2?gilt:gold,METAL,shift(q,0,0,.006*f));
  }
  for(const s of both){
   const p=(x,y,z=0)=>[x*s,y,z*f];
   const edge=[p(.035,.117),p(.091,.146),p(.166,.25),p(.124,.232),p(.092,.245),p(.051,.203)];
   m.fan(edge,brass,METAL,p(.113,.193,.026));
   wire(m,[edge[0],edge[1],edge[2],edge[3],edge[4]],.005,gilt);
   const jewel=[p(.088,.162,.014),p(.142,.226,.014),p(.11,.208,.023),p(.094,.209,.017)];
   m.fan(jewel,ocean,ENAMEL,p(.112,.195,.026));
   m.tri(p(.087,.162,.018),p(.143,.228,.017),p(.113,.195,.027),jade,GLOW);
   m.tri(p(.083,.218,.019),p(.078,.333,.002),p(.048,.265,.023),amber,METAL);
   m.tri(p(.064,.27,.019),p(.078,.333,.002),p(.083,.218,.019),gilt,METAL);
   pearl(m,p(.114,.193,.028),.005,frost);
  }
  const tear=[[-.023,.18],[-.021,.202],[0,.246],[.021,.202],[.023,.18],[0,.161]].map(([x,y])=>[x,y,0]);
  for(let j=0;j<tear.length;j++){
   m.tri(tear[j],tear[(j+1)%tear.length],[0,.188,.021*f],[jade,cyan,'148ca9','0bb9d6','69f9ef',jade][j],GLOW);
  }
  wire(m,[[0,.138,0],[0,.161,0]],.004,gilt);
  wire(m,[[0,.246,0],[0,.264,0]],.003,gilt);
 }
 // Facets meet on a silver edge. Both sides share the same tip as Mara's
 // original sword, which the motion solver and the trails sample directly.
 const sections=[[.274,.036,.014],[.308,.061,.018],[.365,.044,.017],
  [.473,.041,.016],[.631,.051,.014],[.697,.047,.013],[.776,.023,.009],[.817,.009,.004]];
 const tip=[0,.844,0];
 for(const f of both){
  let row;
  for(const [y,w,d] of sections){
   const next=[[-1,0],[-.759,.665],[-.677,.925],[-.421,1],[-.254,.786],[0,.863],
    [.254,.786],[.421,1],[.677,.925],[.759,.665],[1,0]].map(([x,z])=>[x*w,y,d*z*f]);
   if(row)bevel(m,row,next,[frost,gold,iron,lagoon,ocean,enamel,lagoon,iron,brass,silver],
    [STEEL,METAL,STEEL,ENAMEL,ENAMEL,ENAMEL,ENAMEL,STEEL,METAL,STEEL]);
   row=next;
  }
  for(let i=0;i<row.length-1;i++)m.tri(row[i],row[i+1],tip,i<2?frost:i>7?silver:gold,METAL);
  const p=(x,y,z=.019)=>[x,y,z*f];
  wire(m,[p(0,.288),p(0,.355),p(0,.397),p(0,.44,.017)],.0033,gilt);
  for(const y of [.347,.529,.651]){
   const w=y===.347?.018:.013,h=y===.651?.063:.043;
   const outline=[p(0,y-h),p(-w,y),p(0,y+h),p(w,y),p(0,y-h)];
   wire(m,outline,.0029,gold);
   m.fan(outline.slice(0,4),jade,GLOW,p(0,y,.024));
   wire(m,[p(-w*.54,y,.023),p(0,y+h*.54,.023)],.0024,cyan,GLOW);
  }
  wire(m,[p(0,.389),p(0,.484,.017)],.0032,cyan,GLOW);
  wire(m,[p(0,.575,.016),p(0,.59,.016)],.0032,cyan,GLOW);
  wire(m,[p(0,.709,.014),p(0,.768,.009),p(0,.809,.004)],.0031,cyan,GLOW);
 }
}

function reliquary(m){
 const deep='0b2233',teal='175462',fire='fe5317',coals='901a13';
 const at=(x,y,h=0)=>[x,y,.091-1.09*(x*x+y*y)+h];
 const polar=(a,r,h=0)=>at(sin(a)*r,cos(a)*r,h);
 const ring=(r,h)=>Array.from({length:48},(_,i)=>polar(TAU*i/48,r,h));
 const back=ring(.248,0).map(([x,y])=>[x,y,-.021]);
 m.fan(back,leather,LEATHER,[0,0,-.014]);
 m.join(back,ring(.248,.006),bronze,METAL);
 const bands=[
  [.248,.006,brass],[.244,.016,gilt],[.234,.019,gold],[.228,.015,brass],
  [.222,.003,ink],[.202,.005,gold],[.196,.012,gilt],[.19,.004,deep],
  [.144,0,ink],[.088,0,teal],[.031,0,teal]
 ];
 for(let i=1;i<bands.length;i++){
  const [a,z,c]=bands[i-1],[b,h]=bands[i];
  m.join(ring(a,z),ring(b,h),j=>i===5?[teal,ink,'771819',ink][j%4]:tint(c,.87+.13*cos(j*TAU/8)),i===5||i>=8?ENAMEL:METAL);
 }
 chase(m,ring(.244,.016),ring(.234,.019),bronze);
 m.fan(ring(.031,0),lagoon,ENAMEL,at(0,0,0));
 for(const side of both){
  const p=(x,y,z)=>[x,side*y,z];
  handloop(m,[p(-.086,.092,-.023),p(-.035,.092,-.038),p(.039,.092,-.038),p(.086,.092,-.023)],leather);
  pearl(m,p(.082,.092,-.026),.008,brass);
 }
 for(let i=0;i<24;i++){
  const a=i*TAU/24;
  if(i%3===0){
   const p=polar(a,.214,.018);
   stone(m,p,.014,.017,.012,lagoon,i%2?jade:'82e9ce');
   m.fan([polar(a-.085,.185,.008),polar(a,.148,.014),polar(a+.085,.185,.008)],gold,METAL,polar(a,.177,.019));
  }else{
   const north=polar(a,.223,.009),east=polar(a-.092,.212,.014);
   m.fan([north,east,polar(a,.201,.011),polar(a+.092,.212,.014)],i%2?gold:brass,METAL,polar(a,.211,.018));
   pearl(m,polar(a,.237,.019),.005,gilt);
  }
  const r=i%2?.119:.137;
  if(i<2||i>22||i===12)continue;
  const p=polar(a,r+.008,.017);
  m.tri(p,polar(a-.11,r,.008),polar(a,.18,.009),gilt,METAL);
  m.tri(p,polar(a+.11,r,.008),polar(a,.18,.009),brass,METAL);
 }
 // Seven tongues of flame rise behind the garnet. Their ridges alternate
 // red enamel and luminous amber so the heart reads even in shadow.
 for(let i=-3;i<=3;i++){
  const x=i*.025,y=.132-.011*Math.abs(i)+(i%2?.004:.021);
  const a=at(x-.015,.04,.031),b=at(x+.017,.04,.029);
  const tip=at(x+.016*sin(i+1),y,.042),mid=at(x-.012,.079,.051);
  m.tri(a,b,mid,fire,GLOW);m.tri(a,mid,tip,coals,ENAMEL);
  m.tri(b,mid,tip,i%2?'ff9411':'ffcb31',GLOW);
 }
 const half=[[0,.048],[.022,.069],[.051,.077],[.081,.065],[.099,.039],[.101,.011],[.087,-.023],[.059,-.057],[.035,-.079],[0,-.124]];
 const outline=[...half,...half.slice(1,-1).reverse().map(([x,y])=>[-x,y])];
 const frame=(k,h)=>outline.map(([x,y])=>at(x*k,y*k-.004,h));
 m.join(frame(1.134,.016),frame(1.086,.042),brass,METAL);
 m.join(frame(1.086,.042),frame(.95,.049),gilt,METAL);
 m.join(frame(.95,.049),frame(.83,.051),coals,ENAMEL);
 m.join(frame(.83,.051),frame(.54,.065),i=>[fire,'ff8c18','df3012','fb7717'][i%4],GLOW);
 m.fan(frame(.54,.065),'ffcd44',GLOW,at(0,0,.078));
 m.fan(frame(.35,.079),'fff9b2',GLOW,at(0,0,.086));
 // Two little chains run down the sides to a seal beneath the heart.
 for(const s of both){
  const link=(u,t=0)=>at(s*(.161-.18*u+.016*sin(u*PI)),.098-.242*u,t);
  const chain=Array.from({length:15},(_,j)=>link(j/14,.036));
  wire(m,chain,.004,bronze);
  for(let i=0;i<10;i++){
   const u=(i+.5)/10;
   const loop=Array.from({length:9},(_,j)=>{
    const a=TAU*j/8,x=(i%2?.009:.005)*sin(a);
    return shift(link(u+.069*cos(a),.04),s*.8*x,-.6*x,i%2?.001:.007*sin(a));
   });
   wire(m,loop,.0033,i%2?gilt:gold);
  }
  stone(m,link(0,.036),.013,.017,.011,coals,fire);
 }
 stone(m,at(0,-.143,.047),.023,.029,.015,lagoon,jade);
}

export function wearGear(a,art,{weapon='sword',shield='sun'}={}){
 if(a.id!=='mara')return a;
 if(Object.hasOwn(winterWeapons,weapon)){
  replace(a.sword,m=>{grip(m,weapon==='nightstar'||weapon==='quill');winterWeapons[weapon](m)});
  a.sword.userData.winter=true;
  // As the wrist rolls, a corner of the broad maul can dip below its spike.
  if(weapon==='mallet')a.sword.geometry.userData.wideHead={center:.688,radius:.19};
  // Align the cutting edge with the wrist. The fall solver undoes this
  // turn before setting the broad face down against the ground.
  gripRoll(a.sword,-.9);
 }
 if(Object.hasOwn(winterShields,shield))replace(a.guard,winterShields[shield]);
 if(weapon==='sabre')replace(a.sword,sabre);
 if(weapon==='vesper')replace(a.sword,vesper);
 if(weapon==='sceptre'){
  replace(a.sword,sceptre);
  crystal(a,art);
 }
 // Keep the broad face visible as Mara raises her wrist to cast. Turning
 // the metal about its own axis leaves the grip and point untouched. The
 // fall animation unwinds this angle so the weapon can land on its flat.
 if(weapon==='sabre'||weapon==='sceptre'||weapon==='vesper'){
  // Keep the sceptre's outer sun rays clear of the stone during the fall.
  const roll=weapon==='sabre'?-.94:weapon==='vesper'?-.995:-.9;
  gripRoll(a.sword,roll);
 }
 if(shield==='kite')replace(a.guard,kite);
 if(shield==='mirror')replace(a.guard,mirror);
 if(shield==='reliquary')replace(a.guard,reliquary);
 return a;
}
function gripRoll(mesh,roll){
 mesh.geometry.rotateY(roll);
 mesh.userData.gearRoll=roll;
}
