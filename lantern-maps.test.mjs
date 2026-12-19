import {test} from 'node:test';
import assert from 'node:assert/strict';
import {board,ids} from './dist/lantern/maps.mjs';

function distances(map,from,blocked=[]){
 const seen=new Map([[from,0]]);
 for(const [id,n] of seen)for(const next of map.cell(id).links){
  if(!seen.has(next)&&!blocked.includes(next))seen.set(next,n+1);
 }
 return seen;
}

test('Four distinct elemental surveys, independent of the Foreshore quarry',()=>{
 assert.deepEqual(ids,['quarry','rimeway','stormlift','firebird']);
 assert.equal(new Set(ids.map(id=>board(id).plan.join('/'))).size,ids.length);
 assert.throws(()=>board('constructor'),RangeError);
 assert.throws(()=>board('lastkey'),RangeError);
});

for(const id of ids)test(id+' · visible stairs, movement and tile picking agree',()=>{
 const m=board(id);
 assert.equal(m,board(id));
 assert.ok(Object.isFrozen(m)&&Object.isFrozen(m.cells)&&Object.isFrozen(m.positions));
 assert.equal(m.plan.length,m.height);
 assert.equal(distances(m,m.home).size,m.cells.length);
 assert.equal(m.goal,m.goals.at(-1));
 assert.equal(m.spawn.mara,m.home);
 assert.deepEqual([m.spawn.ivo,m.spawn.sela],m.party);
 const starts=Object.values(m.spawn);
 assert.equal(starts.length,new Set(starts).size);
 for(const p of starts)assert.ok(m.cell(p),p);
 assert.equal(m.boss,id==='firebird');
 assert.equal(m.cell(m.rune).kind,'rune');
 if(!m.boss){
  assert.deepEqual(Object.keys(m.spawns),['mire','extra','thorn']);
  const open=distances(m,m.home,Object.values(m.spawns));
  for(const p of m.goals)assert.ok(open.has(p),p+' accessible with enemies in place');
 }
 for(const p of m.goals)assert.equal(m.cell(p).kind,'beacon');
 for(const p of m.bridges)assert.equal(m.cell(p).kind,'bridge');
 for(const [lo,hi] of m.stairs){
  assert.ok(m.cell(lo).links.includes(hi),lo+' to '+hi);
  assert.ok(m.elevation(hi,lo)>0&&m.elevation(hi,lo)<=2);
 }
 for(const t of m.cells){
  assert.ok(Object.isFrozen(t)&&Object.isFrozen(t.links)&&Object.isFrozen(t.p));
  assert.equal(m.plan[t.row].length,m.width);
  assert.equal(m.plan[t.row][t.col],t.glyph);
  assert.equal(m.coords(t.col,t.row),t.id);
  assert.equal(m.cell(t.id),t);
  assert.ok(t.p.every(Number.isFinite)&&t.name);
  assert.deepEqual(m.point(t.id),[t.x,t.y,t.z]);
  for(const q of t.edges){
   const next=m.cell(q);
   assert.equal(m.dist(t.id,q),1);
   assert.ok(next.edges.includes(t.id));
   assert.equal(m.near(t.id,next.col-t.col,next.row-t.row),q);
   assert.equal(m.aim(t.id,q),Math.atan2(next.x-t.x,next.z-t.z));
  }
  for(const q of t.links){
   assert.ok(t.edges.includes(q)&&m.cell(q).links.includes(t.id));
   if(Math.abs(m.elevation(t.id,q))>1)assert.ok(m.stair(t.id,q));
  }
 }
});

test('Chalk switchbacks rise eight levels with two masonry ramps and an alternative ascent',()=>{
 const m=board('quarry');
 assert.equal(new Set(m.cells.map(c=>c.level)).size,8);
 assert.deepEqual(m.anchors.map(id=>m.cell(id).level),[3,5,8]);
 assert.deepEqual(m.ramps,[['J9','J8'],['H2','I2']]);
 for(const [a,b] of m.ramps){
  assert.ok(m.stair(a,b));
  assert.ok(distances(m,m.home,[a]).has(b),'alternate cut above '+a);
 }
});

test('Either frozen crossing reaches both banks. Thawing both breaks the route',()=>{
 const m=board('rimeway');
 assert.deepEqual(m.crossings.flat(),m.bridges);
 for(const crossing of m.crossings){
  const seen=distances(m,m.home,crossing);
  for(const p of m.controls)assert.ok(seen.has(p));
 }
 const west=distances(m,m.home,m.bridges);
 for(const [i,p] of m.sluices.entries()){
  assert.equal(west.has(p),i===0);
  assert.ok(distances(m,p,m.bridges).has(m.workers[i]));
 }
});

test('The three storm relay islands and the hoist have independent suspensions',()=>{
 const m=board('stormlift');
 for(const at of [...m.relays,m.hoist]){
  const local=distances(m,at,m.bridges);
  assert.deepEqual(m.controls.filter(p=>local.has(p)),[at]);
 }
 for(const p of m.conductors)assert.ok(m.cell(p));
 assert.ok(m.relays.every(p=>m.cell(p).y<m.cell(m.hoist).y));
});

test('Every marked heat lane has a dry escape and either flank can reach the phoenix',()=>{
 const m=board('firebird'),blocked=Object.values(m.spawns);
 const {boss,left,right,sun,crescent,star}=m.spawn;
 assert.equal(m.near(boss,-1,0),left);
 assert.equal(m.near(boss,1,0),right);
 assert.deepEqual(m.nests,[sun,crescent,star]);
 assert.equal(m.lanes.length,3);
 for(const p of m.charge){
  if(blocked.includes(p))continue;
  const escape=[...distances(m,p,[...blocked,...m.pools])].find(([q])=>!m.charge.includes(q));
  assert.ok(escape&&escape[1]<=3,p+' can escape in three steps');
 }
 for(const [start,end] of [['F10','F3'],['J10','J3']]){
  assert.ok(distances(m,start,[...blocked,...m.charge,...m.pools]).has(end));
  assert.equal(m.cell(end).level,m.cell(boss).level);
 }
});
