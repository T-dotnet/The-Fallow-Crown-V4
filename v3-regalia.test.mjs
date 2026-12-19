import test from 'node:test';
import assert from 'node:assert/strict';
import {DoubleSide,Group,Matrix4,MeshBasicMaterial,Raycaster,Triangle,Vector3} from './dist/shrine/vendor/three.module.min.js';
import {METAL,ENAMEL,STEEL} from './dist/shrine/forge.mjs';
import {animate} from './dist/shrine/motion.mjs';
import {company} from './dist/v2/company.mjs';
import {start} from './dist/v2/glassfen/rules.mjs';
import {regalia} from './dist/v3/glassfen/regalia.mjs';

const list=a=>[a.neck,...a.arms.map(arm=>arm.shoulder)];
const ornaments=a=>list(a).map(o=>o.children.at(-1));
function meshes(a){
 const items=new Map();
 a.root.traverse(o=>{if(o.isMesh)items.set(o,o.geometry)});
 return items;
}

function verify(m){
 const {position,normal,pigment,surface}=m.geometry.attributes;
 const a=new Vector3(),b=new Vector3(),c=new Vector3(),n=new Vector3();
 assert.ok(pigment.array.every(Number.isFinite));
 assert.ok(surface.array.every(s=>[METAL,ENAMEL,STEEL].includes(s)));
 for(let i=0;i<position.count;i+=3){
  a.fromBufferAttribute(position,i);
  b.fromBufferAttribute(position,i+1).sub(a);
  c.fromBufferAttribute(position,i+2).sub(a);
  const area=b.cross(c);
  assert.ok(area.lengthSq()>1e-20);
  for(let j=i;j<i+3;j++){
   n.fromBufferAttribute(normal,j);
   assert.ok(n.dot(area)>0&&Math.abs(n.length()-1)<1e-5);
  }
 }
 return position.count/3;
}

function sample(a,kind,t,height=0){
 animate(a,t,{actor:a.id,kind},t,{height});
 a.root.updateMatrixWorld(true);
}

function face(a){
 sample(a,'idle',.3);
 const pieces=ornaments(a);
 const head=a.neck.children.find(o=>o.isMesh);
 for(const yaw of [-.94,0,.94])for(const pitch of [0,.46])for(const x of [-.032,0,.032]){
  const p=head.localToWorld(new Vector3(x,.092,.095));
  const dir=new Vector3(Math.sin(yaw),Math.tan(pitch),Math.cos(yaw)).transformDirection(head.matrixWorld);
  assert.equal(new Raycaster(p,dir).intersectObjects(pieces).length,0,a.id+' eye line');
 }
}

// Measure the closest part of each triangle in the local glove frame.
// The forearm folds back especially far during a low counter and a run.
function clearance(a){
 const triangle=new Triangle(),origin=new Vector3(),hit=new Vector3(),transform=new Matrix4();
 const pieces=ornaments(a);
 const actions={
  mara:[['counter',.43,-1.4],['strike',.52,1.4],['lunge',.3,0],['bash',.49,0]],
  archer:[['arrow',.4,-1.4],['jump',.29,0],['move',.5,0]],
  mage:[['frost',.45,1.4],['move',.5,0],['move',.55,0]]
 };
 for(const args of [...actions[a.id],['defeat',1,0]]){
  sample(a,...args);
  for(const [i,mesh] of pieces.entries()){
   const p=mesh.geometry.attributes.position;
   mesh.geometry.computeBoundingBox();
   assert.ok(mesh.geometry.boundingBox.clone().applyMatrix4(mesh.matrixWorld).min.y>0,'floor clearance');
   if(!i)continue;
   const hand=a.arms[i-1].hand.children.find(o=>o.isMesh);
   transform.copy(hand.matrixWorld).invert().multiply(mesh.matrixWorld);
   for(let j=0;j<p.count;j+=3){
    triangle.a.fromBufferAttribute(p,j).applyMatrix4(transform);
    triangle.b.fromBufferAttribute(p,j+1).applyMatrix4(transform);
    triangle.c.fromBufferAttribute(p,j+2).applyMatrix4(transform);
    assert.ok(triangle.closestPointToPoint(origin,hit).length()>.067,mesh.name+' '+args[0]+' glove clearance');
   }
  }
 }
}

test('A campaign job keeps its own hood and shoulders while companions keep their V3 ornaments',()=>{
 const art={actors:new Group(),paint:new MeshBasicMaterial({side:DoubleSide})};
 const state=start();
 state.units.find(a=>a.id==='mara').loadout={job:'cantor'};
 const units=company(art,state),before=meshes(units.mara);
 const archer=units.ivo||units.archer;
 const count=meshes(archer).size;
 regalia(art,units,state);
 assert.equal(meshes(units.mara).size,before.size);
 assert.equal(meshes(archer).size,count+3);
 assert.ok(ornaments(archer).every(item=>item.name.includes('Willow')));
});

for(const phone of [false,true]){
 test('V3 Glassfen keeps faces, weapon contacts and pivots clear on '+(phone?'phones':'desktop'),()=>{
  const art={actors:new Group(),paint:new MeshBasicMaterial({side:DoubleSide}),
   gl:{domElement:{clientWidth:phone?844:1600,clientHeight:phone?390:1000}}};
  const units=company(art,start());
  const before=new Map(Object.values(units).map(a=>[a,meshes(a)]));
  units.mire={id:'mire'};
  assert.equal(regalia(art,units),units);
  regalia(art,units);
  assert.deepEqual(units.mire,{id:'mire'});
  assert.equal(before.size,3);
  for(const [a,old] of before){
   const after=meshes(a);
   assert.equal(after.size-old.size,3);
   for(const [o,g] of old)assert.equal(after.get(o),g);
   const count=ornaments(a).reduce((sum,m)=>{
    assert.equal(m.material,art.paint);
    assert.ok(!old.has(m));
    assert.ok(m.scale.equals(m.parent.children.find(o=>o.isMesh).scale));
    return sum+verify(m);
   },0);
   assert.ok(count<(phone?1400:2900));
   face(a);
   clearance(a);
  }
 });
}
