// Both views start each clip on the previous state. Close the jaws after
// the hero enters and open them before the return arc starts.
import {smooth} from '../../shrine/forge.mjs';
export function bitePose(s,event,t,reduce){
 const taking=event?.order==='swallow',release=event?.order==='release';
 if(!taking&&!release)return {closed:s.units.some(u=>u.swallowed)?1:0};
 const time=reduce?1:t,travel=smooth(.11,.89,time);
 return {hero:taking?event.victim:event.actor,inward:taking?travel:1-travel,
  closed:taking?smooth(.7,.99,time):1-smooth(.01,.3,time)};
}
