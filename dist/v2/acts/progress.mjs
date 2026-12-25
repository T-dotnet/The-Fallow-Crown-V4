// Replay orders against the party that actually deployed. New purchases
// follow the player across the campaign; existing formations do not change
// when a companion is benched or a different job is equipped in town.
import {jobs,unlocked,allGear,available,bossCalls} from '../../shrine/jobs.mjs';
import {purseVictory,supplies} from '../../shrine/provisions.mjs';
import {prefix,readProfile,normalizeCompany,victories,parse,earlierActs} from './profile.mjs';
import {battleWeather} from '../../v3/weather.mjs';
import {recordHard} from '../../trials/record.mjs';
import {replayCast} from '../../v3/summons/targeting.mjs';

const supply=new Set(supplies.map(i=>i.id));
const enemy=new Set(['extra','mire','thorn','hammer','censer','halo','heart']);
const mapOrders=id=>'orders.'+id;
const deployment=id=>'formation.'+id;
// A replay can win the same battle while an older copy of its film is
// still open. Only that exact victory may be acknowledged by the player.
export const endingMark=id=>JSON.stringify({id,stamp:Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)});
// Old Bellfounders restored 5 HP. Changing that amount in a recorded
// turn can invalidate a paid tonic or change the next enemy target.
// Version just this command and keep the two-field save format intact.
export const packOrder=(id,to)=>[id==='vesna'?'vesna-2':id,to||null];
export function replayOrder(rules,state,id,to){
 if(id!=='vesna')return replayCast(rules,state,id==='vesna-2'?'vesna':id,to||undefined);
 const out=rules.apply({...state,legacyVesna:true},id,to||undefined);
 delete out.state.legacyVesna;
 return out;
}
export function orderJP(actor,id,events){
 let points=actor==='mara'&&!supply.has(id)&&!['end','select','undo'].includes(id)?
  ['move','jump'].includes(id)?4:8:0;
 for(const e of events){
  if(e.actor!=='mara')continue;
  if(e.kind==='parry')points+=4;
  points+=4*e.hits.filter(h=>h.dead&&enemy.has(h.id)).length;
 }
 return points;
}
function settle(p,id,result,job,earned){
 const win=result==='win',base=win?purseVictory(p,id):p;
 const jp=Math.min(earned+(win?16:4),Number.MAX_SAFE_INTEGER-p.xp[job]);
 const credit=c=>({...c,[job]:c[job]+jp});
 const profile=normalizeCompany({...base,xp:credit(base.xp),jp:credit(base.jp)},base.cleared);
 const opened=(list,check)=>list.map(k=>k.id).filter(key=>check(profile,key)&&!check(p,key));
 const prior=bossCalls(p),summons=bossCalls(profile).filter(id=>!prior.includes(id));
 return {profile,rewards:{jp,job,silver:base.silver-p.silver,summons,items:opened(allGear,available),jobs:opened(jobs,unlocked)}};
}

// Make a failed multi-key write recoverable (notably quota failures while
// saving large campaigns). No changes outside the named V2 keys.
export function writeCampaign(store,updates){
 const old=[];
 try{
  for(const [key,value] of Object.entries(updates)){
   const k=prefix+key,prior=store.getItem(k);
   if(prior===value)continue;
   if(value===null)store.removeItem(k);else store.setItem(k,value);
   old.push([k,prior]);
  }
  return true;
 }catch{
  for(const [key,value] of old.reverse())try{
   if(value===null)store.removeItem(key);else store.setItem(key,value);
  }catch{}
  return false;
 }
}

