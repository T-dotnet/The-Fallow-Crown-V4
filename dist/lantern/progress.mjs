import {chapters,byId} from './story.mjs';
export const release=1;
export const keyFor=v=>'fallow.lantern.'+(String(v)==='1'?1:2);
const entry=id=>!!byId(id);
export const wins=list=>chapters.map(x=>x.id).filter(id=>Array.isArray(list)&&list.includes(id));
export const journey=value=>value?.version===release&&value.profile&&value.battles&&typeof value.battles==='object';
// Small, read-only selector for the earlier chapters. No scene or engine imports.
export function progress(edition,memory){
 try{
  const record=JSON.parse((memory||globalThis.localStorage).getItem(keyFor(edition)));
  if(journey(record)&&String(record.edition)===String(edition)){
   const pending=Object.keys(record.battles).filter(id=>entry(id)&&Array.isArray(record.battles[id]?.orders));
   return {cleared:wins(record.profile.cleared),pending,active:entry(record.active)?record.active:'',ending:entry(record.ending)?record.ending:''};
  }
 }catch{}
 return {cleared:[],pending:[],active:'',ending:''};
}
