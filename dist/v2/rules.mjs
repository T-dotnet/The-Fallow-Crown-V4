import {readyReaction,defend,canAnswer,guardTip,stepTip} from '../v5/reactions.mjs';
// The Sunken Choir. No clock or random rolls. A preview is the very same
// transaction used to commit an order, including an entire enemy phase.
import * as board from './board.mjs';
import {battleClimate,describeWeather,markWeatherHit,skipWeather,weatherReport} from './acts/arts.mjs';
const {aim,bells,bridges,cell,cells,dist,spawn}=board;

const find = (s,id) => s.units.find(u => u.id === id);
const alive = u => u.hp > 0;
const party = s => s.units.filter(u => u.side === 'hero' && alive(u));
const foes = s => s.units.filter(u => u.side === 'enemy' && alive(u));
const at = (s,id) => s.units.find(u => u.at === id && alive(u));
const ready = u => alive(u) && !(u.acted && u.moved);
const focus = (unit,n=1) => { unit.focus = Math.min(unit.maxFocus,unit.focus+n); };
const cross = id => [id,...cell(id).edges];
const crossable = (s,id) => !!cell(id) && cell(id).kind !== 'bell' && !s.broken.includes(id);
const water = (id,tide) => cell(id)?.kind === 'water' || (tide === 2 && cell(id)?.kind === 'court');
export const wet = (s,id) => water(id,s.tide) && !s.ice[id];
const climate = battleClimate(board,wet,finish,hurt);
const pace = (s,id) => wet(s,id) ? 2 : 1;

function figure(id,name,kind,hp,move,range,power,side='hero') {
  const maxFocus = side === 'hero' ? 3 : 0;
  return {id,name,kind,side,at:spawn[id],hp,max:hp,move,range,power,maxFocus,
    focus:maxFocus,face:side === 'hero' ? Math.PI : 0,moved:false,acted:false,guard:false};
}

export function start(profile) {
  const s = {
    round:1, active:'mara', tide:0, nextTide:1, result:null, undo:null,
    units:[
      figure('mara','Mara','mara',36,5,1,8),
      figure('ivo','Ivo','ivo',25,5,5,5),
      figure('sela','Sela','sela',24,4,3,5),
      figure('knight','The Choir Knight','knight',48,2,5,11,'enemy'),
      figure('west','West Cantor','cantor',15,0,14,6,'enemy'),
      figure('east','East Cantor','cantor',15,0,14,6,'enemy')
    ],
    broken:[], bells:[], ice:{}, fire:{}, steam:{}, intents:[]
  };
  climate.register(s,profile);
  plan(s);
  return s;
}

// A move undo remembers only the last position, never a stack of older turns.
function copy(s) {
  return {...s, undo:null, units:s.units.map(u=>({...u})),
    intents:s.intents.map(i=>({...i,tiles:[...i.tiles]})), broken:[...s.broken],
    bells:[...s.bells], ice:{...s.ice}, fire:{...s.fire}, steam:{...s.steam}};
}

// Flooded squares cost two steps. The cheapest labelled path is also the
// animation route. No diagonal clipping and no walking through other figures.
function routes(s,u,limit=u.move) {
  const occupied = new Set(s.units.filter(v=>v!==u && alive(v)).map(v=>v.at));
  const open = [{at:u.at,cost:0,path:[u.at]}], seen = new Map([[u.at,open[0]]]);
  while (open.length) {
    open.sort((a,b)=>a.cost-b.cost);
    const step = open.shift();
    for (const id of cell(step.at).links) {
      if (occupied.has(id) || s.broken.includes(id)) continue;
      const cost = step.cost + pace(s,id);
      if (cost > limit || seen.get(id)?.cost <= cost) continue;
      const next = {at:id,cost,path:[...step.path,id]};
      seen.set(id,next);
      open.push(next);
    }
  }
  seen.delete(u.at);
  return seen;
}

export function path(s,to) {
  const u = find(s,s.active);
  if (s.result || !u || !alive(u) || u.moved) return [];
  return routes(s,u).get(to)?.path ?? [];
}

// Water and steam conduct through shared edges. A strip of frost cuts the
// circuit. An ember can thaw it and carry the charge up onto dry ground.
const conducts = (s,p) => wet(s,p) || !!s.steam[p];
function current(s,id) {
  if (!conducts(s,id)) return [id];
  const connected = new Set([id]);
  for (const p of connected) {
    for (const q of cell(p).edges) if (conducts(s,q)) connected.add(q);
  }
  return [...connected];
}

