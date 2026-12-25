// /lantern/foes.mjs
import {makeFoes as original} from '../../lantern/foes.mjs';
import {proportion} from './finish.mjs';
export * from '../../lantern/foes.mjs';
export async function makeFoes(...given){
 const foes=await original(...given);
 Object.values(foes).forEach(proportion);
 return foes;
}
