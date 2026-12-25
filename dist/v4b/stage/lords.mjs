// /lantern/cast.mjs. The heroic lords stand four metres tall, in battle and
// on film.
import {createCast as original} from '../../lantern/cast.mjs';
import {enthrone} from './finish.mjs';
export * from '../../lantern/cast.mjs';
export async function createCast(...given){
 const cast=await original(...given);
 if(cast.lord?.root)enthrone(cast.lord);
 return cast;
}
