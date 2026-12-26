// The performance on top of each authored shot: breathing, a shift of
// weight, eyes to whoever is talking, a free hand for the line, and a face
// that follows the recording. Every channel is a function of the film
// clock, so a seek lands on the same frame as continuous playback.
import {Vector3,Quaternion} from '../../shrine/vendor/three.module.min.js';
import {handAt} from '../../shrine/cinema-cast.mjs';
import {smooth} from '../../shrine/forge.mjs';
import {articulation,clipKey,reading} from './lines.mjs';
import {poseFace} from './faces.mjs';

const {sin,atan2,asin,max,min,hypot}=Math;
const clamp=(v,a,b)=>max(a,min(b,v));
const wrap=a=>atan2(sin(a),Math.cos(a));
const bump=(t,a,b,c,d)=>smooth(a,b,t)*(1-smooth(c,d,t));
const seed=name=>[...name].reduce((n,c)=>n*31+c.charCodeAt(0),7)%997;
export const speakerOf=shot=>shot?.caption?.speaker??shot?.speaker??'';
export const lineOf=shot=>shot?.caption?.line??shot?.line??'';
export const lineTrack=shot=>shot.clip&&{key:clipKey(shot.clip.url),offset:0};
const answers=(name,speaker)=>!!speaker&&speaker.split(/[\s,]+/).includes(name)||speaker===name;

// Where a hand goes for each kind of line, in chest space.
const gestures={
 ask:    {at:[.262,.205,.288],roll:-1.15},
 insist: {at:[.178,.318,.338],roll:-.35},
 self:   {at:[.052,.292,.172],roll:-.7},
 explain:{at:[.232,.178,.262],roll:-.85}
};
// Authored business keeps the head or the hands it already uses.
const heads=new Set(['contact','turn','watch','bow','lower','draw','walk','yielded']);
const hands=new Set(['contact','prop','reach','scar','warn','draw','guard','walk','bow','yielded']);

export function blinkAt(name,time){
 const n=seed(name),period=3.1+(n%23)*.1;
 const t=(time+(n%41)*.13)%period;
 return bump(t,0,.07,.09,.19);
}

