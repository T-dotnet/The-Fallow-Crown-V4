// A calmer camera for Auto, shared by both battles. It asks the game where the
// action is, then keeps more of the board in view, limits how far the court
// turns, and moves between subjects in one continuous glide. Manual play keeps
// the game's own camera. Stands in for /v2/action-camera.mjs by import map.
import {battleFocus as original} from '/v2/action-camera.mjs';
import {makeActionFocus} from '/shrine/action-focus.mjs';
export {manualBeat,followAction,summonShot} from '/v2/action-camera.mjs';
const near=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b)),limit=(x,a,b)=>Math.max(a,Math.min(b,x));

// Frame an ordinary action: about half the board, seen from close to home.
export function calm(shot,base,phone){
 const least=Math.min(phone?9.2:12.6,base.span*.86);
 return {look:shot.look,span:limit(shot.span*1.3,least,Math.max(least,base.span*.74)),
  yaw:base.yaw+limit(near(shot.yaw,base.yaw)*.45,-.32,.32),pitch:Math.max(shot.pitch,base.pitch-.15)};
}
// A giant needs its height. Keep the composed size and soften only the turn.
export function grand(shot,base,phone){
 return {look:shot.look,span:limit(shot.span*1.04,phone?9.2:12.6,Math.max(phone?9.2:12.6,base.span*.8)),
  yaw:base.yaw+limit(near(shot.yaw,base.yaw)*.5,-.4,.4),pitch:Math.max(shot.pitch,base.pitch-.24)};
}
// One critically damped glide: no cuts, no overshoot, the same at any frame rate.
export function glide(rate=4.6){
 let at=null,speed=null,last=0;
 const pack=v=>[...v.look,Math.log(v.span),v.yaw,v.pitch];
 const view=a=>({look:a.slice(0,3),span:Math.exp(a[3]),yaw:a[4],pitch:a[5]});
 function step(goal,now){
  const to=pack(goal);
  if(!at||now<last||now-last>1.2){at=to;speed=to.map(()=>0);last=now;return goal}
  const dt=now-last,fall=Math.exp(-rate*dt);last=now;
  to[4]=at[4]+near(to[4],at[4]);
  at=at.map((x,i)=>{const d=x-to[i],k=(speed[i]+rate*d)*dt;speed[i]=(speed[i]-rate*k)*fall;return to[i]+(d+k)*fall});
  return view(at);
 }
 return {step,clear(){at=null},get live(){return !!at},
  far(goal){return !!at&&pack(goal).some((x,i)=>Math.abs(i===4?near(x,at[4]):x-at[i])>.012)}};
}
export function battleFocus(){
 const hand=original(),eye=makeActionFocus(),slide=glide();
 let auto=false,raw=null;
 function reset(){hand.reset();eye.reset();slide.clear();raw=null}
 return {
  follow(base,options){
   if(!options.auto){if(auto)reset();auto=false;return hand.follow(base,options)}
   if(!auto){hand.reset();auto=true}
   const shot=eye.follow(base,options);
   raw=shot===base?base:calm(shot,base,options.phone);
   if(!slide.live)slide.step(base,options.time);
   return slide.step(raw,options.time);
  },
  reset,get target(){return raw},
  interrupt(time){hand.interrupt(time);eye.interrupt(time);slide.clear();raw=null},
  get live(){return auto?eye.live||slide.live:hand.live}};
}
