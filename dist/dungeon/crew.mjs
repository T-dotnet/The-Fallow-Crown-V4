// Who goes down the stairs. The screen opens on the campaign's own party and
// offers everyone already hired. The choice lives in the run alone.
import {companion,travellers,fielded} from '../lantern/companions.mjs';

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
