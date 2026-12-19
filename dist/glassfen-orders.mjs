import {react} from "./glassfen-reactions.mjs";
import { end,act,foeAt,mapFor,wet,coverAt,elevationAt } from './glassfen-engine.mjs';

// Produce the forecast with the same rules as committing the action, but on a copy.
export function forecastOrder(state,mode,id){
 const nodes=mapFor(state);if(!nodes[id])return null;
 const next=structuredClone(state),event=act(next,mode,id);
 if(!event)return null;
 const foe=foeAt(state,id);
 const title=foe?foe.name:nodes[id].label;
 let note='';
 if(mode==='move'||mode==='jump'){
  const steps=event.path.length-1,ground=state.ice[id]?'Temporary ice':{ridge:'High ground',reeds:'Reed bank',plank:'Boardwalk',goal:'Mission objective',peat:'Dry trail'}[nodes[id].kind];
  note=(mode==='jump'?'Leap to dry ground':steps+' '+(steps===1?'step':'steps'))+' · '+(elevationAt(state,id)??ground);
  if(coverAt(state,id))note+=' · '+(state.light?'Lantern gives you away':'Cover hides Mara beyond an adjacent tile');
  if(nodes[id].reach)note+=' · Lightning reaches one tile farther';
 }else if(mode==='strike'){
  const d=event.damage[0];
  note=next.foes.find(u=>u.id===foe.id).hp===0?d.amount+' damage · Defeats '+foe.name:d.amount+' damage · '+foe.hp+' → '+(foe.hp-d.amount)+' HP';
 }else if(mode==='lightning'){
  const dealt=event.damage.reduce((sum,h)=>sum+h.amount,0);
  note=(dealt?dealt+' damage to '+(event.damage.length===1?'1 enemy':event.damage.length+' enemies'):'No enemy in the affected area')+
   (wet(state,id)?' · '+event.tiles.length+' flooded tiles':'');
 }else if((mode==='frost'&&state.fire[id])||(mode==='ember'&&state.ice[id]))note=event.text+(wet(next,id)?' Floodwater conducts lightning again.':'');
 else if(mode==='frost')note='Freeze '+event.tiles.length+' '+(event.tiles.length===1?'tile':'tiles')+' for two turns';
 else if(mode==='ember')note='Burn until the storm or for two turns · 3 damage to Mara or Mirelings, 5 to Thornbacks';
 else if(mode==='lantern')note='Longer spell range and easier for enemies to spot Mara';
 else if(mode==='beacon')note='Light the beacon to complete the mission';
 const warnings=[];
 if(next.hp<state.hp)warnings.push('Mara will take '+(state.hp-next.hp)+' damage.');
 const result=next.result;
 if(!result){
  const before=next.hp;
  const events=end(next,{react});
  const sources=events.filter(e=>e.damage>0&&e.kind!=='enemy-burn')
   .map(e=>({burn:'Fire',spit:'Spit',charge:'Charge',poison:'Venom',counter:'Counter'}[e.kind]));
  if(before>next.hp)warnings.push('If you end here: '+sources.join(' + ')+' · '+(before-next.hp)+' HP lost'+(next.hp===0?' · Lethal':''));
  else if(mode==='move'||mode==='jump')note+=' · No incoming damage';
 }
 return {title,note,warning:warnings.join(' '),tiles:event.tiles??event.path??[],end:result};
}
