import {test} from 'node:test';
import assert from 'node:assert/strict';
import {cell,field,goal,home,causeway,stair,dist} from './dist/shrine/board.mjs';
import {start,restore,targets,preview,issue,risk,reach,weather,wet,foeAt,cover} from './dist/shrine/rules.mjs';

const commands=['move','jump','strike','bash','lightning','frost','ember','lantern','dodge','counter','parry','end','beacon'];
function play(line,s=start()){
 const events=[];
 for(const text of line.split(' ')){
  const [key,id]=text.split('.');
  const before=structuredClone(s);
  const review=preview(s,key,id);
  const order=issue(s,key,id);
  assert.deepEqual(s,before,'Command mutated the previous state');
  assert.ok(order,`Illegal ${text} from ${s.at} on turn ${s.turn}`);
  const next=order.state;
  const damage=order.events.flatMap(e=>e.damage).filter(d=>d.id==='mara').reduce((n,d)=>n+d.amount,0);
  assert.equal(review.risk,damage+(key==='end'?0:risk(next)));
  assert.deepEqual(restore(JSON.stringify({s:next})),next,'Reload changed the mission');
  events.push(...order.events);s=next;
 }
 return {s,events};
}
const alone=at=>({...start(),at,foes:[]});

test('orthogonal movement follows stairs, excludes occupied tiles, and stops at cliffs',()=>{
 const s=start();
 const paths=targets(s,'move');
 assert.deepEqual(paths.B3,['B6','B5','B4','B3']);
 assert.deepEqual(paths.E6,['B6','C6','D6','E6']);
 assert.ok(!paths.F6&&!paths.D3);
 assert.deepEqual(targets(alone('C5'),'move').C4,['C5','B5','B4','C4']);
 assert.ok(!targets({...s,at:'H6'},'move').J6);
 for(const tile of field){
  for(const path of Object.values(targets(alone(tile.id),'move'))){
   assert.ok(path.length>1&&path.length<=4);
   for(let j=1;j<path.length;j++){
    const a=path[j-1],b=path[j];
    assert.equal(dist(a,b),1);
    assert.ok(cell(b).links.includes(a));
    assert.ok(stair(a,b)||Math.abs(cell(a).level-cell(b).level)<=1);
   }
  }
 }
});

test('both route openings, guard arming and invalid orders leave the source unchanged',()=>{
 const s=start(),copy=structuredClone(s);
 for(const key of commands){
  for(const id of Object.keys(targets(s,key)))assert.ok(preview(s,key,id));
  for(const id of ['bad','__proto__','toString',null])assert.equal(issue(s,key,id),null);
 }
 assert.deepEqual(s,copy);
 assert.ok(targets(s,'lightning').D3&&targets(s,'frost').E5);
 assert.equal(issue(s,'beacon',home),null);
 const armed=issue(s,'parry').state;
 assert.equal(armed.guard,'parry');
 assert.equal(issue(armed,'strike','D3'),null);
 assert.equal(issue(armed,'dodge'),null);
 assert.equal(issue(armed,'move','B3').state.guard,'parry');
 const walked=issue(s,'move','B3').state;
 assert.equal(issue(walked,'move','B4'),null);
 assert.equal(issue(walked,'jump','B5'),null);
});

test('bridge route can win after an arrow, melee parry, killing blow, charge and dodge',()=>{
 const line='move.E6 lightning.I6 end move.F6 parry end strike.G6 move.I6 end move.J7 dodge end move.K6 beacon';
 const {s,events}=play(line);
 assert.equal(s.at,goal);assert.equal(s.result,'win');assert.equal(s.hp,14);assert.equal(s.turn,5);
 assert.equal(issue(s,'end'),null);
 for(const key of commands)assert.deepEqual(targets(s,key),{});
 for(const e of events){
  assert.ok(['mara','mire','thorn','extra'].includes(e.actor));
  assert.ok(cell(e.from)&&cell(e.to)&&e.tiles.every(id=>cell(id)));
  assert.deepEqual(e.hits,e.damage.map(d=>d.id));
  assert.ok(e.damage.every(d=>cell(d.at)&&d.amount>0));
  assert.ok(e.frame);
 }
 const kinds=events.map(e=>e.kind);
 for(const k of ['arrow','poison','parry','strike','charge','weather','dodge','beacon'])assert.ok(kinds.includes(k));
 const parry=events.find(e=>e.kind==='parry');
 assert.equal(parry.attacker,'mire');assert.equal(parry.attack,'spear');
 assert.deepEqual([parry.from,parry.to],['F6','G6']);
 assert.equal(parry.damage.length,0);
 const kill=events.find(e=>e.kind==='strike');
 assert.deepEqual(kill.defeated,['mire']);assert.deepEqual(kill.damage,[{id:'mire',amount:7,at:'G6'}]);
 assert.equal(foeAt(kill.frame,'G6'),undefined);
 const dodge=events.find(e=>e.kind==='dodge');
 assert.deepEqual(dodge.path,['J7','K7']);assert.equal(dodge.origin,'J6');
 assert.deepEqual(events,play(line).events);
});

