// One run at a time, in its own drawer. The campaign is read when a run
// starts and is never written to, so the company loses nothing below.
import {dungeonBoard,dice} from './generator.mjs';
import {boons,boon,stacks,lastFloor,bossFloors} from './bestiary.mjs';
import {siegeBoard} from '../siege/board.mjs';
import {basilicaBoard,drawer as chapel} from './basilica.mjs';
import {trials,recordFloor,recordRun} from '../trials/record.mjs';
import {dioramaBoard} from '../v4/dioramas/battles.mjs';

export const drawer='fallow.dungeon.1';
const seats=['mara','ivo','sela'];
const object=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
const whole=(n,lo,hi)=>Number.isSafeInteger(n)?Math.max(lo,Math.min(hi,n)):lo;
export const orders=log=>Array.isArray(log)&&log.length<=1500&&log.every(x=>Array.isArray(x)&&x.length===2&&typeof x[0]==='string'&&(x[1]===null||typeof x[1]==='string'));

export function clean(raw){
 if(!object(raw)||raw.version!==1||!object(raw.company)||!Number.isSafeInteger(raw.seed))return null;
 const run={version:1,seed:raw.seed>>>0,floor:whole(raw.floor,1,lastFloor),stage:['camp','battle','boon','won','lost'].includes(raw.stage)?raw.stage:'camp',
  company:raw.company,hp:{},vigour:{},boons:(Array.isArray(raw.boons)?raw.boons:[]).filter(id=>boon(id)).slice(0,40),
  spent:(Array.isArray(raw.spent)?raw.spent:[]).filter(x=>typeof x==='string').slice(0,20),
  supplies:whole(raw.supplies,0,9),lamps:whole(raw.lamps,0,9),felled:whole(raw.felled,0,9999),rounds:whole(raw.rounds,0,9999),
  hard:raw.hard===true,updated:whole(raw.updated,0,Number.MAX_SAFE_INTEGER),record:null};
 for(const seat of seats)if(Number.isFinite(raw.hp?.[seat]))run.hp[seat]=Math.max(0,Math.min(500,raw.hp[seat]));
 for(const seat of seats)if(Number.isFinite(raw.vigour?.[seat]))run.vigour[seat]=Math.max(1,Math.min(500,raw.vigour[seat]));
 if(run.stage==='battle'&&object(raw.record)&&object(raw.record.formation)&&orders(raw.record.orders))
  run.record={formation:raw.record.formation,orders:raw.record.orders.map(([a,b])=>[a,b])};
 return run;
}
// Three gifts at every landing. Rest is always among them, so a wounded
// company can choose to heal. A gift at its limit is not offered again.
export function offers(run){
 const r=dice(run.seed,'gifts',run.floor),held=id=>run.boons.filter(b=>b===id).length;
 const open=boons.filter(b=>b.id!=='rest'&&!(stacks[b.id]&&held(b.id)>=stacks[b.id])&&
  !(b.id==='echo'&&!run.spent.length)&&!(b.id==='flask'&&run.supplies>=8));
 return [...r.shuffle(open).slice(0,2),boon('rest')];
}
export const active=run=>!!run&&!['won','lost'].includes(run.stage);

