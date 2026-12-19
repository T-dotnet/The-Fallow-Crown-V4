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

import {referenceShot} from './dist/glassfen-lens.mjs';
import {paintMara} from './dist/glassfen-mara.mjs';
import {Mesh} from './dist/glassfen-world.mjs';

test('Mara and the Fen Warden use the exact same comparison lens',()=>{
 for(const portrait of [false,true])for(const aspect of [.72,1.52]){
  assert.deepEqual(referenceShot({inspect:'mara',portrait,aspect,compare:true}),
   referenceShot({inspect:'mire',portrait,aspect,compare:true}));
 }
 assert.equal(referenceShot({inspect:'mire',portrait:true,aspect:1.55,compare:false}),null);
});
test('Fen Warden is a different complete mesh with its own face material',()=>{
 const opts={storybook:true,paintedFace:true,time:.2,inspect:true,phase:.32};
 const mara=new Mesh(),fen=new Mesh(),motion=new Mesh();
 paintMara(mara,[0,0,0],.58,opts);paintMara(fen,[0,0,0],.58,{...opts,variant:'fen'});
 paintMara(motion,[0,0,0],.58,{...opts,variant:'fen',path:true,spell:true});
 assert.notDeepEqual(fen.data,mara.data);assert.notDeepEqual(motion.data,fen.data);
 assert.ok(fen.data.every(Number.isFinite));
 assert.ok(fen.data.some((v,i)=>i%11===9&&v===13));
 assert.ok(!mara.data.some((v,i)=>i%11===9&&v===13));
});
