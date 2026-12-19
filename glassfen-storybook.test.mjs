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

import {forgeProfile} from './dist/glassfen-mara.mjs';
test('the forged plate has a rolled edge and raised inner surface',()=>{
 const source=[[-.12,.55,.13],[.15,.54,.12],[.10,.42,.13],[-.10,.43,.12]];
 const {rims,peak}=forgeProfile(source,.03);
 assert.equal(rims.length,4);
 for(let i=0;i<source.length;i++){
  assert.deepEqual(rims[0][i],source[i]);
  for(let j=1;j<rims.length;j++)assert.ok(rims[j][i][2]>rims[j-1][i][2]);
 }
 assert.ok(peak[2]>.153);
});
