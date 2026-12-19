import {makeActionFocus} from '../shrine/action-focus.mjs';
import {lerp,mix,smooth} from '../shrine/forge.mjs';

// V1 shares these controllers in the later acts and retains its own
// restrained desktop camera. Touch devices still use their fixed cuts.
export function followAction({phone,edition,auto,cinema,reduce}){
 return !!cinema&&!reduce&&(!!phone||!!auto&&String(edition)!=='1');
}

function between(a,b,k){
 if(k<=0)return a;
 if(k>=1)return b;
 const turn=b.yaw-a.yaw;
 return {yaw:a.yaw+Math.atan2(Math.sin(turn),Math.cos(turn))*k,
  pitch:mix(a.pitch,b.pitch,k),span:a.span*(b.span/a.span)**k,look:lerp(a.look,b.look,k)};
}

// Use the actors' projected silhouettes, the actual route across steps and
// the intervening scenery to compose a single shot. The input camera stays
// independent, including when a player stops Auto between two blows.
export function battleFocus(){
 const director=makeActionFocus();
 let previous,from,priorEvent;
 function clear(){previous=from=priorEvent=null}
 function reset(){clear();director.reset()}
 function interrupt(time){clear();director.interrupt(time)}
 function follow(base,options){
  const {event,progress=1,phone}=options;
  const shot=director.follow(base,options);
  if(shot===base){clear();return base}
  if(phone||!event)return shot;
  if(priorEvent!==event){
   from=previous||base;priorEvent=event;
   // A cut between distant groups keeps the attack legible. Never make
   // a rapid orbit around the court just to reach the next approach.
   if(previous){
    const distance=Math.hypot(...previous.look.map((v,i)=>v-shot.look[i]));
    if(distance>previous.span*.62||Math.cos(previous.yaw-shot.yaw)<.52)from=shot;
   }
   previous=shot;
  }
  // Hold through the contact and the follow-through. A sequence of orders
  // (including a response or a parry) only returns to the board once.
  const running=event.kind==='move'||event.kind==='enemy-move';
  return between(from,shot,smooth(0,running?.21:.255,progress));
 }
 return {follow,reset,interrupt,get live(){return director.live}};
}
