// The performance on top of each authored shot: breathing, a shift of
// weight, eyes to whoever is talking, a free hand for the line, and a face
// that follows the recording. Every channel is a function of the film
// clock, so a seek lands on the same frame as continuous playback.
import {Vector3,Quaternion} from '../../shrine/vendor/three.module.min.js';
import {handAt} from '../../shrine/cinema-cast.mjs';
import {smooth} from '../../shrine/forge.mjs';
import {mouthLevel,stress,reading} from './lines.mjs';

const {sin,PI,atan2,asin,max,min,hypot}=Math;
const clamp=(v,a,b)=>max(a,min(b,v));
const wrap=a=>atan2(sin(a),Math.cos(a));
const bump=(t,a,b,c,d)=>smooth(a,b,t)*(1-smooth(c,d,t));
const seed=name=>[...name].reduce((n,c)=>n*31+c.charCodeAt(0),7)%997;
export const speakerOf=shot=>shot?.caption?.speaker??shot?.speaker??'';
export const lineOf=shot=>shot?.caption?.line??shot?.line??'';
const answers=(name,speaker)=>!!speaker&&speaker.split(/[\s,]+/).includes(name)||speaker===name;

// Where a hand goes for each kind of line, in chest space.
const gestures={
 ask:    {at:[.262,.205,.288],roll:-1.15},
 insist: {at:[.178,.318,.338],roll:-.35},
 self:   {at:[.052,.292,.172],roll:-.7},
 explain:{at:[.232,.178,.262],roll:-.85}
};
// Authored business keeps the head or the hands it already uses.
const heads=new Set(['turn','watch','bow','lower','draw','walk','yielded']);
const hands=new Set(['reach','scar','warn','draw','guard','walk','bow','yielded']);

export function blinkAt(name,time){
 const n=seed(name),period=3.1+(n%23)*.1;
 const t=(time+(n%41)*.13)%period;
 return bump(t,0,.07,.09,.19);
}

