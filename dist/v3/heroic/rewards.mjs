import {affinityCopy} from '../affinity.mjs';

// Heroic prizes belong to a cleared hunt, never a per-win counter.
// A seat can wear one piece in each special slot alongside its normal kit.
export const rewardSeats=Object.freeze(['mara','ivo','sela']);
export const rewardSlots=Object.freeze(['weapon','armour','gem']);
export const sets=Object.freeze([
 {
  id:'quarry',order:'kamen',element:'earth',mark:'guard',title:'Kamen, the Cairn King',
  weapon:'Cairn King’s Maul',armour:'Basalt Panoply',gem:'Deepheart Jasper',
  technique:'Maul',power:4,weaponText:'+4 Strike damage.',
  effect:'Deal 12 earth damage to every exposed enemy. Ward each ally against the next hit.'
 },
 {
  id:'rimeway',order:'iney',element:'ice',mark:'frost',title:'Iney, the Winter Hart',
  weapon:'Rimeglass Glaive',armour:'Cathedral Mantle',gem:'Star of the Hart',
  technique:'Glaive',power:3,range:1,weaponText:'+3 Strike damage and +1 reach.',
  effect:'Deal 10 ice damage to every exposed enemy. Restore 10 HP to each living ally.'
 },
 {
  id:'stormlift',order:'volnya',element:'storm',mark:'storm',title:'Volnya, the Storm Coil',
  weapon:'Skycoil Sabre',armour:'Thunder Cuirass',gem:'Tempest Opal',
  technique:'Sabre',power:3,move:1,weaponText:'+3 Strike damage and +1 movement.',
  effect:'Deal 15 storm damage to every exposed enemy. Restore 2 Focus to each living ally.'
 },
 {
  id:'daybreak',order:'hunger',element:'fire',mark:'ember',title:'The Gilded Hunger',short:'Hunger',
  weapon:'Scythe of Plenty',armour:'Dask’s Wolfskin',gem:'The Ember Grain',
  technique:'Scythe',power:4,job:'censer',weaponText:'+4 Strike damage, or +5 for a Censer Keeper.',maxHP:8,gemPower:5,
  effect:'Deal 18 fire damage to every exposed enemy. Restore up to 24 HP to the ally missing the most health, based on damage dealt. Regain 1 AP if the attack deals damage.'
 }
].map(Object.freeze));
export const heroicCalls=Object.freeze(sets.map(({id,order,title,short,mark,effect,element})=>
 Object.freeze({id,order,label:title,short:short||title.split(',')[0],mark,effect,element,heroic:true})));
export const heroicCall=order=>heroicCalls.find(x=>x.order===order);
export const heroicSet=id=>sets.find(x=>x.id===id);

export function rewards(id){
 const set=heroicSet(id);
 if(!set)return;
 const {weapon,armour,gem,title:summon}=set;
 return {weapon,armour,gem,summon};
}

export function rewardNote(id,slot){
 const set=heroicSet(id);
 if(!set)return '';
 if(slot==='weapon')return set.weaponText+' Adds '+set.element+' to Strikes when the ordinary weapon socket is empty.'+affinityCopy('relic',id);
 if(slot==='armour')return '+'+(set.maxHP||6)+' maximum HP. Reduce each '+set.element+' hit by 4.';
 if(slot==='gem')return 'Elemental hits deal +2 damage, increased to +'+(set.gemPower||4)+' for '+set.element+'.';
 return set.effect;
}

const field=(obj,key)=>obj&&typeof obj==='object'&&Object.hasOwn(obj,key)?obj[key]:undefined;
export function normalizeRewards(value){
 const wins=field(value,'cleared'),worn=field(value,'gear');
 const cleared=sets.map(s=>s.id).filter(id=>Array.isArray(wins)&&wins.includes(id));
 const seen=new Set(),gear={};
 for(const seat of rewardSeats)for(const slot of rewardSlots){
  const id=field(field(worn,seat),slot);
  if(!cleared.includes(id)||seen.has(slot+':'+id))continue;
  seen.add(slot+':'+id);
  (gear[seat]??={})[slot]=id;
 }
 return {cleared,gear};
}

export function equipReward(value,seat,slot,id){
 const record=normalizeRewards(value);
 if(!rewardSeats.includes(seat)||!rewardSlots.includes(slot))return record;
 if(id!==null&&!record.cleared.includes(id))return record;
 for(const place of rewardSeats){
  const kit=record.gear[place];
  if(kit&&(kit[slot]===id||seat===place))delete kit[slot];
 }
 if(id!==null)(record.gear[seat]??={})[slot]=id;
 return normalizeRewards(record);
}

export function fitRewards(s,value){
 if(!value)return;
 const {cleared,gear}=normalizeRewards(value);
 for(const u of s.units){
  if(u.side!=='hero'||u.heroic)continue;
  const kit=gear[u.seat||u.id];
  if(!kit)continue;
  u.heroic=kit;
  const blade=heroicSet(kit.weapon);
  if(blade){
   // The archer still draws his bow, and the two lantern bearers
   // channel their prize through the wick while it rides on the back.
   if(u.id!=='mara'&&!['archer','healer','torch'].includes(u.recruit))u.technique=blade.technique;
   u.power+=blade.power+(blade.job&&u.loadout?.job===blade.job?1:0);
   u.move+=blade.move||0;
   u.range+=blade.range||0;
  }
  if(kit.armour){
   const hp=heroicSet(kit.armour).maxHP||6;
   u.max+=hp;u.hp+=hp;
  }
 }
 for(const item of heroicCalls)if(cleared.includes(item.id)&&!s.calls.includes(item.order))s.calls.push(item.order);
}
