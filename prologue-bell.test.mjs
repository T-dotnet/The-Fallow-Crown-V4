import {test,after} from 'node:test';
import assert from 'node:assert/strict';
import * as T from './dist/shrine/vendor/three.module.min.js';
import {bell} from './dist/prologue/bell.mjs';
import {arm,ball,hinge,limit} from './dist/prologue/bell-brass.mjs';
import {knot} from './dist/prologue/bell-tower.mjs';
import {cues,leaves} from './dist/prologue/cues.mjs';

const [hands,iron,silence]=cues.filter(c=>c.leaf==='flood').slice(-3);
const end=leaves.find(c=>c.id==='flood').end;
const {scene,camera,tick,dispose}=bell();
const item=name=>scene.getObjectByName(name);
const shell=item('The flood bell'),hammer=item('Clapper'),yoke=item('Oak headstock');
const rope=item('Mara’s wet hawser'),spray=item('Rain shaken loose'),rain=item('Driving rain');
const {position:cord}=rope.geometry.attributes;
const close=(a,b,tolerance=.000001)=>assert.ok(Math.abs(a-b)<tolerance,a+' ≠ '+b);
const v=()=>new T.Vector3();
const uniforms=rain.material.uniforms;
const center=()=>v().set(0,-arm,0).applyMatrix4(hammer.matrixWorld);
const frame=()=>[camera.matrixWorld.toArray(),camera.projectionMatrix.toArray(),
 ...[hammer,yoke,shell].map(p=>p.matrixWorld.toArray()),cord.array.slice(),
 uniforms.time.value,uniforms.since.value,uniforms.strike.value.toArray(),spray.visible,rain.visible];

