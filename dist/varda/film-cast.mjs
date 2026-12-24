// Keep the local skeleton's role intact. A script addresses Lida by
// "torch", while her feet and wrists use the medic's joint solver.
import {soldier} from '../shrine/figures.mjs';
import {sin,smooth,PI} from '../shrine/forge.mjs';
import {dress,recruit} from './cast.mjs';
import {item,job} from './gear.mjs';

async function mounted(art){
 const {veyra}=await import('./cast-veyra.mjs');
 const a=veyra(art);
 const head=a.root.getObjectByName('Veyra’s gaze'),key=a.root.getObjectByName('The Last Key');
 // The original riding rig caches its last sample. Remove only the
 // additional acting before sampling it again, even on a paused frame.
 const base=head.rotation.clone();
 a.perform=(shot,verb,t,time)=>{
  head.rotation.copy(base);
  const yieldKey=verb==='bow'||verb==='lower';
  const riding=verb?.[0]==='walk';
  a.tick(time,false,{progress:t,action:yieldKey?'win':riding?'boss':'idle',result:yieldKey||verb==='yielded'?'win':''});
  base.copy(head.rotation);
  const lift=smooth(.03,.63,t),ease=lift*(1-smooth(.77,1,t));
  key.rotation.z=verb==='warn'||verb==='draw'?-.521*ease:0;
  if(verb==='watch')head.rotation.y+=.29*sin((t-.5)*PI);
  if(verb==='turn')head.rotation.y+=.62*lift;
  if(verb==='nod')head.rotation.x+=.231*sin(PI*smooth(.04,.77,t));
  if(shot.caption?.speaker?.includes('Veyra'))head.rotation.x+=.041*sin(PI*t)*sin(time*4.9);
 };
 return a;
}

export async function player(art,id,profile,board){
 if(id==='veyra')return mounted(art);
 if(id==='mara'){
  const a=soldier('mara',art);
  if(art.illumination)(await import('../v4/diorama/film.mjs')).sculpted(art,a);
  if(profile&&job(profile.job)&&item(profile.weapon)?.slot==='weapon'&&item(profile.shield)?.slot==='shield')dress(a,art,profile);
  return a;
 }
 if(['scribe','baker','council','surveyor'].includes(id)){
  return (await import('./film-residents.mjs')).resident(id,art);
 }
 if(['mire','extra','thorn'].includes(id)){
  const name=id==='thorn'?(['cistern','salvage'].includes(board.id)?'Ram':'Hound'):id;
  return (await import('./cast-patrol.mjs')).levy(art,board,{id,name});
 }
 const a=recruit(id,art);
 a.speaker={torch:'Lida',marshal:'Marko'}[id];
 return a;
}
