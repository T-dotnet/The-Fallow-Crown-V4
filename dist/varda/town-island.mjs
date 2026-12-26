// The four thresholds of Candle Arcade. The brass spillwheel and the
// lantern skiffs move separately from the single piece of painted masonry.
import {Forge,rng,shift,zero,sin,cos,PI,WOOD,METAL,GLAZE,GLOW,CLOTH,gold,gilt,brass,ink,ivory} from '../shrine/forge.mjs';
import {local,stamp,strut,cord,lantern,pennon,crag,oak,arch,crown,star} from '../shrine/road-craft.mjs';
import {both,ridge,marine,jade,russet,aperture,sack} from '../shrine/winter-trim.mjs';
import {cypress} from '../shrine/winter-wilds.mjs';
import {archway,shrine,pier,silk,wheel} from './land-craft.mjs';
import {tree,cask} from './land-estuary.mjs';
import {waterWindows,lanternRoof,rosette} from './land-guilds.mjs';
import {fitPanels} from './land-finish.mjs';

const blue='183c57',ruby='93201e',green='11524b';
const chalk=['a8907a','b09c7c','b3a084','cfbc91','c5b187'];
const k={wall:['867165','a18167','b18f73','725858'],stone:chalk,lacquer:blue};
const festival=()=>globalThis.document?.documentElement?.dataset?.edition==='v3';
export const townView={look:[0,2.68,.42],span:17.55,yaw:-.079,pitch:.344};
export const marketView={look:[4.2,2.09,2.49],span:8.78,yaw:-.33,pitch:.266};
export const anchors={workshop:[-4.79,3.79,-3.3],jobs:[4.84,3.82,-3.35],
 tavern:[-4.39,.49,4.93],market:[4.52,.49,4.92]};

function neighbour(m,p,coat,wimple){
 if(festival())return;
 const P=local(p);
 m.lathe(p,[[0,.132],[.038,.127],[.302,.081],[.433,.112],[.463,.061]],
  j=>j===0?gold:coat,CLOTH,7);
 m.oval(P(0,.535),[.085,.108,.087],wimple,CLOTH,7,4);
 m.oval(P(0,.522,.041),[.065,.079,.061],'bf7547',WOOD,5,3);
 for(const s of both)strut(m,P(s*.089,.405),P(s*.067,.304,.084),.048,coat,CLOTH);
 strut(m,P(0,.292,.12),P(0,.394,.12),.024,ivory);
 m.oval(P(0,.41,.12),[.016,.042,.016],'ffb626',GLOW,4,3);
}

// The scalloped valances, paired hinges and star nails are visible even
// from the market counter's closer angle.
function trim(m,side,colour){
 const x=-1.123*side;
 for(let i=-3;i<=3;i++){
  const h=1.004+Math.sqrt(.382**2-(i*.108)**2);
  m.box([x+i*.108,.052+h/2,1.193],[.099,h,.027],oak[(i+3)%oak.length],WOOD);
 }
 m.ring([x,1.025,1.225],.326,.361,gilt,METAL,16,'xy',0,PI);
 for(const s of both){
  strut(m,[x+.366*s,.092,1.22],[x+.366*s,1.046,1.22],.018,gold);
  for(const y of [.29,.815])m.box([x+.239*s,y,1.218],[.292,.064,.023],brass,METAL);
  star(m,[x+.104*s,.516,1.249],.087,gilt,8);
 }
 lantern(m,[x,1.379,1.347],.72,true,colour);
 for(let i=0;i<9;i++){
  const v=local([.508*side+(i-4)*.257,1.45,2.651]);
  const a=v(-.128),b=v(.128),c=v(.102,-.135),d=v(0,-.219),e=v(-.102,-.135);
  m.quad(a,b,c,e,i%2?colour:ink,CLOTH);
  m.tri(c,d,e,i%2?colour:ink,CLOTH);
  strut(m,c,d,.011,gold,METAL,3);strut(m,d,e,.011,gold,METAL,3);
  star(m,v(0,-.095,.011),.061,gilt,4);
 }
}