const commands = {
  move:   ['Move','main',0,0,'Follow the lit stones. Water costs two steps.'],
  strike: ['Strike','main',0,0,'Attack one foe and regain 1 focus.'],
  guard:  ['Guard','main',0,0,'End this hero’s turn. Halve damage, parry close blows and regain 1 focus.'],
  bash:   ['Bash','art',2,1,'Hit for 6. Interrupt a foe and open the Knight’s shield.'],
  rally:  ['Rally','art',3,2,'Heal 8 HP around a friend and restore 1 focus to companions.'],
  pin:    ['Pin','art',2,6,'Hit for 5 and cancel the foe’s attack this round.'],
  ember:  ['Ember','art',2,5,'Hit for 6. Ignite stone, break planks or thaw ice into steam cover.'],
  frost:  ['Frost','art',2,4,'Freeze a cross for two rounds. Deal 4 and interrupt foes inside.'],
  storm:  ['Storm','art',3,5,'Hit for 7, or 10 to every foe in connected water and steam.'],
  ring:   ['Ring bell','context',0,1,'Break a seal for 4 damage and interrupt the Cantor. The second bell stuns the Knight.'],
  repair: ['Repair','context',0,1,'Raise a fallen bridge on the adjacent tile.'],
  undo:   ['Undo move','context',0,0,'Return to the previous square.'],
  end:    ['End turn','end',0,0,'Resolve enemy attacks, fire and the tide.']
};
const arts = {mara:['bash','rally'], ivo:['pin','ember'], sela:['frost','storm']};
const reach = (u,id) => id==='strike' ? u.range : id==='move' ? u.move : commands[id][3];
const common = ['move','strike','guard','ring','repair','undo','end'];
const has = (u,id) => common.includes(id) || arts[u.id]?.includes(id);
const noTarget = id => id==='end' || id==='guard' || id==='undo';

function unavailable(s,u,id) {
  if (s.result) return 'This battle has ended.';
  if (!u || u.side !== 'hero' || !alive(u)) return 'Choose a standing hero.';
  if (!has(u,id)) return 'That order belongs to another hero.';
  if (id==='undo') return s.undo && u.id===s.active ? '' : 'No move to undo.';
  if (id==='end') return '';
  if (id==='move') return u.moved ? 'Already moved.' : '';
  if (u.acted) return 'Already acted.';
  if (u.focus<commands[id][2]) return 'Needs '+commands[id][2]+' focus.';
  return climate.blocked(s,u,id);
}

function legal(s,u,id) {
  if (unavailable(s,u,id)) return [];
  if (id==='move') return [...routes(s,u).keys()];
  if (noTarget(id)) return [u.at];
  const within = p => dist(u.at,p)<=reach(u,id);
  if (id==='ring') return bells.filter(p=>within(p) && !s.bells.includes(p));
  if (id==='repair') return s.broken.filter(within);
  if (id==='rally') return party(s).map(v=>v.at).filter(within);
  if (id==='frost' || id==='ember') {
    return cells.map(c=>c.id).filter(p=>within(p) && crossable(s,p) &&
      (id==='frost' || at(s,p)?.side!=='hero'));
  }
  const positions = foes(s).map(f=>f.at);
  if (id==='storm') {
    const charged = new Set();
    for (const p of positions) if (!charged.has(p)) for (const q of current(s,p)) charged.add(q);
    return [...charged].filter(within);
  }
  return positions.filter(within);
}

export function targets(s,id) {
  if (id==='select' && !s.result) return party(s).filter(ready).map(u=>u.at);
  return legal(s,find(s,s.active),id);
}

export function options(s,actorId=s.active) {
  const u = find(s,actorId);
  if (!u || u.side!=='hero' || !alive(u) || s.result) return [];
  const out = [];
  for (const id of ['move','strike',...arts[u.id],'guard','ring','repair','undo','end']) {
    const [label,group,cost,,detail] = commands[id];
    const description = s.reactions&&id==='guard'?guardTip:s.reactions&&id==='move'?stepTip:id==='strike'
      ? 'Hit for '+u.power+' and regain 1 focus. High ground adds 2 damage.'
      : detail;
    let reason = unavailable(s,u,id);
    if (!reason && !noTarget(id) && !legal(s,u,id).length) reason = 'Nothing in reach.';
    if (group==='context' && reason) continue;
    out.push({id,label,group,cost,description,range:reach(u,id),enabled:!reason,reason});
  }
  return out;
}

