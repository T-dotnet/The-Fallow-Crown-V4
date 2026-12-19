import * as T from './vendor/three.module.min.js';
import {soldier} from './figures.mjs';
import {animate} from './motion.mjs';
import {clamp,smooth,lerp,shift,mix,sin,cos,PI} from './forge.mjs';

const V=(...xyz)=>new T.Vector3(...xyz);
const down=V(0,-1,0);
const names={mara:'Mara',archer:'Ivo',guard:'Tovin',healer:'Ana',mage:'Sela',smith:'Borin',scout:'Zora',mire:'Fen Warden'};
const ease=t=>smooth(.06,.68,t);
const angle=(a,b,t)=>a+Math.atan2(sin(b-a),cos(b-a))*t;

// Solve a wrist target in torso space. Keep the elbow below the shoulder
// for the private gestures, unlike the braced pose used for a sword strike.
function handAt(arm,target,amount,roll=0){
 const {shoulder,elbow,hand,sign}=arm;
 const a=-elbow.position.y,b=-hand.position.y;
 const ray=V(...target).sub(shoulder.position),d=clamp(ray.length(),Math.abs(a-b)+.0001,a+b-.0001);
 ray.normalize();
 const pole=V(sign*.87,-.81,-.2);
 pole.addScaledVector(ray,-ray.dot(pole)).normalize();
 const k=(d*d+a*a-b*b)/(2*d);
 const mid=ray.clone().multiplyScalar(k).addScaledVector(pole,Math.sqrt(Math.max(0,a*a-k*k)));
 const far=ray.multiplyScalar(d).sub(mid);
 const upper=new T.Quaternion().setFromUnitVectors(down,mid.normalize());
 const lower=new T.Quaternion().setFromUnitVectors(down,far.normalize());
 const wrist=new T.Quaternion().setFromEuler(new T.Euler(-.18,roll,sign*.15));
 shoulder.quaternion.slerp(upper,amount);
 elbow.quaternion.slerp(upper.invert().multiply(lower),amount);
 hand.quaternion.slerp(lower.invert().multiply(wrist),amount);
}
function gesture(a,shot,verb,t,time){
 const {id,arms,neck,torso}=a;
 if(id==='thorn')return;
 const beat=ease(t),hold=beat*(1-smooth(.79,1,t));
 const speaking=names[id]===shot.caption?.speaker;
 const answer=sin(PI*t)*(speaking?.061:.014);
 neck.rotation.x+=answer*(.57*sin(6.8*time)+.63*sin(3.43*time));
 neck.rotation.y+=answer*sin(1.48*time+.9);
 if(verb==='bow'||verb==='lower'){
  const depth=verb==='bow'?1:.71;
  neck.rotation.x+=.315*beat*depth;
  torso.rotation.x+=.168*depth*smooth(.18,.86,t);
  neck.rotation.z+=.076*beat;
 }else if(verb==='nod'){
  neck.rotation.x+=.265*sin(PI*smooth(.1,.79,t));
  torso.rotation.x+=.045*hold;
 }else if(verb==='turn'){
  neck.rotation.y+=.61*smooth(.12,.48,t)-.21*smooth(.51,.91,t);
  torso.rotation.y+=.32*ease(t);
 }else if(verb==='watch'){
  neck.rotation.x-=.145*beat;
  neck.rotation.y+=.331*sin((t-.53)*PI);
  torso.rotation.y+=.12*sin((t-.48)*PI);
 }else if(verb==='warn'){
  torso.rotation.x+=.109*hold;
  neck.rotation.x-=.096*hold;
  arms[1].shoulder.rotation.x-=.521*hold;
  arms[1].hand.rotation.x+=.845*hold;
 }else if(verb==='reach'){
  neck.rotation.x-=.133*hold;
  torso.rotation.x+=.09*hold;
  handAt(arms[1],[.123,.387,.376],hold,-.39);
 }else if(verb==='scar'){
  neck.rotation.x+=.103*hold;neck.rotation.z-=.107*hold;
  handAt(arms[1],[.093,.486,.106],hold,-.49);
 }
 if(shot.relic==='slip'&&id==='archer')handAt(arms[0],[-.103,.277,.266],.82+.17*hold,.59);
}