function stalls(m,r,side){
 const inn=side<0,colour=inn?ruby:green,tiles=inn?russet:jade;
 const P=local([side*4.39,.79,2.18],-side*.118);
 stamp(m,P(),-side*.118,1,t=>{
  t.box([0,1,0],[3.84,2,2.34],r.pick(chalk));
  for(const [y,w,h,d,c,mat] of [[.13,3.92,.25,2.46,colour,GLAZE],[1.95,4.1,.208,2.53,colour,GLAZE],[2.05,4.19,.042,2.64,gilt,METAL]]){
   t.box([0,y,0],[w,h,d],c,mat);
  }
  ridge(t,r,[0,2.059,0],4.38,2.78,.956,tiles,false);
  for(const s of both){
   stamp(t,[s*1.93,0,0],s*PI/2,1,wall=>waterWindows(wall,[0,.35,0],3,2,1.252,colour));
   t.box([1.749*s,1,1.18],[.13,1.94,.14],brass,METAL);
   t.box([1.749*s,1,1.256],[.059,1.94,.031],gilt,METAL);
  }
  waterWindows(t,[.51*side,.31,1.183],4,2.214,1.449,colour);
  aperture(t,r,[-1.123*side,.039,1.181],.79,1.411,'d57534');
  silk(t,r,[.508*side,1.731,1.289],2.331,1.31,.268,colour,inn?'d13b1d':'168579');
  trim(t,side,colour);
  for(const dx of both){
   const x=.508*side+dx*1.105;
   strut(t,[x,0,2.523],[x,1.526,2.523],.037,brass);
   lantern(t,[x,1.071,2.518],.5,true,colour);
  }
  if(inn){
   t.box([-1.35,2.797,-.441],[.484,1.695,.449],r.pick(k.wall));
   for(const y of [3.56,3.698])t.box([-1.35,y,-.441],[.612,.079,.582],gold,METAL);
   cask(t,r,[-1.11,0,2.047],.308);
   cask(t,r,[-.49,0,2.123],.241,true);
   sack(t,r,[-.83,.006,2.356],.234);
   sack(t,r,[-1.376,.015,2.362],.19);
  }else{
   lanternRoof(t,[.947,2.746,0],.828,tiles);
   t.box([.505,.244,2.066],[1.829,.488,.588],r.pick(oak),WOOD);
   silk(t,r,[.505,.505,2.282],1.831,.106,.29,green,'16776d');
   for(let i=0;i<7;i++){
    const x=i*.247-.23,h=r(.164,.318),c=r.pick([blue,ruby,'e9bd5c','0f7d7d']);
    t.lathe([x,.488,2.044],[[0,.066],[.103,.109],[h,.075],[h+.019,.031],[h+.131,.038],[h+.166,.042]],
     j=>j===2||j===4?gilt:c,GLAZE,8);
   }
  }
  rosette(t,[-1.127*side,1.933,1.31],.289,colour);
  neighbour(t,[-1.164*side,.004,2.008],inn?green:ruby,blue);
 });
}

