// The patrol and the party purse are part of the battle snapshot. Only the
// campaign journal decides when any of this reaches the town inventory.
import {emit,hurt,restore} from '../v2/acts/arts.mjs';

export const emptyLoot=()=>({hide:0,horn:0,blade:0,shield:0,silver:0});
export function equipment(id){
 if(id==='mire')return {shieldState:'intact',disarmed:false};
 if(id==='extra')return {purse:12};
 if(id==='thorn')return {skinned:false};
 return {};
}
const ram=v=>v.id==='thorn'&&v.effect==='shove';
const hideText=v=>ram(v)?'1 hide and 1 horn':'1 hide';
export function spoils(v){
 if(v?.side!=='enemy'||v.yielded||v.safe)return '';
 if(v.id==='thorn')return v.skinned?'Hide taken':(v.hp?'On defeat · ':'Ready to collect · ')+hideText(v);
 if(!v.hp)return '';
 if(v.id==='extra')return v.purse?v.purse+' silver':'Empty purse';
 if(v.id!=='mire')return '';
 if(v.shieldState==='intact')return v.hp<v.max?'Guard shield ready · Watch sword behind it':'Guard shield and Watch sword · Steal when wounded or interrupted';
 const shield=v.shieldState==='broken'?'Broken shield · +3 damage taken':'Stolen shield · +2 damage taken';
 return shield+' · '+(v.disarmed?'Disarmed (−3 power)':'Sword available');
}

const art=(id,label,description)=>({id,label,description,range:1,cost:0,group:'art'});
export const fieldArts=[
 art('sunder','Break shield','Deal 4 damage and interrupt a shield bearer. Breaking the shield adds 3 damage to later hits.'),
 art('steal','Steal','Take silver from a purse or a shield from a wounded or interrupted guard. Once the shield is gone, steal the sword.'),
 art('skin','Take hide','Collect a hide beside a fallen beast or on its tile. Rams also yield a horn.')
];
export const fieldArt=id=>fieldArts.some(o=>o.id===id);
export function fieldReason(board,s,u,id){
 const guard=s.units.find(v=>v.id==='mire'&&v.hp&&!v.yielded&&!v.safe);
 if(id==='skin'){
  const beast=s.units.find(v=>v.id==='thorn'&&!v.yielded&&!v.safe);
  if(!beast||beast.skinned)return 'No hides left here.';
  return beast.hp?'Defeat the '+beast.name+' first.':'Stand on or beside '+beast.at+'.';
 }
 if(id==='sunder')return guard?.shieldState==='intact'?'Stand beside the shield bearer.':'No intact shield remains.';
 if(guard?.shieldState==='intact'&&board.cell(u.at).links.includes(guard.at))return 'Wound or interrupt the guard first.';
 if((!guard||guard.disarmed)&&!s.units.some(v=>v.id==='extra'&&v.hp&&v.purse&&!v.yielded&&!v.safe))return 'No gear or silver remains.';
 return 'Stand beside an enemy with gear or silver.';
}

// A fallen beast may be underneath a living fighter. Resolve the body by
// its own identity, never by whichever figure occupies its square now.
export function fieldTargets(board,s,u,id){
 const adjacent=board.cell(u.at).links;
 return s.units.filter(v=>{
  if(v.side!=='enemy'||v.safe||v.yielded)return false;
  if(!adjacent.includes(v.at)&&!(id==='skin'&&u.at===v.at))return false;
  if(id==='skin')return v.id==='thorn'&&!v.hp&&!v.skinned;
  if(!v.hp)return false;
  if(id==='sunder')return v.id==='mire'&&v.shieldState==='intact';
  if(id!=='steal')return false;
  if(v.id==='extra')return v.purse>0;
  if(v.id!=='mire')return false;
  if(v.shieldState!=='intact')return !v.disarmed;
  return v.hp<v.max||s.intents.some(i=>i.actor===v.id&&i.interrupted);
 });
}

export function collect(board,s,events,u,o,to,interrupt){
 const v=fieldTargets(board,s,u,o.id).find(f=>f.at===to);
 const kind=o.id==='skin'?'ring':o.id==='sunder'?'bash':'strike';
 const e=emit(events,kind,u,to,[to],o.label+' · '+v.name,v.id);
 e.order=o.id;e.loot={};u.acted=true;
 if(to!==u.at)u.face=board.aim(u.at,to);
 if(o.id==='sunder'){
  const hit=hurt(s,e,v,4);
  if(hit.dead&&u.loadout?.trait==='mercy')restore(e,u,4);
  v.shieldState='broken';
  interrupt(s,events,v);
  e.text+=' · +3 damage on later hits';
 }else if(o.id==='skin'){
  v.skinned=true;e.loot.hide=1;
  if(ram(v))e.loot.horn=1;
  e.text+=' · '+hideText(v);
 }else if(v.id==='extra'){
  e.loot.silver=v.purse;v.purse=0;
  e.text+=' · '+e.loot.silver+' silver';
 }else if(v.shieldState==='intact'){
  v.shieldState='stolen';e.loot.shield=1;
  e.text+=' · Guard shield · +2 damage on later hits';
 }else{
  v.disarmed=true;e.loot.blade=1;
  v.power=Math.max(0,v.power-3);
  for(const i of s.intents)if(i.actor===v.id)i.power=Math.max(0,i.power-3);
  e.text+=' · Watch sword · −3 power';
 }
 for(const [item,count] of Object.entries(e.loot))s.loot[item]+=count;
 if(kind==='ring')e.signal={loot:{...s.loot}};
}
