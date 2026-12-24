import {frameBudget} from '../shrine/frame-budget.mjs';
import {villageQuality} from '../shrine/resolution.mjs';

// The idle court intentionally skips display refreshes. Only measure the
// first callback following a draw. Timing the gap between draws instead
// counts those skipped refreshes as work, which can keep a still scene
// on a blurry setting long after the action has ended.
export function battleResolution(apply){
 const budget=frameBudget();
 let width,height,mode,scale=1,drawn=null,watching=false,overview=false;
 function pause(){
  watching=false;drawn=null;budget.reset();
 }
 function resize(w,h,quality){
  pause();
  width=w;height=h;mode=quality;scale=1;overview=false;
  apply(width,height,scale,mode);
 }
 // A film may still shed resolution to keep moving, but never takes it back
 // mid-shot: a picture that sharpens and softens again reads as a blur
 // switching off and on.
 function frame(now,paused,briefing=false,filming=false){
  // The fixed briefing camera can use the same native phone budget as
  // a village. Don't carry a slow approach or a restart into this view.
  if(mode==='auto'&&briefing!==overview){
   pause();
   overview=briefing;scale=1;
   apply(width,height,scale,briefing?villageQuality(width,height,mode):mode);
   return true;
  }
  if(paused||briefing||mode!=='auto'){
   if(watching)pause();
   return false;
  }
  watching=true;
  if(drawn===null)return false;
  const elapsed=now-drawn;
  drawn=null;
  const next=budget.sample(elapsed,scale);
  if(next===scale||filming&&next>scale)return false;
  scale=next;
  // Only the physical buffer changes. Keep the camera, HUD measurements
  // and hit testing in CSS pixels, including during a continuous drag.
  apply(width,height,scale,mode);
  return true;
 }
 function rendered(now){if(watching)drawn=now}
 return {resize,frame,rendered,pause};
}