export function enemyDanger(s) {
  const zones = {};
  if (!s.result) for (const i of s.intents) {
    if (i.interrupted || !alive(find(s,i.actor))) continue;
    for (const p of i.tiles) (zones[p]??=[]).push(i);
  }
  return zones;
}
export const danger = s => climate.threats(s,enemyDanger(s));
export const spiritForecast = climate.spiritForecast;

export function objective(s) {
  if (s.result==='win') return 'The Choir is free';
  if (s.result==='loss') return 'The Choir fell silent';
  return s.bells.length===2 ? 'Defeat the Choir Knight' : 'Ring both bells · '+s.bells.length+'/2';
}

export function hint(s) {
  if (s.result) return objective(s);
  if (!party(s).some(ready)) return 'All heroes have acted. Check the forecast and end the turn.';
  const u = find(s,s.active);
  if (!ready(u)) return 'Select another hero to continue.';
  if (targets(s,'ring').length) return 'Ring the bell now to break a seal.';
  if (targets(s,'repair').length) return 'Repair the planks to reopen this crossing.';
  if (s.round===1 && !u.acted) {
    if (u.id==='mara' && path(s,'F7').length) return 'Move to F7 beside the Knight’s marked lane.';
    if (u.id==='ivo' && path(s,'J7').length) return 'Move to J7 and Pin the East Cantor.';
    if (u.id==='sela' && path(s,'D6').length) return 'Move to D6 and cast Frost on D3 to stop the fire arrow.';
    if (targets(s,'pin').includes('J3')) return 'Pin the East Cantor on J3 to cancel Arrow rain.';
    if (targets(s,'frost').includes('D3')) return 'Cast Frost on D3 to stop the fire arrow.';
    if (u.id==='mara' && u.moved) return 'Guard to finish Mara’s turn, or select another hero.';
  }
  if (!u.moved && danger(s)[u.at]) return 'Leave the marked tiles or interrupt the attacker.';
  if (s.nextTide===2 && !u.moved && water(u.at,2)) return 'Reach higher ground or freeze a safe path before the flood.';
  if (u.moved && !u.acted && !targets(s,'strike').length) return 'Try an Art, or Guard to regain focus.';
  if (s.bells.length===2) return 'Attack the Knight from the side or rear to bypass the shield.';
  return 'Stand next to '+bells.filter(p=>!s.bells.includes(p)).join(' or ')+' to ring a bell.';
}

// A warning is a commitment to particular squares. An archer never retargets
// after a player sidesteps. Changes to the warning are explicit interrupts.
function plan(s) {
  s.intents = [];
  for (const f of foes(s)) {
    const target = party(s).sort((a,b)=>dist(f.at,a.at)-dist(f.at,b.at) || a.hp-b.hp)[0];
    const warn = (kind,label,to,tiles,power,description) => {
      f.face = aim(f.at,to);
      s.intents.push({actor:f.id,kind,label,from:f.at,to,tiles,power,description,interrupted:false});
    };
    if (f.id==='knight') {
      const power = f.power+(s.bells.length===2 ? 2 : 0);
      if (dist(f.at,target.at)<=2) {
        const tiles = cells.filter(c=>c.id!==f.at && dist(f.at,c.id)<=2).map(c=>c.id);
        warn('cleave','Gilt sweep',target.at,tiles,power,'Hits every hero within two steps. Guard beside him to parry.');
      } else {
        const {x,z} = cell(f.at), dx = cell(target.at).x-x, dz = cell(target.at).z-z;
        const horizontal = Math.abs(dx)>Math.abs(dz);
        const line = cells.filter(c=>{
          const along = horizontal ? (c.x-x)*Math.sign(dx) : (c.z-z)*Math.sign(dz);
          return along>0 && along<=f.range && (horizontal ? c.z===z : c.x===x);
        }).sort((a,b)=>dist(f.at,a.id)-dist(f.at,b.id)).map(c=>c.id);
        // Only a narrow corner behind the choir pillars can block the lane.
        if (!line.length) line.push(target.at);
        const end = line[line.length-1];
        const tiles = [...new Set([...line,...cell(end).edges.filter(p=>
          horizontal ? cell(p).x===cell(end).x : cell(p).z===cell(end).z)])];
        warn('slam','Bronze fall',end,tiles,power,'A shockwave strikes the marked lane. Move clear or interrupt it.');
      }
    } else {
      const side = f.id==='west' ? 0 : 1;
      const bridge = bridges[side];
      if ((s.round+side)%2===1) {
        const p = !s.broken.includes(bridge) && !s.bells.includes(bells[side]) ? bridge : target.at;
        warn('fire','Fire arrow',p,cross(p),f.power-1,
          'Burns the centre and breaks exposed planks. Frost saves the crossing.');
      } else {
        warn('volley','Arrow rain',target.at,cross(target.at),f.power,
          'Arrows fall on the marked stones. Steam conceals heroes.');
      }
    }
  }
  climate.forecast(s);
}

