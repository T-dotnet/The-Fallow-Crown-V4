// Spirits hover above the battlefield. They never enter occupancy, party
// order, objective counts, or the roster saved to the next encounter.
import {elementOf,raining,soaked,weather} from './weather.mjs';
import {spiritOdds} from './affinity.mjs';

const names={fire:'Fire spirit',ice:'Ice spirit',storm:'Storm spirit'};
const power=3;
export const spiritName=element=>names[element];
export function spiritChance(element,s,actor,order){
 if(!element)return '';
 const {chance,friendly}=spiritOdds(s,element,actor,order);
 return chance+'% '+spiritName(element)+(friendly?' · '+friendly+'% friendly if summoned':'');
}
export const disposition=v=>v?.friendly?'Friendly · Enemies only':'Nearest on either side';
// The Act IV contract and Act I story stage both use the key "kiln".
const boardId=(s,b)=>b.heroic?b.id+'-heroic':b.id==='kiln'&&b.contract?'kiln-contract':
 b.id||s.id||(b.spawn?.knight?'choir':'glassfen');
const emit=(events,e)=>typeof events==='function'?events(e):events.push(e);

// No mutable dice stream. A cast has the same result after a move undo,
// a preview, a journal replay or taking a different route to the same tile.
function score(...parts){
 const key=parts.join('|');
 let n=2166136261;
 for(let i=0;i<key.length;i++)n=Math.imul(n^key.charCodeAt(i),16777619);
 n=Math.imul(n^(n>>>16),0x7feb352d);
 n=Math.imul(n^(n>>>15),0x846ca68b);
 return (n^(n>>>16))>>>0;
}

function combatant(s,b,u){
 if(!(u.hp>0)||u.swallowed||u.safe||u.yielded||u.egg||!['hero','enemy'].includes(u.side))return false;
 if(s.airborne&&['boss','left','right'].includes(u.id))return false;
 if(u.id==='heart'&&s.sealed||u.id==='knight'&&s.bells.length<2)return false;
 if(u.id==='boss'){
  if(s.heroic&&s.phase===0)return false;
  if(b.id==='rampart'&&s.units.some(v=>v.hp&&['left','right'].includes(v.id)))return false;
  if(!s.heroic&&b.id==='daybreak'&&b.controls.some(q=>!s.bells.includes(q)))return false;
 }
 return true;
}

// Check the aimed tile as it was before the cast. Splashing a nearby
// surface is not a second chance, nor can a spell ignite its own fuel.
export function resonance(s,b,order,to,wet){
 const element=elementOf(order);
 if(!element||s.result||!b.cell(to)||s.spirits?.some(v=>v.element===element))return '';
 const sky=weather(s,b);
 if(!sky)return '';
 if(element==='storm')return sky==='storm'?element:'';
 if(element==='fire')return s.fire?.[to]&&!raining(sky)?element:'';
 if(s.ice?.[to]||s.frozen?.includes(to)||(wet?wet(s,to):b.cell(to).kind==='water'))return element;
 const occupant=s.units.find(u=>u.at===to&&combatant(s,b,u));
 return soaked(s,b,occupant,wet)?element:'';
}

export function summonSpirit(s,b,order,to,wet,events,actor){
 const element=resonance(s,b,order,to,wet);
 if(!element)return;
 const {chance,friendly}=spiritOdds(s,element,actor,order);
 const key=[boardId(s,b),s.round,actor.id,order,to],roll=score(...key);
 // Preserve every previous 10% success as bonuses are added. Friendship
 // uses a separate roll so rare appearances are no more likely to be tame.
 if((roll%10)*10+Math.floor(roll/10)%10>=chance)return;
 const spirit={id:'spirit-'+element,element,at:to,life:3};
 if(friendly&&score('bond',...key)%100<friendly)spirit.friendly=true;
 s.spirits=[...(s.spirits||[]),spirit];
 const e={kind:'spiritSpawn',order:'spiritSpawn',spirit:{...spirit},element,actor:actor.id,
  from:actor.at,to,target:spirit.id,tiles:[to],hits:[],
  text:spiritName(element)+' at '+to+' · '+(spirit.friendly?'Joined your party · Enemies only':'Nearest fighter on either side')+' · 3 rounds'};
 emit(events,e);
 return e;
}

// Ties use a stable, side-independent order. Array order would consistently
// punish heroes because they are first in every campaign formation.
function aim(s,b,spirit){
 let best,distance=Infinity,rank=Infinity;
 for(const u of s.units){
  if(!combatant(s,b,u)||spirit.friendly&&u.side!=='enemy')continue;
  const d=b.dist(spirit.at,u.at);
  if(d>distance)continue;
  const tie=score(boardId(s,b),s.round,spirit.id,u.id);
  if(d<distance||tie<rank){best=u;distance=d;rank=tie}
 }
 return best;
}
const active=(s,b)=>!s.result&&s.spirits?.length&&weather(s,b)?s.spirits:[];
export function spiritForecast(s,b){
 return active(s,b).flatMap(v=>{
  const u=aim(s,b,v);
  return u?[{...v,from:v.at,to:u.at,target:u.id,power}]:[];
 });
}

// Each engine resolves its own armour, wounds and victory conditions.
// Reacquire after each impact so the next spirit never hits a fallen unit.
export function releaseSpirits(s,b,events,strike,settle){
 for(const v of active(s,b)){
  const target=aim(s,b,v);
  if(!target){
   // A sealed boss can leave a friendly spirit with no legal target.
   // Its light still burns down, and other spirits take their turns.
   s.spirits=v.life===1?s.spirits.filter(p=>p!==v):s.spirits.map(p=>p===v?{...v,life:v.life-1}:p);
   continue;
  }
  const {element,id,at,life}=v,to=target.at;
  const e={kind:'spiritStrike',order:'spiritStrike',spirit:{...v},element,actor:id,power,
   from:at,to,target:target.id,tiles:[to],hits:[],expired:life===1};
  const hit=strike(target,power,v,e);
  if(!e.hits.length&&hit)e.hits.push(hit);
  const n=e.hits[0]?.damage||0;
  e.text=(v.friendly?'Friendly · ':'')+spiritName(element)+' · '+target.name+(n?' −'+n+' HP':' protected')+
   (e.expired?' · Fades':' · '+(life-1)+' left');
  s.spirits=life===1?s.spirits.filter(p=>p!==v):s.spirits.map(p=>p===v?{...v,life:life-1}:p);
  emit(events,e);
  settle?.();
  if(s.result)break;
 }
}
