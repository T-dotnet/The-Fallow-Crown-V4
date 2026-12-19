import {soldier} from '../shrine/figures.mjs';
import {recruit} from '../shrine/companions.mjs';
import {wearJob} from '../shrine/vesture.mjs';
import {wearGear} from '../shrine/gear.mjs';
import {dressIvo} from './ivo.mjs';
import {dressSela} from './sela.mjs';

// The Choir and standalone scenes keep their original three leads. A
// campaign's saved formation can be smaller, including Mara travelling alone.
const original=[{id:'mara'},{id:'ivo'},{id:'sela'}];
const roles={ivo:'archer',sela:'mage'};
export function company(art,state){
 const heroes=state?state.units.filter(a=>a.side==='hero'):original;
 const units={};
 for(const {id,recruit:role,loadout} of heroes){
  if(id==='mara'){
   const mara=soldier(id,art);
   if(loadout){
    wearJob(mara,art,loadout.job);
    wearGear(mara,art,loadout);
   }
   mara.root.scale.setScalar(1);
   units.mara=mara;
   continue;
  }
  // Keep the rig's original id for the shared motion solver. In particular
  // Ivo's draw uses 'archer' and Sela's held staff uses 'mage'.
  const ally=recruit(role||roles[id]||id,art);
  if(id==='ivo')dressIvo(ally,art).root.scale.setScalar(.985);
  if(id==='sela')dressSela(ally,art).root.scale.setScalar(.975);
  units[id]=ally;
 }
 return units;
}
