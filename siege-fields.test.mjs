import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {dioramaBoard,playable,fields} from './dist/siege/fields/battles.mjs';
import {openBattle,shelf,drawer} from './dist/siege/fields/record.mjs';
import {rules} from './dist/lantern/combat.mjs';
import {nextOrder} from './dist/lantern/auto.mjs';
import {settle,warnings} from './dist/dungeon/rules.mjs';
import {briefing} from './dist/v4/ui/battle-conditions.mjs';

const memory=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)}};
const company={turnOrder:'party',weatherVersion:1,spiritVersion:1};
const auto=(e,s,limit=900)=>{
 const log=[];
 while(!s.result&&log.length<limit){const o=nextOrder(s,e),a=e.apply(s,o.order,o.to);assert.ok(a.ok,o.order+' '+o.to+': '+a.reason);log.push([o.order,o.to??null]);s=a.state}
 return {s,log};
};

test('five field battles are offered, each with a picture',()=>{
 assert.deepEqual([...playable],['swamp','forest','desert','bloom','ship']);
 for(const id of playable){
  assert.ok(fields[id].title&&fields[id].subtitle&&fields[id].aim,id);
  assert.ok(existsSync(new URL('./dist/siege/art/'+id+'.webp',import.meta.url)),id+' has no picture');
 }
});
test('the opening briefing names the field battle, its objective and its hazard',()=>{
 for(const id of playable){
  const board=dioramaBoard(id),{chapter}=board;
  const intro=briefing({board,chapter},rules(board).start(company));
  assert.equal(intro.act,fields[id].subtitle);
  assert.equal(intro.number,'Field battle');
  assert.equal(intro.title,fields[id].title);
  assert.equal(intro.victory,chapter.goal);
  assert.ok(intro.rule.includes(board.dungeon.hazard.name));
  assert.equal(intro.limit,board.dungeon.limit);
 }
});
for(const id of playable){
 const b=dioramaBoard(id);
 test(id+': every square can be reached and nobody shares one',()=>{
  const seen=new Set([b.home]);for(const q of seen)for(const n of b.cell(q).links)seen.add(n);
  assert.deepEqual(b.cells.filter(c=>!seen.has(c.id)).map(c=>c.id),[]);
  const spots=Object.values(b.spawn);
  assert.equal(new Set(spots).size,spots.length);
  for(const q of [...spots,...b.controls,b.goal])assert.ok(b.cell(q),q+' is not on the board');
  assert.ok(Math.max(...b.cells.map(c=>c.level))-Math.min(...b.cells.map(c=>c.level))>=5,'the ground is too flat');
 });
 test(id+': Auto can win, and the battle takes more than two rounds',()=>{
  const {s}=auto(rules(b),rules(b).start(openBattle(id,company,{memory:memory()}).formation()));
  assert.equal(s.result,'win');assert.ok(s.round>2,'won in round '+s.round);assert.ok(s.round<=b.dungeon.limit);
 });
 test(id+': a battle left halfway resumes at the same order',()=>{
  const e=rules(b),store=memory(),g=openBattle(id,company,{memory:store}),start=g.formation(),{s,log}=auto(e,e.start(start),9);
  assert.ok(g.checkpoint(start,log,s));
  const held=openBattle(id,company,{memory:store}).record;
  assert.deepEqual(held.orders,log);
  let again=e.start(held.formation);for(const [o,to] of held.orders)again=e.apply(again,o,to).state;
  assert.deepEqual(again,s);
  g.checkpoint(start,log,{...s,result:'win'});
  const after=shelf(store);assert.deepEqual(after.won,[id]);assert.equal(after.battles[id],undefined);
 });
}
test('the desert door stays shut until the keybearer falls',()=>{
 const b=dioramaBoard('desert'),e=rules(b),s=e.start(openBattle('desert',company,{memory:memory()}).formation());
 const keeper=s.units.find(u=>u.id===b.dungeon.keeper);
 assert.equal(keeper?.name,'Tithe Taker');
 assert.equal(b.dungeon.foes.filter(f=>f.keeper).length,1);
});
test('a broken drawer is read as an empty one',()=>{
 for(const raw of ['','{','[]','{"version":2}','{"version":1,"battles":{"swamp":{"formation":3}},"won":["nowhere"]}']){
  const m=memory();m.setItem(drawer,raw);assert.deepEqual(shelf(m),{version:1,battles:{},won:[]});
 }
});
test('the siege list links to the field battles',()=>{
 const list=readFileSync(new URL('./dist/siege/choose.mjs',import.meta.url),'utf8'),page=readFileSync(new URL('./dist/dungeon/main.mjs',import.meta.url),'utf8');
 assert.match(list,/data-field/);assert.match(page,/enter:id=>here\(\{diorama:id\}\)/);
});
test('winning or losing opens a result sheet in every siege and field battle',async()=>{
 const {makeOverlay}=await import('./dist/lantern/overlay.mjs'),{siegeBoard,sites}=await import('./dist/siege/board.mjs');
 const had=Object.getOwnPropertyDescriptor(globalThis,'document');
 globalThis.document??={};
 try{
  for(const b of [...playable.map(dioramaBoard),...Object.keys(sites).map(id=>siegeBoard(id))])for(const open of ['win','loss']){
   const dialog={dataset:{},innerHTML:'',open:false,showModal(){this.open=true},close(){this.open=false},querySelector:()=>null,querySelectorAll:()=>[],addEventListener(){}};
   const root={innerHTML:'',querySelector:()=>dialog,addEventListener(){}},e=rules(b),nothing=()=>{};
   const sheet=makeOverlay(root,{edition:2,board:b,rules:e,go:nothing,toggle:nothing,restart:nothing,close:nothing});
   const s={...e.start(openBattle('swamp',company,{memory:memory()}).formation()),result:open};
   sheet(s,{open,unit:'mara'});
   assert.ok(dialog.innerHTML.includes(open==='win'?b.dungeon.words.taken:'Driven back'),b.chapter.title+' '+open);
  }
 }finally{if(had)Object.defineProperty(globalThis,'document',had);else delete globalThis.document}
});

