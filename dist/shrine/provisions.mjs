import {winterChapters} from './winter-index.mjs';
import {winterCandidates} from './winter-company.mjs';
import {chapters,companions} from './chronicle.mjs';

const catalog=rows=>Object.freeze(rows.map(row=>Object.freeze(row)));
export const supplies=catalog([
 {id:'tonic',name:'Amber Tonic',description:'Restore 10 HP.',cost:10,sell:5},
 {id:'salt',name:'Storm Salt',description:'Restore 1 Lightning and 1 Frost charge.',cost:14,sell:7},
 {id:'balm',name:'Willow Balm',description:'Restore 6 HP and cure poison.',cost:8,sell:4}
]);

// A null use count means the companion can use the ability all battle.
const contracts={
 archer:{cost:38,hp:16,range:5,uses:null,ability:'Fen Arrow',
  description:'Shoot a foe within 5 tiles for 5 damage. Unlimited arrows.'},
 guard:{cost:40,hp:22,range:3,uses:2,ability:'The Ferryman’s Oath',
  description:'Block the next strike against Mara within 3 tiles. 2 wards.'},
 healer:{cost:42,hp:15,range:3,uses:3,ability:'Field Dressing',
  description:'Restore 6 HP within 3 tiles. 3 dressings.'},
 mage:{cost:44,hp:14,range:4,uses:3,ability:'River Frost',
  description:'Deal 4 frost damage or freeze water within 4 tiles. 3 casts.'}
};
export const candidates=catalog([...companions.map(c=>({...c,...contracts[c.id]})),...winterCandidates]);
const recruits=new Set(candidates.map(c=>c.id));
const battles=new Set([...chapters.map(c=>c.id),...winterChapters]);
const partyLimit=2;
const count=n=>Number.isSafeInteger(n)&&n>=0;
const record=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const read=(obj,key)=>record(obj)&&Object.hasOwn(obj,key)?obj[key]:undefined;
// The job ledger and the purse restore fields from the same save object.
export {read as profileField};
const validIds=(ids,allowed)=>Array.isArray(ids)&&ids.length<=allowed.size&&
 new Set(ids).size===ids.length&&Array.from(ids).every(id=>allowed.has(id));

export function freshPurse(){
 return {silver:100,bag:{tonic:1,salt:1,balm:1},roster:[],party:[],cleared:[]};
}

function knownIds(ids,allowed,limit=allowed.size){
 const result=[];
 if(Array.isArray(ids))for(const id of ids){
  if(allowed.has(id)&&!result.includes(id))result.push(id);
  if(result.length>=limit)break;
 }
 return result;
}

// Existing saves receive starter stock once. Within a saved bag an omitted
// supply counts as spent. Reopening the shop never replenishes an empty slot.
export function restorePurse(raw){
 const p=freshPurse(),silver=read(raw,'silver'),bag=read(raw,'bag');
 if(silver!==undefined)p.silver=count(silver)?silver:0;
 if(bag!==undefined)for(const {id} of supplies){
  const n=read(bag,id);
  p.bag[id]=count(n)?n:0;
 }
 p.roster=knownIds(read(raw,'roster'),recruits);
 p.party=knownIds(read(raw,'party'),new Set(p.roster),partyLimit);
 p.cleared=knownIds(read(raw,'cleared'),battles);
 return p;
}

function valid(p){
 return count(read(p,'silver'))&&supplies.every(i=>count(read(read(p,'bag'),i.id)))&&
  validIds(read(p,'roster'),recruits)&&validIds(read(p,'party'),new Set(p.roster))&&
  p.party.length<=partyLimit&&validIds(read(p,'cleared'),battles);
}

// A quote is pure, so the UI can ask for its text or commit exactly the same
// exchange. An invalid trade returns the original profile by identity.
function quote(p,action,id){
 const refuse=note=>({next:p,note});
 const accept=(fields,note)=>({next:{...p,...fields},note});
 const short=cost=>refuse('Need '+(cost-p.silver)+' more silver.');
 if(!valid(p))return refuse('Reopen the market to refresh your purse.');
 if(action==='buy'||action==='sell'){
  const item=supplies.find(i=>i.id===id);
  if(!item)return refuse('That item is unavailable.');
  const n=p.bag[id],buy=action==='buy';
  if(buy&&p.silver<item.cost)return short(item.cost);
  if(!buy&&!n)return refuse('No '+item.name+' to sell.');
  const delta=buy?-item.cost:item.sell,silver=p.silver+delta;
  const quantity=n+(buy?1:-1);
  if(!count(quantity)||!count(silver))return refuse(buy?'Bag full.':'Purse full.');
  return accept({silver,bag:{...p.bag,[id]:quantity}},
   item.name+(buy?' bought · −':' sold · +')+Math.abs(delta)+' silver');
 }
 const ally=candidates.find(c=>c.id===id);
 if(!ally)return refuse('Choose a companion.');
 const hired=p.roster.includes(id),deployed=p.party.includes(id),room=p.party.length<partyLimit;
 if(action==='hire'){
  if(hired)return refuse(ally.name+' is already hired.');
  if(p.silver<ally.cost)return short(ally.cost);
  return accept({silver:p.silver-ally.cost,roster:[...p.roster,id],party:room?[...p.party,id]:p.party},
   ally.name+(room?' joined the party.':' hired · waiting in reserve.'));
 }
 if(!hired)return refuse('Hire '+ally.name+' first.');
 if(action==='deploy'){
  if(deployed)return refuse(ally.name+' is already deployed.');
  if(!room)return refuse('Bench a companion to make room.');
  return accept({party:[...p.party,id]},ally.name+' joined the party.');
 }
 if(action==='bench'){
  if(!deployed)return refuse(ally.name+' is already in reserve.');
  return accept({party:p.party.filter(v=>v!==id)},ally.name+' moved to reserve.');
 }
 return refuse('Choose a trade.');
}

export const trade=(profile,action,id)=>quote(profile,action,id).next;
// Call with the profile from before the trade.
export const tradeNote=(profile,action,id)=>quote(profile,action,id).note;

// Called only for a newly committed victory. Restoring a won battle is inert.
export function purseVictory(profile,mapId){
 if(!battles.has(mapId)||!valid(profile))return profile;
 const repeat=profile.cleared.includes(mapId);
 const award=mapId==='thresh'?(repeat?48:80):mapId==='bell'?(repeat?32:50):(repeat?24:36);
 const silver=Math.min(Number.MAX_SAFE_INTEGER,profile.silver+award);
 const cleared=repeat?profile.cleared:[...profile.cleared,mapId];
 return {...profile,silver,cleared};
}
