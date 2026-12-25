// /shrine/colossus.mjs
import {colossus as original} from '../cast/shrine/colossus.mjs';
import {round} from './round.mjs';
import {mobileDisplay} from '../../shrine/resolution.mjs';
export * from '../cast/shrine/colossus.mjs';
export function colossus(art){
 const giant=original(art);
 if(!mobileDisplay())round(giant.root,{level:2,crease:46,gem:18});
 return giant;
}
