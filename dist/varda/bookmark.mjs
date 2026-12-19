// The title screen can return to Act III without reading or migrating the
// whole campaign. Only recognised chapter IDs can enter the return URL.
import {chapters} from './story.mjs';

export function bookmark(edition,previous=0,storage){
 try{
  const store=storage||globalThis.localStorage,key='fallow.varda.'+edition;
  const data=JSON.parse(store.getItem(key));
  if(!data||data.version!==1||data.edition!==edition||!data.profile||!data.battles||
     !Number.isSafeInteger(data.updated)||!data.updated)return null;
  const chapter=chapters.find(c=>c.id===data.active);
  const pending=chapter&&Array.isArray(data.battles[chapter.id]?.orders)&&data.battles[chapter.id].orders.length;
  const base='/varda/?v='+edition;
  return {latest:data.updated>Math.max(previous,Number(store.getItem(key+'.earlier'))||0),
   href:pending?base+'&screen=battle&battle='+chapter.id:base,
   title:'Act III · '+(pending?chapter.title:'A Queen for an Hour'),save:base+'&screen=save',load:base+'&screen=load'};
 }catch{return null}
}

export function earlierActs(storage){
 try{
  const store=storage||globalThis.localStorage;
  const key='fallow.varda.2';
  if(store.getItem(key))store.setItem(key+'.earlier',String(Date.now()));
 }catch{}
}
