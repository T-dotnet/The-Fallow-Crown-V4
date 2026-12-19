import assert from 'node:assert/strict';
import test from 'node:test';
import {start,act} from './dist/glassfen-engine.mjs';
import {forecastOrder} from './dist/glassfen-orders.mjs';

test('route preview and cancellation are non-mutating',()=>{
 const state=start(),copy=structuredClone(state);
 const order=forecastOrder(state,'move','stairs');
 assert.match(order.note,/2 steps/);
 assert.equal(order.title,'Cliff stairs');
 assert.deepEqual(order.tiles,['camp','start','stairs']);
 assert.deepEqual(state,copy);
 assert.equal(forecastOrder(state,'move','beacon'),null);
});
test('lightning forecasts enemy damage, conductive area and self-damage',()=>{
 const state=start();state.turn=4;state.at='plank1';state.foes[0].at='plank2';const copy=structuredClone(state);
 const order=forecastOrder(state,'lightning','plank2');
 assert.match(order.note,/7 damage to 1 enemy/);
 assert.match(order.warning,/5 damage/);
 assert.equal(order.tiles.length,4);
 assert.deepEqual(state,copy);
 const acted=act(state,'lightning','plank2');
 assert.equal(acted.damage[0].amount,7);
 assert.equal(state.hp,30);
 assert.equal(forecastOrder(state,'lightning','plank2'),null);
});
test('end state preview does not prematurely finish the mission',()=>{
 const state=start();state.at='beacon';
 assert.equal(forecastOrder(state,'beacon','beacon').end,'win');
 assert.equal(state.result,null);
});

test('forecast resolves enemy movement, venom and armed reactions without spending them',()=>{
 const s=start();s.foes[0].at='plank3';s.hp=4;
 const copy=structuredClone(s);
 const risk=forecastOrder(s,'move','plank1');
 assert.match(risk.warning,/Spit \+ Venom · 4 HP lost · Lethal/);
 assert.equal(risk.end,null);
 assert.deepEqual(s,copy);
 s.guard='dodge';s.acted=true;
 assert.equal(forecastOrder(s,'move','plank1').warning,'');
 assert.equal(s.guard,'dodge');
});
