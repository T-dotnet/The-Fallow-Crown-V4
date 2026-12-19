// The masons' telephone. A continuous hollow bore runs from the shaft
// through the elbow into the flared mouth. The chain is fastened inside.
import * as T from './vendor/three.module.min.js';
import {group,TAU,PI,sin,cos,max,rng,shift,add,clamp,smooth,tint,brass,gold,gilt,METAL,GLOW,WOOD,zero,
 spin} from './forge.mjs';
import {local,slab,strut,cord} from './road-craft.mjs';
import {sides,forge,CHALK,ENAMEL,copper,umber,teal,radial,disc,star,jewel,stud,halo} from './foreshore-quarry-craft.mjs';
import {answer} from './foreshore-quarry-answer.mjs';
import {rail,bluff,lantern,trestle} from './foreshore-quarry-walk.mjs';

const iron='473638',timber='643c24',oak='8f5b39',bronze='945223',patina='23595a';
const R=.971;
const angle=-.489;
const foot=[-9.945,3.636,2.411];
const bore=local(foot,angle);
const end=4.166;
const bell=bore(end,R,0);
export const shieldPoint=shift(bell,.211,-2.015,.123);
const support=shift(shieldPoint,0,2.015);
const gongRadius=.637;
const spoke=(x,r,t)=>bore(x,R+cos(t)*r,sin(t)*r);
const n=32;
const circle=fn=>Array.from({length:n},(_,i)=>fn(i*TAU/n));

