import {makeActionFocus} from '../shrine/action-focus.mjs';
import {lerp,mix,smooth,sin,cos,PI} from '../shrine/forge.mjs';

// Original desktop tracking move, shared by manual V2 and V3 play.
// The optical fit can then protect either end of a particularly long shot.
export function manualBeat(base,from,to,t,toward,ratio){
 const dist=Math.hypot(to[0]-from[0],to[2]-from[2]);
 const k=smooth(0,.27,t)*(1-smooth(.71,1,t));
 const swing=Math.sin(t*Math.PI)-.48;
 const focus=lerp(from,to,dist>3?smooth(.14,.61,t)*.73+.14:.48);
 const side=cos(toward-base.yaw+PI/2)>0?1:-1;
 const angle=toward+side*PI/2;
 const yaw=base.yaw+Math.atan2(sin(angle-base.yaw),cos(angle-base.yaw))*.46*k;
 const span=Math.max(4.5+Math.min(dist,4)*.68,3.98*ratio);
 focus[1]+=1+.23*swing;
 return {look:lerp(base.look,focus,k),span:base.span*Math.pow(span/base.span,k),yaw,pitch:mix(base.pitch,.31,k)};
}

// V1 shares these controllers in the later acts and retains its own
// restrained desktop camera. Touch devices still use their fixed cuts.
export function followAction({phone,edition,auto,cinema,reduce}){
 return !!cinema&&!reduce&&(!!phone||!!auto&&String(edition)!=='1');
}

// A rite has its own director. A tight cut to its caster can leave the
// entire apparition behind the camera. Keep Fast on its short field cuts.
export function summonShot(order,{auto,fast,third=false}){
 if(fast)return false;
 if(order==='charge'||order==='decree')return !auto;
 return (!auto||third)&&['vesna','oath','harvest','deluge','veyrahour'].includes(order);
}

export function between(a,b,k){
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
