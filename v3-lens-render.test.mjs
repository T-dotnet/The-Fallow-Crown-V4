import test from 'node:test';
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {ShaderMaterial,Texture,TextureLoader} from './dist/shrine/vendor/three.module.min.js';
import {paintResident,finalPortrait} from './dist/shrine/painted-head.mjs';

// Keep Three's cameras, depth attachments, render targets, matrix maths
// and materials. Only the image fetch and the final GPU submission are
// replaced. Record the actual material supplied to the full-screen quad.
async function renderer(t){
 const vendor=new URL('./dist/shrine/vendor/three.module.min.js',import.meta.url);
 const bridge=[
  'export * from "'+vendor+'";',
  'import {Texture} from "'+vendor+'";',
  'export class TextureLoader {async loadAsync(){return new Texture()}}',
  'export class WebGLRenderer {',
  ' capabilities={maxTextureSize:4096,getMaxAnisotropy:()=>1};',
  ' info={reset(){}};',
  ' getContext(){return {MAX_VIEWPORT_DIMS:1,getParameter:k=>k===1?[4096,4096]:4096,',
  '  FRAMEBUFFER:0x8D40,FRAMEBUFFER_COMPLETE:0x8CD5,checkFramebufferStatus:target=>target===0x8D40?0x8CD5:0}}',
  ' setSize(){} clear(){} setClearColor(){}',
  ' setRenderTarget(q){this.target=q}',
  ' render(s){if(!this.target)this.pass=s.children[0].material;else if(this.target.depthTexture)this.surface=this.target}',
  '}'
 ].join('\n');
 const hook=registerHooks({resolve(spec,ctx,next){
  if(spec!=='./vendor/three.module.min.js'||!ctx.parentURL?.includes('/shrine/lacquer.mjs?lens'))
   return next(spec,ctx);
  return {url:'data:text/javascript,'+encodeURIComponent(bridge),shortCircuit:true};
 }});
 t.after(()=>hook.deregister());
 for(const [key,value] of Object.entries({window:{devicePixelRatio:2},document:{documentElement:{dataset:{}}}})){
  const prev=Object.getOwnPropertyDescriptor(globalThis,key);
  Object.defineProperty(globalThis,key,{configurable:true,value});
  t.after(()=>prev?Object.defineProperty(globalThis,key,prev):delete globalThis[key]);
 }
 return (await import('./dist/shrine/lacquer.mjs?lens')).makePaint;
}

test('Late portraits refresh only their own idle shot, keeping the clock and film finish',async t=>{
 const makePaint=await renderer(t);
 document.documentElement.dataset.edition='v3';
 const art=await makePaint({}),other=await makePaint({});
 for(const scene of [art,other])scene.resize(420,830,1,'low');
 t.mock.timers.enable({apis:['setTimeout']});
 for(const [key,value] of Object.entries({requestAnimationFrame:fn=>setTimeout(fn,16),cancelAnimationFrame:clearTimeout})){
  const prev=Object.getOwnPropertyDescriptor(globalThis,key);
  Object.defineProperty(globalThis,key,{configurable:true,value});
  t.after(()=>prev?Object.defineProperty(globalThis,key,prev):delete globalThis[key]);
 }
 const loads=[];
 t.mock.method(TextureLoader.prototype,'loadAsync',()=>new Promise(resolve=>loads.push(resolve)));
 function portrait(id){
  const {fragmentShader,uniforms}=art.paint;
  const cloth=new ShaderMaterial({fragmentShader,uniforms:{...uniforms}});
  return paintResident(new ShaderMaterial({fragmentShader,uniforms:{...uniforms}}),cloth,id);
 }
 const faces=[portrait('torch'),portrait('marshal')];
 const waits=faces.map(m=>m.userData.ready);
 t.mock.timers.tick(1801);
 assert.deepEqual(await Promise.all(waits),[false,false]);
 const view={look:[1,1.3,-1],yaw:.432,pitch:.894,span:7.8,time:1.55};
 const frames=[];
 art.draw({...view,afterDraw:()=>frames.push(art.u.clockTime.value)});
 other.draw({...view,afterDraw:()=>frames.push('other')});
 for(const load of loads)load(new Texture());
 assert.deepEqual(await Promise.all(waits.map(finalPortrait)),[true,true]);
 t.mock.timers.tick(32);
 assert.deepEqual(frames,[1.55,'other',1.55]);
 const guest=portrait('scribe');
 loads[2](new Texture());
 assert.equal(await guest.userData.ready,true);
 // A regular live draw supersedes the pending still frame.
 art.draw({...view,time:2,afterDraw:()=>frames.push(art.u.clockTime.value)});
 t.mock.timers.tick(32);
 assert.deepEqual(frames,[1.55,'other',1.55,2]);
 const last=portrait('baker');
 loads[3](new Texture());
 assert.equal(await last.userData.ready,true);
 art.paint.dispose();
 t.mock.timers.tick(32);
 assert.deepEqual(frames,[1.55,'other',1.55,2]);
 for(const face of [...faces,guest,last])face.dispose();
 const {paint}=other;
 const local=()=>new ShaderMaterial({fragmentShader:paint.fragmentShader,uniforms:{...paint.uniforms}});
 const fitting=paintResident(local(),paint,'torch'),removed=paintResident(local(),paint,'marshal');
 other.draw({...view,onPortrait:()=>frames.push('refresh')});
 removed.dispose();
 loads[4](new Texture());loads[5](new Texture());
 assert.deepEqual(await Promise.all([fitting.userData.ready,removed.userData.ready]),[true,false]);
 assert.deepEqual(frames,[1.55,'other',1.55,2,'refresh']);
 fitting.dispose();paint.dispose();
});

