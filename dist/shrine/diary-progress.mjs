// The notebook travels between save slots. It holds only known encounter and
// page IDs. Reading, replaying or pinning a page must never write a game save.
import {chapters} from './chronicle.mjs';
import {winterChapters} from './winter-index.mjs';

export const diaryKey='fallow-crown:diary:v1';
export const completeDiaryKey='fallow-crown:diary:complete:v1';
export const battles=Object.freeze([...chapters.map(c=>c.id),...winterChapters]);
export const bosses=Object.freeze(['bell','thresh']);
export const patrol=Object.freeze(['mire','extra','thorn']);
export const harbours=Object.freeze({reedmarket:'glassfen',loafbridge:'bell'});
const known=new Set(battles);
const array=value=>Array.isArray(value)?value:[];
const unique=values=>[...new Set(values)];

// Never infer earlier chapters from the latest battle. A player can fight a
// boss in practice without knowing a thing about the roads leading up to it.
export function unlockedPages({visited,victories,prologue}){
 const pages=new Set();
 if(prologue===true)pages.add('prologue');
 for(const battle of visited){
  if(!known.has(battle))continue;
  const boss=bosses.includes(battle);
  pages.add(battle);
  pages.add(battle+'-in');
  if(victories.includes(battle))pages.add(battle+'-out');
  if(boss)pages.add(battle+'-boss');
  else for(const id of patrol)pages.add(battle+'-'+id);
 }
 for(const [town,battle] of Object.entries(harbours))if(victories.includes(battle))pages.add(town);
 return pages;
}

// A campaign notebook includes the separate prologue player. A chapter-only
// collection has no edition or access to another edition's saves.
function clean(raw,complete,edition){
 const victories=complete?[...battles]:unique(array(raw?.victories).filter(id=>known.has(id)));
 const visited=unique([...array(raw?.visited).filter(id=>known.has(id)),...victories]);
 const record={visited,victories};
 if(edition&&(complete||visited.length||raw?.prologue===true))record.prologue=true;
 const pages=unlockedPages(record);
 const marks=value=>unique(array(value).filter(id=>pages.has(id)));
 return {...record,read:marks(raw?.read),pinned:marks(raw?.pinned)};
}

// Players who began before the prologue can still have only a manual
// slot or a later act. Inspect those only if the main diary is empty.
// Never import a slot's battles, endings or notes into the active book.
function priorJourney(storage,edition){
 const get=key=>{try{return storage().getItem(key)}catch{return null}};
 const read=key=>{try{return JSON.parse(get(key))}catch{return null}};
 if(get('fallow.prologue.seen.'+edition)==='1')return true;
 if(edition===2&&get('fallow.v2.opening')==='glassfen')return true;
 for(let i=0;i<=4;i++){
  if(edition===1){
   const slot=read('fallow-crown:ledger:v3:'+(i||'auto'));
   if(slot?.version===3&&slot.profile&&slot.battles&&(slot.where==='intro'&&known.has(slot.map)||
     array(slot.profile.cleared).some(id=>known.has(id))||Object.keys(slot.battles).some(id=>known.has(id))))return true;
  }else if(i){
   const slot=read('fallow.v2.slot.'+i);
   if(Array.isArray(slot?.victories)&&(slot.opening==='glassfen'||slot.victories.some(id=>known.has(id))||
     battles.some(id=>array(slot['orders.'+id]).length)))return true;
  }
  for(const key of ['fallow.varda.'+edition+(i?'.'+i:''),'fallow.lantern.'+edition+(i?'.slot.'+i:'')]){
   const slot=read(key);
   if(slot?.version!==1||String(slot.edition)!==String(edition)||!slot.profile||!slot.battles)continue;
   if(Object.values(slot.battles).some(entry=>Array.isArray(entry?.orders))||
    ['varda','cleared','reached'].some(k=>array(slot.profile[k]).some(id=>typeof id==='string'&&id)))return true;
  }
 }
 return false;
}

export function createDiaryStore(memory,{complete=false,edition,key=complete?completeDiaryKey:diaryKey}={}){
 // Read before each write so a chapter played in a different tab is kept.
 // Private browsing and exhausted quotas still allow a session notebook.
 let pending=null,temporary=false;
 const storage=()=>memory??(complete?globalThis.sessionStorage:globalThis.localStorage);
 function load(){
  if(pending)return clean(pending,complete,edition);
  try{
   const raw=storage().getItem(key);
   temporary=false;
   return clean(raw&&JSON.parse(raw),complete,edition);
  }catch(error){
   temporary=!(error instanceof SyntaxError);
   return clean(null,complete,edition);
  }
 }
 function commit(value){
  try{
   storage().setItem(key,JSON.stringify(value));
   pending=null;temporary=false;
  }catch{
   pending=clean(value,complete,edition);temporary=true;
  }
  return value;
 }
 function merge(visits,wins,entered=false){
  const record=load();
  let changed=false;
  for(const id of [...wins,...visits])if(known.has(id)&&!record.visited.includes(id)){
   record.visited.push(id);changed=true;
  }
  for(const id of wins)if(known.has(id)&&!record.victories.includes(id)){
   record.victories.push(id);changed=true;
  }
  if(edition&&!record.prologue&&(record.visited.length||entered||priorJourney(storage,edition))){
   record.prologue=true;changed=true;
  }
  return changed||pending?commit(record):record;
 }
 function discoveries(book){
  const played=Object.keys(book?.battles||{}).filter(id=>known.has(id));
  const won=played.filter(id=>book.battles[id]?.s?.result==='win');
  return merge(played,[...array(book?.profile?.cleared),...won],book?.where==='intro'&&known.has(book.map));
 }
 function recordDiscovery(battleId,{victory=false}={}){
  return merge([battleId],victory===true?[battleId]:[]);
 }
 function markRead(id){
  const record=load();
  if(!unlockedPages(record).has(id)||record.read.includes(id))return record;
  record.read.push(id);
  return commit(record);
 }
 function toggleBookmark(id){
  const record=load();
  if(!unlockedPages(record).has(id))return record;
  const i=record.pinned.indexOf(id);
  if(i<0)record.pinned.push(id);
  else record.pinned.splice(i,1);
  return commit(record);
 }
 return {key,complete,edition,recordDiscovery,discoveries,markRead,toggleBookmark,isTemporary:()=>temporary};
}

// The menu uses history.pushState. Resolve the edition as the screen opens,
// never once at module import. The complete edition has its own tab-local
// annotations and never reads from or writes to the campaign notebook.
const regular=createDiaryStore(null,{edition:1}),preview=createDiaryStore(null,{complete:true,edition:1});
export function isCompleteEdition(search=globalThis.location?.search){
 const params=new URLSearchParams(search);
 return params.get('screen')==='diary'&&params.get('edition')==='complete';
}
export const diaryStore=()=>isCompleteEdition()?preview:regular;
export const recordDiscovery=(...args)=>diaryStore().recordDiscovery(...args);
export const discoveries=book=>diaryStore().discoveries(book);
