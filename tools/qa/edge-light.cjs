// Optional WebGL 2 image test, using the same context provider as native-stage.cjs.
// node tools/qa/edge-light.cjs
'use strict';
const assert=require('node:assert/strict');
const {createWebGLRenderingContext}=require('node-gles-webgl2');
const n=128,pixels=n*n,grid=16;
const gl=createWebGLRenderingContext({majorVersion:3,minorVersion:0,width:n,height:n});
function shader(kind,code){
 const sub=gl.createShader(kind);
 gl.shaderSource(sub,'#version 300 es\nprecision highp float;\n'+code);
 gl.compileShader(sub);
 assert.ok(gl.getShaderParameter(sub,gl.COMPILE_STATUS),gl.getShaderInfoLog(sub));
 return sub;
}
async function run(){
 const {edgeLight}=await import('../../dist/shrine/edge-light.mjs');
 const program=gl.createProgram();
 gl.attachShader(program,shader(gl.VERTEX_SHADER,`
  out vec2 tex;
  void main(){
   tex=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));
   gl_Position=vec4(tex*2.-1.,0.,1.);
  }`));
 gl.attachShader(program,shader(gl.FRAGMENT_SHADER,`
  in vec2 tex;
  uniform vec2 pixel;
  uniform sampler2D picture;
  out vec4 frag;
  ${edgeLight}
  void main(){
   vec3 raw=texture(picture,tex).rgb;
   vec3 mid=textureLod(picture,tex,1.85).rgb;
   frag=vec4(stepLight(raw,dot(abs(raw-mid),vec3(.27,.59,.14))),1.);
  }`));
 gl.linkProgram(program);
 assert.ok(gl.getProgramParameter(program,gl.LINK_STATUS),gl.getProgramInfoLog(program));
 gl.useProgram(program);
 gl.viewport(0,0,n,n);gl.disable(gl.DITHER);
 const tex=gl.createTexture();
 gl.bindTexture(gl.TEXTURE_2D,tex);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
 gl.uniform1i(gl.getUniformLocation(program,'picture'),0);
 gl.uniform2f(gl.getUniformLocation(program,'pixel'),1/n,1/n);
 const active=gl.getUniformLocation(program,'resolveCorners');
 function paint(input,enabled){
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,n,n,0,gl.RGBA,gl.UNSIGNED_BYTE,input);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.uniform1i(active,Number(enabled));
  gl.drawArrays(gl.TRIANGLES,0,3);
  const data=new Uint8Array(pixels*4);
  gl.readPixels(0,0,n,n,gl.RGBA,gl.UNSIGNED_BYTE,data);
  assert.equal(gl.getError(),gl.NO_ERROR);
  return data;
 }
 function field(select){
  const raw=new Uint8Array(4*pixels);
  for(let i=0;i<pixels;i++){
   const x=i%n,y=Math.floor(i/n);
   raw.set(select(x,y)?[249,203,104,255]:[19,36,61,255],4*i);
  }
  return raw;
 }
 for(const mask of [(x,y)=>x>49,(x,y)=>y>41,(x,y)=>y===64,(x,y)=>x===46,
  (x,y)=>x===52&&y===55,(x,y)=>x%2!==y%2,(x,y)=>x>39&&x<42]){
  const input=field(mask);
  const painted=paint(input,true);
  assert.ok(input.every((v,i)=>painted[i]===v),'Straight gilding, alternating stones and pinpoints must remain sharp');
 }
 let base=0,after=0,count=0,improved=0;
 for(const scale of [-1,-.8,-.57,-.34,-.15,.15,.34,.57,.8,1]){
  for(const offset of [.02,.21,.43,.62,.83]){
   const side=(x,y)=>y-64-offset>scale*(x-64);
   const original=field(side);
   assert.ok(paint(original,false).every((v,i)=>v===original[i]));
   const smooth=paint(original,true);
   let b=0,a=0;
   for(let x=3;x<n-3;x++){
    const mid=Math.floor(64+offset+scale*(x-64));
    for(let y=Math.max(2,mid-2);y<=Math.min(n-3,mid+2);y++){
     let samples=0;
     for(let i=0;i<grid;i++)for(let j=0;j<grid;j++){
      if(side(x+(i+.5)/grid-.5,y+(j+.5)/grid-.5))samples++;
     }
     const reference=19+(249-19)*samples/(grid*grid);
     const k=4*(y*n+x);
     a+=(smooth[k]-reference)**2;
     b+=(original[k]-reference)**2;
    }
   }
   base+=b;after+=a;count++;
   if(a<b)improved++;
  }
 }
 const gain=(1-Math.sqrt(after/base))*100;
 console.log('Diagonal subpixel coverage vs. 16 × 16 reference',improved+'/'+count,'improved,',gain.toFixed(2)+'% lower RMS error');
 assert.ok(gain>10);
}
run().catch(e=>{console.error(e);process.exitCode=1});
