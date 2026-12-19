// The notebook travels between save slots. It holds only known encounter and
// page IDs. Reading, replaying or pinning a page must never write a game save.
import {chapters} from './chronicle.mjs';
import {winterChapters,isWinter} from './winter-index.mjs';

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
export function unlockedPages({visited,victories}){
 const pages=new Set();
 for(const battle of visited){
  if(!known.has(battle))continue;
  const boss=bosses.includes(battle);
  pages.add(battle);
  pages.add(battle+'-in');
  if((isWinter(battle)||boss)&&victories.includes(battle))pages.add(battle+'-out');
  if(boss)pages.add(battle+'-boss');
  else for(const id of patrol)pages.add(battle+'-'+id);
 }
 for(const [town,battle] of Object.entries(harbours))if(victories.includes(battle))pages.add(town);
 return pages;
}

function clean(raw,complete=false){
 const victories=complete?[...battles]:unique(array(raw?.victories).filter(id=>known.has(id)));
 const visited=unique([...array(raw?.visited).filter(id=>known.has(id)),...victories]);
 const pages=unlockedPages({visited,victories});
 const marks=value=>unique(array(value).filter(id=>pages.has(id)));
 return {visited,victories,read:marks(raw?.read),pinned:marks(raw?.pinned)};
}

export function createDiaryStore(memory,{complete=false}={}){
 // Read before each write so a chapter played in a different tab is kept.
 // Private browsing and exhausted quotas still allow a session notebook.
 let pending=null,temporary=false;
 const key=complete?completeDiaryKey:diaryKey;
 const storage=()=>memory??(complete?globalThis.sessionStorage:globalThis.localStorage);
 function load(){
  if(pending)return clean(pending);
  try{
   const raw=storage().getItem(key);
   temporary=false;
   return clean(raw&&JSON.parse(raw),complete);
  }catch(error){
   temporary=!(error instanceof SyntaxError);
   return clean(null,complete);
  }
 }
 function commit(value){
  try{
   storage().setItem(key,JSON.stringify(value));
   pending=null;temporary=false;
  }catch{
   pending=clean(value);temporary=true;
  }
  return value;
 }
 function merge(visits,wins){
  const record=load();
  let changed=false;
  for(const id of [...wins,...visits])if(known.has(id)&&!record.visited.includes(id)){
   record.visited.push(id);changed=true;
  }
  for(const id of wins)if(known.has(id)&&!record.victories.includes(id)){
   record.victories.push(id);changed=true;
  }
  return changed||pending?commit(record):record;
 }
 function discoveries(book){
  const played=Object.keys(book?.battles||{}).filter(id=>known.has(id));
  const won=played.filter(id=>book.battles[id]?.s?.result==='win');
  return merge(played,[...array(book?.profile?.cleared),...won]);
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
 return {key,complete,recordDiscovery,discoveries,markRead,toggleBookmark,isTemporary:()=>temporary};
}

// The menu uses history.pushState. Resolve the edition as the screen opens,
// never once at module import. The complete edition has its own tab-local
// annotations and never reads from or writes to the campaign notebook.
const regular=createDiaryStore(),preview=createDiaryStore(null,{complete:true});
export function isCompleteEdition(search=globalThis.location?.search){
 const params=new URLSearchParams(search);
 return params.get('screen')==='diary'&&params.get('edition')==='complete';
}
export const diaryStore=()=>isCompleteEdition()?preview:regular;
export const recordDiscovery=(...args)=>diaryStore().recordDiscovery(...args);
export const discoveries=book=>diaryStore().discoveries(book);
