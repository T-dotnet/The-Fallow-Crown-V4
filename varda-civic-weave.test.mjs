import test from 'node:test';
import assert from 'node:assert/strict';
import {DoubleSide,Group,MeshBasicMaterial,Raycaster,Vector3} from './dist/shrine/vendor/three.module.min.js';
import {BROCADE,CLOTH,STEEL} from './dist/shrine/forge.mjs';
import {recruit as cut} from './dist/shrine/companions.mjs';
import {recruit} from './dist/varda/cast.mjs';

const mesh=joint=>joint.children.find(o=>o.isMesh);
for(const [id,original] of [['torch','healer'],['marshal','guard']]){
 test(id+' · the weave follows all three rolls without displacing the original binding',t=>{
  const previous=Object.getOwnPropertyDescriptor(globalThis,'document');
  t.after(()=>previous?Object.defineProperty(globalThis,'document',previous):delete globalThis.document);
  globalThis.document={documentElement:{dataset:{edition:'v3'}}};
  const art={actors:new Group(),paint:new MeshBasicMaterial({side:DoubleSide})};
  const old=mesh(cut(original,art,{refit:true}).torso).geometry.attributes;
  const actor=recruit(id,art),torso=mesh(actor.torso);
  const {uv,surface,position}=torso.geometry.attributes;
  let bound=0,turned=0,caps=0;
  for(let i=0;i<uv.count;i++){
   const scarf=i<old.surface.count&&old.surface.getX(i)===BROCADE;
   if(scarf&&old.uv.getX(i)>1.5){
    assert.equal(uv.getX(i),old.uv.getX(i));
    assert.equal(uv.getY(i),old.uv.getY(i));
    bound++;
   }
   if(uv.getX(i)>=0)continue;
   assert.ok(scarf&&old.uv.getX(i)===0&&surface.getX(i)===CLOTH);
   for(const axis of ['getX','getY','getZ'])assert.equal(position[axis](i),old.position[axis](i));
   if(uv.getY(i)>1)caps++;
   turned++;
  }
  assert.equal(bound,32*2*6);
  assert.equal(turned,32*(16*6+3*3));
  assert.equal(caps,32*3,'under-chin fabric');
  if(id==='marshal'){
   // Probe the dip from above in the torso's own frame. Both layers are
   // rigid on the same joint through the guard and hook animations.
   const ray=new Raycaster();
   for(const x of [.012,.022,.032])for(const z of [.053,.058,.063]){
    ray.set(new Vector3(x,.54,z),new Vector3(0,-1,0));
    const hit=ray.intersectObject(torso,false)[0];
    assert.ok(hit?.uv.x<0,'the inner collar broke through the outer roll');
   }
  }
  for(const {shoulder} of actor.arms){
   const {surface,normal,uv}=mesh(shoulder).geometry.attributes;
   let marked=0;
   for(let i=0;i<uv.count;i++)if(uv.getX(i)<0){
    assert.equal(surface.getX(i),id==='torch'?CLOTH:STEEL);
    assert.ok(Math.abs(Math.hypot(normal.getX(i),normal.getY(i),normal.getZ(i))-1)<1e-5);
    marked++;
   }
   assert.equal(marked,5*14*6+15*3);
  }
 });
}
