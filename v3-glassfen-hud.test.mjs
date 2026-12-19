import test from 'node:test';
import assert from 'node:assert/strict';
import {freshCompany} from './dist/v2/acts/profile.mjs';
import {enamel} from './dist/v3/glassfen/hud-icons.mjs';

// Resolve the same immutable encounter as /v3/glassfen/, without a renderer.
globalThis.document={documentElement:{dataset:{encounter:'glassfen',edition:'v3'}}};
const {rules}=await import('./dist/v2/edition.mjs');
const {commandRow,initiative}=await import('./dist/v3/glassfen/hud.mjs');
delete globalThis.document;

const start=()=>rules.start(freshCompany());
const seats=s=>Array.from(initiative(s).matchAll(/data-key="(\w+)"/g),m=>m[1]);
const order=(s,id,tile)=>{
 const q=rules.apply(s,id,tile);
 assert.ok(q.ok,q.reason);
 return q.state;
};

test('the compass follows the live initiative line through handoff and interruption',()=>{
 const first=start();
 assert.deepEqual(seats(first),first.timeline);
 assert.match(initiative(first),/Inspect Now · Mara/);
 assert.match(initiative(first),/Inspect Next · Fen Warden/);
 const second=order(first,'guard');
 assert.deepEqual(seats(second),second.timeline);
 assert.match(initiative(second),/Inspect Now · Ivo/);
 const pin=order(second,'pin','D3');
 assert.deepEqual(seats(pin),['ivo','sela','thorn']);
 assert.match(initiative(pin),/Inspect Next · Sela/);
 assert.doesNotMatch(initiative(pin),/data-do="select"/);
});

test('active seal shows real AP costs, Focus and status after a quick art',()=>{
 const state=order(start(),'lantern','B6'),before=structuredClone(state);
 const commands=commandRow({state,mode:'rally'});
 assert.match(commands,/Inspect Mara · B6 · 36 of 36 HP · 2 of 3 AP · 2 of 3 Focus · Lantern/);
 assert.match(commands,/data-do="arts"[^>]+title="Rally · 2 AP · 3 Focus/);
 assert.match(commands,/data-do="guard"[^>]+title="Guard · 2 AP/);
 assert.match(commands,/data-do="bag"[^>]+title="Bag · 0 AP/);
 assert.match(commands,/data-do="end"/);
 assert.deepEqual(state,before);
});

test('remaining movement, selected orders and results do not create stale controls',()=>{
 const state=order(start(),'move','F6');
 const bar=commandRow({state,mode:'strike'});
 assert.match(bar,/data-do="move"[^>]+aria-disabled="true"/);
 assert.match(bar,/data-do="strike"[^>]+aria-pressed="true"/);
 const result={...state,result:'loss',timeline:[]};
 assert.deepEqual(seats(result),[]);
 const last=commandRow({state:result,mode:''});
 assert.match(last,/data-do="conclusion"/);
 assert.doesNotMatch(last,/data-do="(?:move|strike|arts|bag|guard|end)"/);
});

test('the three starting heroes have distinct painted orders and supply emblems',()=>{
 const mara=start(),ivo=order(mara,'guard'),sela=order(ivo,'guard');
 const orders=new Set([mara,ivo,sela].flatMap(s=>rules.options(s).map(o=>o.id)));
 assert.ok(orders.has('pin')&&orders.has('storm')&&orders.has('tonic'));
 const icons=[...orders,'arts','bag'].map(id=>enamel(id));
 assert.equal(new Set(icons).size,icons.length);
 for(const shape of icons){
  assert.match(shape,/aria-hidden="true"/);
  assert.doesNotMatch(shape,/NaN|undefined|<image/);
 }
});
