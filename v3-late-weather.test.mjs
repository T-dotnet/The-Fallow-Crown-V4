import test from 'node:test';
import assert from 'node:assert/strict';
import {board} from './dist/lantern/maps.mjs';
import {finalBoard,finalIds} from './dist/lantern/finale-maps.mjs';
import {rules} from './dist/lantern/combat.mjs';
import {unit,standing} from './dist/lantern/roster.mjs';
import {weather,trackWet,soaked} from './dist/v3/weather.mjs';

const game=id=>rules(finalIds.includes(id)?finalBoard(id):board(id));
const mara=s=>unit(s,'mara');
const option=(r,s,id)=>r.options(s).find(o=>o.id===id);
function battle(id,sky,profile={}){
 const r=game(id);
 const s=r.start({training:{job:'warden'},weatherVersion:1,turnOrder:'party',...profile});
 if(sky){
  s.sky=sky;
  for(const u of s.units)delete u.wetUntil;
  trackWet(s,r.board,r.wet);
 }
 return {r,s};
}
function beside(r,s,actor,enemy){
 const foe=unit(s,enemy),a=unit(s,actor);
 a.at=r.board.cell(foe.at).links.find(q=>!r.blocks(s,q)&&!standing(s,q));
 assert.ok(a.at,'No open adjacent square at '+foe.at);
 s.intents=r.plan(s);
}
function play(r,s,id,to){
 const result=r.apply(s,id,to);
 assert.ok(result.ok,[s.id,s.round,s.active,id,to,result.reason].join(' '));
 return result;
}
function cast(r,s,id,to){
 const initial=structuredClone(s);
 const entry=r.menu(s).find(o=>o.id===id);
 assert.equal(option(r,s,id).enabled,true,s.id+' '+id+' · '+entry?.reason);
 assert.deepEqual(r.targets(s,id),entry.tiles);
 assert.ok(entry.tiles.includes(to));
 const preview=r.preview(s,id,to);
 const action=play(r,s,id,to);
 assert.deepEqual(initial,s);
 const e=action.events.find(e=>e.order===id);
 assert.deepEqual(preview.hits,e.hits);
 assert.deepEqual(preview.tiles,e.tiles);
 assert.equal(preview.element,e.element);
 for(const h of e.hits)assert.equal(h.hp,unit(e.frame,h.id).hp);
 return {preview,e,after:action.state};
}

test('Weather follows the deployment. Untagged editions and pre-weather journeys keep their spells and replay',t=>{
 const r=game('stormlift');
 const profile={training:{job:'censer'}};
 const original=r.start(profile);
 assert.equal(weather(original,r.board),'');
 assert.ok(!('weatherVersion' in original));
 const old=globalThis.document;
 t.after(()=>{if(old===undefined)delete globalThis.document;else globalThis.document=old});
 globalThis.document={documentElement:{dataset:{edition:'v3'}}};
 const legacy=r.start({...profile,weatherVersion:0});
 assert.equal(weather(legacy,r.board),'');
 const {weatherVersion,...rest}=legacy;
 assert.equal(weatherVersion,0);
 assert.deepEqual(rest,original);
 const fresh=r.start(profile);
 assert.equal(weather(fresh,r.board),'storm');
 assert.ok(fresh.units.every(u=>u.wetUntil===2));
 for(const state of [legacy,fresh])beside(r,state,'mara','mire');
 assert.equal(option(r,legacy,'pyre').enabled,true);
 assert.equal(option(r,fresh,'pyre').enabled,false);
 assert.equal(play(r,legacy,'pyre',unit(legacy,'mire').at).events[0].order,'pyre');
});