function event(events,kind,u,to,tiles,text) {
  const e = {kind,actor:u?.id??'',from:u?.at??to,to,tiles,text,hits:[]};
  events.push(e);
  return e;
}

function interrupt(s,events,u) {
  const warning = s.intents.find(i=>i.actor===u.id);
  if (!alive(u) || !warning || warning.interrupted) return;
  warning.interrupted = true;
  event(events,'interrupt',u,u.at,[u.at],u.name+' interrupted');
}

function hurt(s,e,u,n,physical=false,pierce=false) {
  const sealed = u.id==='knight' && s.bells.length<2;
  const shield = physical && u.id==='knight' &&
    !s.intents.find(i=>i.actor===u.id)?.interrupted && Math.cos(aim(u.at,e.from)-u.face)>.7;
  if (shield) n = Math.max(0,n-4);
  if (sealed) {
    if (!pierce) n = Math.max(1,n-2*(2-s.bells.length));
    n = Math.min(n,Math.max(0,u.hp-1));
  }
  if (u.guard) n = Math.floor(n/2);
  const damage = Math.min(u.hp,n);
  u.hp -= damage;
  e.hits.push({id:u.id,at:u.at,damage,heal:0,hp:u.hp,dead:!alive(u),guarded:u.guard||shield,sealed:sealed&&!pierce});
}

function heal(e,u,n) {
  const heal = Math.min(n,u.max-u.hp);
  u.hp += heal;
  e.hits.push({id:u.id,at:u.at,damage:0,heal,hp:u.hp,dead:false,guarded:false});
}

function finish(s,events) {
  if (!party(s).length) s.result = 'loss';
  else if (!alive(find(s,'knight'))) s.result = 'win';
  if (!s.result) return false;
  s.undo = null;
  s.intents = [];
  const blow = events.find(e=>e.hits.some(h=>h.id==='knight' && h.dead));
  const u = party(s).find(v=>v.id===blow?.actor) ?? party(s)[0] ?? find(s,s.active);
  s.active = u.id;
  event(events,s.result,u,u.at,[u.at],objective(s));
  return true;
}

function walk(events,u,route,forced=false) {
  const to = route[route.length-1];
  const e = event(events,'move',u,to,route.slice(1),u.name+(forced?' swept to ':' → ')+to);
  e.path = route;
  e.forced = forced;
  u.face = aim(route[route.length-2],to);
  u.at = to;
}

// The figure on a falling plank is swept to a free neighbour first. A
// completely packed crossing holds, so nobody ends suspended over a hole.
function breakBridge(s,events,id) {
  const occupant = at(s,id);
  if (occupant) {
    const landing = cell(id).links.filter(p=>crossable(s,p) && !at(s,p))
      .sort((a,b)=>cell(b).z-cell(a).z)[0];
    if (!landing) return;
    walk(events,occupant,[id,landing],true);
  }
  s.broken.push(id);
  event(events,'break',null,id,[id],id+' bridge fell');
}

function ignite(s,events,id) {
  if (s.ice[id] || wet(s,id)) {
    const mist = s.ice[id] ? cross(id).filter(p=>s.ice[p]) : [id];
    for (const p of mist) {
      delete s.ice[p];
      delete s.fire[p];
      s.steam[p] = 2;
    }
    return mist;
  } else if (bridges.includes(id) && !s.broken.includes(id)) {
    delete s.steam[id];
    breakBridge(s,events,id);
  } else if (crossable(s,id)) {
    delete s.steam[id];
    s.fire[id] = 2;
  }
}

