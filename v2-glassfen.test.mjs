import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as original from './dist/shrine/glassfen-board.mjs';
import {cell,cells,bridges,causeway,spawn,goal,rune,seaLevels} from './dist/v2/glassfen/board.mjs';
import {apply,preview,start,options,targets,danger,path,wet,objective,hint} from './dist/v2/glassfen/rules.mjs';

const actor=(s,id)=>s.units.find(u=>u.id===id);
const live=s=>s.units.filter(u=>u.hp);
const team=s=>live(s).filter(u=>u.side==='hero');
const intent=(s,id)=>s.intents.find(i=>i.actor===id);
const early='move:F6 guard move:C7 pin:D3 move:E6 frost:H6 end';
const crossing=early+' move:H6 bash:I6 select:sela move:G6 frost:H6 move:F6 strike:I6 end';
const upper='select:sela move:B3 frost:D3 move:D4 strike:D3 move:C7 strike:D3 end';
const runeRoad=upper+' select:sela frost:E2 select:mara move:F3 channel:F3 end';

function invariant(s){
 const places=live(s).map(u=>u.at);
 assert.equal(places.length,new Set(places).size);
 for(const u of s.units){
  assert.ok(cell(u.at)&&u.hp>=0&&u.hp<=u.max);
  assert.ok(u.focus>=0&&u.focus<=u.maxFocus);
  if(u.hp)assert.ok(!s.broken.includes(u.at));
 }
 for(const i of s.intents){
  assert.ok(actor(s,i.actor).hp&&cell(i.to));
  assert.ok(i.tiles.every(id=>cell(id)));
 }
 for(const p of s.broken)assert.ok(bridges.includes(p));
 for(const p of Object.keys(s.ice))assert.ok(!s.fire[p]&&!s.steam[p]);
 for(const p of Object.keys(s.fire))assert.ok(!s.steam[p]);
 if(!s.result)assert.ok(actor(s,s.active)?.hp);
}
function enact(s,id,tile){
 const before=structuredClone(s),seen=preview(s,id,tile),result=apply(s,id,tile);
 assert.ok(result.ok,[id,tile,result.reason].join(' '));
 assert.deepEqual(seen,result);
 assert.deepEqual(s,before);
 invariant(result.state);
 for(const e of result.events){
  assert.ok(cell(e.from)&&cell(e.to)&&e.tiles.every(p=>cell(p)),e.text);
  assert.ok(e.target&&e.text);
  if(e.kind==='move'){
   assert.equal(e.path[0],e.from);assert.equal(e.path.at(-1),e.to);
   for(let j=1;j<e.path.length;j++)assert.ok(cell(e.path[j-1]).links.includes(e.path[j]));
  }
  for(const h of e.hits)assert.equal(h.dead,h.hp===0);
 }
 return result;
}
function play(orders,s=start()){
 for(const command of orders.split(' '))s=enact(s,...command.split(':')).state;
 return s;
}

test('Glassfen V2 keeps the 56 original elevations, silhouettes, stairs and K6 beacon',()=>{
 assert.equal(cells.length,56);
 assert.deepEqual(cells.map(q=>q.id),original.field.map(q=>q.id));
 for(const q of cells){
  const first=original.cell(q.id);
  assert.deepEqual(q.p,original.point(q.id));
  assert.equal(q.glyph,first.kind);assert.equal(q.level,first.level);
  assert.deepEqual(q.links,first.links);assert.deepEqual(q.edges,first.edges);
  assert.ok(Object.isFrozen(q)&&Object.isFrozen(q.p)&&Object.isFrozen(q.links));
 }
 assert.equal(goal,'K6');assert.equal(rune,'F3');
 assert.deepEqual(bridges,['E6','G6']);
 assert.deepEqual(causeway,['D6','E6','F6','G6','H6']);
 const s=start();
 for(const u of s.units)assert.equal(u.at,spawn[u.id]);
 for(const [tide,sea] of seaLevels.entries()){
  for(const q of cells)assert.equal(wet({...s,tide},q.id),q.y<sea,q.id);
 }
 assert.equal(cell('constructor'),undefined);
});

