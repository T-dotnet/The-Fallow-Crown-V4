// The socket holds the identity of a stone. Its owner is always derived
// from the six sockets, so a move cannot leave an extra copy in the case.
import {heroicSet} from '../v3/heroic/rewards.mjs';
export const heroes=Object.freeze(['mara','ivo','sela']);
export const sockets=Object.freeze(['weapon','armor']);
export const opposite=Object.freeze({earth:'storm',ice:'fire',storm:'earth',fire:'ice'});
export const gems=Object.freeze([
 ['earth1','Root Jasper'],['ice1','Rime Pearl'],['storm1','Violet Bell'],['fire1','Lamp Garnet'],
 ['earth2','Chalk Eye','quarry'],['ice2','Frost Lily','rimeway'],
 ['storm2','Bolt Crown','stormlift'],['fire2','Dawn Ruby','firebird']
].map(([id,name,district])=>Object.freeze({id,name,district,element:id.slice(0,-1)})));

export function elementOf(gemId){
 return gems.find(g=>g.id===gemId)?.element??null;
}

export function inventory(cleared){
 const won=cleared instanceof Set?cleared:new Set(Array.isArray(cleared)?cleared:[]);
 return gems.filter(g=>!g.district||won.has(g.district));
}

// Malformed or legacy data cannot grant a second gem. In a tie Mara's
// weapon wins, followed by her armour, then Ivo's pair and Sela's.
export function normalize(loadout,cleared=[]){
 const bag=new Set(inventory(cleared).map(g=>g.id)),out={};
 for(const hero of heroes){
  out[hero]={};
  for(const slot of sockets){
   const id=loadout?.[hero]?.[slot];
   out[hero][slot]=bag.delete(id)?id:null;
  }
 }
 return out;
}

export function fit(loadout,hero,slot,gemId,cleared=[]){
 const out=normalize(loadout,cleared);
 if(!heroes.includes(hero)||!sockets.includes(slot))return out;
 if(gemId===null)out[hero][slot]=null;
 else if(inventory(cleared).some(g=>g.id===gemId)){
  for(const h of heroes)for(const s of sockets)if(out[h][s]===gemId)out[h][s]=null;
  out[hero][slot]=gemId;
 }
 return out;
}

// null and 'basic' denote an ordinary strike. An explicitly physical
// effect (for instance falling rock damage) never borrows a weapon gem.
export function attackElement(element,attacker){
 if(element==null||element==='basic')return elementOf(attacker?.weapon)??heroicSet(attacker?.heroic?.weapon)?.element??null;
 return Object.hasOwn(opposite,element)?element:null;
}

// Apply the factors once, then round once. A base 20 fire strike from a
// garnet does 30 to neutral foes, 45 against ice and 15 against fire.
export function damage(base,element,attacker={},defender={}){
 if(!Number.isFinite(base)||base<=0)return 0;
 const type=attackElement(element,attacker);
 if(!type)return Math.round(base);
 const power=elementOf(attacker?.weapon)===type?1.5:1;
 const resist=defender?.affinity===type||elementOf(defender?.armor)===type;
 const scale=resist?.5:defender?.affinity===opposite[type]?1.5:1;
 const gem=heroicSet(attacker?.heroic?.gem);
 const bonus=gem?gem.element===type?gem.gemPower||4:2:0;
 const armour=heroicSet(defender?.heroic?.armour)?.element===type?4:0;
 return Math.max(0,Math.round(base*power*scale)+bonus-armour);
}
