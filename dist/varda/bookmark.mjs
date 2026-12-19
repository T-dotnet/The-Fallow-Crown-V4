// The title screen can return to Act III without reading or migrating the
// whole campaign. Only recognised chapter IDs can enter the return URL.
import {chapters} from './story.mjs';

export function bookmark(edition,previous=0,storage){
 try{
  const store=storage||globalThis.localStorage,key='fallow.varda.'+edition;
  function read(suffix){
   let entry;
   try{entry=JSON.parse(store.getItem(key+suffix))}catch{return null}
   const record=value=>value&&typeof value==='object'&&!Array.isArray(value);
   return entry?.version===1&&entry.edition===edition&&record(entry.profile)&&record(entry.battles)&&
    Number.isSafeInteger(entry.updated)&&entry.updated>0?entry:null;
  }
  const data=read(''),base='/varda/?v='+edition;
  const links={save:base+'&screen=save&back=title',load:base+'&screen=load&back=title'};
  // Copying a slot on first arrival does not create an autosave. Offer
  // Load in that case, without silently treating the manual copy as Continue.
  if(!data)return ['.1','.2','.3','.4'].some(read)?{...links,latest:false}:null;
  const chapter=chapters.find(c=>c.id===data.active);
  const pending=chapter&&Array.isArray(data.battles[chapter.id]?.orders)&&data.battles[chapter.id].orders.length;
  const ending=chapter&&!pending&&data.ending===chapter.id&&Array.isArray(data.profile.varda)&&data.profile.varda.includes(chapter.id);
  return {...links,latest:data.updated>Math.max(previous,Number(store.getItem(key+'.earlier'))||0),
   href:pending||ending?base+'&screen='+(pending?'battle':'closing')+'&battle='+chapter.id:base,
   title:'Act III · '+(pending?chapter.title:ending?chapter.title+' · Ending':'A Queen for an Hour')};
 }catch{return null}
}

export function earlierActs(storage){
 try{
  const store=storage||globalThis.localStorage;
  const key='fallow.varda.2';
  if(store.getItem(key))store.setItem(key+'.earlier',String(Date.now()));
 }catch{}
}