test('Weighted movement respects the cliff, ice, occupied steps and reversible last moves',()=>{
 const s=start();
 assert.ok(!cell('C4').links.includes('C5')&&cell('B4').links.includes('B5'));
 assert.ok(!path(s,'B5').length&&!path(s,'B7').length);
 assert.deepEqual(path(s,'E5'),['B6','C6','D6','E6','E5']);
 assert.deepEqual(path(s,'F5'),[]);
 s.ice.F5=2;
 assert.deepEqual(path(s,'F5'),['B6','C6','D6','E6','F6','F5']);
 const moved=play('move:F5',s);
 assert.deepEqual(play('undo',moved),s);
 assert.ok(!apply(play('select:ivo',moved),'undo').ok);
 assert.ok(!apply(moved,'move','F6').ok);
 assert.ok(!apply(s,'beacon','K6').ok&&!apply(s,'channel','F3').ok);
 assert.match(hint(s),/F6/);
});

test('The three opening tells follow declared squares and a guarding hero can counter',()=>{
 const s=start();
 assert.deepEqual(intent(s,'mire').tiles,['H6','G6','F6']);
 assert.deepEqual(intent(s,'thorn').tiles,['G2','F2','E2']);
 assert.deepEqual(danger(s).F6.map(i=>i.actor),['mire','extra']);
 const guard=play('move:F6 guard',s);
 const {state,events}=enact(guard,'end');
 const spear=events.find(e=>e.kind==='cleave');
 assert.equal(spear.from,'G6');assert.equal(spear.hits[0].damage,5);
 assert.equal(events.find(e=>e.kind==='parry').hits[0].damage,5);
 assert.equal(actor(state,'mara').hp,29);
 assert.equal(actor(state,'thorn').at,'E2');
 assert.equal(actor(state,'mire').hp,23);
 assert.equal(state.active,'mara');
 for(const u of team(state))assert.ok(!u.guard&&!u.acted&&!u.moved);
});

test('Frost saves the burning plank and becoming steam exposes exactly the thawed squares',()=>{
 const s=play('select:sela frost:E6');
 const {events,state}=enact(s,'end'),e=events.find(e=>e.kind==='fire');
 assert.deepEqual(state.broken,[]);
 assert.deepEqual(new Set(e.mist),new Set(['E5','E6','D6','F6']));
 for(const p of e.mist)assert.ok(!state.ice[p]&&state.steam[p]===1);
 assert.ok(!events.some(a=>a.kind==='break'));
});

test('A burning bridge sweeps its rider to a real landing before collapse and allows a repair',()=>{
 const {state:s,events}=enact(play('move:E6'),'end');
 const fall=events.findIndex(e=>e.kind==='break');
 assert.equal(events[fall-1].forced,true);
 assert.equal(events[fall-1].actor,'mara');
 assert.equal(events[fall-1].to,actor(s,'mara').at);
 assert.deepEqual(s.broken,['E6']);assert.ok(wet(s,'E6'));
 assert.ok(!targets(s,'move').includes('E6'));
 assert.deepEqual(targets(s,'repair'),['E6']);
 const repaired=play('repair:E6',s);
 assert.deepEqual(repaired.broken,[]);
 assert.ok(targets(repaired,'move').includes('E6'));
 assert.ok(!targets(repaired,'repair').length);
});

test('Spending an action before reaching K6 cannot light the beacon for free',()=>{
 const s=start();actor(s,'mara').at='J6';
 const atGoal=play('strike:I6 move:K6',s);
 assert.ok(!atGoal.result&&!atGoal.beacon);
 assert.equal(actor(atGoal,'mara').at,goal);
 assert.equal(atGoal.active,'ivo');
 assert.ok(!apply(atGoal,'beacon',goal).ok);
});

test('A connected flood carries Storm around corners, with an ice barrier until Ember thaws it',()=>{
 let s=start();s.tide=2;s.nextTide=0;
 actor(s,'mire').at='G6';actor(s,'thorn').at='H6';
 actor(s,'ivo').at='D6';
 s.ice={G5:2,G6:2,H5:2};
 s=play('select:sela',s);
 assert.ok(!targets(s,'storm').includes('E5'));
 s=play('select:ivo ember:G5 select:sela',s);
 assert.deepEqual(new Set(Object.keys(s.steam)),new Set(['G5','G6','H5']));
 assert.ok(targets(s,'storm').includes('E5'));
 const {events}=enact(s,'storm','E5');
 assert.deepEqual(events[0].hits.map(h=>[h.id,h.damage]),[['mire',10],['thorn',10]]);
 assert.ok(events[0].tiles.includes('G4')&&events[0].tiles.includes('H6'));
});