test('Rain and storms reject all fire spells before AP, Focus, uses or terrain change',()=>{
 for(const sky of ['rain','storm'])for(const [actor,id] of [['mara','ember'],['mara','pyre'],['ivo','ember'],['torch','ember']]){
  const {r,s}=battle('quarry',sky,{training:{job:'censer'},fielded:['archer','torch']});
  const ready=actor==='mara'?s:play(r,s,'select',actor).state;
  beside(r,ready,actor,'thorn');
  const q=unit(ready,'thorn').at,initial=structuredClone(ready);
  const x=option(r,ready,id);
  assert.equal(x.enabled,false);
  assert.match(x.reason,/Rain|Storm/);
  assert.equal(r.menu(ready).find(o=>o.id===id).reason,x.reason);
  assert.deepEqual(r.targets(ready,id),[]);
  assert.deepEqual(r.preview(ready,id,q),{text:x.reason,tiles:[]});
  for(const to of [q,undefined]){
   const result=r.apply(ready,id,to);
   assert.equal(result.ok,false);assert.equal(result.state,ready);
   assert.equal(result.reason,x.reason);assert.deepEqual(result.events,[]);
  }
  assert.deepEqual(ready,initial);
 }
});

test('A wet enemy loses exactly one activation including movement, then advertises its next attack',()=>{
 const {r,s}=battle('quarry','rain');
 const v=unit(s,'thorn');
 const {preview,e,after}=cast(r,s,'frost',v.at);
 assert.equal(preview.frozen,true);
 assert.match(preview.text,/Frozen.*skips next turn/);
 assert.equal(e.hits[0].soaked,true);
 assert.equal(e.hits[0].frozen,true);
 assert.equal(unit(e.frame,v.id).frozen,true);
 assert.ok(!after.intents.some(x=>x.actor===v.id));
 assert.ok(after.timeline.includes(v.id));
 const {events,state}=play(r,after,'end');
 const turns=events.filter(e=>e.actor===v.id);
 assert.deepEqual(turns.map(e=>e.order),['freeze']);
 assert.match(turns[0].text,/turn skipped/);
 assert.equal(unit(turns[0].frame,v.id).frozen,false);
 assert.equal(unit(state,v.id).at,v.at);
 assert.ok(state.intents.some(x=>x.actor===v.id));
 assert.ok(play(r,state,'end').events.some(e=>e.actor===v.id&&e.order!=='freeze'));
});

test('An ice hit after a soldier acted cancels its next plan, never the entire enemy phase',()=>{
 const {r,s}=battle('quarry','rain',{turnOrder:'initiative'});
 let current=play(r,s,'end').state;
 current=play(r,current,'end').state;
 assert.equal(current.active,'sela');
 assert.ok(!current.timeline.includes('mire'));
 const v=unit(current,'mire');
 const approach=r.targets(current,'move').find(q=>r.board.dist(q,v.at)<=5);
 current=play(r,current,'move',approach).state;
 const {after:next}=cast(r,current,'frost',v.at);
 assert.equal(next.round,2);
 assert.equal(unit(next,'mire').frozen,true);
 assert.ok(!next.intents.some(x=>x.actor==='mire'));
 assert.ok(!r.plan(next).some(x=>x.actor==='mire'));
 assert.ok(next.intents.some(x=>x.actor==='thorn'));
 const result=play(r,next,'end');
 assert.equal(result.state.active,'ivo');
 assert.deepEqual(result.events.filter(e=>e.actor==='mire').map(x=>x.order),['freeze']);
});

test('Repeated frost never stacks skips or leaves a frozen body after lethal damage',()=>{
 const {r,s}=battle('quarry','rain');
 const target=unit(s,'thorn');
 const first=cast(r,s,'frost',target.at).after;
 const second=play(r,first,'select','sela').state;
 const again=cast(r,second,'frost',target.at).after;
 const next=play(r,again,'end');
 assert.equal(next.events.filter(e=>e.order==='freeze'&&e.actor===target.id).length,1);
 assert.ok(next.state.intents.some(x=>x.actor===target.id));
 unit(second,target.id).hp=1;
 const {preview,after}=cast(r,second,'frost',target.at);
 assert.equal(preview.frozen,false);
 assert.doesNotMatch(preview.text,/freeze|frozen/i);
 assert.equal(unit(after,target.id).frozen,false);
 assert.ok(!play(r,after,'end').events.some(e=>e.actor===target.id));
});

