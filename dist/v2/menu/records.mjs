// A V2 slot holds the current treasury and each deployed party. We can
// replay older slots without a formation using their original rules.
import {chapters} from '../../shrine/chronicle.mjs';
import {winterRoute,contracts} from '../../shrine/winter-story.mjs';
import {normalizeCompany,initialParty,parse,prefix} from '../acts/profile.mjs';
import {writeCampaign} from '../acts/progress.mjs';
const story=[...chapters,...winterRoute],all=[...story,...contracts];
const ids=new Set(all.map(c=>c.id));
const object=value=>value&&typeof value==='object'&&!Array.isArray(value);
const valid=list=>Array.isArray(list)&&list.length>0&&list.length<=1024&&list.every(a=>
 Array.isArray(a)&&typeof a[0]==='string'&&(a[1]==null||typeof a[1]==='string'));
export const keys=['profile','victories','last',...all.flatMap(c=>['orders.'+c.id,'formation.'+c.id])];
export function snapshot(store){
 const get=k=>{try{return (store||globalThis.localStorage).getItem(prefix+k)}catch{return null}};
 const data={victories:[]},wins=parse(get('victories')),profile=parse(get('profile'));
 if(Array.isArray(wins))data.victories=all.filter(c=>wins.includes(c.id)).map(c=>c.id);
 if(object(profile))data.profile=normalizeCompany(profile,data.victories);
 for(const c of all){
  const key='orders.'+c.id,formation='formation.'+c.id,list=parse(get(key));
  if(!valid(list))continue;
  data[key]=list;
  const original=parse(get(formation));
  if(object(original))data[formation]=normalizeCompany(original,original.cleared||data.victories);
 }
 const last=get('last');
 if(ids.has(last))data.last=last;
 return data;
}
export function describe(data){
 if(!data||!Array.isArray(data.victories)||data.victories.some(id=>!ids.has(id)))return null;
 if(data.profile!=null&&!object(data.profile))return null;
 const pending=all.filter(c=>data['orders.'+c.id]);
 if(pending.some(c=>!valid(data['orders.'+c.id])))return null;
 const recent=pending.find(c=>c.id===data.last)||pending[0];
 const wins=data.victories.length;
 if(!wins&&!recent&&!data.profile)return null;
 const unfinished=story.find(c=>!data.victories.includes(c.id));
 const dest=recent||unfinished||story.at(-1);
 const href=!recent?'/v2/map/?battle='+dest.id:dest.id==='glassfen'?'/v2/glassfen/?journey=1':'/v2/acts/battle.html?battle='+dest.id;
 return {dest,href,wins,pending,complete:!recent&&!unfinished,profile:data.profile&&normalizeCompany(data.profile,data.victories)};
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
   if(ids.has(data.last))updates.last=data.last;
   for(const {id} of state.pending){
    const key='formation.'+id,f=data[key];
    updates['orders.'+id]=JSON.stringify(data['orders.'+id]);
    if(f!=null){
     if(!object(f))return false;
     updates[key]=JSON.stringify(normalizeCompany(f,f.cleared||data.victories));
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