test('Only V3 enables the real depth lens. Low resolves Z, sharp skips all taps and unrelated films retain their finish.',async t=>{
 const draw=await renderer(t);
 const view={look:[1,1.3,-1],yaw:.432,pitch:.894,span:7.8,time:1.55};
 const focusBand={plane:[.6,.8,-1.3,1.12],radius:2,feather:1.46,guards:[-.5,1.6,.8]};
 for(const edition of ['1','2','v3']){
  document.documentElement.dataset.edition=edition;
  const art=await draw({}),{gl,u}=art;
  art.resize(420,830,1,'low');
  art.draw({...view,focusBand});
  assert.equal(u.unitPixels.value,0);
  assert.equal(u.resolveCorners.value,false);
  assert.equal(gl.surface.resolveDepthBuffer,edition==='v3');
  const shader=gl.pass.fragmentShader;
  if(edition!=='v3'){
   assert.doesNotMatch(shader,/developLens|lensPlane|lensTap/);
   assert.match(shader,/mix\(c,mid,tilt\)/);
   assert.equal(u.lensPlane,undefined);
   continue;
  }
  assert.ok(gl.surface.depthTexture===u.sceneDepth.value);
  assert.match(shader,/texelFetch\(sceneDepth,p,0\)/);
  assert.match(shader,/texelFetch\(picture,p,0\)/);
  assert.match(shader,/smoothstep\(tolerance\*\.29,tolerance,jump\)/);
  assert.deepEqual(u.lensPlane.value.toArray(),focusBand.plane);
  assert.deepEqual(u.lensFrame.value.toArray(),[view.span,view.span*830/420,Math.cos(view.pitch),Math.sin(view.pitch)]);
  assert.deepEqual(u.lensSpec.value.toArray(),[1.46,2,27-art.camera.near]);
  assert.equal(u.lensBudget.value,5);
  assert.equal(u.lensCount.value,1);
  assert.deepEqual(u.lensGuards.value.slice(0,3),Float32Array.from(focusBand.guards));
  art.resize(920,530,1,'balanced');
  art.draw({...view,focusBand:{...focusBand,guards:[]}});
  assert.ok(u.unitPixels.value>0);assert.equal(u.lensCount.value,0);
  assert.equal(u.lensSpec.value.y,3);
  assert.equal(u.lensBudget.value,8);
  art.draw({...view,focusBand:null});assert.equal(u.lensSpec.value.y,0);
  art.draw(view);assert.equal(u.lensSpec.value.y,-1);
 }
});