test('The venom volley drains Focus, while steam and stone shelters hide a hero',()=>{
 const s=play(early),shot=intent(s,'extra');
 assert.equal(shot.kind,'volley');
 const arrow=s=>enact(s,'end').events.find(e=>e.kind==='volley').hits.find(h=>h.id==='sela');
 assert.equal(arrow(s).focus,-1);
 s.steam.E6=1;
 assert.ok(arrow(s).dodged&&!arrow(s).damage);
 delete s.steam.E6;actor(s,'sela').at='B3';shot.tiles=['B3'];shot.to='B3';
 assert.ok(arrow(s).dodged&&!arrow(s).damage);
});

test('Dry reeds and a charging Thornback each suffer five damage from fire',()=>{
 const s=start();s.fire={B6:2,E2:2};
 const {events}=enact(s,'end');
 assert.deepEqual(events.find(e=>e.kind==='burn').hits.map(h=>[h.id,h.damage]),[['mara',5],['thorn',5]]);
});

test('The causeway is beatable in three rounds with two interrupts and a thaw',()=>{
 const second=play(early);
 assert.equal(second.tide,1);assert.equal(second.nextTide,2);
 assert.equal(actor(second,'mire').at,'I6');
 assert.deepEqual(second.broken,[]);
 const high=play(crossing);
 assert.equal(high.tide,2);
 assert.equal(actor(high,'ivo').hp,15);assert.equal(actor(high,'sela').hp,24);
 const arrival=play('select:ivo ember:I6 select:sela strike:I6 select:mara move:K6',high);
 assert.equal(actor(arrival,'mire').hp,0);assert.ok(arrival.steam.H6);
 assert.deepEqual(targets(arrival,'beacon'),[goal]);assert.ok(!arrival.result);
 const {events,state}=enact(arrival,'beacon',goal);
 assert.deepEqual(events.map(e=>e.kind),['ring','win']);
 assert.equal(events[0].target,'beacon');assert.equal(state.result,'win');
 assert.ok(state.beacon&&!state.undo&&team(state).length===3);
 assert.ok(!apply(state,'end').ok);assert.match(objective(state),/shines/);
});

test('The ridge route reads the rune once, drops the Warden’s span and wins with the Sentry dead',()=>{
 const before=play(upper+' select:sela frost:E2 select:mara move:F3');
 assert.equal(before.nextTide,2);
 assert.deepEqual(targets(before,'channel'),[rune]);
 const rite=enact(before,'channel',rune);
 assert.equal(rite.events[0].target,'channel');
 assert.equal(rite.state.nextTide,0);assert.equal(actor(rite.state,'sela').focus,2);
 const ridge=play(runeRoad);
 assert.ok(ridge.channelled&&!targets(ridge,'channel').length);
 assert.equal(ridge.tide,0);assert.equal(actor(ridge,'extra').hp,0);
 const cut=play('move:J4 guard ember:E6',ridge);
 assert.ok(intent(cut,'mire').interrupted);
 assert.equal(actor(cut,'mire').at,'F6');assert.deepEqual(cut.broken,['E6']);
 const won=play('select:sela move:C6 storm:F6 end move:K6 beacon:K6',cut);
 assert.equal(won.result,'win');
 assert.ok(actor(won,'mire').hp&&team(won).every(u=>u.hp===u.max));
});

test('Refusing to cross eventually loses and every terminal command is rejected',()=>{
 let s=start();
 while(!s.result&&s.round<20)s=enact(s,'end').state;
 assert.equal(s.result,'loss');
 assert.equal(team(s).length,0);
 assert.deepEqual(options(s),[]);assert.deepEqual(targets(s,'select'),[]);
 for(const id of ['move','end','channel','beacon','guard','undo','select']){
  const out=apply(s,id,'B6');assert.ok(!out.ok&&out.state===s&&!out.events.length);
 }
});
