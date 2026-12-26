import * as T from './vendor/three.module.min.js';
import {walkRoute} from '../v5/film/walk.mjs';
import {isV5} from '../v5/film/edition.mjs';
import {soldier} from './figures.mjs';
import {animate} from './motion.mjs';
import {Forge,group,gold,gilt,brass,CLOTH,METAL,zero,clamp,smooth,lerp,shift,mix,sin,cos,PI} from './forge.mjs';

const V=(...xyz)=>new T.Vector3(...xyz);
const down=V(0,-1,0);
const names={mara:'Mara',archer:'Ivo',guard:'Tovin',healer:'Ana',mage:'Sela',smith:'Borin',scout:'Zora',mire:'Fen Warden'};
const ease=t=>smooth(.06,.68,t);
const angle=(a,b,t)=>a+Math.atan2(sin(b-a),cos(b-a))*t;

// Mara uncurls her gauntlet for Vesna. The same hand traces her scar
// in the granary, with just the index finger extended.
function gauntlet(art,actor){
 const {hand}=actor.arms[1],grip=hand.children[0],open=group(hand);
 const m=new Forge(),leather='6e3624',steel='627482';
 m.oval([0,0,.013],[.026,.041,.046],leather,CLOTH,10,6);
 m.oval([.011,.002,.018],[.018,.036,.034],steel,METAL,9,5);
 m.rod([0,0,-.021],[0,0,-.014],.037,.036,brass,METAL,12);
 m.rod([0,0,-.014],[0,0,-.011],.037,.037,gilt,METAL,12);
 m.oval([.029,.001,.02],[.004,.012,.013],gold,METAL,7,3);
 m.bake(open,art.paint);
 const fingers=[.067,.073,.065,.052].map((length,i)=>{
  const joint=group(open,[0,.029-i*.019,.041-i*i*.001]);
  const tip=group(joint,[0,0,length*.52]);
  for(const [bone,k] of [[joint,.52],[tip,.48]]){
   const limb=new Forge(),d=length*k;
   limb.rod(zero,[0,0,d],.0104,.0087,leather,CLOTH,7);
   limb.oval([0,0,d],[.0085,.0086,.009],leather,CLOTH,7,4);
   limb.rod([.002,0,.002],[.002,0,.58*d],.0108,.0101,i?steel:brass,METAL,8);
   limb.bake(bone,art.paint);
  }
  return {joint,tip};
 });
 const thumb=group(open,[-.011,.024,-.004]),side=new Forge();
 side.tube([zero,[-.018,.017,.024],[-.016,.028,.051]],[.018,.015,.011],leather,CLOTH,8);
 side.oval([-.016,.028,.051],[.011,.011,.012],leather,CLOTH,7,4);
 side.bake(thumb,art.paint);
 return (verb,t)=>{
  const touch=verb==='scar';
  open.visible=touch||verb==='reach';grip.visible=!open.visible;
  if(!open.visible)return;
  const lift=ease(t)*(1-smooth(.79,1,t));
  open.rotation.x=(touch?-1.41:-.22)*lift;
  thumb.rotation.x=.24*(1-lift);
  for(const [i,{joint,tip}] of fingers.entries()){
   const fan=lift*(touch&&i?.14:1);
   const bend=1.38-fan*(1.34-i*.034);
   joint.rotation.set((i-1.6)*.13*fan,-bend,0);
   tip.rotation.y=-1.24*bend;
  }
 };
}

// Solve a wrist target in torso space. Keep the elbow below the shoulder
// for the private gestures, unlike the braced pose used for a sword strike.
export function handAt(arm,target,amount,roll=0){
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
function gesture(a,shot,verb,t,time,directed){
 const {id,arms,neck,torso}=a;
 if(id==='thorn')return;
 const beat=ease(t),hold=beat*(1-smooth(.79,1,t));
 const speaking=(a.speaker||names[id])===shot.caption?.speaker;
 const answer=directed?0:sin(PI*t)*(speaking?.061:.014);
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
  handAt(arms[1],[.089,.414,.145],hold,-.49);
 }
 if(shot.relic==='slip'&&id==='archer')handAt(arms[0],[-.103,.277,.266],.82+.17*hold,.59);
}

