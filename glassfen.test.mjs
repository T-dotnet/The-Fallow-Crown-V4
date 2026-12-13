import assert from 'node:assert/strict';
import * as G from './dist/glassfen-engine.mjs';
const s=G.start();
assert.equal(G.forecast(s).phase,'Dusk');
assert.equal(G.forecast(s).text,'Storm in 3 turns');
assert.equal(G.start('dawn').foes.length,3);
assert.equal(G.forecast(G.start('dawn')).phase,'Dawn');
for(const [id,t] of Object.entries(G.nodes))for(const n of t.to)assert.ok(G.nodes[n].to.includes(id));
assert.ok(G.moves(s).has('plank1'));
G.act(s,'move','plank1');G.end(s);
G.act(s,'move','plank3');G.end(s);
G.act(s,'move','reeds');
assert.ok(G.act(s,'strike','ledge')===undefined);
G.end(s);
assert.equal(G.forecast(s).weather,'Storm');assert.equal(G.forecast(s).phase,'Night');
assert.equal(G.available(s,'ember','reeds'),false);
assert.ok(G.flood(s,'plank3'));assert.ok(!G.moves(s).has('plank4'));
assert.deepEqual(new Set(G.shockPath(s,'plank4')),new Set(['plank1','plank2','plank3','plank4']));
assert.ok(G.act(s,'frost','plank4'));assert.equal(G.flood(s,'plank4'),true);assert.equal(G.wet(s,'plank4'),false);
let high=G.start();high.foes=[];for(const target of ['stairs','crest','ledge','reeds','beacon']){
 assert.ok(G.act(high,'move',target));if(target!=='beacon')G.end(high);
}
assert.ok(G.act(high,'beacon','beacon'));assert.equal(high.result,'win');
let contested=G.start();G.act(contested,'move','stairs');assert.ok(G.end(contested).some(e=>e.kind==='enemy-move'&&e.id==='thorn'));
let clock=G.start();for(let i=0;i<6;i++)G.end(clock);assert.equal(G.forecast(clock).weather,'Fog');assert.equal(G.flood(clock,'plank1'),false);
let electric=G.start();electric.turn=4;electric.at='reeds';electric.foes[0].at='plank1';const r=G.act(electric,'lightning','plank4');assert.ok(r.tiles.includes('plank1'));assert.equal(electric.foes[0].hp,4);
console.log('Departure choices, complete high route, storm forecast, flood movement, ice, lightning conduction, and fog passed.');
