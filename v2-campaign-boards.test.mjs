import test from 'node:test';
import assert from 'node:assert/strict';
import {campaignBoard,campaignIds} from './dist/v2/acts/boards.mjs';
import {roadBoard,roadIds} from './dist/shrine/road-board.mjs';
import {winterBoard} from './dist/shrine/winter-boards.mjs';
import {winterChapters,isWinter,isContract} from './dist/shrine/winter-index.mjs';
import {deploy} from './dist/shrine/battle-party.mjs';
import * as bell from './dist/shrine/basilica-board.mjs';
import * as thresh from './dist/shrine/thresher-board.mjs';

test('V2 exposes both campaigns beyond Glassfen, including the three winter contracts',()=>{
 assert.deepEqual([...campaignIds].sort(),[...roadIds,'bell',...winterChapters].sort());
 assert.throws(()=>campaignBoard('unknown'),RangeError);
 assert.throws(()=>campaignBoard('constructor'),RangeError);
 assert.notEqual(campaignBoard('gate').cell('C7'),campaignBoard('ford').cell('C7'));
});

for(const id of campaignIds)test('V2 '+id+' preserves elevation, legal steps, deployment and objectives',()=>{
 const b=campaignBoard(id),raw=id==='bell'?bell:id==='thresh'?thresh:isWinter(id)?winterBoard(id):roadBoard(id);
 assert.equal(b.raw,raw);
 assert.equal(b.id,id);
 assert.equal(b.winter,isWinter(id));
 assert.equal(b.contract,isContract(id));
 assert.deepEqual(b.plan,raw.plan);
 assert.equal(b.cells.length,raw.field.length);
 assert.equal(b.spawn.mara,raw.home);
 const {allies}=deploy({turn:1,road:id,boss:!!raw.seats,thresher:id==='thresh'},{party:['archer','mage']});
 assert.deepEqual([b.spawn.ivo,b.spawn.sela],allies.map(a=>a.at));
 for(const [name,tile] of Object.entries(raw.seats||raw.spawns))assert.equal(b.spawn[name],tile);
 assert.equal(new Set(Object.values(b.spawn)).size,Object.keys(b.spawn).length);
 assert.deepEqual(b.goals,raw.goals??[raw.seats.heart]);
 assert.deepEqual(b.convoy,raw.convoy??[]);
 assert.deepEqual(b.lanterns,raw.lanterns??[]);
 assert.deepEqual(b.bridges,raw.bridges??raw.causeway??[]);
 assert.equal(b.cell(b.rune).glyph,'+');
 assert.equal(b.cell('__proto__'),undefined);
 const reached=new Set([b.home]);
 for(const key of reached)for(const next of b.cell(key).links)reached.add(next);
 assert.equal(reached.size,b.cells.length);
 for(const t of raw.field){
  const q=b.cell(t.id);
  assert.ok(q.kind&&Object.isFrozen(q));
  assert.equal(q.glyph,t.kind);
  assert.equal(q.name,t.name);
  assert.equal(q.level,t.level);
  assert.deepEqual(b.point(t.id),raw.point(t.id));
  assert.deepEqual(q.links,t.links);
  assert.deepEqual(q.edges,t.edges);
  assert.equal(b.dist(b.home,t.id),raw.dist(raw.home,t.id));
  assert.equal(b.aim(t.id,b.goal),raw.aim(t.id,b.goal));
  for(const tile of q.links){
   assert.ok(b.cell(tile).links.includes(t.id));
   assert.equal(b.stair(t.id,tile),raw.stair?.(t.id,tile)??false);
  }
 }
});