test('The flood bell is a hollow chased instrument in a bounded real-time scene',()=>{
 assert.match(hands.line,/bell rope/);
 let triangles=0,batches=0;
 scene.traverse(o=>{
  if(!o.geometry)return;
  batches++;
  const g=o.geometry;
  for(const a of Object.values(g.attributes))assert.ok(a.array.every(Number.isFinite),o.name);
  if(g.index)assert.ok(g.index.array.every(i=>i<g.attributes.position.count));
  if(!o.isPoints)triangles+=(g.index?.count??g.attributes.position.count)/3;
  const n=g.attributes.normal;
  if(n)for(let i=0;i<n.count;i++)close(v().fromBufferAttribute(n,i).length(),1,.00001);
 });
 assert.ok(batches<=10&&triangles<48000);
 assert.strictEqual(shell.parent,yoke);assert.strictEqual(hammer.parent,yoke);
 close(hammer.position.y,-hinge);
 tick(iron.start,1);
 // Look down through the mouth to the dome. A lid over the rim would
 // return a ray length of under one metre and conceal the clapper.
 const ray=new T.Raycaster(v().set(0,-3.5,.318).applyMatrix4(shell.matrixWorld),v().set(0,1,0).transformDirection(shell.matrixWorld));
 assert.ok(ray.intersectObject(shell,false)[0].distance>2.4);
});
test('Clapper rebounds at the actual sound bow, and the rain releases at each strike',()=>{
 const strikes=[];
 let then=1;
 for(let i=0;i<=Math.floor((end-hands.start)*300);i+=2){
  tick(hands.start+i/300,16/9);
  const angle=hammer.rotation.z,since=uniforms.since.value;
  assert.ok(Math.abs(angle)<=limit+1e-7);
  if(since<then){
   assert.ok(spray.visible);assert.ok(since<.007);
   const side=Math.sign(angle);
   close(angle,side*limit,.008);
   // The contact normal of the real triangle face points up 1 in 2.
   const d=v().set(side,.5,0).normalize().transformDirection(shell.matrixWorld);
   const hit=new T.Raycaster(center(),d).intersectObject(shell,false)[0];
   close(hit.distance,ball,.012);
   const splash=uniforms.strike.value.clone().applyMatrix4(shell.matrixWorld.clone().invert());
   close(splash.y,-2.737,.007);close(splash.x,1.516*side,.009);
   strikes.push([side,hands.start+i/300]);
  }
  then=since;
 }
 assert.ok(strikes.length>=6);
 for(let i=1;i<strikes.length;i++)assert.equal(strikes[i][0],-strikes[i-1][0]);
 assert.ok(strikes.at(-1)[1]>silence.start+1&&strikes.at(-1)[1]<silence.start+silence.voice+.18);
 assert.ok(uniforms.shutter.value<.07&&spray.visible);
});
test('The braided rope stays tied to the turning headstock throughout the pull',()=>{
 const p=v(),q=v(),r=v(),inv=new T.Matrix4();
 for(let i=0;i<40;i++){
  tick(hands.start+i*.304,.465);
  inv.copy(shell.matrixWorld).invert();
  const first=v().fromArray(knot).applyMatrix4(yoke.matrixWorld);
  p.set(0,0,0);
  for(let j=0;j<21;j++)p.add(q.fromBufferAttribute(cord,j));
  close(p.multiplyScalar(1/21).distanceTo(first),0);
  let length=0;
  for(let j=21;j<cord.count;j+=21){
   q.set(0,0,0);
   for(let k=0;k<21;k++)q.add(r.fromBufferAttribute(cord,j+k));
   q.multiplyScalar(1/21);length+=p.distanceTo(q);p.copy(q);
   // In local coordinates, allow for the .064 m cord and the raised
   // fillets on the flared skirt even on the largest rightward stroke.
   r.copy(q).applyMatrix4(inv);
   if(r.y> -2.84&&r.y< -1.85)assert.ok(Math.hypot(r.x,r.z)>1.61);
  }
  close(length,10.5,.0001);
 }
});
test('Opening holds the gilded face and working rope together, including narrow phones',()=>{
 for(const aspect of [.409,.562,.921,1.26,1.778,2.27]){
  for(const t of [0,.45,.91,1.13]){
   tick(hands.start+t,aspect);
   const face=v().set(0,-1.633,1.111).applyMatrix4(shell.matrixWorld).project(camera);
   const tie=v().fromBufferAttribute(cord,21*24).project(camera);
   assert.ok(face.x>-.84&&face.x<-.04&&Math.abs(face.y)<.49);
   assert.ok(tie.x<.91&&tie.x>face.x+.41);
  }
 }
});
test('The iron and final strikes have a clear sightline above portrait and landscape captions',()=>{
 const ray=new T.Raycaster();
 for(const a of [.409,.561,1,1.778,2.27]){
  for(const t of [iron.start+.29,iron.start+1.624,silence.start+1.556,end-.01]){
   tick(t,a);
   const p=center().project(camera);
   assert.ok(Math.abs(p.x)<.73&&p.y>-.473&&p.y<.579,[a,t,p.toArray()]);
   ray.setFromCamera(p,camera);
   rope.geometry.computeBoundingSphere();
   assert.equal(ray.intersectObjects([hammer,shell,rope],false)[0]?.object.name,'Clapper');
  }
 }
});
test('Voice-clock seeks and reduced motion are reversible, including the rope and water',()=>{
 for(const [t,a] of [[104.93,.471],[108,1],[iron.start+1.634,1.74],[silence.start+1.7,.514],[end,2.27]]){
  tick(t,a);const f=frame();
  tick(end,1,true);tick(hands.start,.465);tick(t,a);assert.deepEqual(frame(),f);
 }
 tick(hands.start,.481,true);const still=frame();
 assert.ok(!rain.visible&&!spray.visible);
 tick(end,.481,true);assert.deepEqual(frame(),still);
 tick(end,1);const last=frame();tick(end+2,1);assert.deepEqual(frame(),last);
});
after(()=>{
 const assets=new Set();
 scene.traverse(o=>{if(o.geometry){assets.add(o.geometry);assets.add(o.material)}});
 let count=0;
 for(const item of assets)item.addEventListener('dispose',()=>count++);
 dispose();dispose();
 assert.equal(count,assets.size);assert.equal(scene.children.length,0);
});