test('ship: aim at the party once per round, leave shelter clear and cancel both blows at the last light',()=>{
 const b=dioramaBoard('ship'),e=rules(b),s=e.start(openBattle('ship',company,{memory:memory()}).formation());
 assert.deepEqual(warnings(b,s),[]);
 const heroes=s.units.filter(u=>u.side==='hero');
 s.round=2;
 const [first]=warnings(b,s);
 assert.equal(first.name,'Octopus slam');
 assert.ok(first.tiles.includes(heroes[0].at));
 const saved=first.tiles.slice();
 heroes[0].at='C7'; // shelter
 assert.deepEqual(first.tiles,saved);
 for(let round=2;round<=b.dungeon.limit;round++){
  s.round=round;
  const blows=warnings(b,s);
  assert.equal(blows.length,round<4?1:2);
  const all=blows.flatMap(x=>x.tiles);
  assert.ok(all.every(q=>b.cell(q).kind!=='shelter'));
  assert.equal(new Set(all).size,all.length);
  for(const plan of blows){
   assert.equal(new Set(plan.tiles.map(q=>b.cell(q).col)).size,1);
   assert.equal(plan.power,round<4?10:round<7?12:14);
  }
  if(blows.length===2)assert.ok(Math.abs(b.cell(blows[0].from).col-b.cell(blows[1].from).col)>1);
 }
 const foes=s.intents.slice();
 s.intents.push(...warnings(b,s));
 s.bells=b.controls.slice();
 settle(b,s,()=>{},{hit:()=>({damage:12})});
 assert.equal(s.solved,true);
 assert.deepEqual(s.intents,foes);
 assert.deepEqual(warnings(b,s),[]);
});
