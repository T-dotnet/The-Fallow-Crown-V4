import {fail} from '../../shrine/arrival-frame.mjs';
import {arrival as paintArrival} from '../../shrine/arrival.mjs';
export {fail};
export {step} from '../../shrine/arrival.mjs';

export function arrival(load,id){
 const campaign=load.ownerDocument.documentElement?.dataset.encounter==='campaign';
 return paintArrival(load,id,campaign?'ford':undefined);
}

// Start the renderer without waiting for painting download or decode.
export async function boot(load,id,start){
 arrival(load,id);
 try{await start()}
 catch(error){
  console.error(error);
  fail(load,'The battlefield could not open. Check your connection and try again.');
 }
}
