import {support,stanceYaw} from './effects-steps.mjs';
import {board,varda} from './edition.mjs';

// The original processions are seekable. Give their cameras and actors
// the same positions as the V2 battlefield, including ice and the lamp.
function stage(s,e,sea){
 const poses={},allies=[];
 for(const a of s.units){
  poses[a.id]={pos:support(s,a.at,sea),yaw:stanceYaw(a.at,a.face),dead:!a.hp};
  if(a.side==='hero'&&a.id!=='mara')allies.push(a);
 }
 if(e.order==='oath'){
  // The old scene always carried the ward to Mara. In V2 Tovin can
  // protect either companion or catch the returning wave himself.
  const target=s.units.find(a=>a.hp&&a.side==='hero'&&a.at===e.to);
  if(target&&target.id!=='mara'){
   poses.captain=poses.mara;
   poses.mara=poses[target.id];
   if(target.id!=='guard')delete poses[target.id];
  }
  return [{allies},{actor:e.actor,kind:'sanctuary'},poses];
 }
 const damage=e.hits.filter(h=>h.damage>0).map(h=>({id:h.id,amount:h.damage}));
 return [{allies},{actor:e.actor,kind:'vesna',damage},poses];
}

export async function makeSummons(art,units,state,giant){
 const mara=state?.units.find(a=>a.id==='mara'),kit=mara?.loadout;
 const [ferry,queen,seal]=await Promise.all([
  units.guard?import('../shrine/oath.mjs'):null,
  kit?.job==='founder'||kit?.active==='vesna'||mara?.uses?.vesna!=null?import('../shrine/vesna.mjs'):null,
  !varda&&mara?.uses?.harvest!=null?import('../shrine/harvest.mjs'):null
 ]);
 const survey={point:board.point,foot:(s,id)=>support(s,id,art.u.sea.value)};
 const mill=seal?.makeHarvest(art,survey,units,giant);
 const shows={oath:ferry?.makeOath(art),vesna:queen?.makeVesna(art,units,giant)};
 let playing;
 function camera(s,e,t,ratio,wide){
  if(mill&&e.order==='harvest')return mill.camera(s,e,t,ratio,wide);
  const show=shows[e.order];
  if(!show)return wide;
  const [state,event,poses]=stage(s,e,art.u.sea.value);
  return show.camera(state,event,t,ratio,poses,wide);
 }
 function update(s,e,t,time,reduce,view){
  mill?.update(s,e,t,time,reduce,view);
  const show=shows[e?.order];
  if(playing&&playing!==show)playing.update(null,null,1,time,true);
  playing=show;
  if(!show)return;
  const [state,event,poses]=stage(s,e,art.u.sea.value);
  show.update(state,event,t,time,reduce,poses,view);
 }
 return {camera,update};
}
