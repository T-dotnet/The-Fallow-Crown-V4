import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from './dist/shrine/vendor/three.module.min.js';
import {Forge,STONE,METAL,CLOTH,GLAZE,ivory} from './dist/shrine/forge.mjs';
import {markFacings} from './dist/shrine/icon-work.mjs';
import {visage} from './dist/shrine/foreshore-granary-visage.mjs';
import {rasterSize,surfaceDetail} from './dist/shrine/resolution.mjs';
import {packPaintedMeshes} from './dist/shrine/mesh-storage.mjs';

const paint=new T.ShaderMaterial();
function panel(tag=CLOTH){
 const f=new Forge();
 f.quad([0,0,0],[6,0,0],[6,1.5,0],[0,1.5,0],ivory,tag);
 return f.bake(null,paint);
}

test('Forge surface tags and blank UVs keep exact float inputs, shared geometry and picking',()=>{
 const mesh=panel(),g=mesh.geometry,root=new T.Group();
 root.add(mesh,mesh.clone());
 const {position,normal,pigment,surface,uv}=g.attributes;
 surface.name='material tag';
 surface.array.set([0,1,4,128,254,255]);
 g.setIndex([0,1,2,3,4,5]);
 const {index,boundingSphere}=g;
 const ray=new T.Raycaster(new T.Vector3(1,.75,2),new T.Vector3(0,0,-1));
 const pick=()=>ray.intersectObject(mesh).map(h=>[h.point,h.uv,h.normal,h.faceIndex]);
 const before=pick();
 assert.equal(before.length,1);
 packPaintedMeshes(root,paint,true);
 for(const [key,original] of Object.entries({surface,uv})){
  const packed=g.attributes[key];
  assert.ok(packed.array instanceof Uint8Array);
  assert.equal(packed.array.byteLength,original.array.byteLength/4);
  assert.equal(packed.itemSize,original.itemSize);
  assert.equal(packed.count,original.count);
  assert.equal(packed.name,original.name);
  assert.equal(packed.gpuType,T.FloatType);
  assert.equal(packed.normalized,false);
  assert.deepEqual(Float32Array.from(packed.array),original.array);
  assert.equal(root.children[1].geometry.attributes[key],packed);
  packPaintedMeshes(root,paint,true);
  assert.equal(g.attributes[key],packed);
 }
 for(const [key,attr] of Object.entries({position,normal,pigment}))assert.equal(g.attributes[key],attr);
 assert.equal(g.index,index);
 assert.equal(g.boundingSphere,boundingSphere);
 assert.deepEqual(pick(),before);
});

test('A low-detail desktop can engrave its original blank UVs after resizing or choosing High',()=>{
 for(const mode of ['auto','low','balanced']){
  assert.ok(surfaceDetail(rasterSize(640,480,{mode}))<=.58);
  for(const tag of [STONE,METAL,GLAZE]){
   const early=panel(tag),late=panel(tag),uv=late.geometry.attributes.uv;
   markFacings(early,paint);
   packPaintedMeshes(early,paint,true);
   packPaintedMeshes(late,paint,false);
   assert.ok(late.geometry.attributes.surface.array instanceof Uint8Array);
   assert.equal(late.geometry.attributes.uv,uv);
   assert.ok(surfaceDetail(rasterSize(1920,1080,{mode:mode==='auto'?mode:'high'}))>.58);
   markFacings(late,paint);
   assert.ok(uv.version>0&&uv.getX(0)>255&&!Number.isInteger(uv.getX(0)));
   assert.deepEqual(uv.array,early.geometry.attributes.uv.array);
  }
 }
});

test('Coarse displays can finalize their blank UVs across every quality setting',()=>{
 for(const mode of ['auto','balanced','low','high'])for(const ratio of [1,2,3]){
  for(const [w,h] of [[360,800],[1024,1366],[2560,1440]])for(const scale of [.68,1]){
   const setting=rasterSize(w,h,{ratio,mode,scale,coarse:true});
   assert.ok(surfaceDetail(setting,true)<=.58);
  }
 }
 const mesh=panel(METAL);
 packPaintedMeshes(mesh,paint,true);
 assert.ok(mesh.geometry.attributes.uv.array instanceof Uint8Array);
});

test('One non-byte tag or nonblank UV preserves its whole stream independently',()=>{
 for(const key of ['surface','uv']){
  const exceptions=key==='surface'?[-1,256,2.25]:[1,-64.9375,.001,388.0625];
  for(const value of [...exceptions,NaN,Infinity,-Infinity,-0]){
   const mesh=panel(),attrs=mesh.geometry.attributes,attr=attrs[key];
   attr.array[attr.array.length-1]=value;
   packPaintedMeshes(mesh,paint,true);
   assert.equal(attrs[key],attr);
   assert.ok(attrs[key==='surface'?'uv':'surface'].array instanceof Uint8Array);
  }
 }
});

test('Dynamic, interleaved, instanced and special upload attributes stay attached',()=>{
 for(const [key,size] of [['surface',1],['uv',2]]){
  const data=new Float32Array(size*6);
  const attribute=()=>new T.Float32BufferAttribute(data,size);
  const dirty=attribute(),queued=attribute(),integer=attribute();
  dirty.needsUpdate=true;
  queued.addUpdateRange(1,2);
  integer.gpuType=T.IntType;
  for(const attr of [
   dirty,queued,integer,attribute().onUpload(()=>{}),
   attribute().setUsage(T.DynamicDrawUsage),attribute().setUsage(T.StreamDrawUsage),
   new T.InterleavedBufferAttribute(new T.InterleavedBuffer(data,size),size,0),
   new T.InstancedBufferAttribute(data,size,false,3),
   new T.Float32BufferAttribute(data,size,true),new T.Float32BufferAttribute(data,3),
   new T.Uint16BufferAttribute(data,size)
  ]){
   const mesh=panel();
   mesh.geometry.setAttribute(key,attr);
   packPaintedMeshes(mesh,paint,true);
   assert.equal(mesh.geometry.attributes[key],attr);
  }
 }
 const other=panel(),unpainted=panel(),points=new T.Points(panel().geometry,paint);
 other.material=paint.clone();
 unpainted.geometry.deleteAttribute('surface');
 for(const obj of [other,unpainted,points]){
  const {uv,surface}=obj.geometry.attributes;
  packPaintedMeshes(obj,paint,true);
  assert.equal(obj.geometry.attributes.uv,uv);
  assert.equal(obj.geometry.attributes.surface,surface);
 }
});

test('Dask can still speak, blink and rewind his animated portrait after actor packing',()=>{
 const root=new T.Group(),pose=visage({paint},root),g=root.children[0].geometry;
 const {position,uv}=g.attributes;
 packPaintedMeshes(root,paint,true);
 assert.ok(g.attributes.surface.array instanceof Uint8Array);
 assert.ok(g.attributes.position===position&&g.attributes.uv===uv);
 pose(1,0,0);
 const rest=position.array.slice(),idle=uv.array.slice();
 pose(1,.5,0);
 assert.ok(position.version>0&&position.array.some((x,i)=>x!==rest[i]));
 assert.equal(uv.getY(0),Math.fround(2/3));
 pose(4,0,0);
 assert.equal(uv.getY(0),Math.fround(1/3));
 pose(1,0,0);
 assert.deepEqual(position.array,rest);
 assert.deepEqual(uv.array,idle);
});
