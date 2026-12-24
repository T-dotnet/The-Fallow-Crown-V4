// The company of the dioramas, for every screen that is not a battle. Mara
// gets her new limbs before she is dressed. The rest waits for `finish`.
import {soldier as original} from '/shrine/figures.mjs';
import {sculpt,detail} from '../figures.mjs';
export * from '/shrine/figures.mjs';
const waiting=new Map();
export const expect=(actor,id)=>{if(actor?.root)waiting.set(actor,id);return actor};
export function soldier(id,art,...rest){
 const actor=original(id,art,...rest);
 if(id!=='mara'||!art?.paint)return actor;
 sculpt({mara:actor});return expect(actor,id);
}
export function finish(actor){
 const id=waiting.get(actor);if(!id)return;
 waiting.delete(actor);
 detail({[id]:actor},{units:[{id,side:'hero'}]});
}
