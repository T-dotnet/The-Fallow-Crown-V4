import {winterNames,isContract} from './winter-index.mjs';

// Each heirloom belongs to a particular victory. Leave eligibility in the
// profile so a slot load, shop visit or replay never has to mint a second copy.
export const winterDrops=Object.freeze([
 ['scales','pavise','Baker’s Pavise','shield','Take 3 less damage from attacks if you haven’t moved this turn.'],
 ['furrow','hook','Reaping Hook','weapon','Strike deals 4 extra damage to a wounded target.'],
 ['orchard','briar','Briar Crown','shield','Counter deals 4 extra damage.'],
 ['weir','rime','Rimeglass','shield','Your Lightning can’t hurt you. On ice, take 4 less damage from attacks.'],
 ['mill','mallet','Millstone Maul','weapon','Strike deals 5 extra damage before you move.'],
 ['letter','quill','Jade Quill','weapon','Lightning deals 3 extra damage to each foe it hits.'],
 ['rope','chime','Split Chime','shield','Shield bash deals 3 extra damage to its target.'],
 ['thresh','sickle','Harvest Moon','weapon','Strike and Lunge deal 3 extra damage.'],
 ['thresh','sheaf','Last Sheaf','shield','Take 2 less damage from attacks. Bash deals 1 extra damage to its target.'],
 ['honey','comb','Honeycomb','shield','Venom deals no damage. Take 1 less damage from attacks.'],
 ['saltroad','lance','Caravan Lance','weapon','Strike deals 4 extra damage after you move.'],
 ['gorge','nightstar','Night Star','weapon','While your lantern is lit, Strike and Lightning deal 4 extra damage.']
].map(([drop,id,name,slot,description])=>Object.freeze({
 drop,id,name,slot,description,
 requirement:isContract(drop)?'Tavern contract · '+winterNames[drop]:
  drop==='thresh'?'Defeat the Gilded Thresher':'Clear '+winterNames[drop]
})));
export const spoilsFor=map=>winterDrops.filter(k=>k.drop===map);

// Called only for a hit on a living, vulnerable foe. The event also records
// the actor because a recruit can use a strike without carrying Mara’s gear.
export function winterBonus(s,e,target){
 if(e.actor!=='mara'||!s.loadout)return 0;
 const {job,shield,weapon,trait}=s.loadout;
 const {kind}=e;
 if(kind==='bash'&&target.at===e.to){
  return (job==='founder'?3:0)+(shield==='chime'?3:shield==='sheaf'?1:0);
 }
 if(kind==='counter')return shield==='briar'?4:0;
 if(kind==='lunge')return weapon==='sickle'?3:0;
 if(kind!=='strike'&&kind!=='lightning')return 0;
 const echo=trait==='aftertone'&&s.ward?2:0;
 if(weapon==='nightstar'&&s.light)return echo+4;
 if(kind==='lightning')return echo+(weapon==='quill'?3:0);
 if(weapon==='mallet'&&!s.moved)return echo+5;
 if(weapon==='lance'&&s.moved||weapon==='hook'&&target.hp<target.max)return echo+4;
 return echo+(weapon==='sickle'?3:0);
}

const attacks=new Set(['spear','arrow','charge','slam','incense','toll','judgment']);
export function protection(s,source){
 const {shield,trait}=s.loadout??{};
 if(source==='burn'&&shield==='reliquary'||source==='lightning'&&shield==='rime'||
   source==='poison'&&shield==='comb')return Infinity;
 if(!attacks.has(source))return 0;
 const lantern=trait==='watchlight'&&s.light?2:0;
 if(shield==='reliquary'&&s.hp*2<s.max||shield==='pavise'&&!s.moved)return lantern+3;
 if(shield==='rime'&&s.ice[s.at])return lantern+4;
 return lantern+(shield==='sheaf'?2:shield==='comb'?1:0);
}
