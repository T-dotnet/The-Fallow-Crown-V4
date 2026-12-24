import {arms,final,unit} from './roster.mjs';

export function armPatrol(s){
 if(s.heroic||s.id==='firebird')return;
 s.loot={silver:0,hide:0,horn:0,shield:0,blade:0};
 if(final(s.id)){
  for(const id of arms)unit(s,id).shieldState='intact';
  unit(s,'boss').purse=12;
 }else{
  const knight=s.id==='stormlift'?'extra':'mire';
  unit(s,knight).shieldState='intact';
  unit(s,knight==='extra'?'mire':'extra').purse=12;
  unit(s,'thorn').skinned=false;
 }
}
const take=u=>u.purse?'silver':u.shieldState==='intact'?(u.hp<u.max?'shield':null):
 u.shieldState&&!arms.includes(u.id)&&!u.disarmed?'blade':null;
export function fieldOrders(s,near,put){
 const all=s.units.filter(u=>u.side==='enemy');
 const options=[
  ['steal','Steal',2,u=>u.hp&&take(u),'Move beside a purse or a damaged shield. Take a guard’s sword once the shield is gone.'],
  ['sunder','Break shield',2,u=>u.hp&&u.shieldState==='intact','Move beside a shield or machine part. Break its guard for +3 damage on later hits.'],
  ['skin','Take hide',1,u=>!u.hp&&u.skinned===false,'Stand on or beside a fallen beast. The aurochs also yields a horn.']
 ];
 for(const [id,label,cost,valid,description] of options){
  if(final(s.id)&&id==='skin')continue;
  const tiles=all.filter(u=>valid(u)&&near(u.at)).map(u=>u.at);
  Object.assign(put(id,label,cost,tiles,description,0,'art'),{description,range:1});
 }
}
export const plunder=id=>['steal','skin','sunder'].includes(id);
export function collect(s,order,q,hit){
 const u=s.units.find(v=>v.side==='enemy'&&v.at===q&&(order==='skin'?v.skinned===false&&!v.hp:v.hp));
 const loot=s.loot,hits=[];
 let text;
 if(order==='skin'){
  u.skinned=true;loot.hide++;text='Beast hide +1';
  if(s.id==='quarry'){loot.horn++;text+=' · Horn +1'}
 }else if(order==='sunder'){
  hits.push(hit(u,arms.includes(u.id)?12:4));
  u.shieldState='broken';text='Shield broken · +3 damage on later hits';
 }else{
  const item=take(u);
  if(item==='silver'){loot.silver+=u.purse;text='Silver +'+u.purse;u.purse=0}
  if(item==='shield'){loot.shield++;u.shieldState='stolen';text='Guard shield +1 · +2 damage on later hits'}
  if(item==='blade'){
   loot.blade++;u.disarmed=true;u.power=Math.max(0,u.power-3);
   for(const i of s.intents)if(i.actor===u.id)i.power=Math.max(0,i.power-3);
   text='Watch sword +1 · −3 power';
  }
 }
 return {text,hits};
}
export function haul(raw){
 const out={};
 for(const key of ['hide','horn','shield','blade']){
  const n=raw?.[key];
  if(Number.isSafeInteger(n)&&n>0)out[key]=n;
 }
 return out;
}