function hill(m,r,s){
 const P=local([s*4.612,1.53,-3.19]);
 pier(m,r,k,P(0,-1.53),5.431,5.26,1.53);
 for(const a of both){
  cypress(m,r,P(a*2.165,0,-.592),r(2.09,4.162));
  cypress(m,r,P(a*2.37,0,-1.739),r(2.936,4.265));
 }
 if(s<0){
  m.box(P(0,1,0),[3.78,2,2.631],r.pick(chalk));
  waterWindows(m,P(0,.29,1.323),6,3.633,1.398,ruby);
  ridge(m,r,P(0,1.986),4.19,3.083,.945,russet,false);
  pennon(m,r,P(.681,2.836),1.169,.23,ruby);
  // Three russet hides curving under the artisan's drying line.
  for(const a of both)strut(m,P(1.315*a,0,2.14),P(1.315*a,1.668,2.14),.049,brass);
  cord(m,P(-1.315,1.6,2.14),P(1.315,1.6,2.14),.025,.108);
  for(let i=-1;i<=1;i++){
   const y=1.502+.046*i*i;
   const rows=[[.319,0],[.186,.253],[.261,.525],[.33,.714],[.164,.834]];
   const pt=(j,a)=>P(.784*i+a*rows[j][0],y-rows[j][1],2.14+.118*sin(j*1.31));
   for(let j=0;j<4;j++)m.quad(pt(j,-1),pt(j+1,-1),pt(j+1,1),pt(j,1),i?'b5652f':'efb36e',CLOTH);
  }
 }else{
  for(const a of both)shrine(m,r,k,P(a*1.311,0,.114),.806,jade,false);
  shrine(m,r,k,P(0,0,.409),1.378,marine,false);
  // The Vestry bears the royal seal. The chapel across the water alone
  // carries the mosaic of the crowned saint.
  const seal=P(0,1.133,1.384);
  m.rod(shift(seal,0,0,-.09),seal,.585,.571,blue,GLAZE,20);
  m.ring(shift(seal,0,0,.004),.508,.565,gilt,METAL,20,'xy');
  crown(m,shift(seal,0,-.262,.018),.851,gold);
  for(const a of [-1,0,1])star(m,shift(seal,a*.184,-.146,.027),.042,ruby,4);
 }
}

