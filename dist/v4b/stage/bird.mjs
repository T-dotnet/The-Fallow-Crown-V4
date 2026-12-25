// /lantern/bird-actor.mjs. Bill, talons and jewels turn round. The quills are
// already fine, and the nests belong to the board.
import {makeBird as original} from '../../lantern/bird-actor.mjs';
import {round} from './round.mjs';
import {mobileDisplay} from '../../shrine/resolution.mjs';
export * from '../../lantern/bird-actor.mjs';
const feathered=o=>{const a=o.geometry.attributes.uv;let n=0;for(let i=0;i<a.count;i+=9)if(a.getX(i)>15)n++;return n*18>a.count};
export function makeBird(...given){
 const actor=original(...given);
 if(!mobileDisplay())round(actor.root,{level:2,crease:46,gem:18,only:o=>!feathered(o)});
 return actor;
}
