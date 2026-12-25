import test from 'node:test';
import assert from 'node:assert/strict';
import {siegeBoard} from './dist/siege/board.mjs';
import {openSiege,drawer} from './dist/siege/run.mjs';
import {dungeonBoard} from './dist/dungeon/generator.mjs';
import {hall} from './dist/dungeon/run.mjs';
import {waits,limitOf} from './dist/dungeon/rules.mjs';
import {strength,slope,aimed} from './dist/siege/rules.mjs';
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

test('Harrow Keep covers more than four times the area of a dungeon hall',()=>{
 const small=dungeonBoard(7,1);
 assert.ok(b.width*b.height>=4*small.width*small.height);
 const levels=b.cells.map(c=>c.level);
 assert.ok(Math.max(...levels)-Math.min(...levels)>=16);
 assert.equal(hall(new URLSearchParams('siege')),b);
});
test('Every square can be reached and every stair joins two terraces',()=>{
 assert.equal(reached([]).size,b.cells.length);
 const places=Object.values(b.spawn);
 assert.equal(new Set(places).size,places.length);
 for(const q of [...places,b.goal])assert.ok(b.cell(q),q);
 for(const [lo,hi] of b.stairs){
  const rise=b.cell(hi).level-b.cell(lo).level;
  assert.ok(rise>=1&&rise<=4,lo+' '+hi);
  assert.equal(b.dist(lo,hi),1,lo+' '+hi);
 }
});
test('The gate, the fallen wall and the siege tower each lead to the keep',()=>{
 const ways={gate:['M18','N18'],breach:['F18','G18','H18'],tower:['T19']};
 for(const open in ways){
  const shut=Object.keys(ways).filter(k=>k!==open).flatMap(k=>ways[k]);
  assert.ok(reached(shut).has(b.goal),open);
 }
 assert.ok(!reached(Object.values(ways).flat()).has(b.goal));
});
test('Guards hold their posts until a hero comes near or draws blood',()=>{
 const s=engine.start(openSiege(company,{memory:store()}).formation());
 assert.equal(s.limit,40);assert.equal(limitOf(b),40);
 const lord=s.units.find(u=>u.id==='mire'),hero=s.units.find(u=>u.id==='mara');
 assert.ok(waits(b,s,lord));
 assert.ok(!s.intents.some(i=>i.actor==='mire'));
 lord.hp--;assert.ok(!waits(b,s,lord));
 lord.hp++;hero.at='O4';assert.ok(!waits(b,s,lord));
});
const begin=()=>engine.start(openSiege(company,{memory:store()}).formation());
const act=(s,order,to)=>{const a=engine.apply(s,order,to);assert.ok(a.ok,order+' '+to+' '+a.reason);return a.state};
const place=(s,at,ap=3)=>{const u=s.units.find(v=>v.id===s.active);u.at=at;u.ap=ap;return s};
test('The gate is shut until it is rammed four times or unbarred from inside',()=>{
 let s=place(begin(),'M19',9);
 assert.ok(engine.blocks(s,'M18'));
 assert.ok(!engine.targets(s,'move').includes('M17'));
 for(let i=1;i<=strength;i++){assert.ok(engine.blocks(s,'M18'));s=act(s,'use','M18');assert.equal(s.siege.gate,i)}
 assert.ok(!engine.blocks(s,'M18')&&!engine.blocks(s,'N18'));
 s=act(place(begin(),'M17'),'use','M18');
 assert.ok(!engine.blocks(s,'M18'));
});
test('Three captives wait in cages, take no part, and join whoever frees them',()=>{
 let s=begin();
 const held=s.units.filter(u=>u.side==='captive');
 assert.equal(held.length,3);
 assert.deepEqual(held.map(u=>u.at),[...b.dungeon.works.cages]);
 assert.equal(new Set(s.units.map(u=>u.id)).size,s.units.length);
 const [friend]=held;
 assert.ok(!s.timeline.includes(friend.id));
 s=act(place(s,b.cell(friend.at).links[0]),'use',friend.at);
 assert.equal(s.units.find(u=>u.id===friend.id).side,'hero');
 s=act(s,'select',friend.id);
 assert.equal(s.active,friend.id);
 assert.ok(engine.targets(s,'move').length);
});
test('A companion who came with the company is never also a captive',()=>{
 const s=engine.start(openSiege({...company,travellers:['healer','guard'],fielded:['healer','guard']},{memory:store()}).formation());
 assert.equal(new Set(s.units.map(u=>u.recruit||u.id)).size,s.units.length);
 assert.equal(s.units.filter(u=>u.side==='captive').length,3);
});
test('The trebuchet throws once a round, and the mangonel changes sides when seized',()=>{
 const {own,enemy}=b.dungeon.works;
 let s=place(begin(),b.cell(own).links[0]);
 const first=aimed(b,s,own);
 first.ward=1;assert.notEqual(aimed(b,s,own)?.id,first.id,'No stone is wasted on a ward');first.ward=0;
 const mark=aimed(b,s,own),before=mark.hp;
 s=act(s,'use',own);
 assert.ok(s.units.find(u=>u.id===mark.id).hp<before);
 assert.ok(!engine.stations(s).includes(own));
 s=place(s,b.cell(enemy).links.find(q=>!s.units.some(u=>u.hp&&u.at===q)));
 s=act(s,'use',enemy);
 assert.ok(s.siege.taken);
 assert.ok(!engine.stations(s).includes(enemy)||engine.option(s,'use').label==='Fire');
});
test('Oil and stone fall on marked squares, and stop when their crew is beaten',()=>{
 const s=place(begin(),'M20');
 s.round=2;
 assert.ok(engine.plan(s).some(x=>x.name==='Boiling oil'&&x.brand&&x.tiles.includes('M20')));
 s.units.find(u=>u.id==='oil').hp=0;
 assert.ok(!engine.plan(s).some(x=>x.name==='Boiling oil'));
 s.round=3;s.units.find(u=>u.id===s.active).at='M16';
 assert.ok(engine.plan(s).some(x=>x.name==='Mangonel stone'));
 s.siege.taken=true;
 assert.ok(!engine.plan(s).some(x=>x.name==='Mangonel stone'));
});
test('High ground adds damage and low ground takes it away',()=>{
 assert.equal(slope(b,'J18','K22'),3);assert.equal(slope(b,'K22','J18'),-2);assert.equal(slope(b,'M24','N24'),0);
 const shot=at=>{const s=begin(),foe=s.units.find(u=>u.id==='extra');s.active='ivo';place(s,at);foe.at='N15';return engine.preview(s,'strike','N15').damage};
 assert.equal(shot('N17')+3,shot('Q17'));
});
for(const hard of [false,true])test('Auto can take the castle'+(hard?' on Hard':'')+' and a saved siege replays exactly',()=>{
 const memory=store(),siege=openSiege({...company,...(hard?{hard:true}:{})},{memory}),start=siege.formation(),log=[];
 let s=engine.start(structuredClone(start)),middle;
 while(!s.result&&log.length<1400){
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
