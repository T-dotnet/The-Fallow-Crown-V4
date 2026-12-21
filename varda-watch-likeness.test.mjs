import test from 'node:test';
import assert from 'node:assert/strict';
import {DoubleSide,Group,Mesh,MeshBasicMaterial,Raycaster,ShaderMaterial,TextureLoader,Vector3} from './dist/shrine/vendor/three.module.min.js';
import {Forge,METAL,SKIN} from './dist/shrine/forge.mjs';
import {paintSource} from './dist/shrine/lacquer.mjs';
import {recruit} from './dist/varda/cast.mjs';
import {features,portraitMaterial} from './dist/varda/cast-portrait.mjs';

function depth(id,width){
 const m=new Forge();
 features(m,id);
 const mesh=new Mesh(m.geometry(),new MeshBasicMaterial({side:DoubleSide}));
 const ray=new Raycaster(),forward=new Vector3(0,0,-1);
 return (x,y)=>{
  ray.set(new Vector3(x*width*.001,y*.001,.2),forward);
  const hit=ray.intersectObject(mesh,false)[0];
  assert.ok(hit,id+' missing facial surface');
  return hit.point.z*1000;
 };
}

test('Lida and Marko have rounded nasal tips, distinct chins and a short moustache following the lip',()=>{
 const lida=depth('torch',.94),marko=depth('marshal',1.078);
 for(const z of [lida,marko]){
  for(const side of [-1,1]){
   assert.ok(z(0,79)>z(6*side,79)+1,'tip splits into two peaks');
   assert.ok(z(14*side,76)>z(14*side,74)+2,'nostril lost its wing');
  }
  assert.ok(Math.abs(z(0,81)-z(0,79))<1,'sharp tip');
 }
 assert.ok(marko(0,18)>lida(0,18)+2,'chin silhouette');
 assert.ok(marko(18,58)>lida(18,58)+3,'whiskers do not stand off the lip');
 assert.ok(Math.abs(marko(10,56)-marko(0,56))<2,'moustache protrudes in profile');
});

test('Each stud pierces Lida’s earlobe and the throat lighting is continuous on both recruits',()=>{
 const first=joint=>joint.children.find(o=>o.isMesh);
 for(const id of ['torch','marshal']){
  const actor=recruit(id,{actors:new Group(),paint:{}});
  const {position:p,normal:n,surface:s}=first(actor.torso).geometry.attributes;
  const throat=new Map();
  for(let i=0;i<p.count;i++){
   if(s.getX(i)!==SKIN||p.getY(i)<actor.neck.position.y-.09)continue;
   const key=[p.getX(i),p.getY(i),p.getZ(i)].join(',');
   const normal=[n.getX(i),n.getY(i),n.getZ(i)];
   assert.ok(Math.abs(Math.hypot(...normal)-1)<1e-6);
   if(throat.has(key))assert.deepEqual(normal,throat.get(key));
   throat.set(key,normal);
  }
  assert.ok(throat.size>100);
  if(id!=='torch')continue;
  const head=new Mesh(first(actor.neck).geometry,new MeshBasicMaterial({side:DoubleSide}));
  const tags=head.geometry.attributes.surface;
  for(const side of [-1,1]){
   const ray=new Raycaster(new Vector3(.2*side,.072,.009),new Vector3(-side,0,0));
   const hits=ray.intersectObject(head,false).slice(0,3);
   // The lobe surface must lie between the front and the back of the stud.
   assert.deepEqual(hits.map(h=>tags.getX(h.face.a)),[METAL,SKIN,METAL]);
   assert.ok(hits[2].distance-hits[1].distance>.001);
  }
 }
});

test('The loading portrait retains Marko’s whiskers and registers the HD nose above the nostrils',async t=>{
 const paths=[];
 const ctx=new Proxy({
  createRadialGradient:()=>({addColorStop(){}}),
  stroke:p=>paths.push(p.path)
 },{get:(obj,key)=>obj[key]??(()=>{})});
 for(const [key,value] of Object.entries({
  document:{createElement:()=>({getContext:()=>ctx})},
  Path2D:class{constructor(path){this.path=path}}
 })){
  const previous=Object.getOwnPropertyDescriptor(globalThis,key);
  t.after(()=>previous?Object.defineProperty(globalThis,key,previous):delete globalThis[key]);
  Object.defineProperty(globalThis,key,{value,configurable:true});
 }
 t.mock.method(TextureLoader.prototype,'loadAsync',async()=>{throw new Error('offline')});
 const stage=new ShaderMaterial({fragmentShader:paintSource(),uniforms:{detailTier:{value:.57}}});
 for(const [id,nostril] of [['torch',536],['marshal',521]]){
  paths.length=0;
  const head=portraitMaterial(stage,id),u=head.uniforms;
  assert.equal(await head.userData.ready,false);
  assert.ok(u.enemyMap.value&&u.tempera.value===0);
  // Count curved strokes rooted between the lip and the base of the nose.
  const whiskers=paths.filter(p=>/^M-?[\d.]+ 6[0-7][\d.]*q/.test(p));
  assert.equal(whiskers.length>50,id==='marshal');
  const {y:tip,z:lip}=u.faceRows.value,{y:h,z:seam}=u.faceModel.value;
  const sample=tip+(lip-tip)*(h-74)/(h-seam);
  assert.ok(Math.abs(sample-nostril)<3,id+' nose paint drifted from its wing');
  head.dispose();
 }
 assert.equal(stage.uniforms.faceRows,undefined);
 // The V4 watercolours have different landmarks from the V3 studies.
 // Exercise the whole portrait material, including its final glaze.
 stage.uniforms.pigments={value:null};
 for(const [id,rows] of [['torch',[343,480,605,826]],['marshal',[337,518,626,830]]]){
  const head=portraitMaterial(stage,id);
  await head.userData.ready;
  assert.deepEqual(head.uniforms.faceRows.value.toArray(),rows);
  assert.ok(head.uniforms.watchIris);
  assert.match(head.fragmentShader,/c\+=watchIris/);
  head.dispose();
 }
});
