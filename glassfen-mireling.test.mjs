import test from 'node:test';
import assert from 'node:assert/strict';
import {Mesh} from './dist/glassfen-world.mjs';
import {paintMireling,mirelingPose} from './dist/glassfen-mireling.mjs';

test('the Mireling is an articulated 3D figure with valid painted-face coordinates',()=>{
 const shapes=[];
 for(const a of [{painted:true},{path:true,phase:.16,painted:true},{spit:true,phase:.35,painted:true},{dead:true,painted:true}]){
  const m=new Mesh();paintMireling(m,[0,0,0],.5,{time:.1,...a});
  assert.equal(m.data.length%33,0);assert.ok(m.data.length>9000);assert.ok(m.data.every(Number.isFinite));
  let mask=0;
  for(let i=0;i<m.data.length;i+=11)if(m.data[i+9]===12){
   mask++;for(let j=6;j<9;j++)assert.ok(m.data[i+j]>=0&&m.data[i+j]<=1);
  }
  assert.ok(mask>250);shapes.push(m.data);
 }
 assert.notDeepEqual(shapes[0],shapes[1]);assert.notDeepEqual(shapes[0],shapes[3]);
 assert.ok(mirelingPose({spit:true,phase:.35}).reach>0);
});
