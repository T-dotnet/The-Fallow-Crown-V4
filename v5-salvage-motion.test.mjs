import test from 'node:test';
import assert from 'node:assert/strict';
import {autoOrder} from './dist/varda/auto.mjs';

// Select the actual shipyard survey for the motion player as well as the rules.
globalThis.document={documentElement:{dataset:{cinema:'v5',edition:'v3',encounter:'varda',campaign:'true',paint:'v4'}}};
globalThis.location={search:'?v=3&screen=battle&battle=salvage'};
const {rules,board}=await import('./dist/v2/edition.mjs');
const {motion,settle}=await import('./dist/v2/terrain-motion.mjs');
delete globalThis.document;
delete globalThis.location;

const purse=state=>state.units.find(u=>u.id==='extra').purse;
function play(next){
 let state=rules.start({reactions:1});
 const rewards=[];
 for(let n=0;!state.result&&n<80;n++){
  const {id,tile}=next(state,n);
  const out=rules.apply(state,id,tile);
  assert.ok(out.ok,out.reason);
  const before=structuredClone(state);
  const visible=settle(state,out.events,out.state).reduce(motion,state);
  assert.deepEqual(state,before);
  assert.deepEqual(visible.loot,out.state.loot);
  assert.equal(purse(visible),purse(out.state));
  if(visible.loot.silver!==state.loot.silver)rewards.push([id,tile,visible.loot.silver,purse(visible)]);
  state=out.state;
 }
 assert.equal(state.result,'win');
 return rewards;
}

test('The Salvage Bell animates cargo and theft separately without charging the harpooner twice',()=>{
 const sequence='move:G4 guard move:C7 guard move:K7 guard move:E2 beacon:E2 guard guard move:J4 steal:J3 guard move:B6 beacon:B6'.split(' ');
 const gains=play((_,n)=>{
  const [id,tile]=sequence[n].split(':');
  return {id,tile};
 });
 assert.deepEqual(gains,[['beacon','E2',12,12],['steal','J3',24,0]]);
});

test('Auto can finish The Salvage Bell when it hoists the papers on the winning turn',()=>{
 assert.deepEqual(play(s=>autoOrder(s,rules,board)),[['beacon','E2',12,12]]);
});
