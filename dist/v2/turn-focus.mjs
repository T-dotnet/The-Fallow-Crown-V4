import {isV4} from '../v3/routes.mjs';
import {mix,smooth} from '../shrine/forge.mjs';
import {frameSquare} from './framing.mjs';
import {walkTravel} from './effects-steps.mjs';

// A preview can reveal a distant tile without ending manual turn tracking.
export function focusLock(id,sea,height,auto){
 return {id,sea,height,follow:isV4()&&!auto};
}

// Use the visible event's actor. The resolved state can already belong to
// the next hero while an enemy is still crossing the board or attacking.
export function trackActor(cam,lock,state,event,{size,bounds,length,reduce,height}){
 if(!lock?.follow)return;
 const unit=state.units.find(u=>u.id===event.actor&&u.hp&&!u.safe&&!u.yielded);
 if(!unit)return;
 const path=event.kind==='move'&&event.path?.length>1?event.path:[unit.at];
 const start={...cam};
 const stops=path.map(id=>{
  const next={...start};
  frameSquare(next,size,bounds,id,lock.sea,height,true);
  return next;
 });
 const last=stops.length-1,arrival=Math.min(.3,.22/length);
 // Follow ground travel rather than the rise and fall of individual steps.
 // Sample from a fixed start so fast playback and seeking have the same aim.
 return progress=>{
  const travel=reduce?(progress<.5?0:last):last?walkTravel(event,progress):0;
  const i=Math.min(Math.floor(travel),last),a=stops[i],b=stops[i+1]||a;
  const ease=reduce?1:smooth(0,arrival,progress);
  for(const key of ['x','z','zoom'])cam[key]=mix(start[key],mix(a[key],b[key],travel-i),ease);
 };
}
