// Reuse the book's discovery rules, but give it an independent V2 notebook.
// The original reader also uses this key to sync bookmarks between tabs.
import {createDiaryStore,battles,unlockedPages} from '../../shrine/diary-progress.mjs';
export {unlockedPages};
const complete=new URLSearchParams(globalThis.location?.search).get('edition')==='complete';
const key=complete?'fallow.v2.preview':'fallow.v2.diary';
const store=createDiaryStore(null,{complete,edition:2,key});
export const diaryStore=()=>store;
function read(suffix){
 try{
  const items=JSON.parse(localStorage.getItem('fallow.v2.'+suffix));
  return Array.isArray(items)?items:[];
 }catch{return []}
}
export function currentBook(){
 if(complete)return {};
 const visited=new Set(read('seen'));
 const played=battles.filter(id=>visited.has(id)||read('orders.'+id).length);
 return {profile:{cleared:read('victories')},battles:Object.fromEntries(played.map(id=>[id,{}]))};
}
export function unread(){
 const record=store.discoveries(currentBook());
 return unlockedPages(record).size-record.read.length;
}
