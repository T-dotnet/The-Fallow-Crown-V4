import test from 'node:test';
import assert from 'node:assert/strict';
import * as fen from './dist/v2/glassfen/board.mjs';
import * as crossing from './dist/v2/glassfen/rules.mjs';
import * as choir from './dist/v2/rules.mjs';
import * as nave from './dist/v2/board.mjs';
import {autoOrder} from './dist/v2/autoplay.mjs';
import {campaignIds,campaignBoard} from './dist/v2/acts/boards.mjs';
import {roadRules} from './dist/v2/acts/roads.mjs';
import {bossRules} from './dist/v2/acts/bosses.mjs';
import {initiative} from './dist/v2/acts/initiative.mjs';
import {board as capital,ids as districts} from './dist/varda/maps.mjs';
import {rules as cityRules} from './dist/varda/combat.mjs';
import {weather,soaked} from './dist/v3/weather.mjs';

const company={party:['archer','mage'],weatherVersion:1};
const unit=(s,id)=>s.units.find(u=>u.id===id);
const warning=(s,id)=>s.intents.find(i=>i.actor===id);
const maps=['glassfen',...campaignIds,...districts];
function field(id='glassfen',profile={}){
 const city=districts.includes(id);
 const board=city?capital(id):id==='glassfen'?fen:campaignBoard(id);
 const game=city?cityRules(board):initiative(id==='glassfen'?crossing:board.boss?bossRules(board):roadRules(board));
 const state=game.start({...company,...profile});
 return {board,game,state};
}

function commit(game,state,id,tile){
 const before=structuredClone(state);
 const prediction=game.preview(state,id,tile);
 const actual=game.apply(state,id,tile);
 assert.ok(actual.ok,id+' '+tile+': '+actual.reason);
 assert.deepEqual(actual,prediction);
 assert.deepEqual(state,before);
 return actual;
}
const end=(game,state)=>commit(game,state,'end').state;
function deny(game,state,id,tile){
 const before=structuredClone(state);
 const option=game.options(state).find(o=>o.id===id);
 assert.equal(option.enabled,false);
 assert.match(option.reason,/rain|storm/i);
 assert.deepEqual(game.targets(state,id),[]);
 const preview=game.preview(state,id,tile),out=game.apply(state,id,tile);
 assert.deepEqual(preview,out);
 assert.equal(out.ok,false);
 assert.equal(out.reason,option.reason);
 assert.equal(out.state,state);
 assert.deepEqual(out.events,[]);
 assert.deepEqual(state,before);
}

test('Both V3 Glassfen entries opt into the same forecast and a restored legacy company keeps its rules',t=>{
 const old=Object.getOwnPropertyDescriptor(globalThis,'document');
 t.after(()=>old?Object.defineProperty(globalThis,'document',old):delete globalThis.document);
 const game=initiative(crossing);
 for(const campaign of ['true','false']){
  globalThis.document={documentElement:{dataset:{edition:'v3',campaign,encounter:'glassfen'}}};
  let s=game.start({});
  assert.equal(weather(s,fen),'clear');
  s=game.preview(s,'round').state;
  assert.equal(weather(s,fen),'rain');
  deny(game,s,'ember','C6');
  s=game.preview(s,'round').state;
  assert.equal(weather(s,fen),'storm');
  deny(game,s,'ember','C6');
  const held=game.start({weatherVersion:0});
  assert.equal(weather(held,fen),'');
  assert.ok(game.targets({...held,round:2},'ember').includes('C6'));
 }
 globalThis.document.documentElement.dataset={edition:'v2'};
 const legacy=game.start({});
 assert.equal(weather(legacy,fen),'');
 assert.ok(!('weatherVersion' in legacy));
 assert.ok(legacy.units.every(u=>!('wetUntil' in u)));
 const shared=game.preview(game.start(company),'round').state;
 deny(game,shared,'ember','C6');
});

test('The optional V3 Choir retains free selection and seals, and its V2 counterpart keeps the original rules',t=>{
 const old=Object.getOwnPropertyDescriptor(globalThis,'document');
 t.after(()=>old?Object.defineProperty(globalThis,'document',old):delete globalThis.document);
 for(const edition of ['v2','v3']){
  globalThis.document={documentElement:{dataset:{edition,campaign:String(edition==='v3')}}};
  let s=choir.start();
  assert.ok(!s.timeline);
  const act=(id,to)=>{const out=commit(choir,s,id,to);s=out.state;return out};
  act('move','F7');act('guard');act('move','J7');act('pin','J3');
  act('move','D6');act('frost','D3');act('end');act('select','ivo');
  if(edition==='v2'){
   assert.equal(weather(s,nave),'');
   assert.ok(choir.targets(s,'ember').length);
   assert.equal(warning(s,'east').kind,'fire');
   continue;
  }
  assert.equal(weather(s,nave),'rain');
  assert.equal(warning(s,'east').kind,'volley');
  deny(choir,s,'ember','J6');
  act('select','sela');
  const hit=act('frost','D3').events[0].hits[0];
  assert.equal(hit.damage,6);
  assert.ok(hit.frozen&&hit.soaked);
  assert.ok(warning(s,'west').interrupted);
  const next=act('end');
  assert.deepEqual(next.events.filter(e=>e.actor==='west').map(e=>e.order),['freeze']);
  assert.ok(!unit(s,'west').frozen);
  assert.deepEqual(s.broken,[]);
  s=choir.start();
  for(let n=0;n<100&&!s.result;n++){
   const order=autoOrder(s,choir,nave);
   act(order.id,order.tile);
  }
  assert.equal(s.result,'win');
  assert.deepEqual(s.bells.sort(),[...nave.bells].sort());
 }
});