function arcade(m,r,model){
 pier(m,r,k,[0,0,-4.197],3.917,3.247,1.53);
 shrine(m,r,k,[0,1.53,-4.544],1.497,jade);
 for(const s of both){
  const x=s*4.39;
  hill(m,r,s);
  pier(m,r,k,[x,0,2.333],5.853,5.798,.79);
  stalls(m,r,s);
  // A continuous gilt string course and enamel diamonds along the quay,
  // with matching mosaic bands under the merchants' feet.
  m.box([x,.647,5.192],[5.791,.111,.048],s<0?ruby:green,GLAZE);
  for(const y of [.581,.71])m.box([x,y,5.219],[5.778,.021,.032],gilt,METAL);
  for(const z of [4.964,5.09])m.box([x,.794,z],[5.695,.012,.027],brass,METAL);
  for(let i=-3;i<3;i++){
   const dx=x+(i+.5)*.855;
   m.box([dx,.793,5.025],[.778,.009,.074],s<0?ruby:green,GLAZE);
   for(const j of [-1,0,1])star(m,[dx+.165*j,.644,5.223],j?.039:.068,gilt,4);
  }
  for(const side of both){
   const dx=x+side*2.683;
   m.box([dx,.795,3.132],[.111,.015,3.641],s<0?ruby:green,GLAZE);
   for(const a of both)m.box([dx+a*.072,.795,3.132],[.022,.015,3.641],gold,METAL);
   for(let j=0;j<9;j++)star(m,[dx,.805,1.514+j*.402],.062,gilt,4,'xz');
  }
  const booth=x+s*2.143;
  m.box([booth,.967,3.805],[.624,.358,.573],oak[2],WOOD);
  for(let i=0;i<3;i++){
   const p=[booth,1.192+i*.139,3.805+.027*i];
   m.box(p,[.535,.136,.449],i===1?ivory:s>0?blue:ruby,CLOTH);
   for(const a of both)m.box(shift(p,a*.141,0,0),[.033,.142,.46],gold,METAL);
  }
  neighbour(m,[booth,.8,4.51],s<0?blue:green,s<0?ivory:ruby);
  for(let j=0;j<7;j++)m.box([x,1.467-j*.105,-.532+.207*j],[4.94,.147,.216],r.pick(chalk));
  for(let i=-3;i<=3;i++){
   const q=[x+i*.855,.523,5.218];
   m.rod(shift(q,0,-.656),shift(q,0,.313),.09,.104,r.pick(oak),WOOD,7);
   m.rod(shift(q,0,.276),shift(q,0,.325),.116,.117,gilt,METAL,7);
   if(Math.abs(i)===3)lantern(m,shift(q,0,.325),.717,true,blue);
  }
  tree(m,r,[s*7,.806,.899],.847,s>0);
  neighbour(m,[s*2.147,.8,3.869],ruby,ivory);
 }
 // The upper crossing is a genuine opening. A court barge can pass
 // underneath the gilt archivolt without crossing either of the steps.
 for(const z of [-1.917,-.615])archway(m,r,k,[0,-.105,z],1.413,1.776,.36);
 m.box([0,1.896,-1.266],[4.193,.121,1.707],r.pick(chalk));
 m.box([0,1.969,-1.266],[4.19,.036,1.714],gilt,METAL);
 for(const s of both){
  for(let j=0;j<4;j++)m.box([s*(1.963+j*.151),1.871-.11*j,-1.245],[.162,.211,1.639],r.pick(chalk));
  lanternRoof(m,[s*1.598,1.979,-.866],.756,marine);
  neighbour(m,[s*.583,1.995,-1.191],s<0?green:ruby,s<0?ivory:blue);
 }
 const a=[-1.601,3.239,-.798],b=[1.601,3.239,-.798];
 cord(m,a,b,.022,.427);
 for(let i=-2;i<=2;i++)lantern(m,[.544*i,2.562+.052*i*i,-.799],.421,true,i%2?ruby:green);
 rosette(m,[0,1.864,-.391],.233,ruby);
 // A backdrop of copper roofs and black cypresses runs out to the edges,
 // including the extra space visible on wide phones and at minimum zoom.
 if(model)return;
 for(const s of both)for(let i=0;i<7;i++){
  const x=s*(8.808+i*2.622),z=-5.298+1.851*sin(i*.902),h=r(.812,2.059);
  crag(m,r,[x,h*.485,z],4.397,5.553,h,'655553');
  cypress(m,r,[x-.408,h*.458,z],r(1.851,4.384));
  if(i%2===0)shrine(m,r,k,[x+.418,h*.443,z+.593],.81,r.pick([jade,russet]),false);
 }
}

function skiff(m){
 m.lathe(zero,[[-.131,.181,.65],[.037,.312,.97],[.211,.378,1.181],[.268,.38,1.191],
  [.289,.348,1.148],[.107,.303,.979],[.097,.007,.051]],j=>[ink,ruby,gold,brass,oak[2],oak[1]][j],WOOD,12);
 for(const s of both){
  strut(m,[0,.146,s*.798],[0,.862,s*.798],.032,brass);
  lantern(m,[0,.687,s*.798],.425,true,green);
  m.rod([0,.715,s*.798],[0,.903,s*.798],.069,0,gilt,METAL,6);
 }
 neighbour(m,[0,.111,0],blue,ivory);
 if(!festival())strut(m,[-.541,.029,-.681],[.093,.645,.24],.026,oak[3],WOOD);
}

