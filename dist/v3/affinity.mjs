// Two independent rolls. The second percentage is conditional on a spirit
// appearing. A plain cast still brings a neutral visitor one time in ten.
import {weatherEdition} from './weather.mjs';

const jobs={
 cantor:['any',5,15],saint:['any',5,25],stargazer:['any',8,25],
 censer:['fire',10,30],scribe:['ice',10,30],storm:['storm',10,30]
};
const weapons={
 sceptre:['any',5,15],quill:['storm',8,20],nightstar:['storm',6,20],
 sabre:['fire',8,20],vesper:['fire',6,20],hook:['ice',8,20],hornblade:['ice',6,20]
};
const actions={
 pyre:['fire',8,20],whiteout:['ice',8,20],tempest:['storm',8,20],
 polestar:['storm',8,20],hook:['ice',6,15],pin:['storm',6,15]
};
const traits={
 reservoir:['any',3,10],incense:['fire',5,15],deepfreeze:['ice',5,15],
 grounded:['storm',5,15],conjunction:['any',4,15]
};
const relics={quarry:['any',4,15],rimeway:['ice',8,20],stormlift:['storm',8,20],daybreak:['fire',10,25]};
const labels={any:'All',fire:'Fire',ice:'Ice',storm:'Storm'};
const read=(table,id)=>Object.hasOwn(table,id)?table[id]:undefined;
const entries={job:jobs,weapon:weapons,trait:traits,action:actions,relic:relics};
export function affinityCopy(slot,id){
 if(!weatherEdition())return '';
 const v=slot==='skill'?read(traits,id)||read(actions,id):read(entries[slot]||{},id);
 if(!v)return '';
 const [kind,call,bond]=v;
 return ' '+labels[kind]+' spirits · +'+call+'% summon, +'+bond+'% friendly.';
}

export function spiritOdds(s,element,actor,order){
 let chance=10,friendly=0;
 const source=[];
 if(s?.spiritVersion===1&&actor?.side==='hero'){
  const kit=actor.loadout||{};
  for(const [key,id] of [['job',kit.job],['weapon',kit.weapon],['trait',kit.trait],
   ['action',order],['relic',actor.heroic?.weapon]]){
   const boost=read(entries[key],id);
   if(!boost||boost[0]!=='any'&&boost[0]!==element)continue;
   chance+=boost[1];friendly+=boost[2];source.push({key,id,chance:boost[1],friendly:boost[2]});
  }
 }
 return {chance:Math.min(40,chance),friendly:Math.min(90,friendly),source};
}