test('upper route supports a clean sweep and a faster leap finish',()=>{
 const common='lightning.D3 move.B3 end move.C3 strike.D3 end move.F3 counter end strike.F2 move.I3 end strike.I2 move.J4 end strike.J5 ';
 for(const [suffix,turn] of [['jump.K5 end move.K6 beacon',7],['end strike.J5 move.K6 end beacon',8]]){
  const {s,events}=play(common+suffix);
  assert.equal(s.result,'win');assert.equal(s.hp,11);assert.equal(s.turn,turn);
  assert.equal(s.foes.filter(f=>!f.hp).length,turn===8?3:2);
  assert.ok(events.some(e=>e.kind==='counter'&&e.attacker==='thorn'&&e.damage[0].amount===7));
  assert.ok(events.some(e=>e.kind==='strike'&&e.damage[0].amount===10));
  assert.ok(s.rune);
 }
});

test('venom, lethal damage and event frames preserve exact health and mission state',()=>{
 const {s,events}=play('move.E6 end move.F6 end end end');
 assert.equal(s.hp,0);assert.equal(s.result,'loss');assert.equal(s.turn,4);
 assert.equal(events.at(-1).kind,'arrow');assert.deepEqual(events.at(-1).defeated,['mara']);
 assert.equal(events.at(-1).damage[0].amount,2);
 assert.equal(events.find(e=>e.kind==='arrow').frame.hp,32);
 assert.equal(events.find(e=>e.kind==='poison').frame.hp,30);
 assert.equal(events.at(-1).frame.result,'loss');
 assert.equal(risk(s),0);
});

test('ice bridges open the pool, interrupt lightning and release water when melted',()=>{
 const s=alone('F6');s.turn=4;
 const shock=preview(s,'lightning','D6');
 assert.ok(causeway.every(id=>shock.tiles.includes(id)));assert.equal(shock.risk,5);
 assert.ok(!targets(s,'move').E5);
 const freeze=issue(s,'frost','F6');
 assert.ok(freeze.events[0].tiles.includes('E5'));
 assert.ok(!wet(freeze.state,'F6'));
 const safe=play('move.E5 end',freeze.state).s;
 assert.equal(safe.turn,5);assert.equal(safe.at,'E5');assert.ok(safe.ice.E5);
 const thaw=issue(safe,'ember','E5').state;
 assert.equal(cover(thaw),'Steam');assert.ok(wet(thaw,'E5'));
 const clear=play('end end',thaw).s;
 assert.equal(cover(clear),null);assert.ok(wet(clear,'E5'));assert.equal(weather(clear).weather,'Fog');
 assert.ok(!wet(clear,'F6'));
 const insulated=alone('F6');insulated.turn=4;insulated.ice.F6=6;insulated.ice.F5=6;
 const isolated=preview(insulated,'lightning','D6');
 assert.equal(isolated.risk,0);assert.ok(!isolated.tiles.includes('G6'));
});

test('connected lightning can kill a flooded Warden and damage Mara on the same beat',()=>{
 const line='move.D6 dodge end move.F6 parry end strike.G6 end lightning.G6';
 const {events,s}=play(line),bolt=events.at(-1);
 assert.equal(s.hp,14);assert.equal(s.turn,4);
 assert.equal(weather(s).weather,'Storm');
 assert.deepEqual(bolt.damage,[{id:'mire',amount:6,at:'G6'},{id:'mara',amount:5,at:'F6'}]);
 assert.deepEqual(bolt.defeated,['mire']);
 assert.ok(causeway.every(id=>bolt.tiles.includes(id)));
});

