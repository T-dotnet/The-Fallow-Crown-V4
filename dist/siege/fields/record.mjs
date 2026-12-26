// One unfinished battle for each diorama, and a note of those already won.
import {playable} from './battles.mjs';
export const drawer='fallow.dioramas.1';
const object=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
const orders=log=>Array.isArray(log)&&log.length<=512&&log.every(x=>Array.isArray(x)&&x.length===2&&typeof x[0]==='string'&&(x[1]===null||typeof x[1]==='string'));
export function shelf(memory){
 let raw=null;try{raw=JSON.parse((memory??globalThis.localStorage).getItem(drawer))}catch{}
 const held=object(raw)&&raw.version===1?raw:{},battles={};
 if(object(held.battles))for(const id of playable){const b=held.battles[id];if(Object.hasOwn(held.battles,id)&&object(b)&&object(b.formation)&&orders(b.orders))battles[id]={formation:b.formation,orders:b.orders.map(([a,b])=>[a,b])}}
 return {version:1,battles,won:playable.filter(id=>Array.isArray(held.won)&&held.won.includes(id))};
}
// The gifts bring a company that has never played up to the strength of the boards.
export const gifts=['marrow','whetstone','psalm','marrow','boots','cistern'];
export function openBattle(id,company,{memory}={}){
 const write=change=>{const next=shelf(memory);change(next);try{(memory??globalThis.localStorage).setItem(drawer,JSON.stringify(next));return true}catch{return false}};
 let record=shelf(memory).battles[id]??null;
 // Orders on the former three-hero layout reference different squares.
 // Only a new checkpoint replaces the older record in storage.
 if(id==='bloom'&&record){
  if(record.formation.dungeon?.layout!==2)record=null;
  // Pin the original journal boundary on the next save. Resuming an older
  // fight preserves rescues that happened before the two-turn rule.
  else record.formation.dungeon.rescueOrders??=record.orders.length;
 }
 return {
  get record(){return record},
  formation:()=>({...company,turnOrder:'party',dungeon:{diorama:id,...(id==='bloom'?{layout:2,rescueOrders:0}:{}),seed:1,floor:1,hp:{},boons:[...gifts],spent:[],supplies:3}}),
  checkpoint(start,log,s){
   record=s.result?null:{formation:start,orders:log.map(([a,b])=>[a,b])};
   return write(next=>{
    if(record)next.battles[id]=record;else delete next.battles[id];
    if(s.result==='win'&&!next.won.includes(id))next.won.push(id);
   });
  },
  after:()=>({stage:'diorama'})
 };
}