function playerOrder(s,events,u,id,to) {
  if (id==='move') {
    const route=path(s,to);
    readyReaction(s,u,id,route.length-1);
    walk(events,u,route);
    u.moved = true;
    return;
  }
  const tiles = id==='frost' ? cross(to).filter(p=>crossable(s,p))
    : id==='storm' ? current(s,to)
    : id==='rally' ? cross(to) : [to];
  const e = event(events,id,u,to,tiles,commands[id][0]+' · '+to);
  u.acted = true;
  u.focus -= commands[id][2];
  if (u.at!==to) u.face = aim(u.at,to);
  if (id==='guard') {
    readyReaction(s,u,id);
    u.guard = u.moved = true;
    focus(u);
    e.text = u.name+' guards';
  } else if (id==='ring') {
    s.bells.push(to);
    e.text = (to===bells[0]?'West':'East')+' bell · '+s.bells.length+'/2';
    const knight = find(s,'knight');
    hurt(s,e,knight,4,false,true);
    interrupt(s,events,find(s,to===bells[0]?'west':'east'));
    if (s.bells.length===2) interrupt(s,events,knight);
  } else if (id==='repair') {
    s.broken = s.broken.filter(p=>p!==to);
    e.text = 'Bridge raised at '+to;
  } else if (id==='rally') {
    for (const v of party(s).filter(v=>tiles.includes(v.at))) {
      heal(e,v,8);
      if (v!==u) focus(v);
    }
  } else {
    climate.resonate(s,events,u,id,e);
    if (id==='strike') focus(u);
    for (const v of foes(s).filter(v=>tiles.includes(v.at))) {
      if (id==='strike') {
        const above = cell(u.at).y>cell(v.at).y+.2;
        hurt(s,e,v,u.power+(above?2:0),u.id!=='sela');
      }
      if (id==='bash') hurt(s,e,v,6);
      if (['pin','ember','storm','frost'].includes(id)) {
        const effect = climate.effect(s,id,v);
        const power = id==='pin'?5:id==='ember'?6:id==='frost'?4:conducts(s,to)?10:7;
        hurt(s,e,v,power+(effect?.bonus||0),id==='pin');
        markWeatherHit(s,v,e.hits.at(-1),effect);
      }
      if (id==='pin' || id==='bash' || id==='frost') interrupt(s,events,v);
    }
    describeWeather(e);
    if (id==='ember') e.tiles = ignite(s,events,to) ?? e.tiles;
    if (id==='frost') {
      for (const p of tiles) {
        delete s.fire[p];
        delete s.steam[p];
        s.ice[p] = 2;
      }
    }
  }
}

function resolve(s,events,i) {
  const f = find(s,i.actor);
  if (!alive(f) || skipWeather(s,events,i) || i.interrupted) return;
  const e = event(events,i.kind,f,i.to,[...i.tiles],i.label);
  const counters = [];
  for (const u of party(s).filter(u=>i.tiles.includes(u.at))) {
    const ranged=f.kind==='cantor',reaction=defend(u,ranged,i.power);
    if (reaction) {
      e.hits.push(reaction);
      if(canAnswer(board,u,f,reaction,ranged))counters.push(u);
    } else if (ranged && s.steam[u.at]) {
      e.hits.push({id:u.id,at:u.at,damage:0,heal:0,hp:u.hp,dead:false,guarded:false,dodged:true});
    } else {
      hurt(s,e,u,i.power);
      if (f.kind==='knight' && u.guard && alive(u) && dist(u.at,f.at)===1) counters.push(u);
    }
  }
  if (i.kind==='fire') ignite(s,events,i.to);
  for (const u of counters) {
    if (!alive(f)) break;
    const reaction = event(events,'parry',u,f.at,[f.at],u.name+(s.reactions?' counters':' parries'));
    hurt(s,reaction,f,5);
  }
}

// Find the lowest-cost approach to an unoccupied square beside a survivor.
// The Knight cannot attack a new square until it has been marked for a turn.
function pursue(s,events) {
  const f = find(s,'knight');
  const heroes = party(s);
  const beside = id => heroes.some(u=>dist(u.at,id)===1);
  if (beside(f.at) || s.intents.some(i=>i.actor===f.id && i.interrupted)) return;
  const route = [...routes(s,f,Infinity).values()]
    .filter(r=>beside(r.at)).sort((a,b)=>a.cost-b.cost)[0];
  if (!route) return;
  const steps = [f.at];
  let budget = f.move;
  for (const p of route.path.slice(1)) {
    budget -= pace(s,p);
    if (budget<0) break;
    steps.push(p);
  }
  if (steps.length>1) walk(events,f,steps);
}

