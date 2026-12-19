import test from 'node:test';
import assert from 'node:assert/strict';
import {places,enemies,giants} from './dist/shrine/diary-notes.mjs';
import {chapters,town} from './dist/shrine/chronicle.mjs';
import {winterChapters,winterTown} from './dist/shrine/winter-index.mjs';
import * as fen from './dist/shrine/rules.mjs';
import * as shrine from './dist/shrine/glassfen-board.mjs';
import {roadIds,roadBoard} from './dist/shrine/road-board.mjs';
import {roadRules} from './dist/shrine/road-rules.mjs';
import {winterIds,winterBoard} from './dist/shrine/winter-boards.mjs';
import {winterRules} from './dist/shrine/winter-rules.mjs';
import * as bell from './dist/shrine/boss-rules.mjs';
import * as nave from './dist/shrine/basilica-board.mjs';
import * as thresh from './dist/shrine/thresher-rules.mjs';
import * as granary from './dist/shrine/thresher-board.mjs';

const patrols=[
 ['glassfen',fen,shrine],
 ...roadIds.map(id=>[id,roadRules(id),roadBoard(id)]),
 ...winterIds.map(id=>[id,winterRules(id),winterBoard(id)])
];
const bosses=[['bell',bell,nave],['thresh',thresh,granary]];
const villages={reedmarket:town,loafbridge:winterTown};
const stats=({name,hp})=>({name,hp});
const tiles=text=>text.match(/\b[A-Z]\d+\b/g)??[];

test('Diary patrols match every deployed enemy by encounter, name and starting HP',()=>{
 const entries=[];
 for(const [battle,api] of patrols){
  for(const foe of api.start().foes){
   const id=battle+'-'+foe.id;
   entries.push(id);
   assert.ok(enemies[id],id);
   assert.deepEqual(stats(enemies[id]),stats(foe),id);
   assert.notEqual(enemies[id].tactic,foe.tactic,id);
  }
 }
 assert.equal(entries.length,48);
 assert.deepEqual(Object.keys(enemies).sort(),entries.sort());
});

test('Boss leaves follow the actual attack cycle and show each part as it appears on arrival',()=>{
 assert.deepEqual(Object.keys(giants).sort(),bosses.map(([id])=>id).sort());
 for(const [id,api] of bosses){
  let state=api.start();
  const cycle=[];
  assert.ok(api.sealed(state));
  for(let i=0;i<3;i++){
   const attack=api.threat(state);
   cycle.push(state.foes.find(f=>f.id===attack.part));
   state=api.issue(state,'end').state;
  }
  const core=state.foes.find(f=>!cycle.some(c=>c.id===f.id));
  assert.ok(core,id);
  assert.deepEqual(giants[id].parts.map(stats),[...cycle,core].map(stats),id);
  for(const foe of state.foes)if(foe!==core)foe.hp=0;
  state=api.issue(state,'end').state;
  assert.equal(api.threat(state).part,core.id);
  assert.equal(api.sealed(state),false);
 }
});

test('Every battle, contract and village has a distinct biome and usable directions',()=>{
 const battles=[...chapters.map(c=>c.id),...winterChapters];
 assert.deepEqual(Object.keys(places).sort(),[...battles,...Object.keys(villages)].sort());
 assert.equal(new Set(Object.values(places).map(p=>p.biome)).size,20);
 for(const [id,{market,tavern}] of Object.entries(villages)){
  assert.ok(places[id].tactic.includes(market),id);
  assert.ok(places[id].tactic.includes(tavern),id);
 }
 for(const [id,api,board] of [...patrols,...bosses]){
  const foes=giants[id]?.parts??api.start().foes.map(f=>enemies[id+'-'+f.id]);
  const directions=[places[id],...foes];
  if(giants[id])directions.push(giants[id]);
  for(const page of directions){
   for(const at of tiles(page.tactic))assert.ok(board.cell(at),id+' has no '+at);
  }
  // The ford ends on a rout. The caravan visits intermediate stops on its own.
  if(giants[id]||id==='ford')continue;
  const goals=id==='saltroad'?[board.goal]:board.goals??[board.goal];
  for(const at of goals)assert.ok(tiles(places[id].tactic).includes(at),id+' should mention '+at);
 }
});

test('The field book has one original short note per page and a distinct counter for each attack',()=>{
 const pages=[...Object.values(places),...Object.values(enemies),...Object.values(giants)];
 const advice=[...pages,...Object.values(giants).flatMap(g=>g.parts)];
 assert.equal(new Set(pages.map(page=>page.lore)).size,pages.length);
 assert.equal(new Set(advice.map(page=>page.tactic)).size,advice.length);
 for(const {lore} of pages){
  const words=lore.trim().split(/\s+/).length;
  assert.ok(words>=18&&words<=40,lore);
 }
 for(const {tactic} of advice){
  const words=tactic.trim().split(/\s+/).length;
  assert.ok(words>=10&&words<=25,tactic);
 }
});

test('The Wall Archer can reach the wheel in one step and Dodge holds the wheel in place',()=>{
 const gate=roadRules('gate'),state=gate.start();
 state.turn=4;
 state.at='F3';
 for(const foe of state.foes)if(foe.id!=='extra')foe.hp=0;
 const {events}=gate.issue(state,'end');
 const move=events.find(e=>e.kind==='enemy-move');
 assert.equal(move.from,'D1');
 assert.equal(move.path.length,2);
 assert.ok(events.some(e=>e.kind==='arrow'&&e.from===move.to&&e.to==='F3'));
 const held=gate.issue(gate.issue(state,'dodge').state,'end').state;
 assert.equal(held.at,'F3');
 assert.equal(held.hp,state.hp);
 assert.equal(held.held,1);
});

test('The towers let Mara strike the Halo safely and Frost at H5 stops the Fan',()=>{
 for(const at of ['E2','G2']){
  const s=bell.start();
  s.at=at;
  s.intent={part:'halo',at};
  assert.ok(!bell.threat(s).tiles.includes(at));
  assert.ok(bell.targets(s,'strike')[nave.seats.halo]);
 }
 const s=thresh.start();
 s.at='H6';
 s.intent={part:'halo',at:s.at};
 assert.ok(thresh.threat(s).tiles.includes(s.at));
 assert.equal(thresh.threat(thresh.issue(s,'frost','H5').state),null);
});
