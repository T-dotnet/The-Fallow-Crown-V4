import {Vector3,Quaternion,Euler} from '../../../../shrine/vendor/three.module.min.js';
import {PI,TAU,sin,cos,zero,front,add,sub,mul,lerp,shift,arc,unit,dot,hypot,clamp,smooth,FUR,
 METAL,HORN,ENAMEL,GLOW} from '../../../../shrine/forge.mjs';
import {piece,path,jewel,blade,ridge,rivet,chain,halo,brass,gold,leaf,bone,lapis,turquoise,sun} from '../../../../v3/heroic/kamen-craft.mjs';
import {night,black,coal,iron,flint,slate,burgundy,cinnabar,blue,loft,sickle,tress as plume} from './hunger-craft.mjs';
import {turned,sweep,curve,mottle} from '../command/spirit-sculpt.mjs';

const upper=2.013,lower=2.218,sunY=new Vector3(0,1,0);
function span(mesh,a,b,length){
 const direction=new Vector3(...sub(b,a));
 mesh.position.set(...a);
 mesh.scale.y=direction.length()/length;
 mesh.quaternion.setFromUnitVectors(sunY,direction.normalize());
}
const attitude=(x,y,z)=>new Quaternion().setFromEuler(new Euler(x,y,z,'YXZ'));

// Dark fleece streaked along the limb.
const fleece=(u,a)=>{
 const streak=mottle(a*4.5,u*5,1.7);
 return streak>.66?iron:streak>.42?coal:streak>.24?black:night;
};
function thigh(m){
 turned(m,[[-.33,.327,.327],[.013,.557,.557],[.64,.728,.728],[1.129,.599,.599],[1.709,.461,.461],[2.109,.319,.319]],
  fleece,FUR,{seg:16,n:18});
 for(let i=0;i<14;i++){
  const a=i*PI/7;
  const p=(u,r,y)=>arc(zero,a+u,r,y);
  plume(m,p(0,.334,-.014),p(.167,.843,.98+.389*cos(i*2.356)),.211,.153,i%2?coal:black,
   i%2?slate:flint,.037,[sin(a),0,cos(a)]);
  plume(m,p(0,.392,.491),p(.103,.751,1.732+.237*cos(i*2.318)),.169,.151,iron,
   i%2?flint:slate,.041,[sin(a),0,cos(a)]);
 }
 m.lathe(zero,[[1.32,.623],[1.379,.674],[1.599,.593],[1.662,.517]],j=>[gold,lapis,leaf][j],METAL,12);
 for(let i=0;i<12;i++){
  const a=i*PI/6;
  m.rod(arc(zero,a,.603,1.472),arc(zero,a,.718,1.472),.084,0,leaf,METAL,5);
 }
}

function foreleg(m){
 turned(m,[[-.273,.236,.236],[-.086,.468,.468],[.276,.562,.562],[.843,.419,.419],[1.267,.484,.484],
  [1.98,.389,.389],[2.408,.32,.32]],fleece,FUR,{seg:18,n:18});
 for(let i=0;i<12;i++){
  const a=i*PI/6;
  const p=(u,r,y)=>arc(zero,a+u,r,y);
  plume(m,p(0,.262,-.14),p(.171,.733,.636+.236*sin(i*3.614)),.177,.144,i%2?iron:coal,slate,.063,[sin(a),0,cos(a)]);
  const rim=[p(0,.657,.577),p(.233,.616,.889),p(.254,.551,1.533),p(.14,.491,1.807),
   p(0,.496,1.944),p(-.14,.491,1.807),p(-.254,.551,1.533),p(-.233,.616,.889)];
  const mid=p(0,.679,1.137),inset=rim.map(q=>lerp(q,mid,.117));
  m.join(rim,inset,gold,METAL);
  m.fan(inset,i%3?lapis:burgundy,ENAMEL,mid);
  m.fan(rim.reverse(),brass,METAL,p(0,.427,1.127));
  m.rod(p(0,.663,1.054),p(0,.738,1.112),.087,.031,i%3?gold:sun,i%3?METAL:GLOW,6);
 }
 for(const [h,r] of [[.809,.664],[1.628,.588],[1.896,.562],[2.063,.538]]){
  m.lathe([0,h,0],[[-.066,r*.928],[-.013,r],[.068,r],[.096,r*.963]],j=>[brass,gold,leaf][j],METAL,12);
 }
 for(let i=0;i<12;i++){
  const a=i*PI/6;
  m.rod(arc(zero,a,.469,1.75),arc(zero,a,.59,1.752),.092,.056,i%3?leaf:turquoise,i%3?METAL:GLOW,5);
 }
}

