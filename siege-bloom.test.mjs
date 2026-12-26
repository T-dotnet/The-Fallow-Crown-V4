import test from 'node:test';
import assert from 'node:assert/strict';
import {bitePose} from './dist/siege/fields/bloom-motion.mjs';
import {dioramaBoard} from './dist/siege/fields/battles.mjs';
import {openBattle} from './dist/siege/fields/record.mjs';
import {rules} from './dist/lantern/combat.mjs';
import {restore} from './dist/lantern/book.mjs';
import {details} from './dist/lantern/details.mjs';
import {turnStrip} from './dist/v3/command/field.mjs';
import {squad,standing,unit} from './dist/lantern/roster.mjs';
import {keyOrder} from './dist/v2/controls.mjs';
import {objective} from './dist/dungeon/rules.mjs';

const board=dioramaBoard('bloom'),game=rules(board);
const start=()=>{
 const s=game.start(openBattle('bloom',{weatherVersion:1,reactions:true}).formation());
 for(const u of squad(s))u.ward=false;
 return s;
};
function order(s,key,to){
 const a=game.apply(s,key,to,true);
 assert.ok(a.ok,key+' '+a.reason);
 return a;
}
test('bloom · four heroes face the center from opposite corners, even with a custom party',()=>{
 const xs=board.cells.map(c=>c.col),ys=board.cells.map(c=>c.row);
 const mid=board.cell(board.goal);
 assert.equal(mid.col,(Math.min(...xs)+Math.max(...xs))/2);
 assert.equal(mid.row,(Math.min(...ys)+Math.max(...ys))/2);
 const corners=new Set(['B2','L2','B10','L10']);
 for(const fielded of [undefined,[],['guard'],['guard','scout'],['smith','healer']]){
  const s=game.start({fielded}),heroes=squad(s);
  assert.equal(new Set(heroes.map(h=>h.id)).size,4);
  assert.deepEqual(new Set(heroes.map(h=>h.at)),corners);
  assert.equal(unit(s,'mire').at,board.goal);
  for(const h of heroes){
   assert.equal(h.face,board.aim(h.at,board.goal));
   assert.equal(order(s,'select',h.id).state.active,h.id);
  }
  if(fielded?.length)assert.deepEqual(heroes.slice(1,fielded.length+1).map(h=>h.recruit),fielded);
 }
 const s=start();
 assert.equal(standing(s,'L10').id,'guard');
 assert.deepEqual(keyOrder({key:'4'},{turn:s}),['hero',3]);
 assert.deepEqual(keyOrder({key:'5'},{turn:s}),['art',0]);
 assert.deepEqual(keyOrder({key:'4'},{turn:rules(dioramaBoard('forest')).start()}),['art',0]);
});

test('bloom · a previous layout cannot replay incompatible orders or change a different save',()=>{
 const before=JSON.stringify({version:1,battles:{bloom:{formation:{dungeon:{diorama:'bloom'}},orders:[['move','H9']]},forest:{formation:{},orders:[]}},won:[]});
 const memory={getItem:()=>before,setItem:()=>assert.fail('reading the old layout must not overwrite a save')};
 assert.equal(openBattle('bloom',{}, {memory}).record,null);
 assert.ok(openBattle('forest',{}, {memory}).record);
});

function caught(){
 const s=start();
 unit(s,'mara').at='G7';
 const a=order(s,'end');
 assert.equal(a.events.find(e=>e.order==='swallow').victim,'mara');
 return a.state;
}

