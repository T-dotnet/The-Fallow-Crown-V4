// /v4/diorama/figures.mjs. The company page finishes its own figures.
import {detail as original} from '../../v4/diorama/figures.mjs';
import {settled} from './finish.mjs';
export * from '../../v4/diorama/figures.mjs';
export function detail(units,state){
 for(const {id} of state.units)if(units[id])settled(units[id].root);
 return original(units,state);
}
