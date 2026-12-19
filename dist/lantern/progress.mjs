import {chapters,contracts,byId} from './story.mjs';
export const release=1;
export const keyFor=v=>'fallow.lantern.'+(String(v)==='1'?1:2);
const entry=id=>!!byId(id);
const fields=[...chapters,...contracts].map(x=>x.id);
export const wins=list=>Array.isArray(list)?fields.filter(id=>list.includes(id)):[];
export const journey=value=>value?.version===release&&value.profile&&value.battles&&typeof value.battles==='object';
// A board is recorded on first paint, before any orders are given. The
// only reversible order is a move followed immediately by its undo.
export function inBattle(record){
 const log=record?.orders;
 if(!Array.isArray(log))return false;
 for(let i=0;i<log.length;i+=2){
  if(!['move','jump'].includes(log[i]?.[0])||log[i+1]?.[0]!=='undo')return true;
 }
 return false;
}
// Small, read-only selector for the earlier chapters. No scene or engine imports.
export function progress(edition,memory){
 try{
  const record=JSON.parse((memory||globalThis.localStorage).getItem(keyFor(edition)));
  if(journey(record)&&String(record.edition)===String(edition)){
   const pending=Object.keys(record.battles).filter(id=>entry(id)&&inBattle(record.battles[id]));
   return {cleared:wins(record.profile.cleared),pending,active:entry(record.active)?record.active:'',ending:entry(record.ending)?record.ending:''};
  }
 }catch{}
 return {cleared:[],pending:[],active:'',ending:''};
}
