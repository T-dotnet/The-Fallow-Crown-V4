// The heroic lords in their films, turned round as on their dioramas.
import {createCast as original} from '/lantern/cast.mjs';
import {enthrone} from '../lantern/carve.mjs';
export * from '/lantern/cast.mjs';
export async function createCast(art,board,state){
 const cast=await original(art,board,state);
 if(cast.lord?.root)enthrone(cast.lord,{cold:board.id==='rimeway'});
 return cast;
}