function freeArm(actor){
 const [left,right]=actor.arms;
 if(actor.civilian)return right;
 if(!actor.guard?.visible&&!['archer','guard'].includes(actor.id))return left;
 return right;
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
 const people=cast.filter(c=>c.actor?.neck&&c.actor.torso&&c.actor.arms?.length===2&&!c.actor.perform)
  .map(person=>({...person,pose:rememberPose(person.actor),phase:seed(person.name)*.071}));
 const lines=new Map(shots.map(shot=>[shot,{track:voice?.(shot),spoken:reading(lineOf(shot))}]));
 const byIndex=new Map(shots.map(s=>[s.index,s]));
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
   const who=speakerOf(byIndex.get(i));
   if(!who)continue;
   if(!answers(name,who))return who;
   speaker=who;
  }
  if(!speaker)return '';
  return people.find(c=>c.name!==name&&c.actor.root.visible)?.name??'';
 }
 // A rig that was not posed again since the last frame still carries that
 // frame's performance. Take it off before adding this one.
 function rememberPose(actor){
  const joints=[actor.neck,actor.torso,...actor.arms.flatMap(a=>[a.shoulder,a.elbow,a.hand])];
  // Reuse storage across frames, including a long paused scrub.
  return joints.map(({quaternion:q})=>({q,base:q.clone(),after:q.clone()}));
 }
 // What this person hears of the current line, and how loudly they say it.
 function listen(name,shot,p,reduce){
  const local=p*shot.duration;
  const speaking=answers(name,speakerOf(shot));
  const {track,spoken}=lines.get(shot)??{track:voice?.(shot),spoken:reading(lineOf(shot))};
  const {level,accent,spread}=speaking&&track&&!reduce?articulation(track.key,track.offset+local):{level:0,accent:0,spread:0};
  return {local,speaking,spoken,level,accent,spread};
 }
 // Let the line register on the listener a beat later. No collective blink
 // on a cut, and never leave a mouth hanging open over the following shot.
 function expression(name,{local,speaking,spoken,accent,level,spread},shot,time,reduce){
  const ease=reduce?0:bump(local,speaking?0:.19,speaking?.37:.69,shot.duration-.29,shot.duration);
  const felt=(speaking?1:.38)*ease;
  const jaw=.81*level*smooth(0,.075,local)*smooth(0,.09,shot.duration-local);
  return {
   level:jaw,
   brow:clamp(spoken.brow*felt-.38*accent,-1,1),
   lids:reduce?0:blinkAt(name,time),
   smile:spoken.smile*felt*(.68-.24*level),
   spread:spread*ease,
   jaw
  };
 }
 function perform(person,shot,p,time,{reduce=false,authored=''}={}){
  const {actor,name,phase,pose}=person,{neck,torso}=actor;
  for(const {q,after,base} of pose){
   if(q.equals(after))q.copy(base);
   else base.copy(q);
  }
  if(!actor.root.visible)return;
  const heard=listen(name,shot,p,reduce);
  const {local,speaking,spoken,accent}=heard;
  const duration=shot.duration;

  // Eyes move first. Then the head catches up, followed by the shoulders.
  let eyeX=0,eyeY=0;
  if(!reduce&&!heads.has(authored)){
   const now=bearing(actor,position(focusFor(name,shot.index)));
   const before=shot.index?bearing(actor,position(focusFor(name,shot.index-1))):[0,0];
   const turn=smooth(.055,.54,local),follow=smooth(.17,.79,local);
   const glance=smooth(.008,.132,local);
   eyeX=(before[0]+(now[0]-before[0])*glance)*(1.12-.43*turn);
   eyeY=-(before[1]+(now[1]-before[1])*glance)*(2.1-.73*turn);
   // A momentary downward glance on a difficult admission.
   if(speaking&&spoken.smile<-.4){
    const down=bump(p,.26,.31,.52,.56);
    eyeX*=1-.56*down;eyeY-=.55*down;
   }
   const weight=speaking?.4:.64;
   neck.rotation.y+=(before[0]+(now[0]-before[0])*turn)*weight*.78;
   torso.rotation.y+=(before[0]+(now[0]-before[0])*follow)*weight*.22;
   neck.rotation.x+=(before[1]+(now[1]-before[1])*turn)*weight;
  }

  if(!reduce&&authored!=='contact'){
   const breath=sin(time*1.72+phase),shift=sin(time*.61+phase*1.7);
   torso.rotation.x+=.015*breath;neck.rotation.x-=.01*breath;
   torso.rotation.z+=.019*shift;neck.rotation.z-=.013*shift;
   neck.rotation.y+=.024*sin(time*.43+phase)+.011*sin(time*1.13+phase*2);
   if(speaking){
    // A small breath in before the line, then lean into it.
    torso.rotation.x+=-.026*bump(local,0,.14,.18,.42)+.046*bump(local,.2,.75,duration-.6,duration-.05);
    const phrase=bump(local,.12,.58,duration-.51,duration-.06);
    const question=spoken.asks?bump(local,duration-.95,duration-.38,duration-.24,duration):0;
    neck.rotation.x+=.105*accent-.102*question;
    neck.rotation.z+=(spoken.asks?.081:.037*sin(local*2.3+phase))*phrase;
    torso.rotation.y+=.059*sin(phase)*phrase;
   }else if(speakerOf(shot)&&!heads.has(authored)){
    // One listener in three or so answers the end of a line with a nod.
    if((seed(name)+shot.index)%3===0){
     const t=local-duration*.72;
     neck.rotation.x+=.13*bump(t,0,.16,.18,.44);
    }
   }
  }

  // The hand trails the head by a few frames and is home before the cut.
  const shape=speaking&&!hands.has(authored)&&gestures[spoken.gesture];
  if(!reduce&&shape&&duration>1.3){
   const arm=freeArm(actor);
   const delay=.12+(seed(name)%5)*.045;
   const lift=bump(local,delay,delay+(spoken.urgent?.55:.66),duration-.81,duration-.06);
   const arc=sin(Math.PI*lift),beat=.034*accent+.012*sin(local*3.1+phase);
   const [x,y,z]=shape.at;
   const wrist=smooth(delay+.14,delay+.78,local)*shape.roll+.12*sin(local*2.7+phase);
   if(arm.sign===1&&actor.sword?.visible){
    // A sword grip faces the other way from an open palm. Blending them
    // can flip through 180 degrees in the middle of a line. Keep the grip
    // and let the elbow lift first, with a much smaller roll of the hilt.
    const carry=lift*(.94+beat*4)*(spoken.urgent?1:.8);
    arm.shoulder.rotateX(-.084*carry);
    arm.elbow.rotateX(-.182*carry);
    arm.hand.rotateX(.14*carry);
    arm.hand.rotateY(.15*lift*wrist);
   }else{
    handAt(arm,[arm.sign*(x+.052*arc),y+beat,z+.065*arc],lift*(spoken.urgent?1:.86),arm.sign*wrist);
   }
  }

  if(actor.face)poseFace(actor.face,expression(name,heard,shot,time,reduce),eyeX,eyeY);
  for(const {q,after} of pose)after.copy(q);
 }
 return {
  apply(shot,p,time,options={}){
   for(const person of people)perform(person,shot,p,time,{...options,authored:options.authored?.(person.name,person)??''});
   const reduce=options.reduce??false;
   for(const [name,set] of Object.entries(voices))
    set?.(expression(name,listen(name,shot,p,reduce),shot,time,reduce));
  }
 };
}
