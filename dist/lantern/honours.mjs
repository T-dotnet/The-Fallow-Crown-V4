// The fields share one reliquary. A trophy is a fact about a victory,
// never a number that can be multiplied by loading or replaying a win.
import {fitRewards,heroicCalls,heroicCall} from '../v3/heroic/rewards.mjs';
export const spoils=[
 {id:'firebird',order:'summon',label:'The Phoenix',relic:'Ashen Plume',effect:'Burn every enemy for 11 fire damage and revive one fallen hero at half health.',perk:'Begin with 6 extra HP. Standing fire cannot hurt you.',mark:'ember'},
 {id:'rampart',order:'bastion',label:'The Gatekeeper',relic:'Rampart Clasp',effect:'A pair of shields guards the whole company through the next attack on each hero.',perk:'Take 3 less damage from every hit.',mark:'guard'},
 {id:'seedvault',order:'harbour',label:'The Ferryman',relic:'Golden Sheaf',effect:'Restore 15 HP to each living hero and wash every flame off the field.',perk:'Recover 4 HP at the start of every turn.',mark:'tonic'},
 {id:'daybreak',order:'river',label:'The Open River',relic:'Crown of Dawn',effect:'Unleash the spillway. Hit every enemy for 16 damage and silence ordinary enemies this round.',perk:'Gain 1 AP at the start of every turn.',mark:'crown'}
];
export const prize=id=>spoils.find(x=>x.id===id);
export function relics(profile){
 const unlocked=new Set(spoils.map(x=>x.id).filter(id=>profile.cleared?.includes(id))),out={};
 for(const key of ['mara','ivo','sela']){
  const id=profile.relics?.[key];
  out[key]=unlocked.delete(id)?id:null;
 }
 return out;
}
export function attach(profile,key,id){
 const set=relics(profile);
 if(Object.hasOwn(set,key)&&(id===null||prize(id)&&profile.cleared?.includes(id))){
  for(const name in set)if(set[name]===id)set[name]=null;
  set[key]=id;
 }
 return set;
}
export function honours(s,profile){
 const fit=relics(profile);
 for(const a of s.units.filter(a=>a.side==='hero')){
  a.relic=fit[a.seat||a.id];
  if(a.relic==='firebird'){a.hp+=6;a.max+=6}
  if(a.relic==='daybreak'){a.ap++;a.maxAP++}
 }
 s.calls=echoes.filter(x=>profile.prior?.includes(x.order)||profile.cleared?.includes(x.id)||x.id==='firebird'&&s.call).map(x=>x.order);
 if(profile.callers){
  for(const a of s.units.filter(u=>u.side==='hero')){
   const key=a.recruit||a.id;
   a.reservedCalls=s.calls.filter(id=>profile.callers[id]&&profile.callers[id]!==key&&
    s.units.some(u=>u.side==='hero'&&(u.recruit||u.id)===profile.callers[id]));
  }
 }
 fitRewards(s,profile.heroic);
 return s;
}
export const previous=[
 {id:'bell',order:'vesna',label:'Vesna’s Reprieve',mark:'vesna',effect:'Deal 5 damage to every enemy or 4 to each exposed boss part. Heal all allies by 5 HP and ward Mara.'},
 {id:'thresh',order:'harvest',label:'Gilded Thresher',mark:'sickle',effect:'Strike every enemy for 7 damage. Each exposed boss part takes 5.'},
 {id:'glass',order:'deluge',label:'Rain Crown',mark:'vesna',effect:'Heal every living ally by 8 HP and guard Mara against the next strike.'},
 {id:'lastkey',order:'veyrahour',label:'Veyra’s Hour',mark:'crown',effect:'Stop pending enemy attacks for the round. The terrain still changes and the phoenix still flies.'}
];
export const echoes=[...previous,...spoils];
export const callFor=order=>echoes.find(c=>c.order===order)||heroicCall(order);
export const battleCalls=s=>[...echoes,...heroicCalls].filter(c=>s.calls.includes(c.order));
