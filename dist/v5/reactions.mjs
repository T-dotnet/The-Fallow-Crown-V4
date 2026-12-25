import {isV5} from './film/edition.mjs';

// One reaction per fighter. A short step followed by Guard upgrades
// the dodge rather than banking a second free hit. Never roll during preview.
export const guardTip='Parry the next melee attack or dodge the next ranged attack. Counter within Strike range.';
export const stepTip='Move one tile to dodge the next ranged attack and counter within Strike range.';
export const reactionHelp=guardTip+' Later hits still meet Guard. '+stepTip+' Guard replaces the dodge. Terrain hazards still hurt.';

export function diorama(){
 const page=globalThis.document?.documentElement?.dataset;
 return isV5()||page?.diorama==='acts'||page?.diorama==='phoenix';
}

export function readyReaction(s,u,order,steps){
 if(!s.reactions)return;
 if(order==='guard')u.reaction='guard';
 else if(order==='move'&&steps===1)u.reaction='step';
}

// Only called for a hostile attack, never a hazard, spirit or self-hit.
// Bypass damage entirely so a ward survives and on-hit effects cannot fire.
export function defend(u,ranged,power){
 if(!u.reaction||!power||u.frozen||u.reaction==='step'&&!ranged)return;
 delete u.reaction;
 return {id:u.id,at:u.at,to:u.at,hp:u.hp,damage:0,heal:0,dead:false,
  guarded:!ranged,dodged:ranged,reaction:ranged?'Dodge':'Parry'};
}

// Roads and Varda use links for contact and grid distance for ranged weapons.
export function canAnswer(board,u,foe,hit,ranged){
 if(!u.hp||!foe.hp||u.side!=='hero')return false;
 const adjacent=board.cell(u.at).links.includes(foe.at);
 if(!ranged&&u.guard&&adjacent)return true;
 return !!hit.reaction&&(u.range===1?adjacent:board.dist(u.at,foe.at)<=u.range);
}

export function impactLabel(s,e,h){
 if(h.reaction)return h.reaction;
 if(s.reactions&&e.kind==='parry'&&h.damage>0)return 'Counter −'+h.damage;
}

export function reactionPreview(events,id){
 const incoming=events.flatMap(e=>e.hits||[]).find(h=>h.id===id&&h.reaction);
 if(!incoming)return '';
 const answer=events.find(e=>e.kind==='parry'&&e.actor===id);
 const hit=answer?.hits.find(h=>h.id!==id);
 return incoming.reaction+(hit?.damage?' · Counter −'+hit.damage:'');
}

// Let Auto hold a threatened square when the next enemy will take
// damage for attacking it. Use the resolver so seals and range count.
export function safeCounter(s,r,u){
 if(!s.reactions||!s.intents.some(i=>i.actor===s.timeline?.[1]&&i.tiles.includes(u.at)))return false;
 const {state,events}=r.apply(s,'guard');
 return state.result!=='loss'&&state.units.some(v=>v.id===u.id&&v.hp)&&
  events.some(e=>e.kind==='parry'&&e.actor===u.id&&e.hits[0]?.damage>0);
}
