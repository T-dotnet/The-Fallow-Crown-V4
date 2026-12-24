// Film views of the same terraces, gates, lifts and winches used in play.
// No campaign or encounter state is created while the reel is running.
import {dot,shift,sub} from '../shrine/forge.mjs';
import {skyline} from '../v2/sanctuary-sky.mjs';
import {board as survey} from './maps.mjs';
import {buildLand} from './land.mjs';

export async function vardaStage(art,reel){
 const board=survey(reel.battle),u=art.u;
 // A tray goes with the district it frames, out of the lamplit cutaway.
 const original=new Set(art.hidden.children.filter(o=>!o.userData.tray));
 const court=await buildLand(art,board);
 await court.ready;
 const sky=board.boss?null:await skyline(art);
 const backdrop=art.hidden.children.filter(o=>!original.has(o));
 const release=reel.shots.some(s=>s.event==='release')?
  (await import('./film-windows.mjs')).lampDistrict(art):null;
 const state={bells:reel.phase==='out'?board.controls:[],broken:[],ice:{},fire:{},tide:0};
 // A cutaway can complete one mechanism on camera. Derive the previous
 // and next positions from the shot index so that scrubbing is reversible.
 const operation=reel.shots.find(s=>s.operate);
 const before=operation&&state.bells.filter(tile=>tile!==operation.operate);
 const anchors={water:[0,board.boss?.038:board.seaLevels[0],0],...release?.anchors};
 const subjects=new Map();
 for(const {landmark} of reel.shots){
  if(!landmark)continue;
  const mesh=court.root.getObjectByName(landmark);
  if(!mesh)throw Error('Missing film landmark '+landmark+' in '+board.id);
  anchors[landmark]=mesh.getWorldPosition(mesh.position.clone()).toArray();
  let assembly=mesh;
  while(assembly.parent!==court.root)assembly=assembly.parent;
  subjects.set(landmark,assembly);
 }
 const signal=reel.shots.find(s=>s.event==='signal');
 const rooftop=signal&&await (await import('./film-signal.mjs')).roofSignal(art,anchors[signal.landmark]);
 let revealed;
 function tick(time,view,reduce,active,shot={},t=0){
  if(revealed){revealed.visible=false;revealed=null}
  rooftop?.(shot.event==='signal',time,t);
  const lights=!!release&&shot.event==='release';
  court.root.visible=!lights;
  for(const o of backdrop)o.visible=!lights;
  if(release)release.root.visible=release.sky.visible=lights;
  if(lights){release.update(time,t,view,reduce);return}
  u.sea.value=anchors.water[1];u.tide.value=0;u.veil.value=court.mist;
  let clip;
  if(operation){
   state.bells=shot.index>=operation.index||reduce?board.controls:before;
   if(board.id==='witness')state.readings=state.bells.length?3:2;
   if(shot.index===operation.index&&!reduce){
    const event={kind:'interact',to:operation.operate};
    if(board.id==='witness')Object.assign(event,{order:'witness',signal:{readings:3}});
    clip={event,progress:t};
   }
  }
  court.update(time,state,view,reduce,clip);
  // The tactical orbit ordinarily hides a building between its lens
  // and a tile. Here that building is the subject of the shot.
  const subject=subjects.get(shot.landmark);
  if(subject&&!subject.visible){subject.visible=true;revealed=subject}
  sky?.(view);
 }
 // A horse is longer than the standard shot crop. Keep the bit, lance,
 // plume and pennant in the near plane when framing her at eye level.
 function foreground(shot,view,toward,poses){
  if(shot.event==='signal')return 2.17;
  const rider=poses.veyra;
  if(!rider||shot.event==='release'||shot.hide?.includes('veyra'))return 0;
  const center=shift(rider.pos,0,1.65);
  return dot(sub(center,view.look),toward)+2.16;
 }
 return {board,island:{dusk:court.dusk,anchors,tick,foreground}};
}
