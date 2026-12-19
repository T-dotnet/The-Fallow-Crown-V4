import {bySeat} from './companions.mjs';
import {heroes} from './gems-core.mjs';

// Equipment belongs to a place, even while its companion is in reserve.
// The original save keys stay private to the equipment controls.
export function equipmentPlaces(profile){
 return Object.fromEntries(heroes.map((seat,index)=>{
  const member=bySeat(profile,seat),place=index?'Place '+index:'Captain';
  return [seat,{place,name:member?.name||place,mark:member?.mark||'home',
   portrait:member?.portrait,empty:!member}];
 }));
}
export const openPlaceHint='Deploy a companion at the village inn to use this gear.';
const destinations={title:'Title',menu:'Menu',chapters:'Chapters',map:'Map',diary:'Diary',
 jobs:'Jobs',village:'Village',relics:'Relics',gems:'Gems',battle:'Battle',ending:'Ending'};
export const returnLabel=(page,fallback='Map')=>Object.hasOwn(destinations,page)?destinations[page]:fallback;
