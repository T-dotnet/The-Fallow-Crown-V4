import test from 'node:test';
import assert from 'node:assert/strict';
import {createWorld,location,mark} from './dist/glassfen-world.mjs';

test('storybook builds complete finite mesh without changing route locations',()=>{
 const anchors=Object.keys(mark).map(id=>location(id));
 for(const weather of ['Clear','Storm']){
   const base=createWorld(weather),alt=createWorld(weather,true);
   assert.equal(alt.length%33,0);
   assert.ok(alt.length>base.length);
   for(const v of alt)assert.ok(Number.isFinite(v));
   assert.deepEqual(Object.keys(mark).map(id=>location(id)),anchors);
 }
});
