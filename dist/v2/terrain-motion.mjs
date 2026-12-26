import {board,cell,aim,point,wet,glassfen} from './edition.mjs';
import {trackWet} from '../v3/weather.mjs';

// The impact cross of a fire arrow is its damage area. Heat originates
// at its centre, and can only spread through neighbouring blocks of ice.
export function ignition(s,e){
 const tile=cell(e?.to);
 if(!tile||!['fire','ember'].includes(e.kind)||tile.kind==='bell'||s.broken?.includes(e.to))return null;
 const ice=s.ice||{};
 if(ice[e.to])return {mist:[e.to,...tile.edges.filter(id=>ice[id])]};
 if(wet(s.ice?s:{...s,ice},e.to))return {mist:[e.to]};
 if(tile.kind==='bridge')return {planks:e.to};
 return {fire:e.to};
}

// Interrupted or frozen, a figure slumps until the rules let it act again.
export const dazed=(s,u)=>!!u.frozen||!!s.intents?.some(i=>i.actor===u.id&&i.interrupted);
// The rules may change a figure after the last clip has played, as when a
// new warning is laid. That clip carries the change, so a figure comes
// round, or out of its daze, instead of jumping once control returns.
export function settle(s,events,rested){
 if(!events.length)return events;
 const played=events.reduce(motion,s),turn={};
 const rouse=[],slump=[];
 for(const u of rested.units){
  const v=played.units.find(x=>x.id===u.id);
  if(!v||!u.hp)continue;
  if(Math.abs(Math.atan2(Math.sin(u.face-v.face),Math.cos(u.face-v.face)))>.01)turn[u.id]=u.face;
  if(dazed(played,v)!==dazed(rested,u))(dazed(rested,u)?slump:rouse).push(u.id);
 }
 // Let the outgoing hero relax while the incoming one takes the lead.
 // Keep this visual cue off the simulation and its undo snapshots.
 const next=rested.result?null:rested.active;
 const handoff=played.active!==next;
 if(!handoff&&!rouse.length&&!slump.length&&!Object.keys(turn).length)return events;
 const last={...events.at(-1),turn,rouse,slump};
 if(handoff)last.nextReady=next??null;
 return [...events.slice(0,-1),last];
}
// A battle decided after the tide ends before the rules reach the new
// round, which leaves the guards flagged though the tide took them down.
export function lowered(s,events){
 if(!s.result||!s.units.some(u=>u.guard)||!events.some(e=>e.kind==='tide'))return s;
 return {...s,units:s.units.map(u=>({...u,guard:false}))};
}
// The authoritative next state is committed only after the event queue
// finishes. Advance visible terrain between clips without mutating either
// that state or the tactical preview on which the animation started.
export function motion(s,e){
 const q={...s,units:s.units.map(u=>({...u})),bells:s.bells.slice(),broken:s.broken.slice(),
  fire:{...s.fire},ice:{...s.ice},steam:{...s.steam}};
 const unit=id=>q.units.find(u=>u.id===id);
 for(const hit of e.hits){
  const target=unit(hit.id);
  target.hp=hit.hp;
  if(hit.yielded)target.yielded=true;
  if(hit.frozen){
   target.frozen=true;
   q.intents=q.intents.map(i=>i.actor===hit.id&&!i.interrupted?{...i,frozen:true,interrupted:true}:i);
  }
 }
 if(e.order==='freeze')unit(e.actor).frozen=false;
 // Spirits hover independently of the roster. A strike has no fighter
 // to turn and the next attack may be from another visitor on this tile.
 if(e.order==='spiritSpawn')q.spirits=[...(s.spirits||[]),{...e.spirit}];
 if(e.order==='spiritStrike'){
  const active=s.spirits||[];
  q.spirits=e.expired?active.filter(v=>v.id!==e.actor):
   active.map(v=>v.id===e.actor?{...v,life:e.spirit.life-1}:v);
 // A wheel's spill or prism is the machine's work. Its hero does not turn.
 }else if(e.actor&&e.from!==e.to&&point(e.from)&&point(e.to)&&!['spill','prism'].includes(e.order))
  unit(e.actor).face=aim(e.from,e.to);
 if(e.kind==='move'){
  unit(e.actor).at=e.to;
  if(e.safe)unit(e.actor).safe=true;
  if(e.path?.length>1)unit(e.actor).face=aim(e.path.at(-2),e.to);
  if(s.weatherVersion===1)trackWet(q,board,wet);
 }
 if(e.kind==='guard')unit(e.actor).guard=true;
 // Carry equipment changes across the intervening clips of a single order.
 // The simulation may include a counterattack before control returns.
 if(e.loot&&q.loot){
  const target=unit(e.target);
  if(e.order==='sunder')target.shieldState='broken';
  if(e.order==='skin')target.skinned=true;
  if(e.loot.shield)target.shieldState='stolen';
  // Hoisting the ship's papers also grants silver, but has no unit target.
  if(e.order==='steal'&&e.loot.silver)target.purse=0;
  if(e.loot.blade)target.disarmed=true;
  q.loot={...q.loot};
  for(const [k,n] of Object.entries(e.loot))q.loot[k]+=n;
 }
 if(e.kind==='ring'){
  if(e.signal)Object.assign(q,e.signal);
  else if(!glassfen)q.bells.push(e.to);
  else if(e.target==='channel')q.channelled=true;
  else q.beacon=true;
 }
 if(e.kind==='interrupt')q.intents=s.intents.map(i=>i.actor===e.actor?{...i,interrupted:true}:i);
 if(e.kind==='repair')q.broken=q.broken.filter(p=>p!==e.to);
 if(e.kind==='break'){
  q.broken.push(e.to);
  delete q.steam[e.to];
 }
 if(e.kind==='frost'){
  for(const id of e.tiles){
   delete q.fire[id];delete q.steam[id];q.ice[id]=2;
  }
 }
 // Boss flame lanes affect several tiles after everybody has checked
 // cover. Follow the resolved attack so fire never leaks into its margin.
 if(e.kind==='incense'||e.kind==='frost'){
  for(const id of e.ignite||[])q.fire[id]=2;
  for(const id of e.mist||[]){
   delete q.ice[id];delete q.fire[id];q.steam[id]=2;
  }
 }
 if(e.kind==='ember'||e.kind==='fire'){
  const source=ignition(s,e);
  if(source?.fire||source?.planks)delete q.steam[e.to];
  if(source?.fire)q.fire[source.fire]=2;
  for(const id of source?.mist||[]){
   delete q.ice[id];delete q.fire[id];q.steam[id]=2;
  }
 }
 if(e.order==='spill'||e.order==='prism'){
  for(const p of e.mist||[]){delete q.fire[p];delete q.ice[p];q.steam[p]=2}
 }
 if(e.kind==='tide'){
  q.tide=e.tide;
  for(const hero of q.units)if(hero.side==='hero'&&hero.guard)hero.guard=false;
  if(e.tide===2)for(const id of e.tiles)delete q.fire[id];
  if(q.units.some(u=>u.side==='hero'&&u.hp>0)){
   for(const map of [q.ice,q.fire,q.steam])for(const id in map)if(--map[id]<=0)delete map[id];
  }
 }
 return q;
}
