import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,Vector3,Box3,Triangle} from './dist/shrine/vendor/three.module.min.js';
import {board} from './dist/varda/maps.mjs';
import {buildLand} from './dist/varda/land.mjs';

const districts=[
 ['feast',23,/^(Feast of Rain|Goldsmith’s table)/,3],
 ['witness',15,/^(The eighteen houses|Chancery of petitions)/,3],
 ['dye',32,/^(Imperial silk mill|Brocade court)/,5]
];
for(const [id,budget,facade,count] of districts)test(id+' · guild architecture clears both surveys without new draws',async()=>{
 for(const legacy of [false,true]){
  const u=Object.fromEntries(['climate','beacon','horizon','deepTint','shoalTint','flame','grain']
   .map(key=>[key,{value:new Vector3()}]));
  const b=board(id,legacy),solids=new Group();
  u.sea={value:b.seaLevels[0]};
  const land=await buildLand({solids,hidden:new Group(),u},b);
  const view={look:[0,1.8,0],yaw:-.367,pitch:.502,span:18};
  const draw=yaw=>land.update(2.47,{bells:[],broken:[]},{...view,yaw},true);
  draw(view.yaw);
  solids.updateMatrixWorld(true);
  let draws=0,triangles=0;
  solids.traverse(obj=>{
   if(!obj.geometry)return;
   draws++;
   triangles+=obj.geometry.attributes.position.count/3;
   assert.ok(Number.isFinite(obj.geometry.boundingSphere.radius),obj.name);
  });
  assert.ok(draws<=budget,id+' meshes '+draws);
  assert.ok(triangles<75_000,id+' triangles '+triangles);
  const fronts=land.root.children.filter(o=>facade.test(o.name));
  assert.equal(fronts.length,count);
  assert.ok(fronts.every(o=>o.visible));
  for(const o of fronts){
   // Test the parent masonry itself. Streams deliberately extend into
   // water squares, and are checked separately by the vat replay tests.
   o.geometry.computeBoundingBox();
   const box=o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld);
   const vertices=o.geometry.attributes.position,face=new Triangle();
   for(const p of b.cells){
    const square=new Box3(new Vector3(p.x-.33,p.y+.05,p.z-.33),new Vector3(p.x+.33,12,p.z+.33));
    if(!box.intersectsBox(square))continue;
    // The mill dome is round, and the workshops sit at an angle. Their
    // bounding boxes have empty corners over the adjoining landings.
    for(let i=0;i<vertices.count;i+=3){
     face.a.fromBufferAttribute(vertices,i).applyMatrix4(o.matrixWorld);
     face.b.fromBufferAttribute(vertices,i+1).applyMatrix4(o.matrixWorld);
     face.c.fromBufferAttribute(vertices,i+2).applyMatrix4(o.matrixWorld);
     if(square.intersectsTriangle(face))assert.fail(o.name+' overhangs '+p.id);
    }
   }
  }
  draw(Math.PI);
  assert.equal(fronts[0].visible,false,'Cut away the principal landmark on a reverse angle');
  draw(view.yaw);
  assert.ok(fronts.every(o=>o.visible));
 }
});