// Look past the merchants and the waterway continues. The old mint's
// aqueduct marks the northern horizon. Barges enter past a lamplit
// bridge in the foreground, particularly visible on phones.
function approaches(m,r,model){
 for(const back of model?[true]:[true,false]){
  const p=local([0,0,back?-11.23:15.61]);
  const y=back?2.73:2.16,arches=model?8:3,foot=model?1.03:0;
  for(let i=-arches;i<=arches;i++){
   const x=i*3.08;
   arch(m,r,p(x,y-1.59,.618),1.36,1.606,0,PI,1.227,chalk,0,13);
   m.ring(p(x,y-1.59,.629),1.413,1.465,gold,METAL,18,'xy',0,PI);
   for(let j=0;j<12;j++){
    const a=(j-6)*PI/12,b=a+PI/12;
    const q=t=>p(x+sin(t)*1.562,y-1.59+cos(t)*1.562,.611);
    m.quad(q(a),q(b),p(x+sin(b)*1.562,y,.611),p(x+sin(a)*1.562,y,.611),k.stone[j%k.stone.length]);
   }
   m.box(p(x,y+.041,0),[3.072,.129,1.335],r.pick(chalk));
   for(const s of both)m.box(p(x,y+.164,s*.624),[3.08,.123,.122],r.pick(k.wall));
   if(i<arches)for(const s of both){
    const q=x+1.54;
    m.box(p(q,y/2-.1-foot/2,s*.352),[.348,y+.25+foot,.705],r.pick(k.wall));
    m.box(p(q,y+.199,s*.623),[.419,.357,.363],r.pick(chalk));
    if(!back&&i>-3&&i<2&&s<0)lantern(m,p(q,y+.365,s*.623),.84,true,ruby);
   }
  }
 }
 for(let i=-4;i<=4;i++){
  const x=i*2.659,y=r(1.134,2.715),h=r(1.18,2.955),z=-14.967+r(-1.126,.575);
  crag(m,r,[x,y,z],4.28,5.149,y+.211,r.pick(k.wall));
  m.box([x,y+.39*h,z],[2.549,1.22*h,1.957],r.pick(k.stone));
  waterWindows(m,[x,y+h-.977,z+.989],4,2.239,.706,blue);
  ridge(m,r,[x,y+h,z],2.781,2.237,.86,r.pick([jade,russet,russet,marine]),false);
  if(i%2===0)lanternRoof(m,[x,y+h+.449,z],.841,marine);
  else cypress(m,r,[x+.871,y,z+1.33],h+1.557);
 }
 if(model)return;
 for(const s of both){
  const P=local([s*6.798,0,13.404]);
  pier(m,r,k,P(),4.426,3.119,.719);
  for(let i=0;i<8;i++){
   const x=i*.491-1.766;
   m.box(P(x,.784,0),[.472,.146,3.111],r.pick(oak),WOOD);
  }
  for(const x of both)lantern(m,P(x*1.629,.859,-.824),.746,true,green);
  for(let i=0;i<3;i++)cask(m,r,P(i*.568-.55,.86,.016),.257);
  neighbour(m,P(-s*.829,.86,-.707),s<0?blue:ruby,ivory);
 }
}

export function buildTown(art,model=false){
 const r=rng(525032),m=new Forge();
 arcade(m,r,model);
 approaches(m,r,model);
 const stone=m.bake(art.solids,art.paint);
 stone.name='Candle Arcade';
 fitPanels(stone,art.paint);
 const metal=new Forge();
 wheel(metal,zero,.762,12);
 const gear=metal.bake(art.actors,art.paint,[-1.419,1.068,-.266]);
 gear.name='Gilders’ wheel';
 const skiffs=[new Forge(),new Forge()].map((batch,i)=>{
  skiff(batch);
  const mesh=batch.bake(art.actors,art.paint);
  mesh.name='Votive ferry '+(i+1);
  return mesh;
 });
 function tick(t){
  gear.rotation.z=-.178*t;
  for(let i=0;i<2;i++){
   const boat=skiffs[i],a=t*.126+i*PI;
   boat.position.set(i?8.412+.181*sin(a):.253+.267*sin(a),.044+.032*sin(1.418*t+i),
    i?3.71+3.628*cos(a):3.21+3.17*cos(a));
   boat.rotation.y=.173*sin(a)+.059;
   boat.rotation.z=.056*sin(t*1.203+i);
  }
 }
 return festival()?{anchors,tick,skiffs,...(model?{model}:null)}:{anchors,tick};
}
