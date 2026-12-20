// Recover the painter's fine strokes at the current display density.
// The original image stays behind this optional layer and owns all gestures.
import {weights} from './atlas-kernel.mjs';
import {rasterSize} from './resolution.mjs';
import {needsEngraving} from './atlas-view.mjs';

const vertex=`#version 300 es
out vec2 pos;
void main(){
 vec2 a=vec2(gl_VertexID==1?2.:0.,gl_VertexID==2?2.:0.);
 gl_Position=vec4(2.*a-1.,0.,1.);pos=vec2(a.x,1.-a.y);
}`;
const shared=`#version 300 es
precision highp float;
precision highp sampler2D;
precision highp int;
in vec2 pos;
out vec4 frag;
uniform sampler2D paint,filters,quads,panel;
uniform vec4 crop;
uniform float edge;
float luma(vec3 x){return dot(x,vec3(.25,.625,.125));}
`;
// Four luminance estimates per source texel. The gradients choose one of
// the small filters fitted on both painted maps, including the gilded borders.
const reconstruct=shared+`
void main(){
 ivec2 hi=textureSize(paint,0)-1;
 ivec2 p=ivec2(gl_FragCoord.xy);
 float q[25];
 float lo=1.,top=0.;
 for(int j=0;j<25;j++){
  float v=luma(texelFetch(paint,clamp(p+ivec2(j%5-2,j/5-2),ivec2(0),hi),0).rgb);
  q[j]=v;
  if(j%5>=1 && j%5<=3 && j>=6 && j<=18){lo=min(lo,v);top=max(top,v);}
 }
 float a=0.,b=0.,c=0.;
 for(int j=0;j<9;j++){
  int i=6+j%3+j/3*5;
  float x=q[i+1]-q[i-1],y=q[i+5]-q[i-5];
  a+=x*x;b+=x*y;c+=y*y;
 }
 vec2 f=vec2(a-c,b*2.);
 float power=a+c;
 float coh=length(f)/(power+.0000001);
 int k=length(f)<.000001?0:(12+int(floor(atan(f.y,f.x)*1.9098593171+.5)))%12;
 k+=12*((coh>.37?1:0)+(coh>.78?1:0)+(power>.33?3:0));
 vec4 detail=vec4(0.);
 for(int j=0;j<25;j++)detail+=(q[j]-q[12])*texelFetch(filters,ivec2(j,k),0);
 float slack=.012+.03*(top-lo);
 frag=clamp(vec4(q[12])+detail,lo-slack,top+slack);
}`;
// Carry the original pigments through the learned fine scale. Keep edges
// continuous across texel boundaries, particularly navy next to gold leaf.
const glaze=shared+`
void main(){
 ivec2 dst=ivec2(gl_FragCoord.xy);
 vec2 res=vec2(textureSize(paint,0));
 vec2 uv=gl_FragCoord.xy*.5/res;
 vec4 subpixels=texelFetch(quads,dst/2,0);
 float y=subpixels[2*(dst.y%2)+(dst.x%2)];
 vec3 tint=texture(paint,uv).rgb;
 vec3 centre=texelFetch(paint,dst/2,0).rgb;
 tint=mix(tint,centre,.2);
 float lum=luma(tint);
 float delta=y-lum;
 vec3 pigment=tint+delta*mix(vec3(1.),(tint+.125)/(lum+.125),.57);
 frag=vec4(pigment,1.);
}`;
// One-to-one physical viewport. Compact Catmull-Rom reconstruction of
// the detailed plate with a local edge limiter at strongly contrasting lines.
const display=shared+`
void main(){
 vec2 uv=crop.xy+crop.zw*pos;
 if(any(lessThan(uv,vec2(0)))||any(greaterThan(uv,vec2(1))))discard;
 vec2 size=vec2(textureSize(panel,0)),px=uv*size;
 vec2 pc=floor(px-.5)+.5,d=px-pc;
 vec2 a=d*(-.5+d*(1.-d*.5));
 vec2 b=1.+d*d*(-2.5+1.5*d);
 vec2 c=d*(.5+d*(2.-1.5*d));
 vec2 e=.5*d*d*(d-1.);
 vec2 r=b+c;
 vec2 m=(pc+c/r)/size, l=(pc-1.)/size,h=(pc+2.)/size;
 vec3 color=texture(panel,m).rgb*r.x*r.y;
 color+=texture(panel,vec2(m.x,l.y)).rgb*r.x*a.y;
 color+=texture(panel,vec2(m.x,h.y)).rgb*r.x*e.y;
 color+=texture(panel,vec2(l.x,m.y)).rgb*a.x*r.y;
 color+=texture(panel,vec2(h.x,m.y)).rgb*e.x*r.y;
 color+=texture(panel,l).rgb*a.x*a.y;
 color+=texture(panel,h).rgb*e.x*e.y;
 color+=texture(panel,vec2(h.x,l.y)).rgb*e.x*a.y;
 color+=texture(panel,vec2(l.x,h.y)).rgb*a.x*e.y;
 vec3 under=texture(paint,uv).rgb;
 vec2 j=vec2(2.,0.)/size;
 vec3 avg=.25*(texture(panel,uv-j.xy).rgb+texture(panel,uv+j.xy).rgb+
       texture(panel,uv-j.yx).rgb+texture(panel,uv+j.yx).rgb);
 vec3 delta=(color-avg);
 float g=abs(luma(delta));
 float strength=mix(.29,.094,smoothstep(.027,.29,g));
 color+=clamp(strength*delta,vec3(-.052),vec3(.064));
 frag=vec4(mix(under,color,edge*.90),1.);
}`;

