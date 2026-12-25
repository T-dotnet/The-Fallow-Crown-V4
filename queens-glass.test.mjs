import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {basilicaBoard,drawer} from './dist/dungeon/basilica.mjs';
import {dungeonBoard} from './dist/dungeon/generator.mjs';
import {openPlace,hall,heldFloor,bench,drawer as run} from './dist/dungeon/run.mjs';
import {objective,hint,victory,candles,bright,shelled,warnings,lurk} from './dist/dungeon/rules.mjs';
import {heightsProfile} from './dist/v4/scene/heights.mjs';
import {siegeBoard} from './dist/siege/board.mjs';
import {rules} from './dist/lantern/combat.mjs';
import {nextOrder} from './dist/lantern/auto.mjs';

const store=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k),keys:()=>[...m.keys()]}};
const company={turnOrder:'party',weatherVersion:1,spiritVersion:1};
const b=basilicaBoard();

test('Every tile of the basilica can be reached and nobody shares one',()=>{
 const seen=new Set([b.home]);
 for(const q of seen)for(const next of b.cell(q).links)seen.add(next);
 assert.deepEqual(b.cells.filter(c=>!seen.has(c.id)).map(c=>c.id),[]);
 const places=[...Object.values(b.spawn),...b.controls];
 assert.equal(new Set(places).size,places.length);
 for(const q of places)assert.notEqual(b.cell(q).kind,'water',q);
});
const engine=rules(b),fresh=()=>engine.start(openPlace(company,{memory:store()}).formation());
const at=(s,id)=>s.units.find(u=>u.id===id);
const settle=s=>{const a=engine.apply(s,'guard',null);assert.ok(a.ok,a.reason);return a};
// Everyone out of the way, so one stand can be tried at a time.
const quiet=()=>{const s=fresh();for(const u of s.units)if(u.side==='enemy')u.at={mire:'E8',extra:'I8',thorn:'F9',shade:'H9'}[u.id];
 at(s,'mara').at='G11';at(s,'ivo').at='F11';at(s,'sela').at='H11';return s};

