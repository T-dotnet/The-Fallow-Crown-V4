import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,MeshBasicMaterial} from './dist/shrine/vendor/three.module.min.js';
import {BROCADE,ENEMY,METAL} from './dist/shrine/forge.mjs';
import {enemy} from './dist/v2/glassfen/foes.mjs';
import {direct} from './dist/v2/glassfen/foes-craft.mjs';
import {vestFoes} from './dist/v4/scene/foes.mjs';

test('The same archer rig wears the green, red or winter hood of her portrait',()=>{
 const art={actors:new Group(),paint:new MeshBasicMaterial()};
 function hood(name){
  const actor=enemy(art,'extra'),units={extra:actor};
  if(name==='Ridge Sentry')units.mire=enemy(art,'mire');
  const state={units:[{id:'extra',side:'enemy',name}]};
  const {surface,pigment}=direct(actor.neck).geometry.attributes;
  const original=pigment.array.slice();
  vestFoes(art,units,state);
  const dyed=pigment.array.slice();
  vestFoes(art,units,state);
  assert.deepEqual(pigment.array,dyed);
  let n=0,r=0,g=0,b=0;
  for(let i=0;i<surface.count;i++){
   const tag=surface.getX(i);
   if(tag===ENEMY||tag===METAL){
    for(let j=i*3;j<i*3+3;j++)assert.equal(dyed[j],original[j]);
   }
   if(tag!==BROCADE)continue;
   n++;
   r+=pigment.getX(i);g+=pigment.getY(i);b+=pigment.getZ(i);
  }
  assert.ok(n>0);
  return {r:r/n,g:g/n,b:b/n};
 }
 const fen=hood('Ridge Sentry'),road=hood('Signal Archer'),winter=hood('Gall Archer');
 assert.ok(fen.g>fen.r&&fen.g>fen.b);
 assert.ok(road.r>2*road.g&&road.r>2*road.b);
 assert.ok(winter.r>road.r&&winter.g>fen.g&&winter.b>fen.b);
});
