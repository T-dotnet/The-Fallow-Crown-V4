import test from 'node:test';
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';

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
  assert.deepEqual(u.lensSpec.value.toArray(),[1.46,1.4,27-art.camera.near]);
  assert.equal(u.lensCount.value,1);
  assert.deepEqual(u.lensGuards.value.slice(0,3),Float32Array.from(focusBand.guards));
  art.resize(920,530,1,'balanced');
  art.draw({...view,focusBand:{...focusBand,guards:[]}});
  assert.ok(u.unitPixels.value>0);assert.equal(u.lensCount.value,0);
  assert.equal(u.lensSpec.value.y,2.17);
  art.draw({...view,focusBand:null});assert.equal(u.lensSpec.value.y,0);
  art.draw(view);assert.equal(u.lensSpec.value.y,-1);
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
