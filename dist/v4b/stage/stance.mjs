// /v4/scene/stance.mjs
import {fitStance as townsfolk} from '../../v4/scene/stance.mjs';
import {fitStance as fit} from '../cast/v4/scene/stance.mjs';
export * from '../../v4/scene/stance.mjs';
export {fit};
const leads=new Set(['mara','archer','mage']),sized=new WeakSet();
// The painter calls this while it dresses the company, just before it sizes
// the heads. It already draws in those of the three leads.
export function fitStance(actor){
 if(actor?.civilian)return townsfolk(actor);
 fit(actor);
 if(!actor?.neck||actor.fen||leads.has(actor.id)||sized.has(actor))return;
 sized.add(actor);
 for(const part of actor.neck.children)if(part.isMesh)part.scale.multiplyScalar(.88);
}
