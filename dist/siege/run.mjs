// One siege, held in its own drawer. The company comes from the campaign and
// goes back to it unchanged. A new player brings the opening party.
import {orders} from '../dungeon/run.mjs';

// Each stronghold keeps its own battle, so one can wait while another is fought.
export const drawerOf=place=>'fallow.siege.'+(place==='keep'?'1':place+'.1');
export const drawer=drawerOf('keep');
export function waiting(place,memory){
 try{return !!JSON.parse((memory??globalThis.localStorage).getItem(drawerOf(place)))?.record}catch{return false}
}
const object=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
// The gifts and stores that every company brings to the river bank.
export const stores={boons:['marrow','whetstone','boots','cistern'],supplies:6};
export function openSiege(company,{memory,place='keep'}={}){
 const drawer=drawerOf(place);
 const storage=()=>memory??globalThis.localStorage;
 let record=null;
 try{
  const held=JSON.parse(storage().getItem(drawer));
  if(held?.version===1&&object(held.record?.formation)&&held.record.formation.dungeon?.siege&&orders(held.record.orders))record=held.record;
 }catch{}
 return {
  get record(){return record},
  formation:()=>({...company,turnOrder:'party',dungeon:{siege:true,hp:{},boons:[...stores.boons],spent:[],supplies:stores.supplies}}),
  checkpoint(start,log,s){
   try{
    record=s.result?null:{formation:start,orders:log.map(([a,b])=>[a,b])};
    if(record)storage().setItem(drawer,JSON.stringify({version:1,record}));
    else storage().removeItem(drawer);
    return true;
   }catch{return false}
  },
  after:()=>({stage:'siege'})
 };
}
