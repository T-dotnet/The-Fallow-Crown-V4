import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,MeshBasicMaterial,Box3,Vector3,DynamicDrawUsage} from './dist/shrine/vendor/three.module.min.js';
import {GLOW,ENAMEL,METAL,FUR} from './dist/shrine/forge.mjs';
import {streamerTrain} from './dist/lantern/phoenix-train.mjs';
import {makePhoenix} from './dist/lantern/phoenix.mjs';

test('A single moving web carries four gold-set eyes with independently delayed tips',()=>{
 const art={solids:new Group(),paint:new MeshBasicMaterial()};
 const tail=new Group();
 tail.position.y=1.55;
 art.solids.add(tail);
 const move=streamerTrain(tail,art.paint),mesh=tail.children[0];
 assert.equal(tail.children.length,1);
 assert.equal(mesh.material,art.paint);
 const {normal,position,surface}=mesh.geometry.attributes;
 assert.ok(position.count/3<3200);
 assert.equal(normal.usage,DynamicDrawUsage);
 assert.equal(position.usage,DynamicDrawUsage);
 assert.deepEqual(new Set(surface.array),new Set([METAL,GLOW,ENAMEL,FUR]));
 const eyes=[];
 for(let i=0;i<surface.count;i+=6)if(surface.getX(i)===GLOW)eyes.push(i);
 assert.equal(eyes.length,4);
 const sample=cycle=>{
  move(1,{flight:1,cycle,beat:.87});
  return eyes.map(i=>position.getY(i));
 };
 // Six strips meet at the pin. Its two edges can twist around a
 // stationary centreline as the vane opens.
 const pin=()=>new Vector3().fromBufferAttribute(position,0)
  .lerp(new Vector3().fromBufferAttribute(position,5*6+1),.5);
 const origin=pin();
 const rest=sample(0),quarter=sample(Math.PI/2);
 const y=position.array.slice();
 sample(Math.PI*1.32);
 assert.deepEqual(sample(Math.PI/2),quarter);
 assert.deepEqual(position.array,y);
 assert.ok(pin().distanceTo(origin)<1e-6,'pin remains attached');
 assert.equal(new Set(rest.map((value,i)=>(value-quarter[i]).toFixed(3))).size,4);
});

test('The phoenix tail clears its perch, frames the breast and trails below the airborne wing line',()=>{
 const bird=makePhoenix({solids:new Group(),paint:new MeshBasicMaterial()});
 const tail=bird.root.getObjectByName('Tail'),mesh=bird.root.getObjectByName('Silken streamers');
 assert.equal(mesh.parent,tail);
 bird.root.scale.setScalar(1.419);
 const {position,normal,surface}=mesh.geometry.attributes;
 const point=new Vector3(),v=new Vector3();
 for(let j=0;j<41;j++){
  const flight=Math.min(1,j/12);
  const falling=j>27;
  const state=falling?{fall:(j-27)/13,hit:.5}:
   {flight,spread:Math.sin(j*.57)**2,cry:j===0?1:0,dive:j===21?1:0,beat:j===15?0:1,phase:j%3};
  bird.pose(j*.089,state);
  bird.root.updateMatrixWorld(true);
  const box=new Box3().setFromObject(mesh,true);
  assert.ok(box.min.y>.04,'ground contact at '+j);
  assert.ok(box.max.z<-.127,'foremost plane at '+j);
  if(j===0){
   assert.ok(box.min.x< -3.97&&box.max.x>3.97);
   const eyes=new Set();
   for(let i=0;i<surface.count;i+=6){
    if(surface.getX(i)!==GLOW)continue;
    point.fromBufferAttribute(position,i).applyMatrix4(mesh.matrixWorld);
    assert.ok(Math.abs(point.x)>2.5&&point.y<2.55);
    eyes.add(Math.sign(point.x));
   }
   assert.equal(eyes.size,2);
  }
  if(j===15)assert.ok(box.min.z< -9.6,'train must extend past the original central quill');
  for(let i=0;i<position.count;i+=3){
   assert.ok(Math.abs(v.fromBufferAttribute(normal,i).length()-1)<1e-5);
   assert.ok(mesh.geometry.boundingSphere.containsPoint(v.fromBufferAttribute(position,i)));
  }
 }
});
