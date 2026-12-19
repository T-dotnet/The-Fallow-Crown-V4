import {route as editionURL} from '../v3/routes.mjs';
// The title screen can return to Act III without reading or migrating the
// whole campaign. Only recognised chapter IDs can enter the return URL.
import {chapters,story} from './story.mjs';
import {lanternBookmark} from '../lantern/bookmark.mjs';

export function bookmark(edition,previous=0,storage){
 try{
  const store=storage||globalThis.localStorage,key='fallow.varda.'+edition;
  function read(suffix){
   let entry;
   try{entry=JSON.parse(store.getItem(key+suffix))}catch{return null}
   const record=value=>value&&typeof value==='object'&&!Array.isArray(value);
   return entry?.version===1&&entry.edition===edition&&record(entry.profile)&&record(entry.battles)&&
    Number.isSafeInteger(entry.updated)&&entry.updated>0&&entry.updated<=8640000000000000?entry:null;
  }
  const data=read(''),base=editionURL('/varda/?v='+edition);
  const links={save:base+'&screen=save&back=title',load:base+'&screen=load&back=title'};
  // Copying a slot on first arrival does not create an autosave. Offer
  // Load in that case, without silently treating the manual copy as Continue.
  if(!data)return ['.1','.2','.3','.4'].some(read)?{load:links.load,latest:false}:null;
  const chapter=chapters.find(c=>c.id===data.active);
  const wins=Array.isArray(data.profile.varda)?data.profile.varda:[];
  const pending=chapter&&Array.isArray(data.battles[chapter.id]?.orders)&&data.battles[chapter.id].orders.length;
  const ending=chapter&&!pending&&data.ending===chapter.id&&wins.includes(chapter.id);
  const selected=chapter&&!chapter.contract&&(pending||ending||!wins.includes(chapter.id))?chapter:
   story.find(c=>!wins.includes(c.id))||story.at(-1);
  return {...links,updated:data.updated,latest:data.updated>Math.max(previous,Number(store.getItem(key+'.earlier'))||0),
   chapter:selected.id,map:base+'&screen=atlas&battle='+selected.id,
   href:pending||ending?base+'&screen='+(pending?'battle':'closing')+'&battle='+chapter.id:base,
   title:'Act III · '+(pending?chapter.title:ending?chapter.title+' · Ending':'A Queen for an Hour')};
 }catch{return null}
}

// V1 dates its ledger. V2 dates a return to the first two acts separately.
// Manual slots add a Load destination without competing with an autosave.
export function campaignBookmarks(edition,previous=0,storage){
 const v=String(edition)==='1'?'1':'2';
 const varda=bookmark(v,previous,storage),lantern=lanternBookmark(v,storage);
 let earlier=previous;
 if(v==='2')try{earlier=Math.max(previous,Number((storage||globalThis.localStorage).getItem('fallow.varda.2.earlier'))||0)}catch{}
 const latest=lantern?.updated>Math.max(earlier,varda?.updated||0)?lantern:varda?.latest?varda:null;
 return {varda,lantern,latest};
}

export {earlierActs} from '../v2/acts/profile.mjs';
