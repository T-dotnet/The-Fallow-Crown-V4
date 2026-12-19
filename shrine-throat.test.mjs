import test from 'node:test';
import assert from 'node:assert/strict';
import {Forge,SKIN} from './dist/shrine/forge.mjs';
import {throat} from './dist/shrine/likeness.mjs';

test('the portrait and both armour scales use a continuous neck with a shadow below the chin',()=>{
 const actual=scaled=>{const m=new Forge();throat(m,scaled);return m};
 const body=actual(false),worn=actual(true);
 const colours=new Set(),vertices=new Map();
 for(let i=0;i<body.tags.length;i++){
  const t=3*i;
  const point=body.pos.slice(t,t+3),normal=body.norm.slice(t,t+3);
  assert.equal(body.tags[i],SKIN);
  const sample=body.tone.slice(t,t+3);
  assert.ok(sample.every(x=>x>0&&x<1));
  assert.ok(sample[0]>sample[1]&&sample[1]>sample[2]);
  colours.add(sample.join());
  assert.ok(Math.abs(Math.hypot(...normal)-1)<1e-6);
  for(const [axis,factor] of [.83,1.055,.84].entries()){
   assert.ok(Math.abs(worn.pos[t+axis]*factor-point[axis])<1e-6);
  }
  const key=point.join();
  if(vertices.has(key))assert.deepEqual(vertices.get(key),[...normal,...sample]);
  else vertices.set(key,[...normal,...sample]);
 }
 assert.ok(vertices.size>=250&&colours.size>100);
 const facing=h=>body.tone[body.pos.findIndex((n,i)=>i%3===1&&n===h&&body.pos[i+1]>0)-1];
 assert.ok(facing(.442)>facing(.481));
 assert.ok(Math.min(...body.pos.filter((v,i)=>i%3===1))<.37);
 assert.ok(Math.max(...body.pos.filter((v,i)=>i%3===1))>.52);
});