test('Wet footprints expire. Undoing a step into meltwater also undoes the wet status',()=>{
 const {r,s}=battle('rimeway','clear');
 const wet=q=>r.wet(s,q);
 const q=r.targets(s,'move').find(wet);
 const {state:moved,events}=play(r,s,'move',q);
 assert.equal(mara(moved).wetUntil,2);
 assert.equal(mara(events[0].frame).wetUntil,2);
 assert.deepEqual(play(r,moved,'undo').state,s);
 const crossing=battle('quarry','rain');
 crossing.s.sky='clear';
 const next=play(crossing.r,crossing.s,'end').state;
 const damp=state=>soaked(state,crossing.r.board,unit(state,'extra'),crossing.r.wet);
 assert.equal(damp(next),true);
 assert.equal(damp(play(crossing.r,next,'end').state),false);
});

test('The underlying water freezes after the hit. Dry splash targets keep their warnings',()=>{
 const {r,s}=battle('rimeway','clear');
 const v=unit(s,'thorn'),near=unit(s,'extra');
 v.at='E8';
 near.at=r.board.cell(v.at).links.find(q=>!r.wet(s,q)&&!standing(s,q)&&!r.blocks(s,q));
 assert.ok(near.at);
 s.intents=r.plan(s);
 const {preview,e,after}=cast(r,s,'frost',v.at);
 assert.equal(preview.frozen,true);
 assert.equal(preview.bonus,0);
 assert.ok(e.hits.find(h=>h.id===v.id).frozen);
 assert.ok(!e.hits.find(h=>h.id===near.id).frozen);
 assert.ok(after.intents.some(x=>x.actor===near.id));
 assert.ok(!r.wet(after,v.at));
 assert.ok(after.ice[v.at]);
 assert.ok(Array.isArray(after.frozen),'causeway state is independent');
});

test('Lightning bonuses apply once after gem and affinity scaling. A soaked fire gem keeps a physical Strike',()=>{
 for(const [sky,bonus] of [['rain',2],['storm',4],['clear',0]]){
  const {r,s}=battle('quarry',sky,{gems:{mara:{weapon:'storm1'}}});
  const {preview}=cast(r,s,'storm',unit(s,'thorn').at);
  assert.equal(preview.damage,Math.round(7*1.5*1.5)+bonus);
  assert.equal(preview.bonus,bonus);
  if(bonus)assert.ok(preview.text.includes('+'+bonus+' lightning'));
 }
 for(const [gem,type,bonus] of [['fire1',null,0],['ice1','ice',0],['storm1','storm',4]]){
  const {r,s}=battle('quarry','storm',{gems:{mara:{weapon:gem}}});
  beside(r,s,'mara','thorn');
  const {preview,e}=cast(r,s,'strike',unit(s,'thorn').at);
  assert.equal(e.element,type);
  assert.equal(preview.bonus,bonus);
  assert.equal(preview.frozen,type==='ice');
  if(type===null){
   assert.equal(preview.damage,mara(s).power);
   assert.match(preview.text,/physical strike/i);
  }
 }
});

test('Heat, snow, existing ice and an existing blaze affect primary and splash forecasts before terrain is written',()=>{
 for(const [sky,id,base,bonus] of [['heat','ember',12,2],['snow','ember',12,-1],['heat','frost',11,-1],['snow','frost',11,2]]){
  const {r,s}=battle('quarry',sky);
  const v=unit(s,'thorn'),near=unit(s,'mire');
  near.at='C5';
  const table=id==='frost'?s.ice:s.fire;
  table[near.at]=1;
  const {preview,e}=cast(r,s,id,v.at);
  const splash=e.hits.find(x=>x.id===near.id);
  assert.equal(preview.damage,base+bonus);
  assert.equal(preview.bonus,bonus);
  assert.ok(preview.text.includes((bonus>0?'+':'−')+Math.abs(bonus)));
  assert.equal(splash.damage,base+bonus+2);
  assert.equal(splash.bonus,bonus+2);
 }
 const {r,s}=battle('quarry','clear');
 const wet=unit(s,'thorn');wet.wetUntil=2;
 assert.equal(cast(r,s,'ember',wet.at).preview.damage,10);
});

