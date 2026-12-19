import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from './dist/shrine/vendor/three.module.min.js';
import {strokes} from './dist/shrine/miracles.mjs';
import {paintBox} from './dist/v2/effects-paint.mjs';
import {spellLight,radiance} from './dist/shrine/spell-light.mjs';

test('Caster and target share a single coloured light that rolls off only when bright',()=>{
 const energy=new T.Vector3(),spell=new T.Vector3();
 const u={energy:{value:energy},spell:{value:spell}};
 let last=0;
 for(const power of [.105,.54,.89,.9,1,1.25,2.1,3.7,10]){
  spellLight(u,[power,.34,.57],[1,.5,.125],power);
  assert.deepEqual(spell.toArray(),[power,.34,.57]);
  assert.ok(energy.x>last&&energy.x<=power);
  assert.equal(energy.y,.5*energy.x);
  assert.equal(energy.z,.125*energy.x);
  if(power<=.89)assert.equal(energy.x,power);
  else assert.ok(energy.x<power&&energy.x<2);
  last=energy.x;
 }
 spellLight(u,[0,0,0],[1,.5,.125],0);
 assert.equal(energy.length(),0);
});

test('V1 and V2 share the emissive shader and keep opaque details in a separate pass',()=>{
 const art={hidden:new T.Group()};
 strokes(art);strokes(art,true);
 const fx=paintBox(art);
 const [a,b]=art.hidden.children;
 for(const mesh of [a,fx.light.mesh]){
  assert.equal(mesh.material.blending,T.AdditiveBlending);
  assert.ok(mesh.material.fragmentShader.includes(radiance));
 }
 for(const mesh of [b,fx.ink.mesh]){
  assert.equal(mesh.material.blending,T.NormalBlending);
  assert.ok(!mesh.material.fragmentShader.includes(radiance));
 }
});