test('a stranded Mara can wade one tile at a time when the ice expires',()=>{
 const s=alone('F6');s.turn=4;s.charge.frost=0;
 const moves=targets(s,'move');
 assert.deepEqual(new Set(Object.keys(moves)),new Set(['F5','E6','G6']));
 assert.equal(issue(s,'move','H6'),null);
 assert.match(preview(s,'move','G6').note,/Wade/);
 const {s:rescued}=play('move.G6 end jump.I6',s);
 assert.ok(!wet(rescued,rescued.at));assert.equal(rescued.at,'I6');
 const dry=alone('C6');dry.turn=4;
 assert.ok(!targets(dry,'move').D6);
});

test('reaction preview identifies the actual attacker and projected dodge landing',()=>{
 const {s}=play('move.D6');
 assert.match(preview(s,'end').warning,/Arrow \+ Venom/);
 assert.match(preview(s,'dodge').note,/Ridge Sentry.*E6/);
 assert.match(preview(s,'counter').note,/no trigger/);
 assert.equal(preview(s,'dodge').risk,0);
});

test('fire spreads only to adjacent dry planks, damages units, and can be quenched',()=>{
 const s=alone('F6');
 const fire=issue(s,'ember','F6');
 assert.deepEqual(new Set(fire.events[0].tiles),new Set(['E6','F6','G6']));
 assert.equal(preview(s,'ember','F6').risk,3);
 const singed=issue(fire.state,'end').state;assert.equal(singed.hp,32);
 const smoke=issue(singed,'frost','F6').state;
 assert.equal(cover(smoke),'Steam');assert.ok(!smoke.fire.F6);
 assert.equal(risk(smoke),0);
 s.turn=3;
 const afterRain=play('ember.F6 end',s).s;
 assert.equal(weather(afterRain).weather,'Storm');assert.ok(wet(afterRain,'F6'));
 assert.deepEqual(afterRain.fire,{});assert.equal(cover(afterRain),'Steam');
 assert.equal(issue(afterRain,'ember','E6'),null);
});

test('shield bash moves a target, or slams against a blocked edge and harms both foes',()=>{
 const s=start();s.at='H6';
 const push=issue(s,'bash','I6');
 assert.deepEqual(push.events[0].push,{id:'mire',from:'I6',to:'J6'});
 assert.equal(foeAt(push.state,'J6').hp,9);
 assert.ok(targets(push.state,'move').I6);
 s.foes[1].at='J6';
 const wall=issue(s,'bash','I6');
 assert.deepEqual(wall.events[0].damage.map(d=>d.amount),[8,3]);
 assert.ok(!wall.events[0].push);assert.ok(foeAt(wall.state,'I6'));
});

test('heights, lookout, shelter, lantern and the one-use rune affect the encounter',()=>{
 const s=alone(home);
 const baseReach=reach(s);
 s.at='B4';assert.equal(reach(s),baseReach+1);
 s.at='I1';assert.equal(reach(s),baseReach+2);
 const lit=issue(s,'lantern').state;
 assert.equal(reach(lit),baseReach+3);
 assert.equal(play('end end end',lit).s.light,0);
 const shelter=start();shelter.at='B3';
 assert.equal(risk(shelter),0);
 assert.ok(preview(shelter,'lantern').risk>0);
 const hurt=alone('E3');hurt.hp=13;hurt.charge.lightning=0;
 const healed=play('move.F3 end move.E3 end move.F3',hurt).s;
 assert.equal(healed.hp,19);assert.equal(healed.charge.lightning,1);
});

test('legacy saves migrate the crossing, avoid collisions and preserve ammo and turn state',()=>{
 const raw={at:'plank2',turn:4,hp:21,moved:true,acted:false,fire:{},ice:{plank3:6},charge:{lightning:1},
  foes:[{id:'mire',at:'plank2',hp:6,name:'unknown'},{id:'thorn',at:'ledge',hp:0}]};
 const s=restore({s:raw});
 assert.equal(s.turn,4);assert.equal(s.hp,21);assert.equal(s.at,'E6');
 assert.ok(s.ice.F6);assert.ok(s.moved);assert.equal(s.charge.lightning,1);
 assert.equal(s.foes.length,2);assert.notEqual(s.foes[0].at,s.at);
 assert.equal(s.foes[0].name,'Fen Warden');assert.equal(s.foes[1].hp,0);
 assert.deepEqual(restore('corrupt'),start());assert.deepEqual(restore({}),start());
});