test('Mara’s signatures, both mages, Pin and Ice Hook share exact per-target forecasts',()=>{
 for(const [job,actor,id] of [['scribe','mara','whiteout'],['storm','mara','tempest'],['stargazer','mara','polestar'],
  ['warden','sela','storm'],['warden','ivo','pin'],['warden','marshal','hook'],['warden','scout','hook']]){
  const ally={sela:'mage',ivo:'archer'}[actor]||actor;
  const {r,s}=battle('quarry','storm',{training:{job},fielded:actor==='mara'?[]:[ally]});
  const state=actor==='mara'?s:play(r,s,'select',actor).state;
  beside(r,state,actor,'thorn');
  const target=id==='tempest'?mara(state).at:unit(state,'thorn').at;
  const {preview,e}=cast(r,state,id,target);
  if(id==='whiteout'||id==='hook'){
   assert.equal(preview.frozen,true);
   if(id==='whiteout')assert.equal(preview.damage,12);
   else assert.equal(preview.damage,8);
  }else{
   assert.equal(preview.bonus,4);
   assert.ok(e.hits.filter(h=>unit(state,h.id).side==='enemy').every(h=>h.bonus===4));
   if(id==='pin')assert.equal(preview.interrupted,true);
  }
 }
});

test('Wings and armatures lose one warning. A shielded body stays protected and the phoenix still lands in rain',()=>{
 for(const id of ['firebird','rampart','seedvault','daybreak']){
  const {r,s}=battle(id,'rain');
  beside(r,s,'mara','left');
  const {preview,after}=cast(r,s,'frost',unit(s,'left').at);
  assert.equal(preview.interrupted,true);
  assert.equal(preview.frozen,false);
  assert.match(preview.text,/Interrupted/);
  assert.ok(!after.units.some(u=>u.frozen));
  assert.ok(!after.intents.some(x=>x.actor==='left'));
  assert.ok(after.intents.some(x=>x.actor==='right'));
  if(r.sealed(s))assert.equal(unit(after,'boss').hp,unit(s,'boss').hp);
  const next=play(r,after,'end').state;
  if(id==='firebird'){
   assert.equal(next.airborne,true);
   assert.deepEqual(next.fire,{});
   assert.ok(next.intents.some(x=>x.kind==='dive'));
   const landed=play(r,next,'end').state;
   assert.equal(landed.airborne,false);
   assert.deepEqual(landed.fire,{});
  }else assert.ok(next.intents.some(x=>x.actor==='left'));
 }
});

test('The Phoenix can still revive an ally in a downpour',()=>{
 const {r,s}=battle('daybreak','rain',{cleared:['firebird']});
 unit(s,'ivo').hp=0;
 const {events}=play(r,s,'summon');
 assert.ok(unit(events[0].frame,'ivo').hp>0);
 assert.deepEqual(events[0].frame.fire,{});
});

test('Thunderstorms do not block faults, sluices, hoists, keystones or either village request',()=>{
 for(const id of ['quarry','rimeway','stormlift','kiln','mooring','seedvault','daybreak']){
  const {r,s}=battle(id,'storm');
  const goal=r.stations(s)[0];
  mara(s).at=goal;
  assert.equal(option(r,s,'ember').enabled,false);
  assert.ok(r.targets(s,'use').includes(goal));
  assert.ok(play(r,s,'use',goal).state.bells.includes(goal));
 }
});

test('A storm front extinguishes existing flames and wets the company before their first move',()=>{
 const {r,s}=battle('quarry');
 s.round=3;
 assert.equal(weather(s,r.board),'heat');
 s.fire.C5=3;
 const next=play(r,s,'end').state;
 assert.equal(weather(next,r.board),'rain');
 assert.deepEqual(next.fire,{});
 assert.ok(next.units.every(u=>!u.hp||u.wetUntil===next.round+1));
 assert.match(option(r,next,'ember').reason,/Rain/);
});