export function openRun({memory}={}){
 const storage=()=>memory??globalThis.localStorage;
 let run=load();
 function load(){try{return clean(JSON.parse(storage().getItem(drawer)))}catch{return null}}
 function save(next){
  try{storage().setItem(drawer,JSON.stringify({...next,updated:Date.now()}));run=next;return true}catch{return false}
 }
 // The deployment keeps everything a replay needs, whatever changes later.
 function formation(){
  const {seed,floor,hp,boons,spent,supplies,company,hard}=run;
  return {...company,...(hard?{hard:true}:{}),turnOrder:'party',dungeon:{seed,floor,hp:{...hp},boons:[...boons],spent:[...spent],supplies}};
 }
 return {
  get run(){return run},load(){run=load();return run},
  begin(company,{seed,hard=false}={}){
   const {hard:_,...kit}=company;
   return save({version:1,seed:(seed??Math.floor(Math.random()*4294967296))>>>0,floor:1,stage:'camp',company:kit,hp:{},boons:[],spent:[],vigour:{},
    supplies:3,lamps:1,felled:0,rounds:0,hard:hard===true,record:null});
  },
  board:()=>run&&dungeonBoard(run.seed,run.floor),
  formation,
  enter(){return active(run)&&run.stage!=='boon'&&(run.stage==='battle'||save({...run,stage:'battle',record:null}))},
  checkpoint(start,log,s){
   if(!run||run.stage!=='battle')return false;
   if(!s.result)return save({...run,record:{formation:start,orders:log.map(([a,b])=>[a,b])}});
   const heroes=s.units.filter(u=>u.side==='hero'),fallen=s.units.filter(u=>u.side==='enemy'&&!u.hp&&!u.dormant).length;
   const next={...run,record:null,felled:run.felled+fallen,rounds:run.rounds+Math.min(s.round,s.limit)};
   if(s.result==='loss'){
    if(run.lamps>0)return save({...next,stage:'camp',lamps:run.lamps-1});
    const saved=save({...next,stage:'lost'});
    if(saved)recordRun(run.floor-1,false,memory);
    return saved;
   }
   // A boss clears the air. Everyone recovers and every summon returns.
   const boss=bossFloors.includes(run.floor),rest=boss?1:.2+.1*run.boons.filter(b=>b==='ember').length;
   next.hp=Object.fromEntries(heroes.map(u=>[u.seat||u.id,u.hp?Math.min(u.max,Math.round(u.hp+u.max*rest)):Math.round(u.max*(boss?1:.4))]));
   next.vigour=Object.fromEntries(heroes.map(u=>[u.seat||u.id,u.max]));
   const known=s.known||[];
   next.spent=boss?[]:[...new Set([...run.spent,...known.filter(id=>!s.calls.includes(id))])];
   next.supplies=s.supplies+Number(boss);
   recordFloor(run.floor,memory);
   if(boss)next.lamps=Math.min(9,run.lamps+1);
   next.stage=run.floor===lastFloor?'won':'boon';
   const saved=save(next);
   if(saved&&next.stage==='won')recordRun(lastFloor,true,memory);
   return saved;
  },
  choose(id){
   if(run?.stage!=='boon'||!offers(run).some(b=>b.id===id))return false;
   const next={...run,floor:run.floor+1,stage:'camp',boons:[...run.boons,id],hp:{...run.hp}};
   const count=run.boons.filter(b=>b===id).length;
   if(id==='flask')next.supplies=Math.min(9,run.supplies+2);
   if(id==='lamp')next.lamps=Math.min(9,run.lamps+1);
   if(id==='echo')next.spent=[];
   if(id==='marrow'&&count<stacks.marrow){
    next.vigour={...run.vigour};
    for(const k in next.hp){next.hp[k]+=5;next.vigour[k]+=5}
   }
   if(id==='rest')for(const k in next.hp)next.hp[k]=Math.min(run.vigour[k]||500,next.hp[k]+Math.round((run.vigour[k]||44)*.6));
   return save(next);
  },
  abandon(){
   if(!active(run))return false;
   const floor=run.floor-1,saved=save({...run,stage:'lost',record:null});
   if(saved)recordRun(floor,false,memory);
   return saved;
  },
  best:()=>trials(memory).dungeon
 };
}
// One floor by itself, chosen from the chapter list. Its halls never change,
// so they keep their names there. The company arrives unhurt, with a gift for
// every floor above. Nothing here touches the run or the campaign.
export const listed=7;
export const bench='fallow.dungeon.floor.1';
const kit=['marrow','whetstone','psalm','marrow','boots','cistern','whetstone','marrow','boots','whetstone','marrow'];
export const singleFloor=n=>{n=Number(n);return Number.isSafeInteger(n)&&n>=1&&n<=lastFloor?n:0};
export function openFloor(floor,company,{memory}={}){
 const storage=()=>memory??globalThis.localStorage;
 const held=heldFloor(memory);
 let record=held?.floor===floor?held.record:null;
 return {
  get record(){return record},
  formation:()=>({...company,turnOrder:'party',dungeon:{seed:listed,floor,hp:{},boons:kit.slice(0,floor-1),spent:[],supplies:Math.min(5,3+Math.floor(floor/6))}}),
  checkpoint(start,log,s){
   try{
    if(!s.result){
     record={formation:start,orders:log.map(([a,b])=>[a,b])};
     storage().setItem(bench,JSON.stringify({version:1,floor,record}));return true;
    }
    if(heldFloor(memory)?.floor===floor)storage().removeItem(bench);
    record=null;return s.result!=='win'||recordFloor(floor,memory);
   }catch{return false}
  },
  after:()=>({stage:'floor'})
 };
}
// The Queen's Glass is a single battle too, with a drawer to itself. Its
// record can only be resumed there, and it counts toward no run or floor.
export function openPlace(company,{memory}={}){
 const storage=()=>memory??globalThis.localStorage;
 let record=null;
 try{
  const held=JSON.parse(storage().getItem(chapel));
  if(held?.version===1&&object(held.record?.formation)&&orders(held.record.orders))record=held.record;
 }catch{}
 const {seed,floor}=basilicaBoard().dungeon;
 return {
  get record(){return record},
  formation:()=>({...company,turnOrder:'party',dungeon:{seed,floor,hp:{},boons:kit.slice(0,3),spent:[],supplies:3}}),
  checkpoint(start,log,s){
   record=s.result?null:{formation:start,orders:log.map(([a,b])=>[a,b])};
   try{record?storage().setItem(chapel,JSON.stringify({version:1,record})):storage().removeItem(chapel);return true}catch{return false}
  },
  after:()=>({stage:'floor'})
 };
}
export function heldFloor(memory){
 try{
  const {version,floor,record}=JSON.parse((memory??globalThis.localStorage).getItem(bench));
  return version===1&&singleFloor(floor)&&object(record?.formation)&&orders(record.orders)?{floor,record}:null;
 }catch{return null}
}
// The page's own hall: the current run's, or a named one for a preview.
export function hall(params){
 if(params?.has('diorama'))return dioramaBoard(params.get('diorama'));
 if(params?.has('siege'))return siegeBoard(params.get('siege')||'keep');
 if(params?.has('basilica'))return basilicaBoard();
 const run=openRun().run,seed=Number(params?.get('seed')),floor=Number(params?.get('floor'));
 if(params?.has('capture')&&Number.isSafeInteger(seed)&&floor>=1)return dungeonBoard(seed,floor);
 if(singleFloor(floor))return dungeonBoard(listed,floor);
 return dungeonBoard(run?.seed??1,run?.floor??1);
}