test('All 28 boards reject Ember and Processional Fire before AP, Focus, uses or Undo can change',()=>{
 for(const id of maps){
  const {board,game,state}=field(id,{job:'censer'});
  assert.ok(weather(state,board),id);
  const target=game.targets({...state,sky:'clear'},'ember')[0];
  assert.ok(target,id);
  for(const sky of ['rain','storm']){
   const s={...state,sky};
   for(const action of ['ember','pyre'])deny(game,s,action,target);
   const from=unit(s,'mara').at;
   const move=commit(game,s,'move',game.targets(s,'move')[0]).state;
   deny(game,move,'ember',target);
   assert.equal(unit(commit(game,move,'undo').state,'mara').at,from);
  }
  const old=game.start({...company,weatherVersion:0});
  assert.equal(weather(old,board),'');
  assert.ok(game.targets(old,'ember').length);
 }
});

test('The rain-soaked Alder Scout loses its warning and exactly one turn, then fires normally',()=>{
 const {board,game,state:s}=field('ford');
 assert.equal(weather(s,board),'rain');
 const out=commit(game,s,'frost','C3');
 const hit=out.events[0].hits.find(h=>h.id==='extra');
 assert.ok(hit.soaked&&hit.frozen);
 assert.match(out.summary,/frozen/i);
 const frozen=out.state;
 assert.ok(unit(frozen,'extra').frozen);
 assert.ok(warning(frozen,'extra').interrupted&&warning(frozen,'extra').frozen);
 assert.ok(!Object.values(game.danger(frozen)).flat().some(i=>i.actor==='extra'));
 const forecast=game.preview(frozen,'round');
 assert.match(forecast.summary,/frozen/i);
 assert.deepEqual(forecast.events.filter(e=>e.actor==='extra').map(e=>e.order),['freeze']);
 const first=end(game,frozen);
 assert.equal(first.active,'ivo');
 assert.equal(unit(first,'extra').frozen,true);
 const skip=commit(game,first,'end');
 assert.equal(skip.state.active,'sela');
 assert.equal(unit(skip.state,'extra').frozen,false);
 assert.deepEqual(skip.events.filter(e=>e.actor==='extra').map(e=>e.order),['freeze']);
 const next=end(game,skip.state);
 assert.deepEqual(next,forecast.state);
 assert.equal(warning(next,'extra').interrupted,false);
 assert.ok(game.preview(next,'round').events.some(e=>e.actor==='extra'&&e.kind==='volley'));
});

test('Frost after a resolved volley holds until the next real activation',()=>{
 const {game,state:s}=field('ford');
 const late=end(game,end(game,s));
 assert.equal(late.active,'sela');
 assert.ok(!warning(late,'extra'));
 const out=commit(game,late,'frost','C3');
 assert.equal(unit(out.state,'extra').frozen,true);
 const next=end(game,out.state);
 assert.ok(warning(next,'extra').frozen);
 const replay=game.preview(next,'round');
 assert.equal(replay.events.filter(e=>e.actor==='extra'&&e.order==='freeze').length,1);
 assert.ok(!unit(replay.state,'extra').frozen);
 assert.ok(!warning(replay.state,'extra')?.interrupted);
});

test('Wet footprints persist for the next round, dry out on land, and undo rewinds them',()=>{
 const {board,game,state:s}=field('glassfen',{party:[]});
 s.sky='clear';
 for(const f of s.units)if(f.side==='enemy')f.hp=0;
 s.timeline=['mara'];s.intents=[];
 const river=commit(game,s,'move','E5').state;
 assert.equal(unit(river,'mara').wetUntil,2);
 assert.deepEqual(commit(game,river,'undo').state,s);
 const ashore=commit(game,end(game,river),'move','C6').state;
 assert.ok(!game.wet(ashore,'C6'));
 const next=end(game,ashore),dry=end(game,next);
 assert.ok(soaked(next,board,unit(next,'mara'),game.wet));
 assert.ok(!soaked(dry,board,unit(dry,'mara'),game.wet));
});

