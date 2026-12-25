// /v4/diorama/film.mjs. V4a's cut scenes already round and comb their cast.
// Here the players take Version 5's build first.
import {miniatures as original} from '../../v4/diorama/film.mjs';
import {actorOf,settled} from './finish.mjs';
import {fit} from './stance.mjs';
export * from '../../v4/diorama/film.mjs';
export function miniatures(art,roots,options){
 if(art.illumination)for(const root of roots){
  if(!root)continue;
  const actor=actorOf(root);
  if(actor&&!actor.civilian&&!actor.moveShoulders)fit(actor);
  settled(root);
 }
 return original(art,roots,options);
}
