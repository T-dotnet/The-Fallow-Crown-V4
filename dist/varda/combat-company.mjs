// Reuse the travelling company and spell catalogue. A battle stores only
// the equipped kit and remaining uses, never a reference to the town save.
import {createProfile} from '../shrine/jobs.mjs';
import {book,deploy,companionInfo} from '../v2/acts/kit.mjs';
import {callingBonus,emit,hurt,restore} from '../v2/acts/arts.mjs';
import {calls,item,job,newcomer,skill,summons,writ} from './gear.mjs';

// Vesna uses her existing damage, healing and ward resolver. A native
// or trained copy shares its one use with the permanent Bell reward.
const rites=[writ,...calls.filter(o=>o.id!=='vesna')];
const local=id=>rites.some(o=>o.id===id);
export const unit=(s,id)=>s.units.find(u=>u.id===id);
export const present=u=>u.hp>0&&!u.safe;
export const party=s=>s.units.filter(u=>present(u)&&u.side==='hero');
export const friends=s=>s.units.filter(u=>present(u)&&u.side!=='enemy');
export const foes=s=>s.units.filter(u=>present(u)&&u.side==='enemy'&&!u.yielded);
export const patients=s=>s.units.filter(u=>u.side==='neutral'&&present(u));
export const occupant=(s,at)=>s.units.find(v=>present(v)&&v.at===at);
export const ready=u=>u?.hp>0&&u.side==='hero'&&(!u.moved||!u.acted);
export const isRite=local;

import {assignCalls} from '../v4/company/summons.mjs';
import {bonuses} from '../v4/company/traits.mjs';
import {normalize,heroes} from '../lantern/gems-core.mjs';
export function formation(board,profile){
 const p={...createProfile(),party:['archer','mage'],...profile};
 const {units:[mara,...slots],bag,bagUsed}=deploy(board,{...p,branches:[],workbench:null,callers:null,party:['archer','mage']});
 const k=mara.loadout;
 k.job=job(p.job)?.id||k.job;
 if(item(p.weapon)?.slot==='weapon')k.weapon=p.weapon;
 if(item(p.shield)?.slot==='shield')k.shield=p.shield;
 const learned=new Set(Array.isArray(p.learned)?p.learned:[]);
 if(learned.has(p.active)&&skill(p.active)?.type==='active')k.active=p.active;
 if(learned.has(p.trait)&&skill(p.trait)?.type==='trait')k.trait=p.trait;
 const native=job(k.job).skills.find(a=>a.type==='active');
 mara.uses={[native.id]:native.uses};
 if(k.active)mara.uses[k.active]=skill(k.active).uses;
 for(const id of summons(p))mara.uses[id]=calls.find(a=>a.id===id).uses;
 const attackBonus={edict:3,keylance:2,watchblade:2,hornblade:3};
 mara.power+=(attackBonus[k.weapon]||0)+(k.trait==='valor'?1:0);
 if(k.weapon==='keylance'||k.weapon==='hornblade')mara.range=2;
 if(k.shield==='ringguard')mara.ward=true;
 mara.max+=(k.job==='regent'?2:0)+(k.trait==='raiment'?3:0)+(k.shield==='fenhide'?4:0);
 mara.hp=mara.max;

 const units=[mara];
 for(const recruit of new Set(Array.isArray(p.party)?p.party:[])){
  const info=newcomer(recruit)||companionInfo(recruit);
  if(!info)continue;
  const {id,hp,move,power,range,name}=info;
  units.push({...slots[units.length-1],id,kind:id,recruit,hp,max:hp,move,power,range,name});
  if(units.length===3)break;
 }
 if(p.gems){
  const gems=normalize(p.gems);
  units.forEach((u,i)=>u.stones=gems[heroes[i]]);
 }
 bonuses(p,units);
 assignCalls(p,units,summons(p));
 return {units,bag,bagUsed};
}

export function commands(u){
 if(u.loadout){
  const uses=Object.fromEntries(Object.entries(u.uses).filter(([id])=>!local(id)));
  const deck=book({...u,uses});
  const available=rites.filter(o=>u.uses[o.id]!=null).map(o=>({...o,uses:u.uses[o.id]}));
  deck.splice(deck.findIndex(o=>o.group==='bag'),0,...available);
  return deck;
 }
 const recruit=newcomer(u.recruit);
 const deck=recruit?book({...u,recruit:null,uses:null}).filter(o=>o.group==='main'):book({...u,uses:null});
 if(recruit)deck.splice(2,0,...recruit.arts);
 if(u.uses)for(const call of calls){
  if(!Object.hasOwn(u.uses,call.id))continue;
  const card=call.id==='vesna'?book({...u,recruit:null}).find(o=>o.id==='vesna'):call;
  deck.splice(-1,0,{...card,uses:u.uses[call.id]});
 }
 return deck;
}

export function castRite(s,events,u,o,dist){
 u.focus-=o.cost;u.acted=true;u.uses[o.id]--;
 if(o.id==='veyrahour'){
  const stopped=s.intents.filter(i=>!i.interrupted);
  const actors=stopped.map(i=>unit(s,i.actor));
  // Interrupt the existing declarations, not a snapshot of the round.
  // In either edition this leaves prior actions and all hazards intact.
  for(const i of stopped)i.interrupted=true;
  const e=emit(events,'storm',u,u.at,actors.map(a=>a.at),o.label+' · '+
   actors.length+(actors.length===1?' order':' orders')+' stopped · Hazards remain',u.id);
  e.order=o.id;e.stopped=actors.map(a=>a.id);
  return;
 }
 const attack=o.id==='harvest',targets=attack?foes(s):friends(s);
 const e=emit(events,attack?'storm':'rally',u,u.at,targets.map(t=>t.at),o.label,u.id);
 e.order=o.id;
 if(attack){
  for(const foe of targets)hurt(s,e,foe,(foe.id==='boss'?5:7)+callingBonus(u,o.id,dist(u.at,foe.at),foe));
  const fallen=e.hits.filter(h=>h.dead).length;
  if(fallen&&u.loadout?.trait==='mercy')restore(e,u,fallen*4);
 }else{
  for(const ally of targets){
   restore(e,ally,o.id==='writ'?6:8);
   if(o.id==='deluge')ally.poison=0;
  }
  if(o.id==='deluge')u.ward=true;
 }
}

// A patient is never selectable as a fighter, but can be healed or warded.
// The regular resolver already handles the individual Oath and Dressing.
export function supportPatients(s,e){
 for(const v of patients(s))if(e.tiles.includes(v.at)){
  restore(e,v,8);v.poison=0;
 }
}