test('Wet, ice, fire, heat, storm and snow damage modifiers agree with the forecast',()=>{
 for(const [sky,order,terrain,damage,bonus] of [
  ['clear','ember','',6,0],['clear','ember','wet',4,-2],
  ['heat','ember','',8,2],['heat','ember','fire',10,4],['snow','ember','',5,-1],
  ['heat','frost','',3,-1],['snow','frost','ice',8,4],['snow','frost','',6,2],
  ['clear','storm','',7,0],['clear','storm','wet',9,2],['rain','storm','',9,2],['storm','storm','',11,4]
 ]){
  const {game,state:s}=field();
  const foe=unit(s,'extra');foe.at='C6';
  s.sky=sky;
  if(terrain==='wet')foe.wetUntil=s.round;
  else if(terrain)s[terrain][foe.at]=2;
  const out=commit(game,s,order,foe.at),hit=out.events[0].hits.find(h=>h.id===foe.id);
  assert.equal(hit.damage,damage,sky+' '+order+' '+terrain);
  assert.equal(hit.bonus||0,bonus);
  if(bonus)assert.ok(out.summary.includes((bonus>0?'+':'−')+Math.abs(bonus)),out.summary);
  assert.ok(!hit.frozen);
 }
});

test('Whiteout and Ice Hook freeze wet targets while Pin gains the lightning bonus',()=>{
 const {game,state:s}=field('ford',{job:'scribe'});
 const whiteout=commit(game,s,'whiteout','C3').events[0].hits[0];
 assert.ok(whiteout.frozen&&whiteout.soaked);
 assert.equal(whiteout.damage,12);
 const pin=commit(game,end(game,s),'pin','C3').events[0].hits[0];
 assert.equal(pin.damage,7);assert.equal(pin.bonus,2);
 const scout=field('ford',{party:['scout']});
 const second=end(scout.game,scout.state);
 assert.equal(second.active,'scout');
 const step=commit(scout.game,second,'move','C5').state;
 const strike=commit(scout.game,step,'hook','C3').events[0].hits[0];
 assert.equal(strike.damage,4);assert.ok(strike.frozen);
});

test('Rain puts out pure flame but a physical volley still lands without igniting the ground',()=>{
 for(const [id,actor] of [['bell','censer'],['feast','extra']]){
  const {game,state:s}=field(id);
  assert.ok(warning(s,actor).doused);
  assert.ok(!Object.values(game.danger(s)).flat().some(i=>i.actor===actor));
  const forecast=game.preview(s,'round');
  assert.deepEqual(forecast.events.filter(e=>e.actor===actor).map(e=>e.order),['doused']);
  assert.ok(!Object.keys(forecast.state.fire).length);
 }
 const {game,state}=field('hospice');
 assert.equal(warning(state,'extra').kind,'volley');
 const wet=game.preview(state,'round');
 assert.ok(wet.events.some(e=>e.actor==='extra'&&e.kind==='volley'));
 assert.deepEqual(wet.state.fire,{});
});

test('Stormproof beacons, fire seals and winches remain usable independently of fire spells',()=>{
 for(const id of ['glassfen','ferry','gorge','kiln','lastkey']){
  const {game,board,state:s}=field(id);
  for(const tile of board.controls||board.goals||[board.goal]){
   s.sky='storm';unit(s,'mara').at=tile;
   deny(game,s,'ember',tile);
   assert.ok(game.targets(s,'beacon').includes(tile));
   const out=commit(game,s,'beacon',tile);
   assert.ok(out.state.bells.includes(tile)||out.state.beacon,id);
  }
 }
});

test('Weather leaves sealed cores, the fan intake and Veyra’s reins under their puzzle rules',()=>{
 for(const id of ['bell','thresh']){
  const {board,game,state:s}=field(id);
  s.sky='rain';
  unit(s,'mara').at=board.cell(board.goal).links[0];
  assert.ok(!game.targets(s,'frost').includes(board.goal));
  s.sealed=false;
  for(const key of ['hammer','censer','halo'])unit(s,key).hp=0;
  game.turns.plan(s,'halo');
  const hit=commit(game,s,'frost',board.goal);
  assert.equal(warning(hit.state,'heart').interrupted,false);
  assert.ok(!unit(hit.state,'heart').frozen);
 }
 const thresher=field('thresh');
 unit(thresher.state,'mara').at='H6';
 const fan=commit(thresher.game,thresher.state,'frost','H5');
 assert.equal(warning(fan.state,'halo')?.interrupted,true);
 assert.ok(!unit(fan.state,'halo').frozen);
 const bridge=field('lastkey');
 const position=commit(bridge.game,bridge.state,'move','H7').state;
 const impact=out=>out.events.find(e=>e.actor==='boss'&&e.kind==='slam').hits.find(h=>h.id==='mara').damage;
 const force=impact(bridge.game.preview(position,'end'));
 const held=commit(bridge.game,position,'frost','I4');
 assert.ok(!unit(held.state,'boss').frozen);
 assert.equal(impact(held),force-4);
 assert.ok(!held.events.some(e=>e.order==='freeze'&&e.actor==='boss'));
});