test('bloom · the lily can hold only one hero and returns them after two missed turns',()=>{
 let s=caught();
 for(const turns of [2,1]){
  assert.match(objective(board,s),new RegExp('swallowed · '+turns+' turn'));
  assert.equal(unit(s,'mara').ap,0);
  assert.equal(standing(s,'G7'),undefined);
  assert.ok(!s.timeline.includes('mara'));
  assert.ok(!s.intents.some(i=>i.bite));
  assert.equal(game.apply(s,'select','mara').ok,false);
  s=order(s,'end').state;
 }
 assert.equal(s.round,4);
 assert.equal(unit(s,'mara').swallowed,undefined);
 assert.equal(s.active,'mara');
 assert.equal(unit(s,'mara').ap,unit(s,'mara').maxAP);
 assert.equal(standing(s,'G7').id,'mara');
});

test('bloom · jaws close after taking the hero and reopen before the return',()=>{
 const held=caught(),empty=start();
 const bite={order:'swallow',victim:'mara'},release={order:'release',actor:'mara'};
 assert.equal(bitePose(empty,bite,.55,false).closed,0);
 assert.equal(bitePose(held,null,0,false).closed,1);
 assert.equal(bitePose(held,release,.45,false).closed,0);
 for(const t of [0,.2,.5,.8,1]){
  const pull=bitePose(empty,bite,t,false),spit=bitePose(held,release,1-t,false);
  assert.equal(pull.hero,spit.hero);
  assert.ok(Math.abs(pull.inward-spit.inward)<1e-6);
  assert.ok(Math.abs(pull.closed-spit.closed)<1e-6);
 }
 assert.deepEqual(bitePose(empty,bite,0,true),{hero:'mara',inward:1,closed:1});
 assert.deepEqual(bitePose(held,release,0,true),{hero:'mara',inward:0,closed:0});
});

test('bloom · hitting the heart cannot shorten a hold, even if another hero takes the square',()=>{
 let s=caught();
 const hp=unit(s,'mire').hp;
 unit(s,'ivo').at='G7';
 unit(s,'sela').at='I7';
 s=order(s,'strike','G6').state;
 s=order(s,'select','sela').state;
 s=order(s,'strike','G6').state;
 assert.ok(hp-unit(s,'mire').hp>=12);
 for(const label of ['2 turns','1 turn']){
  const strip=turnStrip(s,()=>'',null,board,game.wet);
  assert.match(strip,new RegExp('data-swallowed[^>]*Swallowed until round 4[^>]*>.*?<small>'+label+'</small>'));
  const sheet=details(s,'mara',board,game);
  assert.ok(sheet.includes('Swallowed · '+label+' left'));
  assert.ok(sheet.includes('start of round 4'));
  assert.doesNotMatch(sheet,/Incoming at|Turn finished|<h3>Orders/);
  assert.equal(standing(s,'G7').id,'ivo');
  s=order(s,'end').state;
 }
 const freed=unit(s,'mara');
 assert.equal(freed.swallowed,undefined);
 assert.equal(board.dist(freed.at,'G7'),1);
 assert.equal(standing(s,'G7').id,'ivo');
 assert.equal(freed.ap,freed.maxAP);
 assert.ok(!s.intents.some(i=>i.bite));
});

test('bloom · a captive survives alone while the remaining two party phases pass',()=>{
 const s=caught();
 const pollen=s.intents.find(x=>x.name==='Toxic pollen');
 for(const [i,u] of squad(s).entries()){u.hp=1;u.at=pollen.tiles[i]}
 const a=order(s,'end');
 assert.ok(!a.state.result);
 assert.equal(a.state.round,4);
 assert.deepEqual(squad(a.state).map(u=>u.id),['mara']);
 assert.equal(a.state.active,'mara');
 assert.equal(a.events.filter(e=>e.order==='release').length,1);
 assert.equal(unit(a.state,'mara').ap,unit(a.state,'mara').maxAP);
});