test('Six stands carry eighteen candles, and three burn at first',()=>{
 const s=fresh();
 assert.equal(b.controls.length,6);
 assert.deepEqual(s.bells,['I2']);
 assert.equal(candles(b,s),3);
 assert.equal(objective(b,s),'Candles lit · 3 of 18');
});
test('A hero beside a stand lights it and a creature beside it snuffs it',()=>{
 let s=quiet();at(s,'mara').at=b.cell('E2').edges[0];s.active='mara';
 let a=settle(s);
 assert.ok(a.events[1].text.startsWith('Mara lights the kiln candles'),a.events[1].text);
 assert.ok(a.state.bells.includes('E2'));
 // A creature alone by the stand puts it out. A hero shields it.
 for(const [hero,burning] of [[false,false],[true,true]]){
  s=quiet();const [one,two]=b.cell('I2').edges;
  at(s,'mire').at=one;if(hero)at(s,'ivo').at=two;
  a=settle(s);
  assert.equal(a.events.some(e=>e.order==='gutter'),!burning);
 }
});
test('Fire lights a stand from afar and ice puts one out',()=>{
 const s=quiet();s.fire.E2=2;s.ice.I2=2;
 const a=settle(s),mid=a.events.findLast(e=>e.order==='gutter'||e.order==='kindle').frame;
 assert.ok(mid.bells.includes('E2'));assert.ok(!mid.bells.includes('I2'));
});
test('A creature in the dark takes a third less, and the glass ends that',()=>{
 const s=quiet();
 const mire=at(s,'mire');
 for(const c of b.cells)if(c.kind!=='water'){mire.at=c.id;assert.equal(shelled(b,s,mire),!bright(b,s,c.id))}
 assert.equal(bright(b,s,'G11'),true);assert.equal(bright(b,s,'C6'),false);
 s.solved=true;mire.at='C6';assert.equal(shelled(b,s,mire),false);
});
test('The Candle Hound goes for a lit stand, and says so first',()=>{
 let s=fresh();
 const hound=s.units.find(u=>u.snuffs);assert.equal(hound.name,'Candle Hound');
 for(let i=0;i<4&&s.bells.includes('I2');i++)s=engine.apply(s,'end',null).state;
 assert.ok(!s.bells.includes('I2'),'nobody guarded it');
 assert.ok(!('snuffs' in dungeonBoard(7,4).dungeon.foes[0]));
});
test('A blow from the dark is stronger and wider, and candlelight takes that away',()=>{
 const s=quiet();at(s,'shade').at='C5';s.bells=[];
 const order=(kind='attack')=>({actor:'shade',kind,from:'C5',to:'C7',tiles:['C7'],power:13});
 let [x]=lurk(b,s,[order()]);
 assert.equal(x.dark,true);assert.equal(x.power,20);
 assert.deepEqual(new Set(x.tiles),new Set(['C7',...b.cell('C7').edges]));
 // The rope takes one hero, and the draught is the same everywhere.
 assert.deepEqual(lurk(b,s,[order('hook')])[0].tiles,['C7']);
 assert.equal(lurk(b,s,[{...order(),actor:'field'}])[0].power,13);
 // Lighting the stand beside it changes the order already announced, and back.
 s.bells=['D4'];lurk(b,s,[x]);
 assert.equal(x.dark,false);assert.equal(x.power,13);assert.deepEqual(x.tiles,['C7']);
 s.bells=[];lurk(b,s,[x]);assert.equal(x.power,20);
 // Some of the opening orders already come out of the dark.
 const f=fresh(),warned=f.intents.find(i=>i.dark&&i.power>0);assert.ok(warned);
});
test('A draught is forecast along one row and spares a shielded stand',()=>{
 let s=quiet(),a=engine.apply(s,'end',null);
 assert.ok(a.ok,a.reason);
 for(const round of [2,3,4,5]){
  const list=warnings(b,{...s,round},null);
  assert.equal(list.length,1);assert.equal(new Set(list[0].tiles.map(q=>b.cell(q).row)).size,1);
 }
 assert.deepEqual(warnings(b,{...s,round:2,solved:true},null),[]);
});
test('The battle can be won, and only with all eighteen candles burning',()=>{
 const memory=store(),slot=openPlace(company,{memory}),start=slot.formation();
 let s=engine.start(structuredClone(start));const log=[];
 assert.equal(s.units.filter(u=>u.side==='enemy').length,4);
 while(!s.result&&log.length<600){
  const o=nextOrder(s,engine),a=engine.apply(s,o.order,o.to);
  assert.ok(a.ok,o.order+' '+a.reason);
  log.push([o.order,o.to??null]);s=a.state;
  if(log.length===6)assert.ok(slot.checkpoint(start,log,s));
 }
 assert.equal(s.result,'win','round '+s.round);
 assert.equal(candles(b,s),18);
 assert.equal(victory(b),'The queen’s glass is lit');
 // It resumes from its own drawer, and touches no other save.
 assert.deepEqual(memory.keys(),[drawer]);
 let again=engine.start(structuredClone(openPlace(company,{memory}).record.formation));
 for(const [order,to] of openPlace(company,{memory}).record.orders)again=engine.apply(again,order,to).state;
 assert.equal(again.round>=1,true);
 assert.equal(heldFloor(memory),null);
 assert.ok(![bench,run].includes(drawer));
 assert.ok(slot.checkpoint(start,log,s));
 assert.deepEqual(memory.keys(),[]);
});
test('Clearing the nave in the dark does not win',()=>{
 const s=fresh();
 for(const u of s.units)if(u.side==='enemy')u.hp=0;
 assert.match(hint(b,s),/light three candles/);
 const a=engine.apply(s,'end',null);
 assert.ok(a.ok,a.reason);
 assert.equal(a.state.result??null,null);
});
test('The dungeon page opens this battle by name, and floors and sieges are untouched',()=>{
 assert.equal(hall(new URLSearchParams('basilica')),b);
 assert.match(readFileSync('./dist/siege/choose.mjs','utf8'),/data-vigil/);
 assert.ok(existsSync('./dist/dungeon/art/basilica.webp'));
 assert.equal(heightsProfile(b).theme,'basilica');
 assert.equal(dungeonBoard(7,4).dungeon.nave,undefined);
 assert.equal(siegeBoard('gate').dungeon.nave,undefined);
});
