// Weather changes a fighter's spell, not the shape of the water network.
// The two melting causeways use s.frozen (tile ids). A soldier's single
// skipped activation is recorded separately on the soldier themselves.
import {weather,elementOf,elemental,soaked,raining as rain} from '../v3/weather.mjs';
import {resonance,spiritChance} from '../v3/spirits.mjs';
import {attackElement} from './gems-core.mjs';
import {birdParts,unit} from './roster.mjs';

const status=h=>h.frozen?'Frozen · skips next turn':h.interrupted?'Interrupted':'';
const note=h=>[h.note,status(h)].filter(Boolean).join(' · ');
export function weatherArts(b,wet){
 const raining=s=>rain(weather(s,b));
 const applies=(s,id)=>(id==='strike'||!!elementOf(id))&&!!weather(s,b);
 function blocked(s,id,a){
  if(id!=='ember'&&id!=='pyre')return '';
  const effect=elemental(s,b,id,a,wet);
  return effect.blocked?effect.note||'Rain puts out fire spells':'';
 }

 // A weapon always has its physical edge. Rain suppresses a garnet's
 // conversion and its affinity multipliers, never the underlying Strike.
 function adjust(s,id,u,element,source){
  if(!applies(s,id)||source?.side!=='hero'||u.side!=='enemy')return;
  const kind=id==='strike'?attackElement(element,source):id;
  if(!kind)return;
  const effect=elemental(s,b,kind,u,wet);
  const dampened=id==='strike'&&kind==='fire'&&raining(s);
  const bonus=effect.bonus;
  const cause=effect.freeze?'Wet · '+(bonus>0?'+':'')+bonus+' ice':effect.note;
  return {
   soaked:soaked(s,b,u,wet),element:dampened?'physical':element,
   bonus,freeze:effect.freeze,
   note:dampened?'Rain · physical strike':bonus?cause.replace(/-(?=\d)/g,'−'):''
  };
 }

 function resolve(s,u,h,effect){
  if(!effect)return;
  if(effect.soaked)h.soaked=true;
  if(effect.bonus&&(h.damage||effect.bonus<0))h.bonus=effect.bonus;
  if(effect.note&&(h.damage||h.bonus))h.note=effect.note;
  if(!effect.freeze||h.dead||u.egg)return;
  if(b.boss&&birdParts.includes(u.id)){
   // Cancel an actual blow only. The phoenix must still leave its perch
   // and land, and its eggs must keep their independent hatch clocks.
   const pending=s.intents.find(x=>x.actor===u.id);
   if(!pending||pending.kind==='launch')return;
   if(pending.kind==='dive'){
    if(!pending.power)return;
    pending.power=0;pending.tiles=[];pending.name='Safe landing';
   }else s.intents=s.intents.filter(x=>x.actor!==u.id);
   h.interrupted=true;
  }else{
   // Leave the initiative slot in place. A hit after the enemy acted
   // carries over to the next round. Repeated hits do not stack turns.
   s.intents=s.intents.filter(x=>x.actor!==u.id);
   h.frozen=u.frozen=true;
  }
 }

 function describe(e){
  const stops=e.hits.filter(h=>h.frozen||h.interrupted);
  if(stops.length)e.stopped=stops.map(h=>h.id);
  if(e.order==='strike')e.element=e.hits[0]?.element??null;
  const effects=[...new Set(e.hits.map(note).filter(Boolean))];
  if(effects.length)e.text+=' · '+effects.join(' · ');
 }

 // This is the resolved cast on a private copy. Splash targets can have
 // different bonuses, a protected body or a lethal hit instead of ice.
 function preview(s,option,to,e){
  const {tiles,hits,element}=e;
  const affinity=resonance(s,b,option.id,to,wet);
  const foes=hits.filter(h=>unit(s,h.id).side==='enemy');
  const target=foes.find(h=>h.at===to)||foes[0];
  const lines=hits.map(h=>{
   const v=unit(s,h.id);
   const change=h.damage<0?'+'+(-h.damage):h.damage?'−'+h.damage:'0';
   const verdict=h.dead?'Defeat':!h.damage&&v.side==='enemy'?'Protected':'';
   return [v.name+' '+change+' HP',verdict,note(h)].filter(Boolean).join(' · ');
  });
  if(!lines.length)lines.push((s.fire[to]?'Douse fire at ':'Freeze water at ')+to);
  if(affinity)lines.push(spiritChance(affinity,s,unit(s,e.actor),option.id));
  return {
   text:[...lines,option.cost+' AP'].join(' · '),tiles,hits,element,resonance:affinity,damage:target?.damage||0,
   bonus:target?.bonus||0,frozen:!!target?.frozen,interrupted:!!target?.interrupted
  };
 }
 return {raining,applies,blocked,adjust,resolve,describe,preview};
}
