// The names on these three sockets predate free formation. A seat owns the
// gem pair and relic, while the recruit owns their rig, name and arts.
import {candidates,headshot,marks,newcomer} from '../varda/gear.mjs';
import {companionInfo} from '../v2/acts/kit.mjs';

const mara={id:'mara',name:'Mara',fullName:'Mara Venn',role:'Captain',mark:'sword',
 portrait:headshot('mara')||'/shrine/art/mara.webp',hp:42,power:11,range:1,move:5,technique:'Strike',
 description:'Close in to use her sword. Ember sets a cross of tiles on fire.'};
const kit={
 archer:['Arrow','arrow','Take the high ground to extend an arrow’s range. Pin interrupts a soldier’s warning. Ember ignites dry ground.'],
 mage:['Staff','frost','Frost cools scorched ground. Storm travels through water and steam. Mend reaches a group of wounded allies.'],
 guard:['Oar','guard','Ward an ally with Ferryman’s Oath or interrupt an adjacent soldier with Bash.'],
 healer:['Lamp','health','Field Dressing restores 10 HP to a wounded ally within 3 tiles.'],
 smith:['Maul','mallet','Mill Hammer strikes an adjacent foe and damages enemies beside it.'],
 scout:['Spear','hook','Move quickly across the field. Ice Hook interrupts a soldier within 2 tiles.'],
 torch:['Lamp',marks.torch,'Ember ignites dry ground. Field Dressing restores 10 HP to a wounded ally.'],
 marshal:['Pike',marks.marshal,'Interrupt adjacent soldiers with Bash or catch them within 2 tiles with Ice Hook.']
};
const spells={
 pin:[7,1,'Deal 10 base storm damage within 7 tiles and interrupt a soldier. Boss attacks continue.'],
 ember:[5,1,'Hit a cross within 5 tiles for 12 base fire damage. Ignite dry ground.'],
 frost:[5,1,'Freeze a cross within 5 tiles, douse fire and deal 11 base ice damage to foes.'],
 mend:[5,1,'Restore 11 HP in a cross around a wounded ally within 5 tiles.'],
 storm:[5,2,'Deal 7 base storm damage within 5 tiles, or 10 through water and steam. A current through Sela costs her 5 HP.'],
 oath:[3,1,'Ward yourself or an ally within 3 tiles against the next hit.'],
 bash:[1,1,'Deal 8 base damage to an adjacent foe and interrupt a soldier. Boss attacks continue.'],
 dressing:[3,1,'Restore 10 HP to one wounded ally within 3 tiles.'],
 hammer:[1,1,'Deal 11 base damage to an adjacent foe and 5 to each enemy beside it.'],
 hook:[2,1,'Deal 8 base damage within 2 tiles and interrupt a soldier. Boss attacks continue.']
};
function art({id,label}){
 const [range,focus,description]=spells[id];
 return {id,label,range,focus,description,cost:2,group:'art'};
}

export const companions=Object.keys(kit).map(recruit=>{
 const {name:fullName,title:role,bio,oath,cost}=candidates.find(c=>c.id===recruit);
 const {id,name,hp,power,move,range,arts}=newcomer(recruit)||companionInfo(recruit);
 const [technique,mark,description]=kit[recruit];
 const portrait=headshot(recruit)||'/shrine/art/ally-'+recruit+'.jpg';
 const deck=arts.map(art);
 if(id==='sela')deck.splice(1,0,art({id:'mend',label:'Mend'}));
 // Keep Lantern's established growth for Ivo and Sela. Other veterans
 // receive the same gains, leaving melee weapons at arm's length.
 return {id,recruit,name,fullName,role,bio,oath,cost,mark,portrait,description,technique,arts:deck,
  hp:hp+6,power:power+2,move:move+1,range:range+(range>2?1:0)};
});
export const companion=code=>companions.find(a=>a.recruit===code||a.id===code);
export const likeness=id=>id==='mara'?mara.portrait:companion(id)?.portrait||'';

const codes=list=>[...new Set(list.filter(code=>companions.some(a=>a.recruit===code)))];
export function travellers(profile){
 return Array.isArray(profile?.travellers)?codes(profile.travellers):['archer','mage'];
}
export function fielded(profile){
 const available=travellers(profile);
 if(!Array.isArray(profile?.fielded))return available.slice(0,2);
 const selected=codes(profile.fielded);
 // A raw encounter may specify a lineup without a village ledger. Once
 // the ledger exists it also supplies proof of each hire.
 return (Array.isArray(profile.travellers)?selected.filter(id=>available.includes(id)):selected).slice(0,2);
}
export function bySeat(profile,seat){
 if(seat==='mara')return mara;
 return companion(fielded(profile)[['ivo','sela'].indexOf(seat)]);
}

// Keep the camp duty list and the deployed party independent. All writes,
// including silver, are committed together after the inn's confirmation.
export function changeTraveller(profile,action,code,out){
 const roster=travellers(profile),party=fielded(profile);
 const fail=reason=>({ok:false,reason,next:profile});
 const done=(fielded,changes={})=>({ok:true,reason:'',next:{...profile,fielded,...changes}});
 if(action==='switch')return party.length===2?done(party.reverse()):fail('Choose two companions to switch places.');
 const ally=companions.find(a=>a.recruit===code);
 if(!ally)return fail('Choose a companion.');
 const hired=roster.includes(code),active=party.includes(code),room=party.length<2;
 if(action==='hire'){
  if(hired)return fail(ally.fullName+' already travels with you.');
  const silver=Number.isSafeInteger(profile.silver)?Math.max(0,profile.silver):0;
  if(silver<ally.cost)return fail('You need '+(ally.cost-silver)+' more silver.');
  return done(room?[...party,code]:party,{travellers:[...roster,code],silver:silver-ally.cost});
 }
 if(!hired)return fail('Hire '+ally.name+' first.');
 if(action==='bench'&&active)return done(party.filter(id=>id!==code));
 if(active)return fail(ally.name+' is already in the field.');
 if(action==='deploy'&&room)return done([...party,code]);
 if(action==='swap'&&party.includes(out))return done(party.map(id=>id===out?code:id));
 return fail('Choose a companion to replace.');
}
