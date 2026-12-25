// /shrine/figures.mjs. Mara's limbs go on before any costume is fitted.
import {soldier as original} from '../../shrine/figures.mjs';
import {sculptLimbs} from './sculpt.mjs';
import {expect} from './finish.mjs';
export * from '../../shrine/figures.mjs';
export function soldier(id,art,...rest){
 const actor=original(id,art,...rest);
 if(id==='mara'&&art?.paint)sculptLimbs(actor);
 return expect(actor,id);
}
