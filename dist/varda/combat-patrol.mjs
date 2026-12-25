import {defend,canAnswer} from '../v5/reactions.mjs';
import {damage} from '../lantern/gems-core.mjs';
import {counter,emit,gain,hurt,immune,restore} from '../v2/acts/arts.mjs';
import {unit,foes,occupant,friends,party} from './combat-company.mjs';
import {equipment} from './plunder.mjs';
import {district,markAttack} from './combat-districts.mjs';

// Each detachment keeps a recognisable formation, but the weapon, target
// priority and warning footprint are chosen for that particular crossing.
const watch={
 feast:['Gate Sergeant','sweep','Torch Bearer','flame','Pageant Hound','rush'],
 witness:['Court Bailiff','shove','Royal Clerk','ink','Registry Hound','hunt'],
 dye:['Vat Keeper','venom','Indigo Bowman','venom','Dyer’s Hound','rush'],
 cistern:['Well Captain','shove','Sluice Archer','ice','Water Ram','shove'],
 glass:['Garden Captain','sweep','Glass Bowman','flare','Winter Hound','hunt'],
 hospice:['Ward Captain','lance','Cinder Archer','flame','Watch Hound','rush'],
 lastkey:['Bridge Pikeman','lance','Toll Archer','shot'],
 courier:['Roofguard','shove','Signal Archer','flame','Letter Hound','hunt'],
 salvage:['Dock Captain','sweep','Harpooner','pierce','Shipyard Ram','shove'],
 toll:['Toll Captain','lance','Penny Archer','pierce','Customs Hound','hunt']
};
const details={
 sweep:['Hooked pike','Sweeps the squares beside the marked landing.'],
 shove:['Repelling blow','An unguarded hit drives you one step back.'],
 lance:['Lance charge','A full run adds 3 damage. Block the lane or interrupt the rider.'],
 venom:['Indigo sting','Unguarded hits poison for 2 rounds. Guard or cure venom.'],
 hunt:['Blood scent','Hunts the wounded. Deals 2 more damage if the quarry is hurt.'],
 rush:['Hound rush','Move off the marked track or parry from an adjacent step.'],
 flame:['Fire arrow','Ignites the centre. Freeze planks to keep the crossing intact.'],
 ink:['Black writ','Drains 2 Focus on an unguarded hit. Steam and shelter hide you.'],
 ice:['Hail shot','Freezes the marked squares after impact.'],
 flare:['Flare arrow','Leaves a burning mark on dry stone. Ice or water creates steam.'],
 shot:['Toll bow','Steam and stone shelter block the arrow.'],
 pierce:['Barbed shaft','The shot also strikes the tile beyond its target.']
};
export function patrol(board,field,mission){
 const {spawn,aim,dist,cell,near,id}=board;
 const local=district(board,field);
 function deploy(s){
  const [pike,style,bow,shot,beast,rush]=watch[id];
  const hard=['glass','hospice','toll'].includes(id);
  function add(key,name,hp,move,range,power,effect){
   const at=spawn[key];
   s.units.push({id:key,name,hp,max:hp,at,side:'enemy',kind:key,move,range,power,effect,...equipment(key),
    wades:key==='mire'||id==='cistern',focus:0,maxFocus:0,guard:false,moved:false,acted:false,
    face:aim(at,spawn.mara),tactic:details[effect]?.[1]||'Turn both winches to bind the reins.'});
  }
  if(board.boss)add('boss','Veyra',42,0,8,11,'charge');
  const pace=style==='lance'?3:2;
  add('mire',pike,board.boss?19:hard?29:24,pace,pace+1,board.boss?6:hard?10:8,style);
  add('extra',bow,hard?18:15,1,7,board.boss?5:6,shot);
  if(!board.boss)add('thorn',beast,hard?24:20,rush==='hunt'?4:3,rush==='hunt'?4:3,8,rush);
 }
 function beyond(from,to){
  const a=cell(from),b=cell(to),dx=b.col-a.col,dz=b.row-a.row;
  if(!dx&&!dz)return;
  const next=Math.abs(dx)>=Math.abs(dz)?near(to,Math.sign(dx),0):near(to,0,Math.sign(dz));
  if(cell(next)&&b.links.includes(next))return next;
 }
 function plan(s){
  s.intents=[];
  const allies=friends(s);
  for(const f of foes(s)){
   const {effect,at}=f;
   if(s.tactics===2&&details[effect])f.tactic=details[effect][1];
   function tell(kind,to,tiles,power,path=[],order=effect,notes=details[effect]){
    const [label,description]=notes;
    f.face=aim(at,to);
    s.intents.push({actor:f.id,from:at,kind,to,tiles:[...new Set(tiles)],power,path,
     order,label,description,lane:path.length>0,interrupted:false});
   }
   if(f.id==='boss'){
    const lanes=mission.lanes(s);
    if(!lanes.length)continue;
    if(s.round%2)tell('slam',lanes.at(-1),lanes,f.power,[],'charge',
     ['Royal charge','Each winch closes its own lane. Pin cuts the impact by 4.']);
    else{
     const target=party(s).sort((a,b)=>dist(a.at,board.controls[0])-dist(b.at,board.controls[0]))[0];
     tell('slam',target.at,field.cross(target.at),9-2*s.bells.length,[],'decree',
      ['Royal decree','Veyra marks the escort. Move clear or turn the winches to weaken her.']);
    }
    continue;
   }
   const walk=field.routes(s,f,Infinity,true);
   const grade=v=>(walk.get(v.at)?.cost??Infinity)+(v.side==='neutral'?2:0)-
    (effect==='hunt'&&v.hp<v.max?4:0)-(s.carrier===v.id?2:0);
   const marked=s.tactics===2&&id==='courier'&&f.id==='thorn'&&allies.find(v=>s.carrier===v.id&&walk.has(v.at));
   const quarry=marked||[...allies].sort((a,b)=>grade(a)-grade(b))[0];
   const road=walk.get(quarry.at)?.path.slice(1)||[];
   if(f.id==='extra'){
    const distance=v=>dist(at,v.at)+(v.side==='neutral'?2:0)-(s.carrier===v.id?3:0);
    const victim=allies.filter(v=>dist(at,v.at)<=f.range+Number(cell(at).y>cell(v.at).y+.2))
     .sort((a,b)=>distance(a)-distance(b)||a.hp-b.hp)[0];
    if(!victim){
     if(road.length)tell('volley',road[0],[],0,[road[0]],'advance',['Advance','The archer moves into bow range.']);
     continue;
    }
    const to=victim.at,over=beyond(at,to);
    const tiles=effect==='pierce'?[to,...over?[over]:[]]:field.cross(to);
    tell(['flame','flare'].includes(effect)?'fire':'volley',to,tiles,f.power);
    continue;
   }
   if(!road.length)continue;
   const lane=road.slice(0,f.range),to=lane.at(-1),path=road.slice(0,Math.min(f.move,road.length-1));
   const tiles=[...lane];
   if(effect==='sweep')tiles.push(...cell(path.at(-1)||at).links);
   const extra=effect==='lance'&&path.length===3?3:effect==='hunt'&&quarry.hp<quarry.max?2:0;
   tell(f.id==='mire'?'cleave':'slam',to,tiles,f.power+extra,path);
  }
  if(s.tactics===2){
   for(const i of s.intents)local.plan(s,i);
   local.react(s,null);
  }
 }
 function interrupt(s,events,u){
  const i=s.intents.find(t=>t.actor===u.id);
  if(!i||i.interrupted||!u.hp)return;
  if(u.id==='boss'){
   if(i.weakened)return;
   i.weakened=true;i.power=Math.max(1,i.power-4);
   i.description='Pinned · '+i.description;
   return;
  }
  i.interrupted=true;
  const text=i.special?i.label+' stopped':u.name+' interrupted';
  markAttack(emit(events,'interrupt',u,u.at,[u.at],text,u.id),i);
 }
 function checkLanes(s,events){
  for(const i of s.intents){
   if(!i.lane||i.interrupted)continue;
   const f=unit(s,i.actor);
   if(i.from!==f.at||i.path.some(p=>s.broken.includes(p)))interrupt(s,events,f);
  }
 }
 function resolve(s,events,i){
  if(!i||i.interrupted)return;
  const f=unit(s,i.actor);
  if(!f.hp||f.yielded)return;
  // Once committed, walking up a charge lane must not count as
  // displacing and interrupting that same charge.
  s.intents=s.intents.filter(warning=>warning.actor!==i.actor);
  const path=[f.at];
  for(const p of i.path){
   if(occupant(s,p)||s.broken.includes(p)||!cell(path.at(-1)).links.includes(p))break;
   path.push(p);
  }
  field.step(events,f,path);
  if(i.order==='advance')return;
  const ranged=f.id==='extra'||i.order==='decree';
  if(i.to!==f.at)f.face=aim(f.at,i.to);
  const e=emit(events,i.kind,f,i.to,i.tiles,i.label,occupant(s,i.to)?.id||i.to);
  if(f.id==='boss')e.order=i.order;
  markAttack(e,i);
  const parries=[];
  for(const v of friends(s))if(i.tiles.includes(v.at)){
   if(i.order==='blackwrit'&&v.at===board.goal&&v.guard){
    restore(e,v,0,2);
    const hit=e.hits.at(-1);
    hit.guarded=true;
    e.text+=' · '+v.name+(hit.focus?' reclaimed '+hit.focus+' Focus':' held the lectern at full Focus');
    continue;
   }
   const protectedByEscort=v.side==='neutral'&&party(s).some(u=>u.guard&&dist(u.at,v.at)<=1);
   const dodge=protectedByEscort||ranged&&!!(s.steam[v.at]||cell(v.at).kind==='shelter');
   const force=(v.side==='neutral'?Math.min(4,i.power):i.power)-(v.loadout?.shield==='rainshield'?2:0);
   const element=({flame:'fire',flare:'fire',ice:'ice',ink:'storm',blackwrit:'storm',decree:'storm'})[i.order]||'earth';
   const reaction=defend(v,ranged,i.power);
   if(reaction)e.hits.push(reaction);
   const h=reaction||hurt(s,e,v,v.stones?.armor?damage(force,element,{},v.stones):force,{dodge,ranged});
   if(h.damage&&v.hp&&!v.guard){
    if(i.order==='shove'||i.order==='sluiceram'){
     const to=beyond(f.at,v.at);
     if(to&&!occupant(s,to)&&!s.broken.includes(to)&&v.side==='hero')field.step(events,v,[v.at,to],true);
    }
    if(i.order==='harpoon')local.pull(s,events,f,v);
    if((i.order==='venom'||i.order==='vial')&&!immune(v,s)&&v.side==='hero')v.poison=2;
    if((i.order==='ink'||i.order==='blackwrit')&&v.focus){h.focus=-Math.min(2,v.focus);gain(v,h.focus)}
   }
   if(canAnswer(board,v,f,h,ranged))parries.push(v);
  }
  if(i.kind==='fire')field.ignite(s,events,e);
  if(i.order==='ice'){
   const cold=emit(events,'frost',f,i.to,i.tiles.filter(p=>!s.broken.includes(p)),'Frozen ground');
   field.freeze(s,events,cold);
  }
  for(const v of parries)if(f.hp)counter(s,events,v,f,dist(v.at,f.at));
  checkLanes(s,events);
 }
 const respond=(s,events,action)=>local.react(s,events,interrupt,action);
 return {deploy,plan,interrupt,resolve,checkLanes,respond};
}
