import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from './dist/shrine/vendor/three.module.min.js';
import {recruit} from './dist/shrine/companions.mjs';
import {ENAMEL,GLAZE,GLOW,METAL,SKIN,STEEL} from './dist/shrine/forge.mjs';
import {animate} from './dist/shrine/motion.mjs';
import {dressTovin} from './dist/v2/tovin.mjs';
import {dressAna} from './dist/v2/ana.mjs';

function inventory(actor){
 const meshes=new Map();
 actor.root.traverse(o=>{
  if(o.isMesh)meshes.set(o,{attributes:{...o.geometry.attributes},material:o.material});
 });
 return meshes;
}

const cases=[
 ['Tovin','guard',dressTovin,dressAna,['oath','parry']],
 ['Ana','healer',dressAna,dressTovin,['dressing','mend']]
];
for(const [name,id,dress,other,arts] of cases){
 test(name+' keeps the portrait, garment UVs and original draw count with second-generation fittings',()=>{
  const art={actors:new T.Group(),paint:new T.MeshBasicMaterial()},a=recruit(id,art);
  const base=inventory(a);
  assert.equal(other(a,art),a);
  assert.equal(dress(a,art),a);
  const done=inventory(a);
  assert.equal(done.size,base.size);
  const affected=new Set([a.sword,a.guard,...[a.neck,a.torso,...a.arms.map(r=>r.shoulder)]
   .map(j=>j.children.find(o=>o.isMesh))].filter(Boolean));
  let extra=0,locks=0;
  const finishes=new Set();
  for(const [mesh,{attributes:old,material}] of base){
   const {attributes:g}=done.get(mesh);
   assert.equal(mesh.material,material);
   const from=old.position.count,to=g.position.count;
   assert.equal(to>from,affected.has(mesh));
   if(!affected.has(mesh))continue;
   extra+=(to-from)/3;
   for(const [k,attr] of Object.entries(g)){
    assert.equal(attr.count,to);
    assert.deepEqual(attr.array.subarray(0,from*attr.itemSize),old[k].array);
    assert.ok(attr.array.subarray(from*attr.itemSize).every(Number.isFinite));
   }
   for(let i=from;i<to;i++){
    const n=Math.hypot(g.normal.getX(i),g.normal.getY(i),g.normal.getZ(i));
    assert.ok(Math.abs(n-1)<.001,'no collapsed facets');
    const surface=g.surface.getX(i);
    finishes.add(surface);
    if(mesh.parent===a.neck&&g.uv.getX(i)>=4&&surface===GLAZE)locks++;
   }
  }
  assert.ok(locks>0);
  for(const tag of [STEEL,ENAMEL,METAL])assert.ok(finishes.has(tag));
  assert.ok(!finishes.has(SKIN));
  assert.ok(extra>0&&extra<3000);
  dress(a,art);
  for(const [mesh,{attributes:g}] of done)assert.equal(mesh.geometry.attributes.position,g.position);
 });

 test(name+' keeps wrist and weapon contacts aligned through combat and landing',()=>{
  const original=recruit(id,{}),changed=dress(recruit(id,{}),{});
  assert.equal(original.sword.userData.tipY,changed.sword.userData.tipY);
  const contacts=a=>[...a.arms.map(r=>r.hand.getWorldPosition(new T.Vector3())),
   a.sword.localToWorld(new T.Vector3(0,a.sword.userData.tipY,0)),
   a.guard?.localToWorld(new T.Vector3(0,.091,.143))].filter(Boolean);
  // The floor solver measures the true bearing edge of the fallen gear.
  for(const kind of ['move','strike','guard',...arts,'defeat'])for(const t of [0,.2,.55,.8,.88,.9,.96,1,.3]){
   for(const a of [original,changed]){
    animate(a,1.8,{kind,actor:id,path:['B5','B6'],hits:[]},t,{distance:3,travel:t});
    a.root.updateMatrixWorld(true);
   }
   const expected=contacts(original);
   contacts(changed).forEach((p,i)=>assert.ok(p.distanceTo(expected[i])<1e-8,kind+' at '+t));
  }
 });
}

function frontTag(mesh,origin,direction){
 const proxy=new T.Mesh(mesh.geometry,new T.MeshBasicMaterial({side:T.DoubleSide}));
 const ray=new T.Raycaster(new T.Vector3(...origin),new T.Vector3(...direction));
 const hit=ray.intersectObject(proxy,false)[0];
 proxy.material.dispose();
 assert.ok(hit);
 return mesh.geometry.attributes.surface.getX(hit.face.a);
}

test('The ferry badge and reverse oar inlay remain visible and light passes through all six lantern windows',()=>{
 const t=dressTovin(recruit('guard',{}),{}),a=dressAna(recruit('healer',{}),{});
 assert.equal(frontTag(t.guard,[0,.254,1],[0,0,-1]),METAL);
 assert.equal(frontTag(t.sword,[0,.493,-1],[0,0,1]),ENAMEL);
 for(let j=0;j<6;j++){
  const theta=(j+.5)*Math.PI/3,x=Math.sin(theta),z=Math.cos(theta);
  assert.equal(frontTag(a.sword,[x,a.sword.userData.tipY,z],[-x,0,-z]),GLOW);
 }
});
