// /v4/scene/sculpt.mjs. The films and the company page also fit Mara's new
// limbs. A second fitting would only replace them with themselves.
import {sculptLimbs as original} from '../../v4/scene/sculpt.mjs';
export * from '../../v4/scene/sculpt.mjs';
const fitted=new WeakSet();
export function sculptLimbs(actor){
 if(!fitted.has(actor)){original(actor);fitted.add(actor)}
 return actor;
}