test('V4 composes the painted finish with B and B+ optics and leaves other shots clear',async t=>{
 const draw=await renderer(t);
 Object.assign(document.documentElement.dataset,{edition:'v3',illumination:'v4'});
 const art=await draw({});
 const view={look:[1,1.3,-1],yaw:.432,pitch:.894,span:7.8,time:1.55};
 art.resize(1440,900,1,'high');
 const cut={plane:[.6,.8,-1.3,1.12],radius:6.6,feather:1.71,guards:[]};
 for(const focusBand of [{...cut,wide:true,tilt:.24},{...cut,tilt:.13},cut,null,undefined]){
  art.draw({...view,focusBand});
  const {fragmentShader,uniforms}=art.gl.pass;
  assert.match(fragmentShader,/c=developLens\(c,ink.rgb\)/);
  assert.doesNotMatch(fragmentShader,/mix\(c,mid,tilt\)/);
  if(focusBand){
   assert.equal(uniforms.lensTilt.value,focusBand.tilt??0);
   // The simulated renderer runs at 2× density. Aperture is in CSS
   // pixels and must track the actual raster scale on both lenses.
   assert.equal(uniforms.lensSpec.value.y,focusBand.radius*2);
  }else assert.ok(uniforms.lensSpec.value.y<=0);
  assert.match(fragmentShader,/hollow\(vec2/);
  assert.match(fragmentShader,/texture2D\(gouache/);
  assert.ok(uniforms.gouache.value.isTexture);
 }
});

test('Only native large single-sample frames receive corner coverage, including after a resolution switch',async t=>{
 const draw=await renderer(t);
 document.documentElement.dataset.edition='v3';
 const art=await draw({});
 const view={look:[1,1.3,-1],yaw:.432,pitch:.894,span:7.8,time:1.55};
 for(const [width,height,mode,expected] of [[960,540,'high',false],[1920,1080,'high',true],
    [1920,1080,'auto',true],[1920,1080,'low',false],[1280,720,'high',false]]){
  art.resize(width,height,1,mode);
  art.draw(view);
  const {surface,pass}=art.gl;
  assert.equal(pass.uniforms.resolveCorners.value,expected);
  assert.equal(surface.samples===0,expected);
  assert.match(pass.fragmentShader,/stepLight\(ink.rgb,inkEdge\)/);
  assert.match(pass.fragmentShader,/if\(!resolveCorners\|\|contrast<=/);
 }
});

test('The coat plate follows V3 display quality and reuses the same mip chain across adaptive resizes',async t=>{
 const draw=await renderer(t);
 const saved=Object.getOwnPropertyDescriptor(globalThis,'matchMedia');
 t.after(()=>saved?Object.defineProperty(globalThis,'matchMedia',saved):delete globalThis.matchMedia);
 for(const [edition,mobile] of [['v2',false],['v3',true],['v3',false]]){
  document.documentElement.dataset.edition=edition;
  globalThis.matchMedia=query=>({matches:mobile&&query==='(pointer:coarse)'});
  const art=await draw({});
  const {coatPlate,coatEnabled}=art.u;
  art.resize(390,744,1,'auto');
  assert.equal(coatPlate.value,null);
  art.resize(1280,800,1,'high');
  assert.equal(coatEnabled.value,edition==='v3');
  if(edition!=='v3'){
   assert.equal(coatPlate.value,null);
   continue;
  }
  const plate=coatPlate.value;
  assert.ok(plate.isDataTexture&&plate.generateMipmaps);
  assert.equal(plate.image.data.byteLength,262144);
  let disposed=0;
  plate.addEventListener('dispose',()=>disposed++);
  art.resize(1280,800,1,'auto');
  assert.equal(coatEnabled.value,!mobile);
  if(!mobile){
   art.resize(800,600,.68,'auto');
   assert.equal(coatEnabled.value,false);
   art.resize(1280,800,1,'auto');
   assert.equal(coatPlate.value,plate);
   assert.equal(disposed,0);
  }
  for(const mode of ['balanced','low']){
   art.resize(1280,800,1,mode);
   assert.equal(coatEnabled.value,false);
   assert.equal(coatPlate.value,null);
  }
  assert.equal(disposed,1);
 }
});
