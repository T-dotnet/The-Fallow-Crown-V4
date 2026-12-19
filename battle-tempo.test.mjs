import {test} from 'node:test';
import assert from 'node:assert/strict';
import {battleSeconds} from './dist/shrine/timing.mjs';
import {duration} from './dist/v2/tempo.mjs';
import {moveSeconds} from './dist/v2/effects-steps.mjs';
import {sceneRoute} from './dist/v2/scene/route.mjs';

test('The company retains its run at both speeds, independent of attack timing',()=>{
 const e={actor:'mara',kind:'move',path:['D9','E9','F9']};
 for(const fast of [false,true]){
  assert.equal(battleSeconds(e,1.46,{fast}),fast?.73:1.46);
  assert.equal(duration(e,{fast}),moveSeconds(e)*(fast?.24:1));
 }
 for(const kind of ['strike','ember','guard','parry','slam']){
  const a={kind};
  assert.equal(battleSeconds(a,1,{}),1.2);
  assert.equal(battleSeconds(a,1,{reduce:true}),.255);
  assert.ok(duration(a,{})>.8);
  assert.equal(duration(a,{fast:true}),duration(a,{})*.65);
  assert.equal(duration(a,{reduce:true}),.36);
 }
});
test('Scene replays return to the right notebook without starting a battle',()=>{
 for(const suffix of ['','&edition=complete']){
  const q=sceneRoute('?battle=bell&when=out&back=diary'+suffix);
  assert.equal(q.destination,'/v2/diary/'+(suffix?'?edition=complete':'')+'#bell-out');
 }
 assert.equal(sceneRoute('?battle=bell&when=out').destination,'/v2/map/?battle=scales&from=bell');
});
