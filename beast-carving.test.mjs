import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Box3,DoubleSide,MeshBasicMaterial,Raycaster,Vector3} from './dist/shrine/vendor/three.module.min.js';
import {LEATHER} from './dist/shrine/materials.mjs';
import {thornback} from './dist/shrine/thorn.mjs';
import {winterBeast} from './dist/shrine/winter-beasts.mjs';
import {winterCompanies} from './dist/shrine/winter-foes.mjs';

const art={paint:new MeshBasicMaterial({side:DoubleSide})};

// Trace the centres of the actual pupils from a raised front view. An
// offset between the two animated meshes can hide an eye behind the brow.
function visiblePupil(a,s){
 const {position:p,surface}=a.eyes.geometry.attributes;
 const centre=new Vector3(),vertex=new Vector3();
 let n=0;
 for(let i=0;i<p.count;i++){
  if(surface.getX(i)!==LEATHER||s*p.getX(i)<0)continue;
  centre.add(vertex.fromBufferAttribute(p,i));n++;
 }
 assert.ok(n);
 a.eyes.localToWorld(centre.divideScalar(n));
 const ray=new Raycaster(centre.add(new Vector3(0,.61,1)),new Vector3(0,-.61,-1).normalize());
 assert.equal(ray.intersectObject(a.root)[0]?.object.name,a.eyes.name);
}

for(const [id,palette] of Object.entries(winterCompanies)){
 test(id+' beast keeps both eyes visible, moving jaw and supporting foot on the original rig',()=>{
  const a=thornback(art);
  winterBeast(a,id,palette);
  let count=0,triangles=0;
  a.root.traverse(o=>{
   if(!o.isMesh)return;
   count++;
   const {position,normal:n}=o.geometry.attributes;
   triangles+=position.count/3;
   assert.ok(position.array.every(Number.isFinite));
   for(let i=0;i<n.count;i+=3)assert.ok(Math.hypot(n.getX(i),n.getY(i),n.getZ(i))>.8);
  });
  assert.equal(count,17);
  assert.ok(triangles<=18000,triangles+' triangles');
  a.animate(1.2,null,1,{reduce:true});
  a.root.updateMatrixWorld(true);
  for(const s of [-1,1])visiblePupil(a,s);
  const angle=a.jaw.rotation.x;
  a.animate(2,{actor:'thorn',kind:'charge'},.46);
  assert.ok(a.jaw.rotation.x>angle+.3);
  a.animate(4.92);
  assert.ok(!a.eyes.visible);
  for(const t of [0,.21,.5,.82,1]){
   a.animate(1.1+t,{actor:'thorn',kind:'enemy-move'},t,{travel:t*3});
   a.root.updateMatrixWorld(true);
   const floor=Math.min(...a.legs.map(l=>new Box3().setFromObject(l.foot,true).min.y));
   assert.ok(Math.abs(floor)<.003,'foot clearance '+floor);
  }
 });
}