export function journal(id,rules,memory,{company=false}={}){
 const key=mapOrders(id),loadout=deployment(id);
 const storage=()=>memory||globalThis.localStorage;
 const raw=k=>storage().getItem(prefix+k);
 let orders=[],formation,profile,expected,epoch,actor,earned,undoJP,rewards;
 function reset(){
  try{
   if(company&&(epoch!==raw('epoch')||raw(key)!==expected))return false;
   const updates={[key]:null,[loadout]:null};
   if(raw('last')===id)updates.last=null;
   if(!writeCampaign(storage(),updates))return false;
  }catch{return false}
  orders=[];expected=null;earned=0;rewards=null;
  return true;
 }
 function count(id,next,events){
  if(id==='undo')earned=undoJP;
  else{undoJP=earned;earned+=orderJP(actor,id,events)}
  actor=next.active;
 }
 function restore(){
  profile=company?readProfile(memory):null;
  orders=[];earned=undoJP=0;rewards=null;
  try{
   epoch=raw('epoch');expected=raw(key);
   const list=JSON.parse(expected||'[]');
   if(!Array.isArray(list)||list.length>1024)throw Error('Order limit');
   const old=company&&list.length?parse(raw(loadout)):null;
   // A journal from a pre-AP build still uses its original turn sequence.
   formation=!company?undefined:!list.length?battleWeather(profile):
    old?battleWeather(normalizeCompany(old,old.cleared||profile.cleared),old):undefined;
   let start=formation;
   if(formation&&list.length){
    const bag={...profile.bag};
    // Replaying an already-paid supply restores its effect only. The stock
    // in town may have changed since then, even in a different encounter.
    for(const [id] of list)if(supply.has(id))bag[id]++;
    start={...formation,bag};
   }
   let state=rules.start(start);
   actor=state.active;
   for(const item of list){
    if(!Array.isArray(item)||typeof item[0]!=='string'||(item[1]!=null&&typeof item[1]!=='string'))throw Error('Bad order');
    const next=replayOrder(rules,state,item[0],item[1]);
    if(!next.ok||next.state.result)throw Error('Old order');
    count(item[0],next.state,next.events);
    state=next.state;
   }
   orders=list;
   return state;
  }catch{
   reset();formation=battleWeather(profile)||undefined;
   const s=rules.start(formation);
   actor=s.active;earned=undoJP=0;
   return s;
  }
 }
 function record(order,target,state,events=[]){
  try{
   if(raw(key)!==expected||raw('epoch')!==epoch)return false;
   const updates={};
   if(state.result){
    updates[key]=null;
    updates[loadout]=null;
    if(raw('last')===id)updates.last=null;
    if(state.result==='win')updates.victories=JSON.stringify([...new Set([...victories(memory),id])]);
   }else{
    if(orders.length>=1024)return false;
    updates[key]=JSON.stringify([...orders,packOrder(order,target)]);
    if(formation&&!orders.length)updates[loadout]=JSON.stringify(formation);
    updates.last=id;
   }
   let next=profile,award=null;
   if(company){
    // Commit the film and its rewards together. A deliberate new order
    // takes over Continue, even if another chapter's film was pending.
    updates.ending=state.result==='win'?endingMark(id):null;
    next=readProfile(memory);
    if(supply.has(order)){
     if(!next.bag[order])return false;
     next.bag[order]--;
    }
    count(order,state,events);
    if(state.result){
     const result=settle(next,id,state.result,formation?.job||'warden',earned);
     next=result.profile;award=result.rewards;
    }
    if(state.result||supply.has(order))updates.profile=JSON.stringify(next);
   }
   if(!writeCampaign(storage(),updates))return false;
   if(company)earlierActs(storage());
   if(state.hard&&state.result==='win')recordHard('acts',id,storage());
   if(state.result)orders=[];else orders.push(packOrder(order,target));
   expected=updates[key];profile=next;rewards=award;
   return true;
  }catch{return false}
 }
 return {restore,record,reset,get resumed(){return orders.length>0},
  get profile(){return profile},get earned(){return earned},get rewards(){return rewards}};
}
// Discovery outlives campaign resets and manual save changes. Keep the
// diary separate from both the battle journals and V1's adventure book.
export function discover(id,memory){
 if(typeof id!=='string'||!id)return false;
 try{
  const store=memory||globalThis.localStorage,key='fallow.v2.seen';
  let old=[];
  try{old=JSON.parse(store.getItem(key)||'[]')}catch(err){if(!(err instanceof SyntaxError))throw err}
  const seen=new Set(Array.isArray(old)?old.filter(v=>typeof v==='string'):[]);
  if(!seen.has(id)){
   seen.add(id);store.setItem(key,JSON.stringify([...seen]));
  }
  return true;
 }catch{return false}
}
