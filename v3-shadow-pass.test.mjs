import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from './dist/shrine/vendor/three.module.min.js';
import {shadowPass} from './dist/shrine/lacquer.mjs';

// Use the real Three render target. Substitute only framebuffer binding and
// status so a driver rejection and a lost context are both reproducible.
function device(){
 const binds=[];
 const ctx={
  FRAMEBUFFER:0x8d40,FRAMEBUFFER_COMPLETE:0x8cd5,FRAMEBUFFER_UNSUPPORTED:0x8cdd,
  checks:0,lost:false,reject:false,
  isContextLost(){return this.lost},
  checkFramebufferStatus(kind){
   assert.equal(kind,this.FRAMEBUFFER);
   assert.equal(binds.at(-1),T.RedFormat);
   this.checks++;
   return this.lost||this.reject?this.FRAMEBUFFER_UNSUPPORTED:this.FRAMEBUFFER_COMPLETE;
  }
 };
 return {ctx,binds,getContext:()=>ctx,setRenderTarget(t){binds.push(t?.texture.format??null)}};
}

test('Only the unused shadow colour changes, retaining the full depth texture at every size',()=>{
 for(const size of [1024,2048,3072]){
  const gl=device(),regular=shadowPass(gl,size),compact=shadowPass(gl,size,true);
  regular.bind();
  assert.deepEqual(gl.binds,[T.RGBAFormat]);
  assert.equal(gl.ctx.checks,0);
  compact.bind();
  assert.equal(gl.binds.at(-1),T.RedFormat);
  for(const {target:t} of [regular,compact]){
   assert.equal(t.texture.type,T.UnsignedByteType);
   assert.equal(t.texture.generateMipmaps,false);
   assert.equal(t.samples,0);
   assert.ok(t.depthBuffer&&!t.stencilBuffer);
   assert.equal(t.depthTexture.type,T.UnsignedIntType);
   assert.equal(t.depthTexture.format,T.DepthFormat);
   assert.deepEqual(t.depthTexture.image,{width:size,height:size});
   assert.equal(t.depthTexture.minFilter,T.NearestFilter);
   assert.equal(t.depthTexture.magFilter,T.NearestFilter);
  }
 }
});

test('Shadow completeness is checked once per allocation, including quality changes',()=>{
 const gl=device(),{target,bind}=shadowPass(gl,2048,true);
 const depth=target.depthTexture;
 let count=0;
 for(const size of [2048,1024,3072,2048]){
  target.setSize(size,size);
  bind();
  target.setSize(size,size);
  bind();bind();
  assert.equal(gl.ctx.checks,++count);
  assert.equal(target.depthTexture,depth);
 }
 assert.ok(gl.binds.every(f=>f===T.RedFormat));
});

test('An incomplete R8 framebuffer is released before a persistent RGBA fallback',()=>{
 const gl=device(),{target,bind}=shadowPass(gl,2048,true);
 const depth=target.depthTexture;
 bind();
 target.setSize(3072,3072);
 gl.ctx.reject=true;
 let freed=0;
 target.addEventListener('dispose',()=>{freed++});
 bind();
 assert.equal(freed,1);
 assert.deepEqual(gl.binds,[T.RedFormat,T.RedFormat,null,T.RGBAFormat]);
 assert.equal(target.width,3072);
 assert.equal(target.depthTexture,depth);
 target.setSize(1024,1024);
 bind();
 assert.equal(gl.binds.at(-1),T.RGBAFormat);
 assert.equal(gl.ctx.checks,2);
});

test('Context loss does not allocate a second framebuffer or disable the compact pass',()=>{
 const gl=device(),{bind}=shadowPass(gl,2048,true);
 gl.ctx.lost=true;
 bind();
 gl.ctx.lost=false;
 bind();bind();
 assert.deepEqual(gl.binds,[T.RedFormat,T.RedFormat,T.RedFormat]);
 assert.equal(gl.ctx.checks,2);
});
