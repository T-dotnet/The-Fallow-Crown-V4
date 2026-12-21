import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,MeshBasicMaterial,DoubleSide,Vector3,Raycaster,ShaderMaterial} from './dist/shrine/vendor/three.module.min.js';
import {ENEMY,SKIN} from './dist/shrine/forge.mjs';
import {enemy as patrol} from './dist/v2/glassfen/foes.mjs';
import {vigil} from './dist/v3/glassfen/vigil.mjs';
import {dressPatrol} from './dist/shrine/road-foes.mjs';
import {enemy as choir} from './dist/v2/foes.mjs';
import {choirPaint} from './dist/v2/foes-faces.mjs';

const art=()=>({actors:new Group(),paint:new MeshBasicMaterial({side:DoubleSide})});
const pupils={
 mire:[.0368,.1024,.11635],extra:[.033,.115,.080],
 knight:[.063,.176,.187],cantor:[.063,.218,.189]
};

function lit(mesh){
 if(!mesh.isMesh)return;
 const n=mesh.geometry.attributes.normal;
 for(let i=0;i<n.count;i++){
  const length=n.getX(i)**2+n.getY(i)**2+n.getZ(i)**2;
  if(!(Math.abs(1-length)<1e-4))assert.fail(mesh.name+' has a broken normal at '+i);
 }
}

// Query the whole head joint, including separately attached crowns,
// earrings and veils. A weapon may cross the face during the attack.
function eyes(actor,id,company){
 actor.tick(.7,false,{action:'attack',kind:id==='extra'||id==='cantor'?'volley':'cleave',progress:.21});
 actor.root.updateMatrixWorld(true);
 const joint=actor.neck||actor.head,head=joint.children.find(o=>o.isMesh);
 joint.traverse(lit);
 const [x,y,z]=pupils[id],ray=new Raycaster();
 for(const side of [-1,1])for(const [yaw,pitch] of [[0,0],[.6,-.15],[.8,.35],[1.2,.15],[1.2,.45]]){
  const pupil=new Vector3(side*x,y,z);
  const out=new Vector3(side*Math.sin(yaw),Math.tan(pitch),Math.cos(yaw)).transformDirection(head.matrixWorld);
  const origin=head.localToWorld(pupil.clone()).addScaledVector(out,.5);
  ray.set(origin,out.negate());
  const [hit]=ray.intersectObject(joint);
  const name=[company,id,side,yaw,pitch].join(' ');
  assert.ok(hit?.object===head,name+' clipped by '+hit?.object.name);
  const point=head.worldToLocal(hit.point);
  assert.ok(point.distanceTo(pupil)<.004,name+' hidden by headgear');
  assert.equal(head.geometry.attributes.surface.getX(hit.face.a),id==='mire'?SKIN:ENEMY,name);
  if(id==='knight'||id==='cantor'){
   assert.ok(Math.abs(hit.uv.x-(.5+point.x/.384))<1e-5,name);
   assert.ok(Math.abs(hit.uv.y-(.5+(point.y-y)/.144))<1e-5,name);
  }
 }
}

test('Patrol masks, temple pins and veils leave the near eye visible in the moving rig',()=>{
 for(const id of ['glassfen','gate','scales','furrow','honey']){
  const scene=art();
  const units=Object.fromEntries(['extra','mire','thorn'].map(k=>[k,patrol(scene,k)]));
  if(id==='glassfen')vigil(scene,units);
  else dressPatrol(scene,units,{id});
  // Include the winter hook in front of the visor during the windup.
  units.mire.sword.traverse(lit);
  for(const key of ['mire','extra'])eyes(units[key],key,id);
 }
});

test('The Choir masks expose the eyes on the registered portrait strip from both sides',()=>{
 const scene=art();
 for(const id of ['knight','cantor'])eyes(choir(scene,id),id,'choir');
});

test('The two Cantors share one short canvas per scene, including after a desktop resize',t=>{
 const {document,Path2D}=globalThis;
 t.after(()=>{
  if(document===undefined)delete globalThis.document;else globalThis.document=document;
  if(Path2D===undefined)delete globalThis.Path2D;else globalThis.Path2D=Path2D;
 });
 globalThis.Path2D=class{};
 globalThis.document={createElement:()=>({getContext:()=>new Proxy({
  createRadialGradient(){return {addColorStop(){}}}
 },{get:(g,k)=>g[k]??(()=>{})})})};
 const paint=new ShaderMaterial({uniforms:{detailTier:{value:.57}}});
 const mask=choirPaint(paint,true),slot=mask.uniforms.enemyMap;
 const size=()=>[slot.value.image.width,slot.value.image.height];
 assert.equal(choirPaint(paint,true),mask);
 assert.notEqual(choirPaint(paint,false),mask);
 assert.deepEqual(size(),[512,192]);
 paint.uniforms.detailTier.value=1;
 mask.onBeforeRender();
 assert.deepEqual(size(),[1024,384]);
 assert.equal(choirPaint(paint,true),mask);
 mask.dispose();
 assert.notEqual(choirPaint(paint,true),mask);
});