function advance(s,events) {
  climate.track(s);
  for (const intent of s.intents) {
    resolve(s,events,intent);
    if (finish(s,events)) return;
  }
  const flaming = Object.keys(s.fire);
  if (flaming.length) {
    const e = event(events,'burn',null,flaming[0],flaming,'Embers');
    for (const u of s.units.filter(u=>alive(u) && s.fire[u.at])) hurt(s,e,u,3);
    if (finish(s,events)) return;
  }
  s.tide = s.nextTide;
  s.nextTide = (s.tide+1)%3;
  const high = s.tide===2;
  const flooded = high ? cells.filter(c=>wet(s,c.id)).map(c=>c.id) : [];
  const tide = event(events,'tide',null,'G7',flooded,['Low water','Water rising','High water'][s.tide]);
  tide.tide = s.tide;
  if (high) {
    for (const p of flooded) delete s.fire[p];
    for (const u of s.units.filter(u=>alive(u) && wet(s,u.at))) hurt(s,tide,u,4);
    if (finish(s,events)) return;
  }
  for (const map of [s.ice,s.fire,s.steam]) {
    for (const p of Object.keys(map)) if (--map[p]===0) delete map[p];
  }
  pursue(s,events);
  if (climate.release(s,events)) return;
  for (const u of party(s)) {
    u.guard = u.moved = u.acted = false;
    delete u.reaction;
    focus(u);
  }
  s.round++;
  s.active = party(s)[0].id;
  plan(s);
}

function summary(s,after,events,id) {
  if (after.result==='loss') return 'Defeat · No hero survives this turn.';
  if (after.result==='win') return 'Victory · '+objective(after);
  if (id==='end') {
    const changes = party(s).map(u=>{
      const hp = find(after,u.id).hp;
      return hp===u.hp ? '' : u.name+(hp ? ' −'+(u.hp-hp) : ' falls');
    }).filter(Boolean);
    return [changes.join(' · ')||'Party safe',...weatherReport(events),['Low water','Water rising','High water'][after.tide]].join(' · ');
  }
  const [action] = events;
  const parts = [action.text];
  if (id==='move') {
    const to = action.to;
    if (danger(s)[to]) parts.push('Targeted');
    if (s.fire[to]) parts.push('Fire');
    if (s.nextTide===2 && water(to,2) && !s.ice[to]) parts.push('Flood risk');
  } else {
    for (const h of action.hits) {
      const who = find(after,h.id);
      if (h.dead) parts.push(who.name+' falls');
      else if (h.heal) parts.push(who.name+' +'+h.heal);
      else if (h.damage) parts.push(who.name+' −'+h.damage+(h.sealed?' (seal)':h.guarded?' (shield)':''));
      else if (h.id==='knight' && after.bells.length<2) parts.push('Bell seal');
    }
    if (events.some(e=>e.kind==='interrupt')) parts.push('Interrupted');
    if (events.some(e=>e.kind==='break')) parts.push('Bridge falls');
    if (id==='ember' && after.steam[action.to]) parts.push('Steam cover');
  }
  return parts.join(' · ');
}

export function apply(state,id,tile) {
  const fail = reason => ({ok:false,state,events:[],summary:reason,reason});
  if (state.result) return fail('This battle has ended.');
  const accept = (s,events,text) => ({ok:true,state:s,events,summary:text,reason:''});
  if (id==='select') {
    const u = party(state).find(v=>v.id===tile || v.at===tile);
    if (!u || !ready(u)) return fail('Choose a hero with an order left.');
    const same = state.active===u.id && (!state.undo || state.undo.active===u.id);
    return accept(same ? state : {...copy(state),active:u.id},[],u.name);
  }
  const before = find(state,state.active);
  const reason = unavailable(state,before,id);
  if (reason) return fail(reason);
  if (id==='undo') return accept(copy(state.undo),[],'Move undone');
  if (!noTarget(id) && !legal(state,before,id).includes(tile)) {
    return fail(id==='move' ? 'Cannot reach that square.' : 'Choose a highlighted target.');
  }
  const s = copy(state), events = [];
  if (id==='end') {
    advance(s,events);
  } else {
    const u = find(s,s.active);
    playerOrder(s,events,u,id,id==='guard'?u.at:tile);
    climate.track(s);
    s.intents = s.intents.filter(i=>alive(find(s,i.actor)));
    if (id==='move') s.undo = copy(state);
    if (!finish(s,events) && !ready(u)) {
      s.active = party(s).find(ready)?.id ?? u.id;
    }
  }
  return climate.report(accept(s,events,summary(state,s,events,id)));
}

export const preview = apply;
