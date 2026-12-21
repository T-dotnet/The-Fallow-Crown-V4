import {flagstones,pavement} from './terrain-floor.mjs';
import {crossing,winch} from './terrain-gears.mjs';
import {runningWater} from './terrain-water.mjs';
import {masonry} from './terrain-stone.mjs';
import {inlays} from './terrain-inlay.mjs';
import {courtyardGarden} from './terrain-garden.mjs';
import {egrets} from './terrain-herons.mjs';
import {iceSheets} from './terrain-ice.mjs';
import {residues} from './terrain-hazards.mjs';
import {bells,bridges} from './board.mjs';
import {group,mix,smooth} from '../shrine/forge.mjs';

export function level(state,clip,reduce=false){
 const to=tide=>tide===2?.19:.02;
 if(!reduce&&clip?.event?.kind==='tide'){
  const tide=clip.event.tide;
  // The channels fill before the lip of the flood reaches the court.
  // On the ebb the water stays up until the front clears the last slab.
  const t=tide===2?smooth(.012,.256,clip.progress):smooth(.755,.979,clip.progress);
  return mix(to((tide+2)%3),to(tide),t);
 }
 return to(clip?.event?.kind==='tide'?clip.event.tide:state?.tide);
}

export function build(art){
 const court=group(art.solids);
 court.name='Sunken Choir';
 const stone=art.diorama?art.paint:masonry(art);
 flagstones().bake(court,stone).name='Terraces';
 pavement().bake(court,stone).name='The sun pavement';
 inlays().bake(court,stone).name='Lapis and brass course';
 courtyardGarden(art,court);
 const mechanisms=[...bells.map(id=>winch(art,id)),...bridges.map(id=>crossing(art,id))];
 const water=runningWater(art);
 const birds=egrets(art),ice=iceSheets(art),hazards=residues(art);
 function tick(time,view,reduce,state,clip){
  const t=reduce?2.4:time;
  art.u.sea.value=level(state,clip,reduce);
  water?.tick(t,reduce,state,clip);
  ice?.tick(t,reduce,state,clip);
  hazards?.tick(t,reduce,state,clip);
  for(const bird of birds)bird.tick(t,reduce,state,clip);
  for(const mechanism of mechanisms)mechanism.tick(t,reduce,state,clip);
 }
 return {court,mechanisms,tick,water,birds,ice,hazards};
}
