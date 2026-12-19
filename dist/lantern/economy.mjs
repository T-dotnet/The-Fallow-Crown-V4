import {byId,limits} from './story.mjs';

// A flask is part of the travelling kit. The apothecary refills it before
// each departure. Silver and kit never change during an order or its undo.
export const goods=[
 {id:'flask',name:'Spare flask',mark:'tonic',act:4,price:16,sale:8,limit:2,
  description:'Carry one extra Tonic into every battle. Each restores up to 16 HP.'},
 {id:'grip',name:'Chalkskin grip',mark:'strike',act:4,price:28,sale:14,limit:1,
  description:'Mara gains 1 base damage on every sword Strike.'},
 {id:'lens',name:'Riverglass lens',mark:'targets',act:5,price:30,sale:15,limit:1,
  description:'The companion in Place 2 gains 1 base damage on basic attacks.'},
 {id:'boots',name:'Deck boots',mark:'boot',act:5,price:34,sale:17,limit:1,
  description:'The companion in Place 1 gains 1 Move.'}
];
export const crew=[
 {id:'mason',name:'Pavel Flint',role:'Mason',mark:'mallet',act:4,price:36,
  bio:'Pavel cut the keystones under the palace. He fits a sliver of each one inside Mara’s shield.',
  description:'Mara starts each battle with 4 extra HP.'},
 {id:'signaller',name:'Edda Reed',role:'Signaller',mark:'arrow',act:4,price:44,
  bio:'From the top of the quarry crane, Edda signals each change of wind with a pair of red flags.',
  description:'Basic attacks from Place 1 reach 1 tile farther.'},
 {id:'medic',name:'Mila White',role:'Ferry medic',mark:'health',act:5,price:48,
  bio:'Mila kept the last ferry afloat through the winter. Her linen rolls are dry even in a flood.',
  description:'Each deployed companion starts with 3 extra HP.'},
 {id:'pilot',name:'Luka Vale',role:'River pilot',mark:'lantern',act:5,price:56,
  bio:'Luka knows every bend by the sound it makes. The crew falls quiet when he points his lamp.',
  description:'Each hero starts with 1 extra Focus, up to their maximum.'}
];
export function purseFor(id,repeat=false){
 const chapter=byId(id);
 if(!chapter)return 0;
 if(chapter.contract)return repeat?24:55;
 if(id==='firebird'||Object.hasOwn(limits,id))return repeat?16:40;
 return repeat?12:28;
}
const distinct=ids=>Array.isArray(ids)?[...new Set(ids)]:[];
const coins=n=>Number.isSafeInteger(n)?Math.max(0,n):0;
const local=(item,act)=>(act===4||act===5)&&(item.act===act||item.id==='flask');
export function inventory(p={}){
 // Older journals have victories but no purse. Pay each distinct win once
 // when the journal is first read, including a slot saved mid-journey.
 const silver=Object.hasOwn(p,'silver')?coins(p.silver):
  distinct(p.cleared).reduce((total,id)=>total+purseFor(id),48);
 const stock=Object.fromEntries(goods.map(({id,limit})=>[id,Math.min(limit,coins(p.goods?.[id]))]));
 const roster=distinct(p.roster).filter(id=>crew.some(c=>c.id===id));
 const party=distinct(p.party).filter(id=>roster.includes(id)).slice(0,2);
 return {silver,goods:stock,roster,party};
}
export function offers(profile,act){
 const p=inventory(profile);
 return {silver:p.silver,party:p.party,
  goods:goods.map(g=>({...g,local:local(g,act),owned:p.goods[g.id]})).filter(g=>g.local||g.owned),
  crew:crew.map(c=>({...c,local:local(c,act),hired:p.roster.includes(c.id),active:p.party.includes(c.id)})).filter(c=>c.local||c.hired)};
}
const fail=(next,reason)=>({ok:false,reason,next});
const done=(profile,p)=>({ok:true,reason:'',next:{...profile,...p}});
export function buy(profile,id,act){
 const item=goods.find(g=>g.id===id);
 if(!item||!local(item,act))return fail(profile,'This shop does not stock that item.');
 const p=inventory(profile);
 if(p.goods[id]>=item.limit)return fail(profile,'You already carry the maximum.');
 if(p.silver<item.price)return fail(profile,'You need '+(item.price-p.silver)+' more silver.');
 p.silver-=item.price;p.goods[id]++;
 return done(profile,p);
}
export function sell(profile,id){
 const item=goods.find(g=>g.id===id),p=inventory(profile);
 if(!item||!p.goods[id])return fail(profile,'You do not carry that item.');
 p.silver=Math.min(Number.MAX_SAFE_INTEGER,p.silver+item.sale);p.goods[id]--;
 return done(profile,p);
}
export function hire(profile,id,act){
 const c=crew.find(c=>c.id===id);
 if(!c||!local(c,act))return fail(profile,'This specialist works in another village.');
 const p=inventory(profile);
 if(p.roster.includes(id))return fail(profile,c.name+' is already hired.');
 if(p.silver<c.price)return fail(profile,'You need '+(c.price-p.silver)+' more silver.');
 p.silver-=c.price;p.roster.push(id);
 if(p.party.length<2)p.party.push(id);
 return done(profile,p);
}
export function party(profile,ids){
 const p=inventory(profile);
 if(!Array.isArray(ids)||ids.length>2||distinct(ids).length!==ids.length)return fail(profile,'Choose up to two different specialists.');
 if(ids.some(id=>!p.roster.includes(id)))return fail(profile,'Hire each specialist before assigning them.');
 p.party=[...ids];
 return done(profile,p);
}

// Apply once to freshly built heroes. A suspended fight keeps this exact
// formation even when the player trades or changes crew in the village.
export function fieldKit(units,profile){
 const {goods,roster,party}=inventory(profile);
 const has=id=>party.includes(id);
 for(const u of units){
  if(u.side!=='hero')continue;
  const seat=u.seat||u.id;
  const hp=seat==='mara'?(has('mason')?4:0):(has('medic')?3:0);
  u.max+=hp;u.hp+=hp;
  if(has('pilot'))u.focus=Math.min(u.maxFocus,u.focus+1);
  if(seat==='ivo'){u.move+=goods.boots;if(has('signaller'))u.range++}
  if(seat==='mara')u.power+=goods.grip;
  if(seat==='sela')u.power+=goods.lens;
 }
 return {goods,roster,party,supplies:2+goods.flask};
}