export async function makeCast(art,reel,board,profile){
 const crew={},foes=['mire','extra','thorn'],slots=Object.keys(reel.cast);
 const monster=slots.some(key=>foes.includes(key));
 const road=board.spawns!=null;
 const varda=reel.act===3?await import('../varda/film-cast.mjs'):null;
 for(const id of slots){
  if(varda)crew[id]=await varda.player(art,id,profile,board);
  else if(id==='mara'){
   crew.mara=soldier(id,art);
   if(profile){
    const {wardrobe}=await import('./wardrobe.mjs');
    wardrobe(art,crew)(profile,false);
   }
  }else if(id==='scribe'&&reel.act===1&&reel.phase==='out'){
   crew[id]=(await import('../varda/film-residents.mjs')).resident(id,art);
  }else if(!foes.includes(id))crew[id]=(await import('./companions.mjs')).recruit(id,art);
 }
 // Varda already dresses its cast. Keep the early films' calibrated
 // scale and joints, adding only the fittings worn by these two speakers.
 if(!varda&&(crew.guard||crew.healer)&&globalThis.document?.documentElement?.dataset?.edition==='v3'){
  const {markSleeves}=await import('./companion-weave.mjs');
  if(crew.guard){
   const kit=await import('../v2/tovin.mjs').catch(()=>null);
   if(kit){kit.dressTovin(crew.guard,art);markSleeves?.(crew.guard)}
  }
  if(crew.healer){
   const kit=await import('../v2/ana.mjs').catch(()=>null);
   if(kit){kit.dressAna(crew.healer,art);markSleeves?.(crew.healer)}
  }
 }
 if(monster&&!varda){
  const [{dressWarden},{dressSentry},{thornback}]=await Promise.all([
   import('./warden.mjs'),import('./sentry.mjs'),import('./thorn.mjs')
  ]);
  if(road||slots.includes('mire'))dressWarden(crew.mire=soldier('mire',art),art);
  if(road||slots.includes('extra'))dressSentry(crew.extra=soldier('extra',art),art);
  if(road||slots.includes('thorn'))crew.thorn=thornback(art);
  if(road)(await import('./road-foes.mjs')).dressPatrol(art,crew,board);
  for(const id of foes)if(crew[id]&&!slots.includes(id))crew[id].root.visible=false;
 }
 const v5=isV5()?await import('../v5/film/dress.mjs'):null;
 // Ivo keeps his film quiver below. Everyone else is fitted here.
 v5?.dressCast(art,crew,profile);
 await Promise.all(Object.values(crew).map(a=>a.ready));
 const articulate=reel.shots.some(s=>['reach','scar'].includes(s.act?.mara))?gauntlet(art,crew.mara):null;
 if(!varda&&art.illumination?.dressForFilm){
  if(crew.mara)art.illumination.dressForFilm(crew.mara,profile?.job);
  if(crew.archer){
   // Fit the quiver and bow to the film rig without the field scale.
   // Finish the surface tags only after the sleeve charts are in place.
   const kit=await import('../v2/ivo.mjs').catch(()=>null);
   if(kit){
    kit.dressIvo(crew.archer,art);
    const {markSleeves}=await import('./companion-weave.mjs');
    markSleeves(crew.archer);
   }
   art.illumination.dressForFilm(crew.archer);
  }
 }
 const mark=at=>{
  if(Array.isArray(at))return at;
  const tile=at==='home'?board.home:at==='goal'?board.goal||board.seats?.heart:at;
  const cell=board.cell(tile);
  return shift(board.point(tile),0,cell.kind==='='||cell.glyph==='='?.033:.008);
 };
 // Precompute walk end marks so that a jump in the timeline always gives
 // exactly the same composition as watching the whole cut.
 const remembered={...reel.cast};
 const starts=reel.shots.map(shot=>{
  const here={...remembered,...shot.cast};
  for(const [id,action] of Object.entries(shot.act??{})){
   if(action[0]!=='walk')continue;
   const a=mark(here[id][0]),b=mark(action[1]);
   remembered[id]=[action[1],action[2]??Math.atan2(b[0]-a[0],b[2]-a[2])];
  }
  return here;
 });
 // The early reels share one continuous recording. Aim after all roots
 // are placed so the actor walking into a shot is never a frame behind.
 const voices={};
 if(v5&&crew.veyra){
  const {fitHead,poseFace}=await import('../v5/film/faces.mjs');
  const face=crew.veyra.root.getObjectByName('Scar and amber eyes');
  const weights=face&&fitHead(face,art.paint,'veyra');
  if(weights)voices.Veyra=expression=>poseFace(weights,expression);
 }
 const cast=slots.map(id=>({id,actor:crew[id],name:crew[id].speaker||
  (id==='mire'&&reel.battle==='ford'?'Captain':id==='veyra'?'Veyra':names[id]||id)}));
 const director=v5&&(await import('../v5/film/acting.mjs')).createDirector({
  cast,voices,shots:reel.shots,voice:shot=>({key:'dialogue/'+reel.id,offset:shot.start})
 });
 function update(shot,t,time,reduce=false){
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
    if(director&&!reduce&&a.legs)Object.assign(pose,walkRoute(p,dest,yaw,verb[2],k));
    else pose.travel=Math.hypot(dx,dz)*k;
    pose.yaw=angle(yaw,Math.atan2(dx,dz),smooth(0,.22,t));
    if(verb[2]!=null)pose.yaw=angle(pose.yaw,verb[2],smooth(.69,.986,t));
    if(Math.abs(dest[1]-p[1])>.39)pose.pos[1]=mix(p[1],dest[1],dest[1]>p[1]?smooth(0,.58,k):smooth(.42,1,k));
    event={actor:a.id,kind:'move'};
   }else if(draw||guard){
    // Spend more of the wind-up finding the string. The combat clip
    // passes the elbow pole very quickly here when seen in close-up.
    if(draw&&director&&!reduce)k=.099*smooth(.024,.58,t)+.223*smooth(.39,.92,t);
    else k=draw?.322*smooth(.024,.83,t):smooth(0,.75,t);
    event={actor:a.id,kind:draw?'arrow':'guard',guard:'parry'};
   }
   a.root.visible=shot.event!=='release'&&!shot.hide?.includes(id)&&!['warning','page','sign'].includes(shot.relic);
   if(!a.root.visible)continue;
   a.root.position.set(...pose.pos);a.root.rotation.y=pose.yaw;
   if(a.perform){a.perform(shot,verb,t,time);continue}
   // Shift weight through the hips and planted feet before solving the
   // wrists. Leave travel, weapon cues and close prop work to their clips.
   const idle=director&&!reduce&&!event&&!shot.relic&&verb!=='reach'&&verb!=='scar';
   animate(a,time,event,k,{...pose,film:true,life:idle?{calm:.36}:null});
   if(a.sword)a.sword.visible=!a.civilian&&verb!=='scar'&&verb!=='reach'&&!(reel.phase==='out'&&id==='mara');
   if(a.guard)a.guard.visible=reel.phase!=='out'||id!=='mara';
   gesture(a,shot,verb,t,time,!!director&&!reduce);
   if(id==='mara')articulate?.(verb,t);
  }
  director?.apply(shot,t,time,{reduce,authored:(_,{id})=>{
   const action=shot.act?.[id];
   if(shot.relic==='slip'&&id==='archer')return 'contact';
   return Array.isArray(action)?action[0]:action;
  }});
  return poses;
 }
 return {crew,mark,update};
}
