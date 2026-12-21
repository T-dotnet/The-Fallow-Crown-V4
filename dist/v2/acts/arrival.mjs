import {fail} from '../../shrine/arrival-frame.mjs';
import {illustratedRoot} from '../../v3/routes.mjs';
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
  const reason=String(error?.message||'');
  const missing=/fetch|module|network|load failed|importing/i.test(reason);
  const v3=load.ownerDocument?.documentElement?.dataset?.edition==='v3';
  const problem=missing?'Some battle files could not load. Try again.':
   'The battlefield could not open. Try again or return to Chapters.';
  const back=v3&&id==='glassfen'?{title:'Play standalone',href:illustratedRoot()+'glassfen/'}:
   {title:'Chapters',href:v3?illustratedRoot()+'acts/':'/v2/acts/'};
  fail(load,problem,back);
 }
}
