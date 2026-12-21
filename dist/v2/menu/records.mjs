import {route as editionURL} from '../../v3/routes.mjs';
// A V2 slot holds the current treasury and each deployed party. We can
// replay older slots without a formation using their original rules.
import {chapters} from '../../shrine/chronicle.mjs';
import {winterRoute,contracts} from '../../shrine/winter-story.mjs';
import {normalizeCompany,initialParty,parse,prefix,validOrders,pendingEnding} from '../acts/profile.mjs';
import {battleWeather} from '../../v3/weather.mjs';
import {writeCampaign,endingMark} from '../acts/progress.mjs';
const story=[...chapters,...winterRoute],all=[...story,...contracts];
const ids=new Set(all.map(c=>c.id));
const object=value=>value&&typeof value==='object'&&!Array.isArray(value);
export const keys=['profile','victories','last','opening','ending',...all.flatMap(c=>['orders.'+c.id,'formation.'+c.id])];
const scene=value=>value==='prologue'||value==='glassfen';
export function snapshot(store){
 const get=k=>{try{return (store||globalThis.localStorage).getItem(prefix+k)}catch{return null}};
 const data={victories:[]},wins=parse(get('victories')),profile=parse(get('profile'));
 if(Array.isArray(wins))data.victories=all.filter(c=>wins.includes(c.id)).map(c=>c.id);
 if(object(profile))data.profile=normalizeCompany(profile,data.victories);
 for(const c of all){
  const key='orders.'+c.id,formation='formation.'+c.id,list=parse(get(key));
  if(!validOrders(list))continue;
  data[key]=list;
  const original=parse(get(formation));
  if(object(original))data[formation]=battleWeather(normalizeCompany(original,original.cleared||data.victories),original);
 }
 const last=get('last');
 if(ids.has(last))data.last=last;
 const opening=get('opening');
 if(scene(opening))data.opening=opening;
 const ending=pendingEnding(store);
 if(ending)data.ending=ending;
 return data;
}
export function describe(data){
 if(!data||!Array.isArray(data.victories)||data.victories.some(id=>!ids.has(id)))return null;
 if(data.profile!=null&&!object(data.profile))return null;
 const pending=all.filter(c=>data['orders.'+c.id]);
 if(pending.some(c=>!validOrders(data['orders.'+c.id])))return null;
 const recent=pending.find(c=>c.id===data.last)||pending[0];
 const wins=data.victories.length;
 if(!wins&&!recent&&!data.profile)return null;
 const unfinished=story.find(c=>!data.victories.includes(c.id));
 // Other deployed parties can predate the latest victory. The first
 // order issued after that victory clears this checkpoint in journal().
 const ending=data.victories.includes(data.ending)&&!data['orders.'+data.ending]?data.ending:null;
 const dest=all.find(c=>c.id===ending)||recent||unfinished||story[story.length-1];
 // Only New game creates the checkpoint. Older saves with an empty ledger
 // still resume on the map, and deployed orders always take precedence.
 const opening=!recent&&!wins&&!data.last&&scene(data.opening)?data.opening:null;
 const href=ending?'/v2/scene/?battle='+ending+'&when=out':
  opening==='prologue'?'/prologue/?v=2':opening==='glassfen'?'/v2/scene/?battle=glassfen&when=in':
  !recent?'/v2/map/?battle='+dest.id:dest.id==='glassfen'?'/v2/glassfen/?journey=1':'/v2/acts/battle.html?battle='+dest.id;
 return {dest,href:editionURL(href),opening,ending,wins,pending,complete:!ending&&!recent&&!unfinished,profile:data.profile&&normalizeCompany(data.profile,data.victories)};
}
// A scene from a restored tab or an older victory cannot finish a newer
// checkpoint. Watching a story from the diary never calls this function.
export function enterEnding(id,memory){
 try{
  const store=memory||globalThis.localStorage,key=prefix+'ending';
  const mark=store.getItem(key);
  if(!mark||pendingEnding(store)!==id)return;
  return ()=>{
   try{
    if(store.getItem(key)!==mark)return false;
    store.removeItem(key);
   }catch{}
  };
 }catch{}
}
// If a slot is loaded in another tab, finishing this scene must not clear
// its checkpoint. Ordinary chapter launches require no save writes.
export function enterGlassfen(memory){
 try{
  const store=memory||globalThis.localStorage,key=prefix+'opening';
  if(!scene(store.getItem(key))||!describe(snapshot(store))?.opening)return;
  const epoch=store.getItem(prefix+'epoch');
  store.setItem(key,'glassfen');
  return ()=>{
   try{
    if(store.getItem(prefix+'epoch')!==epoch)return false;
    if(store.getItem(key)==='glassfen')store.removeItem(key);
   }catch{}
  };
 }catch{}
}
export function replaceCampaign(data,store){
 try{
  const state=data&&describe(data);
  if(data&&!state)return false;
  const updates=Object.fromEntries(keys.map(k=>[k,null]));
  // Change the epoch even if a restored slot has the same sequence of
  // orders. A stale tab must not charge an item to a different campaign.
  updates.epoch=Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
  if(state){
   updates.victories=JSON.stringify([...new Set(data.victories)]);
   if(state.profile)updates.profile=JSON.stringify(state.profile);
   if(state.opening)updates.opening=state.opening;
   if(state.ending)updates.ending=endingMark(state.ending);
   if(ids.has(data.last))updates.last=data.last;
   for(const {id} of state.pending){
    const key='formation.'+id,f=data[key];
    updates['orders.'+id]=JSON.stringify(data['orders.'+id]);
    if(f!=null){
     if(!object(f))return false;
     updates[key]=JSON.stringify(battleWeather(normalizeCompany(f,f.cleared||data.victories),f));
    }
   }
  }
  return writeCampaign(store||globalThis.localStorage,updates);
 }catch{return false}
}
export function copyCompany(book){
 const p=book.profile;
 const roster=[...new Set([...p.roster,...initialParty])];
 const profile=normalizeCompany({...p,roster,party:p.party.length?p.party:initialParty},p.cleared);
 return {profile,victories:profile.cleared};
}
