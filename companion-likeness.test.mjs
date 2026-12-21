import test from 'node:test';
import assert from 'node:assert/strict';
import {DoubleSide,Mesh,MeshBasicMaterial,Raycaster,ShaderMaterial,Texture,
 TextureLoader,Vector3} from './dist/shrine/vendor/three.module.min.js';
import {ENEMY} from './dist/shrine/forge.mjs';
import {facePaint} from './dist/shrine/companion-faces.mjs';
import {finalPortrait} from './dist/shrine/painted-head.mjs';
import {createCompanion} from './dist/v2/recruits.mjs';
import {regalia} from './dist/v3/glassfen/regalia.mjs';

const widths={archer:1.04,mage:.98,guard:1.15,healer:1.025,smith:1.174,scout:1.037};
test('Both pupils and the mouth stay visible through the dressed fringe and whiskers',()=>{
 const material=new MeshBasicMaterial({side:DoubleSide}),art={paint:material};
 const flares={};
 for(const [id,width] of Object.entries(widths)){
  const actor=createCompanion(id,art);
  regalia(art,{[id]:actor});
  // The comb and cockade share the head's local scale and pivot.
  const pieces=actor.neck.children.filter(o=>o.isMesh).map(o=>new Mesh(o.geometry,material));
  const mesh=pieces[0];
  const {surface}=mesh.geometry.attributes;
  function sight(x,y,z,turn=0){
   const direction=new Vector3(Math.sin(turn),.06,Math.cos(turn)).normalize();
   const origin=new Vector3(x,y,z).addScaledVector(direction,.4);
   const [hit]=new Raycaster(origin,direction.negate()).intersectObjects(pieces);
   assert.ok(hit,id+' missing face');
   assert.ok(hit.object===mesh,id+' hidden by an ornament');
   assert.equal(surface.getX(hit.faceIndex*3),ENEMY,id+' covered at '+[x,y,turn]);
   return hit.point;
  }
  for(const side of [-1,1]){
   for(const turn of [-.59,0,.59]){
    const eye=sight(.034*width*side,.114,.082,turn);
    const lip=sight(.009*side,.044,.092,turn);
    assert.ok(Math.abs(eye.z-.082)<.003,id+' exposed socket');
    assert.ok(Math.abs(lip.z-.092)<.003,id+' exposed mouth');
   }
  }
  const tip=sight(0,.08,.12).z;
  assert.ok(tip>.116&&tip<.124,id+' rounded tip');
  flares[id]=sight(.018*width,.075,.102).z;
 }
 assert.ok(flares.smith>flares.archer+.004,'Borin’s broad nose');
 assert.ok(flares.guard>flares.scout+.003,'Tovin’s broad nose');
 material.dispose();
});

function canvas(t){
 const {document,Path2D}=globalThis;
 t.after(()=>{
  if(document)globalThis.document=document;else delete globalThis.document;
  if(Path2D)globalThis.Path2D=Path2D;else delete globalThis.Path2D;
 });
 globalThis.Path2D=class{};
 globalThis.document={createElement(){
  const card={};
  const ctx=new Proxy({
   setTransform(...args){card.transform=args},
   createRadialGradient(){return {addColorStop(){}}}
  },{get:(obj,key)=>obj[key]??(()=>{})});
  card.getContext=()=>ctx;
  return card;
 }};
 return new ShaderMaterial({uniforms:{faceMap:{value:{anisotropy:8}}}});
}

test('The six fallback drawings line up with their paired HD plates and share three textures',async t=>{
 const paint=canvas(t);
 const loader=t.mock.method(TextureLoader.prototype,'loadAsync',async url=>{
  const map=new Texture();map.name=new URL(url).pathname.split('/').pop();return map;
 });
 const maps=new Set();
 for(const [id,width] of Object.entries(widths)){
  const face=facePaint(id,paint);
  const {enemyMap,visageBox,visageRows}=face.uniforms;
  const fallback=enemyMap.value;
  assert.deepEqual(fallback.image.transform,[2*width,0,0,-2,256,512]);
  let drops=0;
  fallback.addEventListener('dispose',()=>drops++);
  assert.ok(await face.userData.ready);
  const box=visageBox.value;
  assert.equal(box.w,1);
  assert.equal(face.uniforms.wearsBeard.value,id==='smith'||id==='guard');
  assert.ok(Math.abs(.034*width/.256*box.z-box.y)<1e-6,id+' pupil spacing');
  const [eyes,nose,lip,chin]=visageRows.value.toArray();
  assert.ok(eyes<nose&&nose<lip&&lip<chin);
  assert.equal(enemyMap.value.anisotropy,8);
  const half=enemyMap.value.name.slice('visages-'.length,-'.webp'.length).split('-')[box.x];
  assert.equal(half,id);
  maps.add(enemyMap.value);
  face.dispose();
  assert.equal(drops,1);
 }
 assert.equal(loader.mock.callCount(),3);
 assert.equal(maps.size,3);
});

test('Ivo and Sela share a bounded wait and both accept their late plate',async t=>{
 const paint=canvas(t);
 t.mock.timers.enable({apis:['setTimeout']});
 let load;
 t.mock.method(TextureLoader.prototype,'loadAsync',()=>new Promise(resolve=>{load=resolve}));
 const pair=['archer','mage'].map(id=>facePaint(id,paint));
 const waits=pair.map(m=>m.userData.ready);
 t.mock.timers.tick(1801);
 assert.deepEqual(await Promise.all(waits),[false,false]);
 const plate=new Texture();
 load(plate);
 assert.deepEqual(await Promise.all(waits.map(finalPortrait)),[true,true]);
 for(const face of pair){
  assert.equal(face.uniforms.enemyMap.value,plate);
  assert.equal(face.uniforms.visageBox.value.w,1);
  face.dispose();
 }
});

test('An unavailable portrait leaves its registered canvas alive until the actor is released',async t=>{
 const paint=canvas(t);
 t.mock.method(TextureLoader.prototype,'loadAsync',async()=>{throw Error('missing plate')});
 const face=facePaint('smith',paint);
 const slot=face.uniforms.enemyMap,base=slot.value;
 let drops=0;
 base.addEventListener('dispose',()=>drops++);
 assert.equal(await face.userData.ready,false);
 assert.equal(slot.value,base);
 assert.equal(drops,0);
 face.dispose();
 assert.equal(drops,1);
});
