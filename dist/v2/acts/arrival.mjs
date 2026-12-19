import {arrival as paintArrival} from '../../shrine/arrival.mjs';
export {step} from '../../shrine/arrival.mjs';

export function arrival(load,id){
 const campaign=load.ownerDocument.documentElement?.dataset.encounter==='campaign';
 return paintArrival(load,id,campaign?'ford':undefined);
}

export function fail(load,message){
 load.hidden=false;
 const play=load.ownerDocument.getElementById('play');
 if(play)play.inert=true;
 load.querySelector('#progress').hidden=true;
 load.querySelector('#loading').textContent=message;
 const rescue=load.querySelector('#rescue');
 rescue.hidden=false;
 rescue.querySelector('button').onclick=()=>location.reload();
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
