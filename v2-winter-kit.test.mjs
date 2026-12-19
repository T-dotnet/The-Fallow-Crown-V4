import test from 'node:test';
import assert from 'node:assert/strict';
import {Matrix4,Vector3} from './dist/shrine/vendor/three.module.min.js';
import {recruit} from './dist/shrine/companions.mjs';
import {animate} from './dist/shrine/motion.mjs';
import {perform} from './dist/v2/performance.mjs';
import {dressBorin} from './dist/v2/borin.mjs';
import {dressZora} from './dist/v2/zora.mjs';
import {LEATHER,FUR,METAL,STEEL,ENAMEL} from './dist/shrine/forge.mjs';

function inventory(ally){
 const meshes=new Map();
 ally.root.traverse(o=>{
  if(o.isMesh)meshes.set(o,{...o.geometry.attributes});
 });
 return meshes;
}

const direct=joint=>joint.children.find(o=>o.isMesh);
const cases=[
 ['Borin','smith','strike',dressBorin,dressZora],
 ['Zora','scout','spear',dressZora,dressBorin]
];

for(const [name,id,kind,dress,other] of cases){
 test(name+' keeps the original draw count, clothing and face in both winter detail levels',()=>{
  let desktop;
  for(const small of [false,true]){
   const art={gl:{domElement:{clientWidth:small?844:1728,clientHeight:small?390:1080}}};
   const a=recruit(id,art),old=inventory(a),tip=a.sword.userData.tipY;
   assert.equal(other(a,art),a);
   for(const [mesh,attrs] of old)assert.equal(mesh.geometry.attributes.position,attrs.position);
   assert.equal(dress(a,art),a);
   const expected=new Set([a.sword,...a.arms.flatMap(r=>[direct(r.shoulder),direct(r.elbow)]),
    ...a.legs.flatMap(r=>[direct(r.shin),direct(r.foot)])]);
   if(id==='smith')expected.add(direct(a.rig));
   const updated=inventory(a),surfaces=new Set();
   assert.equal(updated.size,old.size);
   let extra=0;
   for(const [mesh,attrs] of old){
    const row=updated.get(mesh),from=attrs.position.count,to=row.position.count;
    if(!expected.has(mesh)){
     for(const [key,value] of Object.entries(row))assert.equal(value,attrs[key]);
     continue;
    }
    assert.ok(to>from);
    extra+=(to-from)/3;
    for(const [key,value] of Object.entries(row)){
     assert.equal(value.count,to);
     const start=from*value.itemSize;
     assert.deepEqual(value.array.subarray(0,start),attrs[key].array);
     assert.ok(value.array.subarray(start).every(Number.isFinite));
    }
    for(let i=from;i<to;i++){
     assert.ok(Math.abs(Math.hypot(row.normal.getX(i),row.normal.getY(i),row.normal.getZ(i))-1)<1e-4);
     surfaces.add(row.surface.getX(i));
    }
   }
   for(const finish of [LEATHER,METAL,STEEL,ENAMEL])assert.ok(surfaces.has(finish));
   if(id==='scout')assert.ok(surfaces.has(FUR));
   assert.ok(extra<(small?4000:8000));
   if(small)assert.ok(extra<desktop);
   else desktop=extra;
   assert.equal(a.sword.userData.tipY,tip);
   assert.equal(dress(a,art),a);
   for(const [mesh,attrs] of updated)assert.equal(mesh.geometry.attributes.position,attrs.position);
  }
 });

 test(name+' keeps the eyes clear, grip and soles in place and the strike grounded through recovery',()=>{
  const rig=recruit(id,{}),bare=recruit(id,{}),old=inventory(rig);
  dress(rig,{});
  const joints=a=>[a.neck,a.sword,...a.arms.map(r=>r.hand),...a.legs.map(r=>r.foot)];
  const affected=[...old].filter(([m,attrs])=>m.geometry.attributes.position.count>attrs.position.count);
  const p=new Vector3(),eye=new Vector3(0,.097,.087);
  const inv=new Matrix4(),relative=new Matrix4();
  const signature=id==='smith'?'hammer':'hook';
  const pose=(action,t,distance=1,order=action)=>{
   const e={kind:action,order,actor:id,path:['B5','B6'],from:'B5',to:'B6',hits:[],defeated:[],guard:'parry'};
   for(const a of [bare,rig]){
    animate(a,1.5,e,t,{distance,travel:t,perform});
    a.root.updateMatrixWorld(true);
   }
   const expected=joints(bare);
   joints(rig).forEach((joint,i)=>{
    const b=expected[i].matrixWorld.elements;
    const frame=joint.matrixWorld.elements;
    // When a fallen weapon touches the ground, the solver lifts the
    // gripping wrist by the extra thickness of the relief.
    const resting=action==='defeat'&&t===1&&(joint===rig.sword||joint===rig.arms[1].hand);
    const tolerance=k=>resting&&k===13?.021:resting&&(k===12||k===14)?.002:1e-7;
    assert.ok(frame.every((v,k)=>Math.abs(v-b[k])<tolerance(k)),action+' '+t);
    if(resting)assert.ok(frame[13]>=b[13]-1e-7);
   });
   assert.ok(rig.sword.position.distanceTo(bare.sword.position)<1e-7);
   assert.ok(rig.sword.quaternion.equals(bare.sword.quaternion));
   inv.copy(rig.neck.matrixWorld).invert();
   let ground=Infinity,clearance=Infinity;
   for(const [m,attrs] of affected){
    relative.multiplyMatrices(inv,m.matrixWorld);
    const pos=m.geometry.attributes.position,w=m.matrixWorld.elements;
    for(let i=attrs.position.count;i<pos.count;i++){
     p.fromBufferAttribute(pos,i);
     ground=Math.min(ground,w[1]*p.x+w[5]*p.y+w[9]*p.z+w[13]);
     clearance=Math.min(clearance,p.applyMatrix4(relative).distanceToSquared(eye));
    }
   }
   assert.ok(ground>=-.001,name+' '+action+' '+t+' underfoot at '+ground);
   assert.ok(clearance>.071**2,name+' '+action+' '+t+' over the eyes');
   return rig.sword.localToWorld(p.set(0,rig.sword.userData.tipY,0)).clone();
  };
  const range=id==='scout'?2:1;
  const tip=pose(kind,.46,range);
  assert.ok(tip.z>(range===1?.88:1.75));
  for(const action of ['move',kind,'guard','dodge','defeat']){
   for(const t of [.12,.2,.36,.46,.598,.615,.63,.65,.84,1]){
    pose(action,t,range);
    if(action===kind){
     pose(action,t,range,signature);
     if(range===2)pose(action,t,1,signature);
    }
   }
  }
  assert.deepEqual(pose(kind,.46,range),tip);
 });
}
