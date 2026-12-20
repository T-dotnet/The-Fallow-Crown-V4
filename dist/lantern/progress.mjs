import {chapters,contracts,byId} from './story.mjs';
import {campaign3} from '../v3/routes.mjs';
import {lord} from '../v3/heroic/legend.mjs';
export const release=1;
export const keyFor=v=>'fallow.lantern.'+(String(v)==='1'?1:2);
const entry=id=>!!byId(id);
const fields=[...chapters,...contracts].map(x=>x.id);
export const wins=list=>Array.isArray(list)?fields.filter(id=>list.includes(id)):[];
export const journey=value=>value?.version===release&&value.profile&&value.battles&&typeof value.battles==='object';
// The title can validate a slot without importing models or combat rules.
const seats=new Set(['mara','ivo','sela','guard','healer','smith','scout','torch','marshal']);
export const validOrder=x=>Array.isArray(x)&&x.length===2&&typeof x[0]==='string'&&x[0].length>0&&x[0].length<=20&&
 (x[0]==='select'?seats.has(x[1]):x[1]===null||typeof x[1]==='string'&&x[1].length<=5);
export const validOrders=log=>Array.isArray(log)&&log.length<=512&&log.every(validOrder);
// A board is recorded on first paint, before any orders are given. The
// only reversible order is a move followed immediately by its undo.
export function inBattle(record){
 const log=record?.orders;
 if(!Array.isArray(log))return false;
 for(let i=0;i<log.length;i++){
  if(log[i]?.[0]==='select')continue;
  if(!['move','jump'].includes(log[i]?.[0])||log[i+1]?.[0]!=='undo')return true;
  i++;
 }
 return false;
}
// The two modes share chapter IDs but never deployments or victory flags.
export function heroicProgress(record){
 const unlocked=id=>!!lord(id)&&wins(record?.profile?.cleared).includes(id);
 const route=record?.heroic;
 const cleared=wins(record?.profile?.heroic?.cleared).filter(unlocked);
 const pending=Object.keys(route?.battles||{}).filter(id=>unlocked(id)&&
  validOrders(route.battles[id]?.orders)&&inBattle(route.battles[id]));
 const ending=cleared.includes(route?.ending)&&!pending.includes(route.ending)?route.ending:'';
 return {cleared,pending,ending};
}
// Small, read-only selector for the earlier chapters. No scene or engine imports.
export function progress(edition,memory){
 try{
  const record=JSON.parse((memory||globalThis.localStorage).getItem(keyFor(edition)));
  if(journey(record)&&String(record.edition)===String(edition)){
   const pending=Object.keys(record.battles).filter(id=>entry(id)&&inBattle(record.battles[id]));
   return {cleared:wins(record.profile.cleared),pending,active:entry(record.active)?record.active:'',ending:entry(record.ending)?record.ending:'',
    ...(campaign3()&&String(edition)!=='1'?{heroic:heroicProgress(record)}:{}),
    ...(typeof record.screen==='string'&&record.screen?{screen:record.screen}:{})};
  }
 }catch{}
 return {cleared:[],pending:[],active:'',ending:''};
}
