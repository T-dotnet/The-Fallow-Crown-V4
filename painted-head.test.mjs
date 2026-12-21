import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {TextureLoader,Texture,ShaderMaterial} from './dist/shrine/vendor/three.module.min.js';
import {portraitInk} from './dist/shrine/portrait-ink.mjs';
import {paintResident,paintSentry,paintDask,paintVeyra,paintPetar,finalPortrait} from './dist/shrine/painted-head.mjs';

function setup(t,level=0){
 const previous=globalThis.document;
 t.after(()=>{if(previous)globalThis.document=previous;else delete globalThis.document});
 globalThis.document={createElement:()=>({getContext:()=>({setTransform(){}})})};
 const paint=new ShaderMaterial({uniforms:{faceMap:{value:{anisotropy:8}},detailTier:{value:level}},
  fragmentShader:'varying vec3 restPoint;void main(){vec3 result=texture2D(enemyMap,st).rgb;}'});
 const loads=[];
 t.mock.method(TextureLoader.prototype,'loadAsync',url=>new Promise((resolve,reject)=>loads.push({url,resolve,reject})));
 const make=(id='torch')=>{
  const local=portraitInk(paint,id,()=>{});
  if(id==='dask')return paintDask(local,paint);
  if(id==='sentry')return paintSentry(local,paint);
  if(id==='petar')return paintPetar(local,paint);
  if(id==='veyra')return paintVeyra(local,paint);
  return paintResident(local,paint,id);
 };
 return {make,paint,loads};
}

test('Painted heads load just their own full-size panel on a phone and agree with the carved landmarks',async t=>{
 const {make,paint,loads}=setup(t,.57);
 const names=['lida','marko','sera','sima','councillor','surveyor','sentry','petar','veyra','dask'];
 for(const [i,id] of ['torch','marshal','scribe','baker','council','surveyor','sentry','petar','veyra','dask'].entries()){
  const material=make(id),u=material.uniforms;
  assert.equal(loads.length,i+1);
  const file=new URL(loads[i].url);
  assert.equal(file.pathname.split('/').at(-1),'portrait-'+names[i]+'.webp');
  const panel=readFileSync(file);
  assert.equal(panel.toString('ascii',8,16),'WEBPVP8 ');
  assert.equal(panel.readUInt16LE(26)&0x3fff,887);
  assert.equal(panel.readUInt16LE(28)&0x3fff,887);
  const texture=new Texture(),fallback=u.enemyMap.value;
  loads[i].resolve(texture);
  assert.equal(await material.userData.ready,true);
  assert.equal(u.temperaMap.value,texture);
  assert.equal(u.tempera.value,1);
  assert.equal(texture.anisotropy,8);
  const {x:pupil,y:tip,z:lip,w:chin}=u.faceRows.value;
  assert.ok(0<pupil&&pupil<tip&&tip<lip&&lip<chin&&chin<887);
  const {x:eyeY,y:tipY,z:seamY}=u.faceModel.value;
  assert.ok(eyeY>tipY&&tipY>seamY&&seamY>0);
  assert.equal(u.facePanel.value.w,id==='dask'?3:1);
  assert.equal(u.enemyMap.value,id==='dask'?fallback:null);
  material.dispose();
 }
 assert.equal(paint.uniforms.temperaMap,undefined);
 assert.equal(paintSentry(paint,paint),paint);
 assert.equal(loads.length,10);
});

test('Two sentries share paint until both leave and resize cannot restore the old face',async t=>{
 const {make,paint,loads}=setup(t);
 const a=make('sentry'),b=make('sentry');
 assert.equal(loads.length,1);
 const map=new Texture();
 let releases=0,retired=0;
 map.addEventListener('dispose',()=>releases++);
 a.uniforms.enemyMap.value.addEventListener('dispose',()=>retired++);
 loads[0].resolve(map);
 assert.deepEqual(await Promise.all([a.userData.ready,b.userData.ready]),[true,true]);
 paint.uniforms.detailTier.value=1;
 a.onBeforeRender();b.onBeforeRender();
 assert.equal(a.uniforms.temperaMap.value,map);
 assert.equal(b.uniforms.temperaMap.value,map);
 assert.equal(a.uniforms.enemyMap.value,null);
 assert.equal(retired,1);
 a.dispose();a.dispose();
 assert.equal(releases,0);
 b.dispose();
 assert.equal(releases,1);
 assert.equal(retired,1);
});

test('A failed request retains the responsive drawing and the next fitting retries independently',async t=>{
 const {make,paint,loads}=setup(t);
 const old=make('marshal');
 loads[0].reject(Error('cancelled while travelling'));
 assert.equal(await old.userData.ready,false);
 paint.uniforms.detailTier.value=1;
 old.onBeforeRender();
 assert.equal(old.uniforms.enemyMap.value.image.width,1024);
 const next=make('marshal'),map=new Texture();
 assert.equal(loads.length,2);
 loads[1].resolve(map);
 assert.equal(await next.userData.ready,true);
 old.dispose();
 assert.equal(next.uniforms.temperaMap.value,map);
 next.dispose();
});

test('A wardrobe closed during loading never receives a late upload or invalidates another scene',async t=>{
 const {make,loads}=setup(t);
 const first=make('torch'),map=new Texture();
 let releases=0;
 map.addEventListener('dispose',()=>releases++);
 first.dispose();
 const second=make('torch');
 assert.equal(loads.length,2);
 loads[0].resolve(map);
 assert.equal(await first.userData.ready,false);
 assert.equal(releases,1);
 assert.equal(first.uniforms.temperaMap.value,null);
 loads[1].resolve(new Texture());
 assert.equal(await second.userData.ready,true);
 second.dispose();
});

test('A stalled connection lets combat start and redraws an idle fitting when paint arrives',async t=>{
 const {make,loads}=setup(t);
 t.mock.timers.enable({apis:['setTimeout']});
 const face=make('torch'),preview=face.userData.ready,full=finalPortrait(preview);
 t.mock.timers.tick(1801);
 assert.equal(await preview,false);
 assert.equal(face.uniforms.enemyMap.value.image.width,512);
 const texture=new Texture();
 loads[0].resolve(texture);
 assert.equal(await full,true);
 assert.equal(face.uniforms.temperaMap.value,texture);
 face.dispose();
});

test('V3 uses the illustrated Lida and Marko throughout the roster and keeps the older miniatures available',async t=>{
 const old=globalThis.document;
 t.after(()=>{if(old)globalThis.document=old;else delete globalThis.document});
 const {headshot}=await import('./dist/varda/town-faces.mjs');
 const dataset={edition:'v3'};
 globalThis.document={documentElement:{dataset}};
 const {companions}=await import('./dist/lantern/companions.mjs');
 for(const [id,name] of [['torch','lida'],['marshal','marko']]){
  const src=headshot(id);
  assert.equal(src,'/varda/portraits/'+name+'.webp');
  assert.equal(companions.find(h=>h.recruit===id).portrait,src);
  const panel=readFileSync(new URL('./dist'+src,import.meta.url));
  assert.equal(panel.subarray(8,12).toString(),'WEBP');
 }
 assert.equal(headshot('toString'),'');
 dataset.edition='v2';
 for(const id of ['torch','marshal'])assert.match(headshot(id),/^data:image\/svg\+xml/);
});