test('bloom · saves preserve prior rescues and count two full turns after resuming',()=>{
 const company={weatherVersion:1,reactions:1};
 const log=[['move','D8'],['end',null],['move','G7'],['end',null]];
 const hits=[['move','E6'],['strike','G6'],['select','sela'],['move','I5'],['strike','G6']];
 const formation=openBattle('bloom',company).formation();
 const prior=structuredClone(formation);
 delete prior.dungeon.rescueOrders;
 let raw;
 const memory={getItem:()=>raw,setItem:(k,v)=>{raw=v}};
 const recorded=(formation,orders)=>JSON.stringify({version:1,battles:{bloom:{formation,orders}}});
 const read=()=>openBattle('bloom',company,{memory});
 raw=recorded(prior,[...log,...hits]);
 const rescued=restore(read().record,game);
 assert.equal(unit(rescued,'mara').swallowed,undefined);
 assert.ok(!rescued.replayRescue);
 for(const start of [formation,prior]){
  raw=recorded(start,log);
  const book=read();
  let s=restore(book.record,game);
  assert.equal(unit(s,'mara').swallowed.until,5);
  for(const [o,q] of hits)s=order(s,o,q).state;
  const orders=[...log,...hits];
  for(const round of [3,4,5]){
   assert.equal(s.round,round);
   assert.equal(!!unit(s,'mara').swallowed,round<5);
   assert.ok(book.checkpoint(book.record.formation,orders,s));
   const loaded=restore(read().record,game);
   assert.deepEqual(loaded,s);
   if(round<5){
    orders.push(['end',null]);
    s=order(loaded,'end').state;
   }
  }
 }
});

test('bloom · a guard, a ward or being the last survivor prevents capture',()=>{
 for(const kind of ['guard','ward','alone']){
  const s=start(),hero=unit(s,'mara');
  hero.at='G7';
  if(kind==='alone')for(const u of squad(s))if(u!==hero)u.hp=0;
  if(kind!=='alone')hero[kind]=true;
  const a=order(s,'end');
  assert.equal(unit(a.state,'mara').swallowed,undefined,kind);
  assert.equal(a.state.result||'', '');
 }
});

test('bloom · root eruptions and toxic pollen hit the announced tiles, then move',()=>{
 const s=start(),roots=s.intents.find(i=>i.name==='Spiked roots'),pollen=s.intents.find(i=>i.name==='Toxic pollen');
 assert.equal(new Set(roots.tiles).size,3);
 assert.equal(pollen.tiles.length,10);
 unit(s,'ivo').at=roots.tiles[0];
 unit(s,'sela').at='J8';
 unit(s,'mara').at='C6';
 const a=order(s,'end');
 for(const [i,id] of [[roots,'ivo'],[pollen,'sela']]){
  assert.ok(i.tiles.every(t=>!['C6','K6'].includes(t)));
  const event=a.events.find(e=>e.name===i.name);
  assert.deepEqual(event.tiles,i.tiles);
  assert.deepEqual(event.hits.map(h=>[h.id,h.damage]),[[id,i.power]]);
  assert.notDeepEqual(a.state.intents.find(e=>e.name===i.name).tiles,i.tiles);
 }
 const held=caught();
 assert.equal(held.round,2);
 assert.ok(!held.intents.find(i=>i.name==='Spiked roots').tiles.includes('G7'));
});

test('bloom · cutting one leaf stops its sweep and killing the heart ends the battle',()=>{
 let s=start();
 unit(s,'mara').at='D7';
 unit(s,'extra').hp=1;
 s=order(s,'strike','D6').state;
 assert.equal(unit(s,'extra').hp,0);
 assert.deepEqual(s.intents.filter(e=>e.name==='Leaf scythe').map(e=>e.actor),['thorn']);
 assert.ok(!s.result);
 const next=order(s,'end');
 assert.deepEqual(next.events.filter(e=>e.name==='Leaf scythe').map(e=>e.actor),['thorn']);
 s=caught();
 unit(s,'ivo').at='F7';unit(s,'mire').hp=1;
 const a=order(s,'strike','G6');
 assert.equal(a.state.result,'win');
 assert.equal(unit(a.state,'mara').swallowed,undefined);
 assert.equal(a.state.intents.length,0);
});
