import test from 'node:test';
import assert from 'node:assert/strict';
import {siegeBoard,sites} from './dist/siege/board.mjs';
import {openSiege,drawerOf,waiting} from './dist/siege/run.mjs';
import {sightline} from './dist/siege/sightline.mjs';
import {heightsProfile} from './dist/v4/scene/heights.mjs';
import {dungeonBoard} from './dist/dungeon/generator.mjs';
import {rules} from './dist/lantern/combat.mjs';
import {nextOrder} from './dist/lantern/auto.mjs';

const small=['gate','abbey','falls'];
const store=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)}};
const company={turnOrder:'party',weatherVersion:1,spiritVersion:1};
const begin=id=>rules(siegeBoard(id)).start(openSiege(company,{memory:store(),place:id}).formation());
const put=(s,at,ap=3)=>{const u=s.units.find(v=>v.id===s.active);u.at=at;u.ap=ap;return s};

test('Four strongholds are open, and three of them are the size of a hall',()=>{
 assert.deepEqual(Object.keys(sites),['keep',...small]);
 const hall=dungeonBoard(7,1);
 for(const id of small){const b=siegeBoard(id);assert.ok(b.width*b.height<=1.5*hall.width*hall.height,id)}
});
for(const id of small)test(sites[id].title+' has no lost square, post or stair',()=>{
 const b=siegeBoard(id),seen=new Set([b.home]);
 for(const q of seen)for(const n of b.cell(q).links)seen.add(n);
 assert.equal(seen.size,b.cells.length);
 const posts=[...Object.values(b.spawn),...b.dungeon.works.cages];
 assert.equal(new Set(posts).size,posts.length);
 for(const q of [...posts,b.goal])assert.ok(b.cell(q),q);
 for(const [lo,hi] of b.stairs){const rise=b.cell(hi).level-b.cell(lo).level;assert.ok(rise>=1&&rise<=4,lo+' '+hi)}
 // The tall scenery stands inside the camera's frame.
 const tray=heightsProfile(b);
 assert.ok([1,2,3,4,5].includes(tray.act));assert.ok(tray.peaks.length);
});
test('Veil Falls climbs higher than any other board',()=>{
 const rise=b=>{const l=b.cells.map(c=>c.level);return Math.max(...l)-Math.min(...l)};
 assert.ok(rise(siegeBoard('falls'))>=20);
 for(const id of ['keep','gate','abbey'])assert.ok(rise(siegeBoard(id))<rise(siegeBoard('falls')),id);
});
test('The Red Gate stops the company until it is broken or unbarred',()=>{
 const b=siegeBoard('gate'),engine=rules(b);
 let s=put(begin('gate'),'G10',9);
 assert.ok(engine.blocks(s,'G9')&&engine.blocks(s,'H9'));
 for(let i=0;i<4;i++){const a=engine.apply(s,'use','G9');assert.ok(a.ok,a.reason);s=a.state}
 assert.ok(!engine.blocks(s,'G9')&&!engine.blocks(s,'H9'));
});
test('The abbey church opens only after its bell has rung',()=>{
 const b=siegeBoard('abbey'),engine=rules(b),{bell}=b.dungeon.works;
 let s=begin('abbey');
 s.units.find(u=>u.id==='mire').hp=0;
 assert.ok(!engine.stations(s).includes(b.goal));
 s=put(s,b.cell(bell).links[0]);
 const hurt=s.units.filter(u=>u.side==='enemy'&&u.hp>0).map(u=>[u.id,u.hp]);
 const a=engine.apply(s,'use',bell);assert.ok(a.ok,a.reason);s=a.state;
 for(const [id,hp] of hurt)assert.ok(s.units.find(u=>u.id===id).hp<=hp,id);
 assert.ok(!s.intents.some(i=>i.actor!=='field'));
 assert.ok(engine.stations(s).includes(b.goal)&&!engine.stations(s).includes(bell));
});
test('The river sweeps the crossings on even rounds when a hero is near',()=>{
 const b=siegeBoard('falls'),engine=rules(b),s=put(begin('falls'),'F8');
 const surge=()=>engine.plan(s).some(x=>x.name==='River surge'&&x.tiles.includes('F8'));
 s.round=2;assert.ok(surge());
 s.round=3;assert.ok(!surge());
 s.round=2;for(const u of s.units)if(u.side==='hero')u.at={mara:'G12',ivo:'F12',sela:'H12'}[u.id]??u.at;
 assert.ok(!surge());
});
test('No stair or ladder of Veil Falls stands in the river',()=>{
 const b=siegeBoard('falls');
 for(const pair of b.stairs)for(const q of pair)assert.ok(!b.bridges.includes(q),pair.join(' '));
 // Nor does one start on the edge of the water between the falls.
 for(const [lo] of b.stairs)assert.ok(!['E','I'].includes(lo[0])||['8','12'].includes(lo.slice(1)),lo);
});
test('Each stronghold keeps its own save',()=>{
 const memory=store();
 assert.equal(new Set(['keep',...small].map(drawerOf)).size,4);
 const siege=openSiege(company,{memory,place:'falls'}),start=siege.formation(),engine=rules(siegeBoard('falls')),s=engine.start(structuredClone(start)),o=nextOrder(s,engine),a=engine.apply(s,o.order,o.to);
 siege.checkpoint(start,[[o.order,o.to??null]],a.state);
 assert.ok(waiting('falls',memory));
 for(const id of ['keep','gate','abbey']){assert.ok(!waiting(id,memory));assert.equal(openSiege(company,{memory,place:id}).record,null)}
});
test('The camera knows when a wall stands in the way',()=>{
 const b=siegeBoard('gate'),hidden=sightline(b),yard={feet:b.point('D7')};
 // Low from the front, the wall covers the yard. From above, nothing does.
 const low=hidden([yard],0,.2),high=hidden([yard],0,1.4);
 assert.ok(low>high,low+' '+high);assert.equal(high,0);
});
for(const id of small)for(const hard of [false,true])test('Auto can win '+sites[id].title+(hard?' on Hard':''),()=>{
 const memory=store(),siege=openSiege({...company,...(hard?{hard:true}:{})},{memory,place:id}),engine=rules(siegeBoard(id)),start=siege.formation(),log=[];
 let s=engine.start(structuredClone(start));
 while(!s.result&&log.length<900){const o=nextOrder(s,engine),a=engine.apply(s,o.order,o.to);assert.ok(a.ok,o.order+' '+a.reason);log.push([o.order,o.to]);s=a.state}
 assert.equal(s.result,'win');
 let copy=engine.start(structuredClone(start));
 for(const [order,to] of log)copy=engine.apply(copy,order,to).state;
 assert.equal(JSON.stringify(copy),JSON.stringify(s));
});
