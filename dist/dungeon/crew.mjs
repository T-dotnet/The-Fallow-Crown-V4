// Who goes down the stairs. A run offers everyone already hired and opens on
// the campaign's own party. The choice never reaches the campaign.
import {companion,companions,travellers,fielded} from '../lantern/companions.mjs';

export const places=2;
export const hired=profile=>travellers(profile).map(companion);
// `at` is the place the next companion takes. Gems belong to a place, so a
// swap never moves the other person.
export const campaignParty=profile=>{
 const party=Array.from({length:places},(_,i)=>fielded(profile)[i]??null);
 return {party,at:Math.max(0,party.indexOf(null))};
};
export function pick({party,at},code){
 const put=(i,who)=>party.map((held,n)=>n===i?who:held),seat=party.indexOf(code);
 if(seat>=0)return {party:put(seat,null),at:seat};
 // An empty place fills first. After that the newcomer relieves whoever was
 // chosen first, so the last two companions tapped are the two who come.
 const to=party[at]===null||!party.includes(null)?at:party.indexOf(null),next=put(to,code);
 return {party:next,at:next.includes(null)?next.indexOf(null):(to+1)%places};
}
export const chosen=({party})=>party.filter(Boolean);
// A floor from the chapter list opens before the story has been played, so
// everyone may join there. It remembers the last team for the next floor.
export const everyone=profile=>({...profile,travellers:companions.map(c=>c.recruit)});
export const team='fallow.dungeon.team.1';
export function lastTeam(profile,memory){
 try{
  const held=JSON.parse((memory??globalThis.localStorage).getItem(team));
  if(Array.isArray(held))return campaignParty({...profile,fielded:held});
 }catch{}
 return campaignParty(profile);
}
export function keepTeam(party,memory){
 try{(memory??globalThis.localStorage).setItem(team,JSON.stringify(party))}catch{}
}
