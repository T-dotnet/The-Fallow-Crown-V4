import test from 'node:test';
import assert from 'node:assert/strict';
import {siegeBoard} from './dist/siege/board.mjs';
import {openSiege,drawer} from './dist/siege/run.mjs';
import {dungeonBoard} from './dist/dungeon/generator.mjs';
import {hall} from './dist/dungeon/run.mjs';
import {waits,limitOf} from './dist/dungeon/rules.mjs';
import {rules} from './dist/lantern/combat.mjs';
import {nextOrder} from './dist/lantern/auto.mjs';

const b=siegeBoard(),engine=rules(b);
const store=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)}};
const company={turnOrder:'party',weatherVersion:1,spiritVersion:1};
const reached=closed=>{
 const seen=new Set([b.home]);
 for(const q of seen)for(const n of b.cell(q).links)if(!closed.includes(n))seen.add(n);
 return seen;
};

test('Harrow Keep covers four times the area of a dungeon hall',()=>{
 const small=dungeonBoard(7,1);
 assert.equal(b.width*b.height,4*small.width*small.height);
 assert.equal(hall(new URLSearchParams('siege')),b);
});
test('Every square can be reached and every stair joins two terraces',()=>{
 assert.equal(reached([]).size,b.cells.length);
 const places=Object.values(b.spawn);
 assert.equal(new Set(places).size,places.length);
 for(const q of [...places,b.goal])assert.ok(b.cell(q),q);
 for(const [lo,hi] of b.stairs){
  const rise=b.cell(hi).level-b.cell(lo).level;
  assert.ok(rise===1||rise===2,lo+' '+hi);
  assert.equal(b.dist(lo,hi),1,lo+' '+hi);
 }
});
test('The gate, the fallen wall and the siege tower each lead to the keep',()=>{
 const ways={gate:['M16','N16'],breach:['F16','G16','H16'],tower:['T16']};
 for(const open in ways){
  const shut=Object.keys(ways).filter(k=>k!==open).flatMap(k=>ways[k]);
  assert.ok(reached(shut).has(b.goal),open);
 }
 assert.ok(!reached(Object.values(ways).flat()).has(b.goal));
});
test('Guards hold their posts until a hero comes near or draws blood',()=>{
 const s=engine.start(openSiege(company,{memory:store()}).formation());
 assert.equal(s.limit,30);assert.equal(limitOf(b),30);
 const lord=s.units.find(u=>u.id==='mire'),hero=s.units.find(u=>u.id==='mara');
 assert.ok(waits(b,s,lord));
 assert.ok(!s.intents.some(i=>i.actor==='mire'));
 lord.hp--;assert.ok(!waits(b,s,lord));
 lord.hp++;hero.at='M4';assert.ok(!waits(b,s,lord));
});
for(const hard of [false,true])test('Auto can take the castle'+(hard?' on Hard':'')+' and a saved siege replays exactly',()=>{
 const memory=store(),siege=openSiege({...company,...(hard?{hard:true}:{})},{memory}),start=siege.formation(),log=[];
 let s=engine.start(structuredClone(start)),middle;
 while(!s.result&&log.length<600){
  const o=nextOrder(s,engine),a=engine.apply(s,o.order,o.to);
  assert.ok(a.ok,o.order+' '+a.reason);
  log.push([o.order,o.to??null]);s=a.state;
  assert.ok(siege.checkpoint(start,log,s));
  if(log.length===25){
   middle=JSON.stringify(s);
   const held=openSiege(company,{memory}).record;
   let copy=engine.start(structuredClone(held.formation));
   for(const [order,to] of held.orders)copy=engine.apply(copy,order,to??undefined).state;
   assert.equal(JSON.stringify(copy),middle);
  }
 }
 assert.equal(s.result,'win');
 assert.equal(s.units.find(u=>u.id==='mire').hp,0);
 assert.equal(memory.getItem(drawer),null);
});
test('A damaged save starts a new siege',()=>{
 const memory=store();
 for(const bad of ['{','null','{"version":1}','{"version":1,"record":{"formation":{},"orders":[]}}']){
  memory.setItem(drawer,bad);
  assert.equal(openSiege(company,{memory}).record,null);
 }
});