function sole(m,s){
 const p=(x,y,z)=>[x*s,y,z];
 loft(m,[[-.583,.034,.316,.291],[-.281,.113,.557,.444],[.069,.107,.678,.474],
  [.389,.011,.683,.353],[.518,-.126,.529,.217]],(i,j)=>i%3?coal:iron,FUR,12);
 for(let i=0;i<4;i++){
  const x=(i-1.5)*.367,t=.073-.245*Math.abs(x),z=.411-.338*x*x;
  const toe=p(x,t,z);
  m.oval(toe,[.216,.294,.376],i%2?iron:coal,FUR,14,8,.217);
  const a=p(x,t-.043,z+.269);
  const b=p(x*1.126,t-.368,z+.709);
  const k=p(x*1.127,t+.154,z+.684);
  sickle(m,a,k,b,.116,.099,[s,0,0],true);
  m.rod(p(x,t-.033,z+.214),p(x,t-.031,z+.309),.146,.121,gold,METAL,8);
  plume(m,p(x*.637,.477,.123),p(x*1.151,t+.073,z+.356),
   .16,.124,coal,i%2?slate:flint,.049*s);
  rivet(m,p(x,t+.113,z+.273),.049,leaf);
 }
 const plate=[p(-.578,.279,.054),p(-.399,.462,.254),p(0,.618,.093),p(.517,.319,.152),
  p(.449,.276,.379),p(.064,.217,.527),p(-.449,.246,.418)];
 ridge(m,plate,p(.017,.433,.429),blue,ENAMEL,leaf,.066,.141);
 jewel(m,p(0,.411,.479),.139,.114,sun,GLOW,8);
 const hub=p(.538,.242,.077);
 halo(m,hub,.263,.096,.231,gold,METAL,12);
 jewel(m,shift(hub,0,0,.043),.177,.173,cinnabar,ENAMEL,8);
}

export const tip=s=>[s*.281,2.781,.011];
function reaper(m,s){
 // A forward swept crescent with a chased brass spine and a black
 // counter-edge. The whole arc shares the wrist's rotation.
 const p=(x,y,z)=>[x*s,y,z];
 const A=p(.531,.236,.077),B=p(2.223,1.291,.419),C=tip(s);
 sickle(m,A,B,C,.296,.149,front,false);
 const at=t=>lerp(lerp(A,B,t),lerp(B,C,t),t);
 const line=path(14,t=>shift(at(.932*t+.011),s*.041,.031,.102*(1-t*t)));
 m.tube(line,.018,gold,METAL,4);
 for(let i=0;i<6;i++){
  const q=at(.092+.117*i);
  const a=shift(q,0,0,.161);
  blade(m,shift(a,-s*.104,-.041),shift(a,s*.142,.089),.042,.022,
   i%2?leaf:gold,METAL,brass);
 }
 const hinge=p(.603,.34,.147);
 for(let i=0;i<4;i++){
  const a=i*.257;
  blade(m,hinge,p(.373+a,.954+.146*cos(i*2.128),.277),.086,.074,
   i%2?gold:brass,METAL,leaf,.071*s);
 }
 jewel(m,p(.863,.616,.358),.153,.171,turquoise,GLOW,8);
}

function splinters(m,s){
 const h=[s*.549,.246,.036];
 for(let i=0;i<6;i++){
  const a=i*TAU/6;
  m.rod(arc(h,a,.104),shift(h,s*(.168+.183*cos(a)),.384+.195*sin(a),.177*cos(a)),.084,0,i%3?gold:flint,METAL,5);
 }
 chain(m,h,shift(h,s*.371,-.394,.135),.028,5,.062);
}

