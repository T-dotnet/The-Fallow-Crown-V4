// Hard Mode and Dungeon Mode open together, once the river is free. Their
// record lives apart from the campaign, so a new game or an older save
// never locks them again.
import {illustratedRoot,isV4} from '../v3/routes.mjs';
const key='fallow.trials',book='fallow.lantern.2';
const campaign={acts:18,varda:10,lantern:9};
export const battles=Object.values(campaign).reduce((a,b)=>a+b);
const store=memory=>memory??globalThis.localStorage;
const parse=text=>{try{return JSON.parse(text)}catch{return null}};
const read=(memory,k)=>{try{return parse(store(memory).getItem(k))}catch{return null}};
const count=n=>Number.isSafeInteger(n)&&n>0?n:0;

export function trials(memory){
 const data=read(memory,key)||{};
 const won=Array.isArray(data.won)?[...new Set(data.won.filter(id=>/^(acts|varda|lantern):[a-z]+$/.test(id)))]:[];
 const d=data.dungeon||{};
 // Floors won on their own or in a run. The chapter list ticks them off.
 const floors=Array.isArray(data.floors)?[...new Set(data.floors.filter(n=>Number.isSafeInteger(n)&&n>0&&n<16))]:[];
 return {completed:data.completed===true,hard:data.hard===true,won,floors,
  dungeon:{best:Math.min(15,count(d.best)),runs:count(d.runs),clears:count(d.clears)}};
}
function write(changes,memory){
 try{store(memory).setItem(key,JSON.stringify({...trials(memory),...changes}));return true}
 catch{return false}
}
// The Crown Dam is the last battle of the story. Look through the manual
// slots as well: a finished game may be waiting in one of them.
export function unlocked(memory){
 if(trials(memory).completed)return true;
 const done=['','.slot.1','.slot.2','.slot.3','.slot.4'].some(slot=>{
  const cleared=read(memory,book+slot)?.profile?.cleared;
  return Array.isArray(cleared)&&cleared.includes('daybreak');
 });
 if(done)write({completed:true},memory);
 return done;
}
// Versions 4 and 5 offer the modes. V2 and V3 share their saves, and still
// finish a Hard battle that was started here.
export const offered=()=>{
 const page=globalThis.document?.documentElement?.dataset;
 return page?.illumination==='v4'||page?.cinema==='v5';
};
// Version 5 borrows V3's menus, but the stairs keep one address.
export const dungeonPath=()=>(isV4()?illustratedRoot():'/v4/')+'dungeon/';
export const hardOn=memory=>offered()&&trials(memory).hard&&unlocked(memory);
export function setHard(on,memory){
 return unlocked(memory)&&write({hard:on===true},memory);
}
export function recordHard(act,id,memory){
 const {won}=trials(memory),entry=act+':'+id;
 return won.includes(entry)||write({won:[...won,entry]},memory);
}
export function recordFloor(floor,memory){
 const {floors}=trials(memory);
 return floors.includes(floor)||write({floors:[...floors,floor]},memory);
}
export function recordRun(floor,finished,memory){
 const {dungeon:d}=trials(memory);
 return write({dungeon:{best:Math.max(d.best,floor),runs:d.runs+1,clears:d.clears+Number(finished)}},memory);
}