export async function makeCast(art,reel,board,profile){
 const crew={},foes=['mire','extra','thorn'],slots=Object.keys(reel.cast);
 const monster=slots.some(key=>foes.includes(key));
 const road=board.spawns!=null;
 for(const id of slots){
  if(id==='mara'){
   crew.mara=soldier(id,art);
   if(profile){
    const {wardrobe}=await import('./wardrobe.mjs');
    wardrobe(art,crew)(profile,false);
   }
  }else if(!foes.includes(id))crew[id]=(await import('./companions.mjs')).recruit(id,art);
 }
 if(monster){
  const [{dressWarden},{dressSentry},{thornback}]=await Promise.all([
   import('./warden.mjs'),import('./sentry.mjs'),import('./thorn.mjs')
  ]);
  if(road||slots.includes('mire'))dressWarden(crew.mire=soldier('mire',art),art);
  if(road||slots.includes('extra'))dressSentry(crew.extra=soldier('extra',art),art);
  if(road||slots.includes('thorn'))crew.thorn=thornback(art);
  if(road)(await import('./road-foes.mjs')).dressPatrol(art,crew,board);
  for(const id of foes)if(crew[id]&&!slots.includes(id))crew[id].root.visible=false;
 }
 const mark=at=>{
  if(Array.isArray(at))return at;
  const tile=at==='home'?board.home:at==='goal'?board.goal||board.seats?.heart:at;
  return shift(board.point(tile),0,board.cell(tile).kind==='='?.033:.008);
 };
 // Precompute walk end marks so that a jump in the timeline always gives
 // exactly the same composition as watching the whole cut.
 const remembered={...reel.cast};
 const starts=reel.shots.map(shot=>{
  const here={...remembered,...shot.cast};
  for(const [id,action] of Object.entries(shot.act??{})){
   if(action[0]!=='walk')continue;
   const a=mark(here[id][0]),b=mark(action[1]);
   remembered[id]=[action[1],Math.atan2(b[0]-a[0],b[2]-a[2])];
  }
  return here;
 });
 function update(shot,t,time){
  const poses={};
  for(const id of slots){
   const a=crew[id],[tile,yaw]=starts[shot.index][id],verb=shot.act?.[id];
   const p=mark(tile),pose=poses[id]={pos:p,yaw};
   const walk=verb?.[0]==='walk',draw=verb==='draw',guard=verb==='guard';
   let k=t,event;
   if(walk){
    const dest=mark(verb[1]),dx=dest[0]-p[0],dz=dest[2]-p[2];
    k=smooth(.04,.9,t);
    pose.pos=lerp(p,dest,k);
    pose.travel=Math.hypot(dx,dz)*k;
    pose.yaw=angle(yaw,Math.atan2(dx,dz),smooth(0,.22,t));
    if(Math.abs(dest[1]-p[1])>.39)pose.pos[1]=mix(p[1],dest[1],dest[1]>p[1]?smooth(0,.58,k):smooth(.42,1,k));
    event={actor:id,kind:'move'};
   }else if(draw||guard){
    k=draw?.322*smooth(.024,.83,t):smooth(0,.75,t);
    event={actor:id,kind:draw?'arrow':'guard',guard:'parry'};
   }
   a.root.visible=!shot.hide?.includes(id)&&!['warning','page','sign'].includes(shot.relic);
   if(!a.root.visible)continue;
   a.root.position.set(...pose.pos);a.root.rotation.y=pose.yaw;
   animate(a,time,event,k,pose);
   if(a.sword)a.sword.visible=verb!=='scar'&&verb!=='reach'&&!(reel.phase==='out'&&id==='mara');
   if(a.guard)a.guard.visible=reel.phase!=='out'||id!=='mara';
   gesture(a,shot,verb,t,time);
  }
  return poses;
 }
 return {crew,mark,update};
}