function freeArm(actor){
 const [left,right]=actor.arms;
 if(actor.civilian)return [right,1];
 if(!actor.guard?.visible&&!['archer','guard'].includes(actor.id))return [left,1];
 return actor.sword?.visible?[right,.34]:[right,1];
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
// voices: speakers without a rig that still have a mouth to move
// voice: shot => {key,offset} for the recording behind its caption
export function createDirector({cast,anchors={},voices={},shots,voice}){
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
 // frame's performance. Take it off before adding this one.
 const held=new WeakMap();
 function joints(actor){
  return [actor.neck,actor.torso,...actor.arms.flatMap(a=>[a.shoulder,a.elbow,a.hand])];
 }
 // What this person hears of the current line, and how loudly they say it.
 function listen(name,shot,p,reduce){
  const local=p*shot.duration;
  const speaking=answers(name,speakerOf(shot));
  const track=voice?.(shot);
  const at=track?track.offset+local:0;
  // A syllable is faster than a head nod. Sample a short window of the
  // recording so a hard consonant cannot snap the chin up for one frame.
  let level=0,accent=0;
  if(speaking&&track&&!reduce){
   const fade=bump(local,0,.10,shot.duration-.14,shot.duration);
   for(let i=-2;i<=2;i++){
    const sample=at-.035+i/30,weight=fade*(3-Math.abs(i))/9;
    level+=weight*mouthLevel(track.key,sample);
    accent+=weight*stress(track.key,sample);
   }
  }
  return {local,speaking,spoken:reading(lineOf(shot)),at,level,accent};
 }
 // Mouths stay as painted. Only the brows and lids move on a line.
 function expression(name,{local,speaking,spoken,accent},shot,time,reduce){
  const felt=speaking?1:.42;
  const ease=reduce?1:bump(local,0,.4,shot.duration-.30,shot.duration);
  return {
   level:0,
   brow:clamp(spoken.brow*felt*ease-.55*accent,-1,1),
   lids:reduce?0:max(blinkAt(name,time),shot.index?bump(local,.04,.11,.14,.26):0),
   smile:0,
   jaw:0
  };
 }
 function perform(person,shot,p,time,{reduce=false,authored=''}={}){
  const {actor,name}=person,{neck,torso}=actor;
  const parts=joints(actor),last=held.get(actor);
  if(last)parts.forEach((part,i)=>{
   if(part.quaternion.equals(last.after[i]))part.quaternion.copy(last.base[i]);
  });
  if(!actor.root.visible)return held.delete(actor);
  const base=parts.map(part=>part.quaternion.clone());
  const heard=listen(name,shot,p,reduce);
  const {local,speaking,spoken,at,level,accent}=heard;
  const duration=shot.duration,phase=seed(name)*.071;

  // Eyes first, then the head, then the shoulders.
  if(!heads.has(authored)){
   const now=bearing(actor,position(focusFor(name,shot.index)));
   const before=shot.index?bearing(actor,position(focusFor(name,shot.index-1))):[0,0];
   // Blend both the direction and the attention of the preceding line.
   // The listener's shoulders follow a fraction behind their gaze.
   const previous=answers(name,speakerOf(shots[shot.index-1]))?.55:.78;
   const weight=speaking?.55:.78;
   const look=reduce?1:smooth(.06,.52,local);
   const follow=reduce?1:smooth(.15,.70,local);
   const turn=(axis,t)=>before[axis]*previous*(1-t)+now[axis]*weight*t;
   neck.rotation.y+=turn(0,look)*.76;
   torso.rotation.y+=turn(0,follow)*.2;
   neck.rotation.x+=turn(1,look);
  }

  if(!reduce){
   const breath=sin(time*1.72+phase),shift=sin(time*.61+phase*1.7);
   torso.rotation.x+=.015*breath;neck.rotation.x-=.01*breath;
   torso.rotation.z+=.019*shift;neck.rotation.z-=.013*shift;
   neck.rotation.y+=.024*sin(time*.43+phase)+.011*sin(time*1.13+phase*2);
   if(speaking){
    // A small breath in before the line, then lean into it.
    torso.rotation.x+=-.026*bump(local,0,.14,.18,.42)+.046*bump(local,.2,.75,duration-.6,duration-.05);
    neck.rotation.x+=.12*accent-.02*level;
    neck.rotation.z+=(spoken.asks?.085:.028*sin(at*2.3+phase))*bump(local,.1,.5,duration-.55,duration-.1);
   }else if(speakerOf(shot)&&!heads.has(authored)){
    // One listener in three or so answers the end of a line with a nod.
    if((seed(name)+shot.index)%3===0){
     const t=local-duration*.72;
     neck.rotation.x+=.13*bump(t,0,.16,.18,.44)*smooth(0,.15,duration-local);
    }
   }
  }

  // The hand trails the head by a few frames and is home before the cut.
  const shape=speaking&&!hands.has(authored)&&gestures[spoken.gesture];
  if(shape&&duration>1.3){
   const [arm,share]=freeArm(actor);
   const lift=reduce?.6:bump(local-.12,.16,.72,duration-.95,duration-.22);
   const beat=reduce?0:.022*accent+.006*sin(at*3.1);
   const [x,y,z]=shape.at;
   handAt(arm,[arm.sign*x,y+beat,z],lift*share*(spoken.urgent?1:.88),arm.sign*shape.roll*share);
  }

  if(actor.face){
   const {brow,lids,smile,jaw}=expression(name,heard,shot,time,reduce);
   actor.face.set(brow,lids,smile,jaw);
  }
  held.set(actor,{base,after:parts.map(part=>part.quaternion.clone())});
 }
 return {
  apply(shot,p,time,options={}){
   for(const person of people)perform(person,shot,p,time,{...options,authored:options.authored?.(person.name)??''});
   const reduce=options.reduce??false;
   for(const [name,set] of Object.entries(voices))
    set?.(expression(name,listen(name,shot,p,reduce),shot,time,reduce));
  }
 };
}
