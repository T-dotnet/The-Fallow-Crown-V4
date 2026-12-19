import test from 'node:test';
import assert from 'node:assert/strict';
import {soldier} from './dist/shrine/figures.mjs';
import {wearJob} from './dist/shrine/vesture.mjs';
import {wearGear} from './dist/shrine/gear.mjs';
import {animate} from './dist/shrine/motion.mjs';
import {dress} from './dist/varda/cast-regalia.mjs';
import {Ray,Vector3} from './dist/shrine/vendor/three.module.min.js';

const trades=['ranger','censer','scribe','mender','lancer','corsair','mason','dancer','stargazer'];
const mesh=joint=>joint.children.find(o=>o.isMesh);
const shells=a=>[mesh(a.rig),mesh(a.torso),a.cape,...a.tails,
 ...a.arms.flatMap(arm=>[mesh(arm.shoulder),mesh(arm.elbow)]),
 ...a.legs.flatMap(leg=>[mesh(leg.thigh),mesh(leg.shin)])];
const fixtures=a=>[mesh(a.neck),...a.arms.map(arm=>mesh(arm.hand)),...a.legs.map(leg=>mesh(leg.foot)),a.sword,a.guard];

// Trace from the portrait's eyes and mouth through each fitted headpiece.
// Both meshes live under the same pivot and use the same likeness scale.
function clearFace(hat,job){
 const {position:p}=hat.geometry.attributes;
 const x=new Vector3(),y=new Vector3(),z=new Vector3(),hit=new Vector3();
 for(const [u,v] of [[-.034,.117],[.034,.117],[0,.044]])for(const yaw of [-.35,0,.35]){
  const ray=new Ray(new Vector3(u,v,.086),new Vector3(yaw,.085,1).normalize());
  for(let i=0;i<p.count;i+=3){
   x.fromBufferAttribute(p,i);y.fromBufferAttribute(p,i+1);z.fromBufferAttribute(p,i+2);
   if(ray.intersectTriangle(x,y,z,false,hit))assert.fail(job+' obscures the face at '+hit.toArray());
  }
 }
}

test('Nine new trades have distinct cuts, clear faces and one crown batch apiece',()=>{
 const a=soldier('mara',{}),faces=fixtures(a),original=faces.map(m=>m.geometry);
 const heads=new Set(),mantles=new Set(),bodices=new Set();
 let disposed=0;
 for(const [i,job] of trades.entries()){
  wearJob(a,{},job);
  assert.equal(disposed,i,'discard each previous headdress');
  assert.equal(a.neck.children.length,2);
  const hat=a.neck.children[1];
  hat.geometry.addEventListener('dispose',()=>disposed++);
  assert.ok(hat.scale.equals(faces[0].scale));
  clearFace(hat,job);
  fixtures(a).forEach((m,k)=>assert.ok(m===faces[k]&&m.geometry===original[k],job));
  for(const [set,m] of [[heads,hat],[bodices,mesh(a.torso)],[mantles,a.cape]]){
   m.geometry.computeBoundingBox();
   const {min,max}=m.geometry.boundingBox;
   set.add([...min.toArray(),...max.toArray()].map(n=>n.toFixed(3)).join());
  }
  let count=0,triangles=0;
  a.root.traverse(m=>{
   if(!m.isMesh)return;
   count++;triangles+=m.geometry.attributes.position.count/3;
  });
  assert.ok(count<=22&&triangles<40000,job+' exceeds the base armour budget');
  for(const m of [...shells(a),hat]){
   const {position,normal}=m.geometry.attributes;
   assert.ok(position.array.every(Number.isFinite)&&normal.array.every(Number.isFinite),job);
  }
 }
 for(const set of [heads,bodices,mantles])assert.equal(set.size,trades.length);
});

test('The capital can recut the Hour Regent, change jobs and restore Warden without changing the kit',()=>{
 const a=soldier('mara',{});
 wearGear(a,{},{weapon:'quill',shield:'mirror'});
 const original=shells(a).map(m=>({positions:m.geometry.attributes.position.array,scale:m.scale.clone()}));
 const gear=fixtures(a).map(m=>m.geometry);
 for(const job of ['regent','stargazer','saint','regent','ranger','warden']){
  dress(a,{},{job});
  assert.equal(a.neck.children.length,job==='warden'?1:2);
  assert.equal(Boolean(a.root.getObjectByName('The seven strokes · crown of the hour')),job==='regent');
  fixtures(a).forEach((m,i)=>assert.ok(m.geometry===gear[i],job));
 }
 shells(a).forEach((m,i)=>{
  assert.ok(m.scale.equals(original[i].scale));
  assert.deepEqual(m.geometry.attributes.position.array,original[i].positions);
 });
});

function lowest(m){
 const p=m.geometry.attributes.position.array,w=m.matrixWorld.elements;
 let min=Infinity;
 for(let i=0;i<p.length;i+=3)min=Math.min(min,w[1]*p[i]+w[5]*p[i+1]+w[9]*p[i+2]+w[13]);
 return min;
}
test('Duelist ribbons land without lifting the head and recover exactly on rewind',()=>{
 const a=wearJob(soldier('mara',{}),{},'duelist');
 const hat=a.neck.children[1],cut=hat.geometry.attributes.position.array.slice();
 for(const t of [.78,.82,.86,.88,.9,.95,1]){
  animate(a,1.5,{kind:'defeat',actor:'mara'},t);
  a.root.updateMatrixWorld(true);
  assert.ok(lowest(hat)>0);
 }
 animate(a,2);
 assert.deepEqual(hat.geometry.attributes.position.array,cut);
 wearJob(a,{},'warden');
 assert.ok(!a.bunTies);
});
test('Reduced motion resamples a fitting exactly once and the new garments clear a fall',()=>{
 const a=soldier('mara',{}),tips=new Set();
 for(const job of trades){
  wearJob(a,{},job);
  a.fitting={job,weapon:'sword',shield:'sun'};
  animate(a,0,null,1,{reduce:true});
  a.root.updateMatrixWorld(true);
  const tip=a.sword.localToWorld(new Vector3(0,.844,0));
  assert.ok(tip.y>.015,job);
  tips.add(tip.toArray().map(v=>v.toFixed(2)).join());
  const cloth=a.cape.geometry.attributes.position,frame=cloth.version;
  assert.ok(frame>0);
  animate(a,1,null,1,{reduce:true});
  assert.equal(cloth.version,frame);
 }
 assert.equal(tips.size,trades.length);
 a.fitting=null;
 for(const job of trades){
  wearJob(a,{},job);
  for(const t of [.2,.46,.8,.88,1]){
   animate(a,1.5,{kind:'defeat',actor:'mara',hits:[]},t);
   a.root.updateMatrixWorld(true);
   for(const m of [a.neck.children[1],mesh(a.torso),mesh(a.rig),a.cape,...a.tails]){
    assert.ok(lowest(m)>-.001,job+' clips the ground at '+t);
   }
  }
 }
});