export function paw(parent,paint,s){
 const id=s<0?'left':'right';
 const limb=piece(parent,paint,id+' · shoulder',zero,thigh);
 const cuff=piece(parent,paint,id+' · the dam guard',zero,foreleg);
 const hand=piece(parent,paint,id+' · the gold claws',zero,m=>sole(m,s));
 const knife=piece(hand,paint,id+' · the reaper',zero,m=>reaper(m,s));
 const broken=piece(hand,paint,id+' · shattered edge',zero,m=>splinters(m,s));
 const point=tip(s);
 const socket=new Vector3();
 function pose(time,{spine,actor,lift,strike,target,breaking,flinch,collapse,section,bearing,entry,power,still}){
  const swinging=actor===id,leaping=actor==='boss',step=lift+strike;
  const breath=still?0:sin(time*2.193+s);
  const loss=smooth(.04,.837,breaking),retract=smooth(0,.958,breaking);
  const raised=entry*(1-entry)*4;
  const fold=Math.max(section,smooth(.423,.947,-s*sin(bearing)))*(1-clamp(step));
  const stance=1-.413*fold-.182*loss;
  const rest=[s*(2.884-.163*fold-.669*retract-.434*collapse),-.342-.176*fold-1.024*section+.181*loss+.162*flinch,
   .727-.461*fold-1.947*retract-.478*collapse];
  const high=[s*3.617,2.173+.392*power,-.572];
  const handRotation=attitude(-.253+.043*breath,.224*s,-.056*s);
  handRotation.slerp(attitude(-1.39,-s*.137,-.096*s),fold);
  handRotation.slerp(attitude(.234,s*.719,-s*.981),loss);
  const pivot=attitude(-.433,-s*.54,-s*.717);
  const cut=attitude(2.11,-s*.326,-s*.177);
  const reach=mul(new Vector3(...point).applyQuaternion(cut).toArray(),stance);
  const goal=sub(target,reach);
  let heel=rest;
  if(swinging){
   heel=lerp(lerp(rest,high,lift),goal,strike);
   handRotation.slerp(pivot,lift).slerp(cut,strike);
  }else if(leaping&&breaking<.01){
   heel=shift(rest,-s*(.844*lift+.924*strike),.773*lift,1.137*strike-.428*lift);
   handRotation.slerp(pivot,lift*.527);
  }
  heel=shift(heel,s*(.433*flinch+.194*raised),.643*flinch+1.347*raised,-.26*flinch-.784*raised);
  hand.position.set(...heel);
  hand.quaternion.copy(handRotation);
  hand.scale.setScalar(stance*(.083+.917*smooth(.031,.906,entry)));
  hand.visible=entry>.051;
  knife.visible=breaking<.758;
  knife.scale.setScalar(1-.917*loss);
  broken.visible=breaking>.381;
  broken.scale.setScalar(.022+.978*smooth(.371,.816,breaking));
  const joint=socket.set(s*1.109,2.386,-1.621).applyQuaternion(spine.quaternion).add(spine.position).toArray();
  const wrist=shift(heel,-s*.085,.353,-.243);
  const axis=unit(sub(wrist,joint)),distance=hypot(...sub(wrist,joint));
  const len=clamp(distance,.683,upper+lower-.019);
  const pole=[s*.719,-.326,-1.147];
  const radial=unit(sub(pole,mul(axis,dot(pole,axis))));
  const along=(upper**2-lower**2+len**2)/(2*len);
  const elbow=add(add(joint,mul(axis,along)),mul(radial,Math.sqrt(Math.max(0,upper**2-along**2))));
  span(limb,joint,elbow,upper);
  span(cuff,elbow,wrist,lower);
  cuff.scale.x=cuff.scale.z=1-.392*fold;
  limb.visible=cuff.visible=entry>.057;
  const grow=.071+.929*smooth(.043,.726,entry);
  limb.scale.x=limb.scale.z=grow;
  cuff.scale.x*=grow;cuff.scale.z*=grow;
 }
 return {id,s,limb,cuff,hand,knife,broken,point,pose};
}

export function haunch(parent,paint,s){
 const leg=piece(parent,paint,'The hock · '+s,zero,m=>{
  const p=(x,y,z)=>[s*x,y,z];
  const hip=p(.113,0,0),knee=p(.422,-.97,.619),heel=p(.468,-1.63,-.223);
  // Haunch, shank and hock are turned as one rounded run of muscle.
  const run=[p(.1,.62,0),p(.113,.3,0),p(.2,-.3,.2),knee,heel,p(.426,-2.047,-.117)];
  const thick=[.02,.6,.58,.4,.255,.165];
  const line=curve(run),girth=curve(thick.map(r=>[r,0,0]));
  sweep(m,line,u=>Array(2).fill(girth(u)[0]),fleece,FUR,{seg:30,n:16,cap:true});
  for(let i=0;i<8;i++){
   const a=i*PI/4;
   plume(m,arc(hip,a,.258),arc(knee,a+.263,.487,.117*cos(i*1.813)),
    .177,.19,i%2?iron:coal,slate,.042,[sin(a),0,cos(a)]);
  }
  m.rod(p(.457,-1.677,-.205),p(.447,-1.757,-.183),.296,.284,gold,METAL,9);
  m.oval(p(.43,-2.089,.091),[.323,.211,.426],coal,FUR,16,9);
  for(let i=0;i<3;i++){
   const q=p(.433+(i-1)*.178,-2.128,.311);
   m.oval(q,[.109,.136,.211],flint,FUR,12,7);
   m.rod(shift(q,0,.019,.123),shift(q,0,-.146,.384),.081,0,bone,HORN,7);
  }
 });
 leg.position.set(s*.957,2.262,-3.591);
 return leg;
}
