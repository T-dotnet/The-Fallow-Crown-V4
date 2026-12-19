import test from 'node:test';
import assert from 'node:assert/strict';
import {roundsPlayed} from './dist/shrine/round-count.mjs';
import {createProfile} from './dist/shrine/jobs.mjs';
import {roadRules} from './dist/shrine/road-rules.mjs';
import {winterRules} from './dist/shrine/winter-rules.mjs';
import {isWinter} from './dist/shrine/winter-index.mjs';
import {routes,southParty,north} from './tools/qa/roads-fixture.mjs';

function finish(id,orders,expected,party=[]){
 const rules=isWinter(id)?winterRules(id):roadRules(id);
 let s=rules.start({...createProfile(),party});
 const before=JSON.stringify(s);
 assert.equal(roundsPlayed(s),1);
 assert.equal(JSON.stringify(s),before);
 for(const cmd of orders.trim().split(' ')){
  assert.equal(roundsPlayed(s),s.turn);
  const action=rules.issue(s,...cmd.split('.'));
  assert.ok(action,id+' rejected '+cmd);
  s=action.state;
 }
 assert.ok(s.result);
 assert.equal(roundsPlayed(s),expected,id);
 assert.equal(roundsPlayed(rules.restore(JSON.stringify(s))),expected,id+' restored');
 return s;
}

test('A hold and a convoy finish on the last played turn, before the next turn opens',()=>{
 const gate=finish('gate',routes.gate.party,4,southParty);
 const caravan=finish('saltroad',routes.saltroad.party,8,north);
 const stores=finish('scales',routes.scales.solo,5);
 for(const s of [gate,caravan,stores]){
  assert.equal(s.result,'win');
  assert.equal(roundsPlayed(s),s.turn-1);
 }
});

test('Routing the Winter Scales patrol ends immediately and counts the final strike',()=>{
 const routed=finish('scales',[
  'move-scout.J4 art-scout.K3 move-smith.F6 move.G6 lightning.E3 end',
  'art-scout.J3 move-scout.M7 move-smith.F5 art-smith.F4 move.F6 lightning.F4 end',
  'move-smith.H4 move-scout.J7 art-scout.J6 lightning.J6 move.H6 end',
  'move-smith.H3 art-smith.H2 use-salt move.G4 lightning.H2'
 ].join(' '),4,north);
 assert.equal(routed.result,'win');
 assert.equal(roundsPlayed(routed),routed.turn);
 assert.equal(routed.stock,3);
 assert.ok(routed.foes.every(f=>!f.hp));
});

test('A deadline advances the clock. A lethal hit during the enemy phase does not.',()=>{
 const ferry=finish('ferry','end '.repeat(8),8);
 const apiary=finish('honey',routes.honey.solo.replace(/beacon$/,'end'),8);
 const stores=finish('scales','end '.repeat(3),3);
 for(const s of [ferry,apiary,stores]){
  assert.equal(s.result,'loss');assert.ok(s.hp>0);
  assert.equal(roundsPlayed(s),s.turn-1);
 }
 const killed=finish('honey','end '.repeat(8),8);
 assert.equal(killed.hp,0);
 assert.equal(roundsPlayed(killed),killed.turn);
});
