// The performance on top of each authored shot: weight and gesture for the
// body, and a head that turns to whoever is talking and keeps time with the
// recording. Faces are not touched. Every channel is a function of the film
// clock, so a seek lands on the same frame as continuous playback.
import {Vector3,Quaternion} from '../../shrine/vendor/three.module.min.js';
import {bodyPose} from './body.mjs';
import {smooth} from '../../shrine/forge.mjs';
import {stress,reading,voiceLevel} from './lines.mjs';

const {sin,atan2,asin,max,min,hypot}=Math;
const clamp=(v,a,b)=>max(a,min(b,v));
const wrap=a=>atan2(sin(a),Math.cos(a));
const bump=(t,a,b,c,d)=>smooth(a,b,t)*(1-smooth(c,d,t));
const seed=name=>[...name].reduce((n,c)=>n*31+c.charCodeAt(0),7)%997;
export const speakerOf=shot=>shot?.caption?.speaker??shot?.speaker??'';
export const lineOf=shot=>shot?.caption?.line??shot?.line??'';
const answers=(name,speaker)=>!!speaker&&speaker.split(/[\s,]+/).includes(name)||speaker===name;

// Authored business keeps the head it already uses.
const heads=new Set(['turn','watch','bow','lower','draw','walk','yielded']);

// The hand that can leave what it carries. Ivo's left keeps his bow, and a
// shield arm keeps its shield.
export function freeHand(actor){
 return actor.civilian||actor.guard?.visible||actor.id==='archer'?'right':'left';
}

// Turn the neck and, a little, the shoulders from their posed heading.
const point=new Vector3(),forward=new Vector3(),orientation=new Quaternion();
function bearing(actor,target){
 if(!target)return [0,0];
 actor.neck.updateWorldMatrix(true,false);
 actor.neck.getWorldPosition(point);
 actor.neck.getWorldQuaternion(orientation);
 forward.set(0,0,1).applyQuaternion(orientation);
 const dx=target[0]-point.x,dz=target[2]-point.z,flat=hypot(dx,dz);
 if(flat<.05)return [0,0];
 const yaw=wrap(atan2(dx,dz)-atan2(forward.x,forward.z));
 // Someone behind the shoulder is heard without twisting the head round.
 const reach=1-smooth(1.7,2.7,Math.abs(yaw));
 const pitch=atan2(target[1]-point.y-.11,flat)-asin(clamp(forward.y,-1,1));
 return [clamp(yaw*reach,-.82,.82),clamp(-pitch*reach,-.24,.3)];
}

// cast: [{name,actor}] · anchors: speakers without a rig, name to point
// voice: shot => {key,offset} for the recording behind its caption
export function createDirector({cast,anchors={},shots,voice}){
 const people=cast.filter(c=>c.actor?.neck&&c.actor.arms&&!c.actor.perform);
 const head=new Vector3();
 function position(name){
  const person=cast.find(c=>answers(c.name,name));
  if(person){
   const {root}=person.actor;
   if(!root.visible)return null;
   root.updateWorldMatrix(true,false);
   return root.localToWorld(head.set(0,1.17,0)).toArray();
  }
  for(const [key,at] of Object.entries(anchors))if(answers(key,name))return typeof at==='function'?at():at;
  return null;
 }
 // Who this person looks at during a shot: the voice, or for the speaker,
 // whoever they are answering.
 function focusFor(name,index){
  let speaker='';
  for(let i=index;i>=0;i--){
   const who=speakerOf(shots[i]);
   if(!who)continue;
   if(!answers(name,who))return who;
   speaker=who;
  }
  if(!speaker)return '';
  return people.find(c=>c.name!==name&&c.actor.root.visible)?.name??'';
 }
 // A rig that was not posed again since the last frame still carries that
 // frame's head turn. Take it off before adding this one.
 const held=new WeakMap();
 // What this person hears of the current line, and how loudly they say it.
 function listen(name,shot,p,reduce){
  const local=p*shot.duration;
  const speaking=answers(name,speakerOf(shot));
  const track=voice?.(shot);
  const at=track?track.offset+local:0;
  const live=speaking&&track&&!reduce;
  return {local,speaking,at,
   level:live?voiceLevel(track.key,at):0,
   accent:live?stress(track.key,at):0};
 }
 function perform(person,shot,p,time,{reduce=false,authored=''}={}){
  const {actor,name}=person,{neck}=actor;
  const last=held.get(actor);
  if(last&&neck.quaternion.equals(last.after))neck.quaternion.copy(last.base);
  if(!actor.root.visible)return held.delete(actor);
  const base=neck.quaternion.clone();
  const {local,speaking,at,level,accent}=listen(name,shot,p,reduce);
  const duration=shot.duration,phase=seed(name)*.071;

  // The head turns first. The body has already turned its share.
  if(!heads.has(authored)){
   const now=bearing(actor,position(focusFor(name,shot.index)));
   const before=shot.index?bearing(actor,position(focusFor(name,shot.index-1))):[0,0];
   const turn=reduce?1:smooth(.08,.62,local),weight=speaking?.62:.85;
   neck.rotation.y+=(before[0]+(now[0]-before[0])*turn)*weight;
   neck.rotation.x+=(before[1]+(now[1]-before[1])*turn)*weight;
  }

  if(!reduce){
   neck.rotation.z-=.013*sin(time*.61+phase*1.7);
   neck.rotation.y+=.024*sin(time*.43+phase)+.011*sin(time*1.13+phase*2);
   if(speaking){
    const through=bump(local,.1,.5,duration-.55,duration-.1);
    neck.rotation.x+=.07*accent-.035*level;
    neck.rotation.y+=.07*sin(at*1.7+phase)*through;
    neck.rotation.z+=(reading(lineOf(shot)).asks?.085:.04*sin(at*2.3+phase))*through;
   }
  }
  held.set(actor,{base,after:neck.quaternion.clone()});
 }
 // How far to turn the body toward whoever this shot has them attend to.
 function facing({actor:{root},name},index){
  const at=position(focusFor(name,index));
  if(!at)return 0;
  const yaw=wrap(atan2(at[0]-root.position.x,at[2]-root.position.z)-root.rotation.y);
  return clamp(yaw*(1-smooth(2.2,3,Math.abs(yaw))),-.7,.7);
 }
 return {
  // The hook the movement system calls while it builds this figure's pose.
  body(name,shot,p,time,{authored='',reduce=false,seated=false}={}){
   const person=people.find(c=>c.name===name);
   if(!person||reduce)return;
   const {local,speaking,accent}=listen(name,shot,p,reduce);
   const ease=smooth(.05,.75,local);
   const now=facing(person,shot.index),before=shot.index?facing(person,shot.index-1):now;
   const turn=heads.has(authored)?0:before+(now-before)*ease;
   return (actor,pose)=>{
    actor.restingTool?.(pose,1);
    bodyPose(actor,pose,{seed:seed(name),time,local,duration:shot.duration,speaking,
     line:speakerOf(shot)?lineOf(shot):'',accent,turn,authored,seated,free:freeHand(actor)});
   };
  },
  apply(shot,p,time,options={}){
   for(const person of people)perform(person,shot,p,time,{...options,authored:options.authored?.(person.name)??''});
  }
 };
}
