// The giant of this film, rounded as on its diorama.
import {colossus as original} from '/shrine/thresher-rig.mjs';
import {round} from '../realm/round.mjs';
import {mobileDisplay} from '../../../shrine/resolution.mjs';
export * from '/shrine/thresher-rig.mjs';
export function colossus(art){
 const giant=original(art);
 if(!mobileDisplay())round(giant.root,{level:2,crease:46,gem:18});
 return giant;
}