function horn(m){
 const r=rng(27807);
 function cross(a,r){
  return circle(t=>bore(R-(R+r*cos(t))*cos(a),(R+r*cos(t))*sin(a),r*sin(t)));
 }
 const stem=(y,r)=>circle(t=>bore(-cos(t)*r,y,sin(t)*r));
 const row=(x,r)=>circle(t=>spoke(x,r,t));
 const join=(a,b,c,mat=METAL)=>m.join(a,b,c,mat);
 // Upright and cast reinforcing hoops.
 join(stem(-2.187,.492),stem(0,.492),patina,ENAMEL);
 for(const y of [-1.815,-1.621,-1.219,-.453,-.381,-.154]){
  const skin=[stem(y,.486),stem(y+.021,.538),stem(y+.091,.542),stem(y+.104,.492)];
  for(let i=1;i<4;i++)join(skin[i-1],skin[i],i===2?gold:brass);
 }
 for(let i=0;i<16;i++){
  const a=i*PI/8;
  const p=(u,y)=>bore(-cos(a+u)*.5,y,sin(a+u)*.5);
  m.quad(p(-.137,-.773),p(0,-1.066),p(.137,-.773),p(0,-.483),gold,METAL);
 }
 for(let j=0;j<13;j++){
  const t=j/13,u=(j+1)/13;
  join(cross(t*PI*.5,.492-.062*t),cross(u*PI*.5,.492-.062*u),i=>i%4?'235751':patina,ENAMEL);
 }
 for(const a of [.04,.317,.827,1.494]){
  const w=.498-.061*a/1.571;
  join(cross(a,w),cross(a+.009,w+.032),gilt);
  join(cross(a+.009,w+.032),cross(a+.06,w+.032),gold);
  join(cross(a+.06,w+.032),cross(a+.069,w),brass);
 }
 for(let i=0;i<13;i++){
  const t=i*TAU/13;
  const p=(a,h)=>{const u=t+h,w=.506-.062*a/1.572;
   return bore(R-(R+w*cos(u))*cos(a),(R+w*cos(u))*sin(a),w*sin(u))};
  const v=Array.from({length:8},(_,j)=>p(.068+j*.199,.103*sin(j*1.773)));
  m.tube(v,.021,gold,METAL,5);
  for(const a of [.19,.76,1.106])for(const s of sides){
   const f=p(a,-.017*s),q=p(a+.124,.184*s);
   m.tri(f,p(a+.052,.158*s),q,gilt,METAL);
  }
 }
 const trumpet=[[R,.43],[1.121,.424],[1.217,.4],[1.441,.381],[1.88,.333],
  [2.216,.314],[2.617,.323],[2.826,.361],[3.173,.466],[3.51,.644],[3.788,.857],[3.982,1.013],[end,1.061]];
 for(let i=1;i<trumpet.length;i++){
  const a=trumpet[i-1],b=trumpet[i];
  join(row(...a),row(...b),i>=8&&i<12?patina:i===3?patina:bronze,i>=8&&i<12?ENAMEL:METAL);
  const c=tint(umber,.138+.708*i/trumpet.length);
  join(row(a[0],a[1]-.072),row(b[0],b[1]-.072),j=>tint(c,r(.69,1.208)));
 }
 for(const [x,w,k] of [[1.14,.434,.091],[1.384,.416,.105],[1.871,.347,.038],[2.126,.336,.123],
  [2.451,.337,.036],[2.581,.358,.133],[3.154,.487,.049],[3.475,.677,.044],[3.854,.961,.086],[4.023,1.066,.12]]){
  join(row(x,w-.067),row(x+.014,w+.023),gilt);
  join(row(x+.014,w+.023),row(x+k,w+.041),gold);
  join(row(x+k,w+.041),row(x+k+.032,w-.032),brass);
 }
 for(let i=0;i<16;i++){
  const a=i*TAU/16;
  const v=(j,dt=0)=>spoke(trumpet[j][0],trumpet[j][1]+.014,a+dt);
  const stem=[v(7),v(8),v(9),v(10),v(11)];
  m.tube(stem,.017,gold,METAL,4);
  for(const sign of sides){
   m.quad(v(9),v(10,sign*.166),v(9,.126*sign),v(8),i%2?gold:gilt,METAL);
   m.tube([v(7),v(8,.143*sign),v(9,.166*sign)],.011,gold,METAL,4);
  }
  m.rod(spoke(4.052,1.063,a),spoke(4.052,1.135,a),.031,.02,gilt,METAL,5);
  strut(m,spoke(3.772,.763,a),spoke(4.163,.976,a),.012,copper,METAL,4);
 }
 join(row(end,1.063),row(end+.03,1.051),gilt);
 join(row(end+.03,1.051),row(end+.03,1.002),gold);
 join(row(end+.03,1.002),row(end,.985),brass);
 strut(m,spoke(end,.915,0),support,.025,gold,METAL,7);
 strut(m,spoke(end+.007,.943,0),spoke(end+.007,1.138,0),.038,gold,METAL,6);
 m.oval(support,[.055,.084,.043],brass,METAL,8,4);
}
function shield(m){
 const p=[0,-2.015,0];
 // Bronze rim, sun device and the ferry's beaten metal straps.
 disc(m,p,gongRadius,.105,'975221',METAL,32);
 halo(m,shift(p,0,0,.057),gongRadius-.086,gongRadius,.14,gold,36);
 halo(m,shift(p,0,0,.048),gongRadius-.143,gongRadius-.114,.072,brass,36);
 disc(m,shift(p,0,0,.048),.466,.085,'72503a',METAL,28);
 star(m,shift(p,0,0,.111),.46,gilt,gold,16);
 for(let i=0;i<12;i++){
  const a=TAU*i/12;
  stud(m,radial(p,a,.587,.063),.025,copper);
  jewel(m,radial(p,a,.502,.041),.016,.031,gilt);
 }
 disc(m,shift(p,0,0,.179),.169,.118,brass,METAL,20);
 m.oval(shift(p,0,0,.159),[.14,.14,.133],gold,METAL,14,7);
 // The long links run through the aperture, in alternating planes.
 for(let i=0;i<11;i++){
  const y=-.074-.127*i;
  const path=Array.from({length:13},(_,j)=>[0,y,0].map((v,k)=>
   v+[.054*sin(TAU*j/12)*cos(.371+PI*.5*i),.093*cos(TAU*j/12),.054*sin(TAU*j/12)*sin(.371+PI*.5*i)][k]));
  m.tube(path,.016,i%2?gold:copper,METAL,5);
 }
}
function dock(m,r){
 const v=local(foot,angle);
 // Timber truss below the elbow and a landing for the two men. Leave the
 // southern edge open for Mara, who is standing on the adjoining C8.
 for(const x of [-.657,.687]){
  for(const z of [-.723,.739]){
   strut(m,v(x,-2.496,z),v(x,.961,z),.11,oak,WOOD,4);
   m.box(v(x,.813,z),[.187,.41,.193],iron,METAL);
   for(const y of [-.276,-.113,.692,.878])m.box(v(x,y,z),[.182,.062,.197],bronze,METAL);
  }
  strut(m,v(x,.928,-.73),v(x,.928,.738),.148,timber,WOOD,4);
 }
 for(const s of sides){
  strut(m,v(-.671,.562,s*.733),v(1.397,.562,s*.733),.112,timber,WOOD,4);
  strut(m,v(-.653,.922,s*.733),v(.683,.922,s*.733),.084,oak,WOOD,4);
  strut(m,v(-.391,-1.69,s*.711),v(1.33,.524,s*.711),.094,oak,WOOD,4);
 }
 for(const x of [-.472,.473]){
  const p=v(x,-1.688,0);
  bluff(m,r,p,1.3,1.6,2.458);
 }
 const top=shieldPoint[1]-.791;
 const ledge=[shieldPoint[0]-.597,top,shieldPoint[2]-.526];
 bluff(m,r,shift(ledge,0,-.116),3.978,1.491,2.369,11);
 slab(m,r,ledge,3.811,1.527,.172,'c3b4a1',0,.054);
 rail(m,r,shift(ledge,-1.849,0,-.644),shift(ledge,1.83,0,-.644),.272,7);
 for(let i=0;i<5;i++){
  const p=shift(ledge,-1.525+i*.719,-.094,.659);
  bluff(m,r,p,.89,.372,2.364,7);
 }
 for(const s of sides){
  const pt=shift(foot,.394*s,-1.567,-.112);
  slab(m,r,pt,.996,1.661,.229,'c6b7a5',0,.094,CHALK);
 }
 trestle(m,r,shift(ledge,-1.756,0,.026),[-9.722,1.821,3.817],.798);
 lantern(m,shift(ledge,-1.773,0,.641),.511);
}
function relay(m){
 // Ivo splices the wire to the last free hook. The hub, cheeks, lugs
 // and release lever can all be seen from the reverse orbit.
 disc(m,zero,.53,.291,brass,METAL,32);
 disc(m,[0,0,.062],.441,.122,teal,ENAMEL,24);
 halo(m,[0,0,.096],.451,.519,.136,gold,36);
 for(let i=0;i<12;i++){
  const a=TAU*i/12;
  const q=(t,r,z=.133)=>radial(zero,a+t,r,z);
  m.panel([q(-.138,.513),q(-.08,.621),q(.092,.621),q(.133,.51)],bronze,METAL,.279,brass);
  stud(m,q(0,.485),.029,gilt);
  if(i%2!==0)continue;
  m.panel([q(-.257,.16),q(-.107,.419),q(.116,.419),q(.22,.16)],gold,METAL,.057);
 }
 disc(m,[0,0,.188],.227,.19,umber,METAL,12);
 star(m,[0,0,.201],.216,gilt,gold,8);
 m.oval([0,0,.252],[.072,.072,.054],'8bfafe',GLOW,10,5);
 const hook=[[.182,.364,.152],[.182,.713,.152],[.116,.847,.162],[-.086,.86,.162],[-.18,.71,.177]];
 m.tube(hook,.049,gold,METAL,7,true);
 m.oval(hook.at(-1),[.064,.061,.066],gilt,METAL,8,4);
}
function frame(m){
 const r=rng(47692);
 const p=[3.161,1.694,-.691];
 const v=local(p,.764);
 bluff(m,r,[p[0],p[1]-.198,p[2]],1.107,1.016,p[1]+.467,8);
 slab(m,r,p,1.017,.979,.214,'c8b7a1',0,.037,CHALK);
 for(const s of sides){
  strut(m,v(s*.331,.017,-.089),v(s*.268,.461,-.133),.099,oak,WOOD,4);
  strut(m,v(s*.237,.027,.311),v(s*.261,.396,-.162),.056,timber,WOOD,4);
 }
 strut(m,v(-.397,.305,-.127),v(.396,.305,-.127),.118,timber,WOOD,4);
}
function guide(m,position){
 // From the hook onto the rear rail of the trestle, through the eyelets
 // on the cutting scaffold, then round the bend to the voice tube.
 const path=[[3.286,2.184,-.667],[2.538,2.648,-1.571],[2.517,2.671,-2.372],
  [1.32,2.661,-2.391],[.48,2.761,-2.421],[-.533,2.784,-2.421],
  [-1.661,2.793,-2.421],[-2.473,2.774,-2.421],[-3.362,2.831,-2.373],
  position([-2.579,3.376,3.124]),position([-3.319,3.139,3.245]),
  position([-4.436,2.627,3.409]),position([-5.528,2.694,3.438]),
  position(spoke(3.414,.587,2.93))];
 const totals=[];
 for(let i=1;i<path.length;i++){
  const p=path[i];
  cord(m,path[i-1],p,.022,.111,gilt,METAL);
  if(i<path.length-1){
   strut(m,shift(p,0,-.478),p,.029,brass,METAL,5);
   m.oval(p,[.052,.049,.048],gilt,METAL,7,3);
  }
  totals.push(m.tags.length);
 }
 return totals;
}
// Short, separately tumbling flecks from the nick in the rim. Their
// trajectories are sampled directly so scrubbing the shot is reversible.
function strike(parent,p,yaw){
 const r=rng(43911);
 const flashes=Array.from({length:31},(_,i)=>{
  const a=TAU*(i+r(.017,.954))/31;
  return {x:sin(a),y:cos(a),z:r(.046,.313),length:r(.231,.873),life:r(.119,.238),w:r(.007,.026)};
 });
 const g=new T.BufferGeometry();
 const points=new T.BufferAttribute(new Float32Array(flashes.length*18),3);
 g.setAttribute('position',points.setUsage(T.DynamicDrawUsage));
 const material=new T.MeshBasicMaterial({side:T.DoubleSide,color:0xffc15c,
  transparent:true,blending:T.AdditiveBlending,depthWrite:false,forceSinglePass:true});
 const mesh=new T.Mesh(g,material);
 mesh.name='Petar · first note';mesh.visible=false;
 mesh.frustumCulled=false;mesh.renderOrder=13;mesh.position.set(...p);mesh.rotation.y=yaw;
 parent.add(mesh);
 return age=>{
  mesh.visible=age>=0&&age<.238;if(!mesh.visible)return;
  material.opacity=1-smooth(.027,.238,age);
  let i=0;
  for(const f of flashes){
   const t=clamp(age/f.life),d=(.028+.972*t*(1.669-.669*t))*f.length;
   const h=(1-t)*(.03+.17*f.length),w=f.w*(1-t*t);
   const v=(a,b)=>points.setXYZ(i++,-gongRadius+f.x*a+f.y*b,f.y*a-f.x*b-.149*t*t,.186+f.z*t);
   v(d-h,0);v(d,w);v(d+.674*h,0);v(d-h,0);v(d,-w);v(d+.674*h,0);
  }
  points.needsUpdate=true;
 };
}
export function instruments(art,parent,paint){
 const stand=group(parent);
 const r=rng(1831);
 forge(stand,paint,'The masons’ tube',horn);
 forge(stand,paint,'The answering platform',m=>dock(m,r));
 const chain=forge(stand,paint,'Little Hen · bronze rim',shield,support);
 const party=answer(art,stand,shieldPoint,paint);
 const position=p=>add(parent.position.toArray(),spin(p,parent.rotation.y));
 let spans;
 const wire=forge(art.solids,paint,'Ivo · return wire',m=>{spans=guide(m,position)});
 forge(art.solids,paint,'Splice · ash and iron',frame);
 const handle=forge(art.solids,paint,'Lantern Gate · last hook',relay,[3.161,2.048,-.691]);
 const mic=group(art.hidden);
 const waves=Array.from({length:4},(_,i)=>{
  const geometry=new T.RingGeometry(.963,1,72);
  const material=new T.MeshBasicMaterial({side:T.DoubleSide,color:i%2?0x9dffff:0xffe083,
   transparent:true,blending:T.AdditiveBlending,depthWrite:false,forceSinglePass:true});
  const mesh=new T.Mesh(geometry,material);
  mesh.renderOrder=12;mesh.visible=false;
  mic.add(mesh);return mesh;
 });
 const centre=position(shieldPoint);
 const sparks=strike(mic,centre,parent.rotation.y);
 function tick(time,view,reduce,state){
  const t=state.progress||0,act=state.action;
  const attached=state.done?.includes('L4');
  const join=act==='interact'&&state.targets?.includes('L4');
  const finish=act==='win'||act==='interact'&&state.targets?.includes('C8');
  party.tick(time,reduce,finish,t);
  const s=join?smooth(.203,.613,t):Number(Boolean(attached));
  wire.visible=stand.visible&&s>.04;
  wire.geometry.setDrawRange(0,spans[Math.round(s*(spans.length-1))]);
  handle.rotation.set(-1.272,.762,-1.168-s*1.847,'YXZ');
  const age=max(0,t-.462),k=finish&&!reduce?sin(age*PI*1.836)*Math.exp(-2.28*age):0;
  chain.rotation.z=(reduce||finish?0:.012*sin(time*1.622))+.227*k*sin(22*age);
  chain.rotation.y=.126+.079*k;
  sparks(stand.visible&&finish&&!reduce?t-.458:-1);
  for(const [i,w] of waves.entries()){
   const x=(t-.462-i*.049)/.371;
   w.visible=stand.visible&&finish&&!reduce&&x>0&&x<1;
   if(w.visible){
    w.position.set(...centre);w.rotation.y=parent.rotation.y+.136;
    w.scale.setScalar(.576+3.99*x);
    w.material.opacity=.829*(1-x);
   }
  }
  art.u?.flame?.value.set(...position(shift(bell,.477,-1.487,.776)));
  if(art.u?.beacon)art.u.beacon.value=stand.visible?.41+.421*k:0;
 }
 return {tick,chain,stand,centre,party};
}