function compile(gl,source){
 const p=gl.createProgram();
 for(const [type,body] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,source]]){
  const s=gl.createShader(type);
  gl.shaderSource(s,body);gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
  gl.attachShader(p,s);gl.deleteShader(s);
 }
 gl.linkProgram(p);
 if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
 gl.useProgram(p);
 for(const [i,name] of ['paint','filters','quads','panel'].entries()){
  const u=gl.getUniformLocation(p,name);
  if(u!==null)gl.uniform1i(u,i);
 }
 return p;
}

function workshop(canvas){
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:false,depth:false,stencil:false,powerPreference:'low-power'});
 if(!gl)return;
 const learn=compile(gl,reconstruct),tint=compile(gl,glaze),viewer=compile(gl,display);
 const region=gl.getUniformLocation(viewer,'crop'),strength=gl.getUniformLocation(viewer,'edge');
 const fbo=gl.createFramebuffer(),maxTexture=gl.getParameter(gl.MAX_TEXTURE_SIZE);
 const textures=Array.from({length:4},(_,i)=>{
  gl.activeTexture(gl.TEXTURE0+i);
  const texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);
  const filter=i===1||i===2?gl.NEAREST:gl.LINEAR;
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,filter);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,filter);
  for(const param of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,param,gl.CLAMP_TO_EDGE);
  return texture;
 });
 gl.activeTexture(gl.TEXTURE1);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA32F,25,72,0,gl.RGBA,gl.FLOAT,weights);
 gl.disable(gl.DITHER);
 function pass(program,index,width,height){
  gl.activeTexture(gl.TEXTURE0+index);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,width,height,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,textures[index],0);
  if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Insufficient memory for the atlas');
  gl.useProgram(program);gl.viewport(0,0,width,height);gl.drawArrays(gl.TRIANGLES,0,3);
 }
 let src='';
 function prepare(image){
  if(src===image.currentSrc)return;
  const w=image.naturalWidth,h=image.naturalHeight;
  if(w*2>maxTexture||h*2>maxTexture)throw Error('Small GPU');
  gl.activeTexture(gl.TEXTURE0);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
  gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);
  pass(learn,2,w,h);pass(tint,3,w*2,h*2);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  if(gl.getError()!==gl.NO_ERROR)throw Error('Atlas pass incomplete');
  src=image.currentSrc;
 }
 return {
  paint(image,{x,y,w,h,top,bottom,mode}){
   prepare(image);
   const area=bottom-top;
   const {x:pw,y:ph}=rasterSize(innerWidth,area,{ratio:devicePixelRatio,coarse:matchMedia('(pointer:coarse)').matches,mode,limit:maxTexture});
   if(canvas.width!==pw)canvas.width=pw;
   if(canvas.height!==ph)canvas.height=ph;
   Object.assign(canvas.style,{width:innerWidth+'px',height:area+'px',top:top+'px'});
   gl.viewport(0,0,pw,ph);gl.useProgram(viewer);
   gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
   gl.uniform4f(region,-x/w,(top-y)/h,innerWidth/w,area/h);
   gl.uniform1f(strength,Math.min(1,Math.max(0,(w*pw/innerWidth/image.naturalWidth-.72)*2.65)));
   gl.drawArrays(gl.TRIANGLES,0,3);
   return !gl.isContextLost();
  },
  clear(){
   src='';
   for(const i of [0,2,3]){
    gl.activeTexture(gl.TEXTURE0+i);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
   }
   canvas.width=canvas.height=1;
  }
 };
}
export function engraving(image){
 const third=document.documentElement?.dataset?.campaign==='true';
 const canvas=document.createElement('canvas');
 canvas.setAttribute('aria-hidden','true');canvas.id='engraving';
 Object.assign(canvas.style,{display:'none',position:'absolute',left:'0',pointerEvents:'none'});
 image.after(canvas);
 let engine,disabled=false,view,request=0,settle=0,painted='',last=0;
 function invalidate(){canvas.style.display='none';painted=''}
 function hide(){if(!view)return;cancelAnimationFrame(request);clearTimeout(settle);request=0;view=null;invalidate();engine?.clear()}
 function draw(){
  request=0;
  if(!view||disabled||!image.complete||!image.naturalWidth||third&&view.key===painted)return;
  try{
   engine??=workshop(canvas);
   if(!engine){disabled=true;return}
   if(engine.paint(image,view)){
    canvas.style.display='block';painted=view.key;
   }
  }catch(e){disabled=true;invalidate();console.warn('Using the original painted atlas',e.message)}
 }
 function place(options){
  if(disabled)return;
  const {x,y,w,h,top,bottom,mode}=options;
  const key=[image.src,x,y,w,h,top,bottom,innerWidth,devicePixelRatio,mode].join(',');
  if(key===painted)return;
  if(!needsEngraving(w,mode)){
   if(view)hide();return;
  }
  view={...options,key};invalidate();
  // Never block a drag, pinch or animated journey on a full 5K repaint.
  const now=performance.now(),fast=now-last<90;
  last=now;clearTimeout(settle);settle=0;cancelAnimationFrame(request);request=0;
  if(fast)settle=setTimeout(()=>{settle=0;request=requestAnimationFrame(draw)},80);
  else request=requestAnimationFrame(draw);
 }
 // A late load during a glide must not race the idle draw already queued.
 image.addEventListener('load',()=>{if(view&&!request&&(!third||!settle))request=requestAnimationFrame(draw)});
 canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();engine=null;invalidate()});
 canvas.addEventListener('webglcontextrestored',()=>{disabled=false;draw()});
 return {place,hide};
}
