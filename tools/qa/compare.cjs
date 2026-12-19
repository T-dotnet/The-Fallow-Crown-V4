// Offline, optional capture tool. Use one fresh process per edition.
// Requires node-gles-webgl2 0.5.2 with ANGLE, sharp and @napi-rs/canvas.
// node tools/qa/compare.cjs glassfen-renders 2
// node tools/qa/compare.cjs glassfen-renders 3
// The same turn and lens are sent to both production scene modules. Only
// the bridge view includes the live movement preview. No HTML overlays.
const sharp=require('sharp'),{createCanvas}=require('@napi-rs/canvas');
global.Path2D=require("@napi-rs/canvas").Path2D;global.HTMLCanvasElement=require("@napi-rs/canvas").Canvas;
const {fileURLToPath,pathToFileURL}=require('url'),path=require('path');
const {createWebGLRenderingContext}=require('node-gles-webgl2');
const root=path.resolve(__dirname,'../../dist'),load=x=>import(pathToFileURL(path.resolve(root,x)));
const output=path.resolve(process.argv[2]||'glassfen-renders');
const version=Number(process.argv[3]);
if(![2,3].includes(version))throw new Error('Specify the output directory followed by edition 2 or 3.');
require('node:fs').mkdirSync(output,{recursive:true});
const w=1920,h=1248;
async function run(){
 const gl=createWebGLRenderingContext({majorVersion:3,minorVersion:0,width:w,height:h});
 console.log(gl.getParameter(gl.VERSION),gl.getParameter(gl.RENDERER));
 const canvas={width:w,height:h,addEventListener(){},removeEventListener(){},style:{},getContext:k=>gl};
 gl.canvas=canvas;
 // Three tracks framebuffer objects in WeakMaps. ANGLE here returns numeric handles.
 const create=gl.createFramebuffer.bind(gl),bind=gl.bindFramebuffer.bind(gl),drop=gl.deleteFramebuffer.bind(gl);
 const sub=gl.texSubImage2D.bind(gl);
 // Upload the procedural canvas textures as the typed pixels expected by the native API.
 Object.defineProperties(gl,{
   texSubImage2D:{value:(...args)=>{
    if(args.length!==7)return sub(...args);
    const [target,level,x,y,format,type,image]=args;
    const {width:w,height:h}=image,raw=image.getContext('2d').getImageData(0,0,w,h).data;
    const out=new Uint8Array(raw);
    return sub(target,level,x,y,w,h,format,type,out);
   }},
   createFramebuffer:{value:()=>({handle:create()})},
   bindFramebuffer:{value:(which,id)=>bind(which,id?.handle??id)},
   deleteFramebuffer:{value:id=>drop(id?.handle??id)}
 });
 Object.assign(globalThis,{self:globalThis,window:globalThis,innerWidth:w,innerHeight:h,devicePixelRatio:1,
 location:new URL("https://fallow-crown-glassfen-tactics.lagpostadi.chatgpt.site/v"+version+"/glassfen/?capture=1&journey=1"),
 matchMedia:()=>({matches:false}),cancelAnimationFrame(){},
 document:{documentElement:{dataset:{encounter:'glassfen',edition:'v'+version}},createElement:k=>{if(k==='canvas')return createCanvas(1,1);throw Error('missing '+k)}}});
 const T=await load('shrine/vendor/three.module.min.js');
 T.TextureLoader.prototype.loadAsync=async url=>{
   console.log('load',path.basename(url));
   const {data,info}=await sharp(fileURLToPath(url)).ensureAlpha().flip().raw().toBuffer({resolveWithObject:true});
   const t=new T.DataTexture(new Uint8Array(data),info.width,info.height);
   t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.needsUpdate=true;return t;
 };

 const {rules}=await load('v2/edition.mjs'),{freshCompany}=await load('v2/acts/profile.mjs'),{makeScene}=await load('v'+version+'/glassfen/scene.mjs');
 const state=rules.start(freshCompany()),scene=await makeScene(canvas,state,console.log);
 if(!rules.apply(state,'move','F6').ok)throw Error('F6 is no longer reachable');
 scene.resize(w,h,1,'high');
 const shots={
  crossing:[.43,-.344,15.46,[.44,2.52,0]],
  party:[.175,1.836,3.54,[-4,1.232,2]],
  apse:[.23,-.242,7.68,[2.27,3.445,-2.974]],
  route:[.666,-.411,8.48,[-1.45,.748,2.127],{clean:false,mode:'move',target:'F6'}],
  warden:[.23,-1.035,3.25,[3,1.248,2]],
 };
 for(const name of (process.argv.length>4?process.argv.slice(4):Object.keys(shots))){
  const [pitch,yaw,span,look,options]=shots[name],view={pitch,yaw,span,look};
  scene.draw({state,time:2.315,view,mode:'',target:'',clean:true,redraw:true,...options});
  const data=new Uint8Array(w*h*4);
  gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,data);const error=gl.getError();
  if(error||scene.art.gl.info.programs.some(p=>p.diagnostics?.runnable===false))throw Error('GL '+error);
  const title=path.join(output,'v'+version+'-'+name+'.webp');
  const info=await sharp(data,{raw:{width:w,height:h,channels:4}}).flip().webp({quality:90,effort:3}).toFile(title);
  console.log(version,name,scene.art.gl.info.render.triangles,info.size);
 }
 scene.art.gl.dispose();gl.destroy?.();
}
run().catch(e=>{console.error(e.stack.slice(0,1200));process.exitCode=1});
