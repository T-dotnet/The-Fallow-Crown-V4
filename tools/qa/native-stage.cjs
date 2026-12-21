// Optional headless renderer for field art and performance comparisons.
// Each process owns one board, one GL context and no saves. Reads game
// assets directly from the checkout. See START-HERE.md for examples.
'use strict';
const assert=require('node:assert/strict');
const path=require('node:path');
const {fileURLToPath,pathToFileURL}=require('node:url');
const {createCanvas,Path2D,Canvas}=require('@napi-rs/canvas');
const {createWebGLRenderingContext}=require('node-gles-webgl2');
const sharp=require('sharp');
let dist=path.resolve(__dirname,'../../dist');
const load=asset=>import(pathToFileURL(path.resolve(dist,asset)).href);
const round=n=>Math.round(n*10)/10;
const median=values=>values.slice().sort((a,b)=>a-b)[Math.floor(values.length/2)];
const now=()=>performance.now();

function options(args){
 const opts={};
 for(const flag of args){
  const [key,...tail]=flag.slice(2).split('=');
  assert.ok(/^--(edition|battle|heroic|size|dpr|phone|quality|frames|party|lens|focus|yaw|diorama|film|shot|progress|image|webp|action|demo|detail|from|insets|steady)$/.test('--'+key)&&flag.startsWith('--'),flag);
  opts[key]=tail.length?tail.join('='):true;
 }
 const [width,height]=(opts.size||'768x480').split('x').map(Number);
 const edition=Number(opts.edition||3),ratio=Number(opts.dpr||1),frames=Number(opts.frames||1);
 const id=opts.battle||'glassfen',coarse=!!opts.phone,heroic=!!opts.heroic;
 const quality=opts.quality||(coarse?'auto':'high');
 assert.ok([2,3].includes(edition)&&['auto','high','balanced','low'].includes(quality));
 assert.ok([width,height].every(x=>Number.isInteger(x)&&x>=240&&x<=8192));
 assert.ok(ratio>=1&&ratio<=4&&Number.isInteger(frames)&&frames>=1&&frames<=180);
 assert.ok(!opts.image||/\.webp$/i.test(opts.image));
 assert.ok(!opts.webp||/^(?:[1-9][0-9]?|100)$/.test(opts.webp));
 assert.ok(!opts.demo||edition===3&&id==='glassfen');
 if(opts.lens)assert.ok(edition===3&&!opts.film&&['gentle','action','sharp'].includes(opts.lens),'Choose a V3 battle lens');
 if(opts.focus)assert.ok(edition===3&&!opts.film&&!opts.action,'Use --focus for a V3 character portrait');
 if(heroic)assert.equal(edition,3);
 if(opts.film)assert.ok(heroic&&['in','out'].includes(opts.film));
 if(opts.action)assert.ok(!opts.film&&Number.isInteger(Number(opts.action))&&Number(opts.action)>0);
 const progress=Number(opts.progress??.5);
 assert.ok(progress>=0&&progress<=1);
 if(opts.from)dist=path.resolve(opts.from,'dist');
 const bounds={};
 if(opts.insets){
  const sides=opts.insets.split(',').map(Number);
  assert.ok(sides.length===4&&sides.every(k=>Number.isFinite(k)&&k>=0),'Use top,bottom,left,right in CSS pixels');
  const [top,bottom,left,right]=sides;
  assert.ok(top+bottom<height&&left+right<width,'No field inside these insets');
  Object.assign(bounds,{top,bottom,left,right});
 }
 return {...opts,width,height,edition,ratio,frames,id,heroic,coarse,quality,progress,bounds};
}

function context(width,height){
 const open=(width,height)=>createWebGLRenderingContext({majorVersion:3,minorVersion:0,width,height});
 let gl,output=0;
 try{gl=open(width,height)}catch(error){
  // EGL may limit the default pbuffer to 4096 even with a 16K viewport.
  // Keep the requested native grid for the final resolve and readback.
  if(Math.max(width,height)<=4096||!String(error.message).includes('Could not create surface'))throw error;
  gl=open(16,16);
  const [w,h]=gl.getParameter(gl.MAX_VIEWPORT_DIMS);
  assert.ok(w>=width&&h>=height&&gl.getParameter(gl.MAX_RENDERBUFFER_SIZE)>=Math.max(width,height));
  output=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,output);
  const color=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,color);
  gl.renderbufferStorage(gl.RENDERBUFFER,gl.RGBA8,width,height);
  gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,color);
  assert.equal(gl.checkFramebufferStatus(gl.FRAMEBUFFER),gl.FRAMEBUFFER_COMPLETE);
  gl.bindRenderbuffer(gl.RENDERBUFFER,0);
 }
 const canvas={width,height,style:{},addEventListener(){},removeEventListener(){},getContext:()=>gl};
 gl.canvas=canvas;
 // GLES uses numeric handles (including zero). Three expects object handles
 // and DOM overloads for the generated icon and lettering textures.
 const create=gl.createFramebuffer.bind(gl),bind=gl.bindFramebuffer.bind(gl);
 const drop=gl.deleteFramebuffer.bind(gl),upload=gl.texSubImage2D.bind(gl);
 Object.defineProperties(gl,{
  createFramebuffer:{value:()=>({handle:create()})},
  bindFramebuffer:{value:(kind,buffer)=>bind(kind,buffer?.handle??buffer??output)},
  deleteFramebuffer:{value:buffer=>drop(buffer?.handle??buffer)},
  texSubImage2D:{value:(...args)=>{
   if(args.length!==7)return upload(...args);
   const [target,level,x,y,format,type,image]=args;
   const {width:w,height:h}=image;
   const raw=image.getContext('2d').getImageData(0,0,w,h).data;
   return upload(target,level,x,y,w,h,format,type,new Uint8Array(raw));
  }}
 });
 return {gl,canvas,offscreen:output!==0};
}
async function environment(o){
 const hero=o.heroic;
 const id=o.id==='kiln4'?'kiln':o.id;
 const [{ids:city},{chapters,contracts}]=await Promise.all([load('varda/maps.mjs'),load('lantern/story.mjs')]);
 const late=o.id!=='kiln'&&[...chapters,...contracts].some(c=>c.id===id);
 const encounter=late?'lantern':city.includes(id)?'varda':['choir','glassfen'].includes(id)?id:'campaign';
 const dataset={encounter,edition:'v'+o.edition,campaign:String(o.edition===3&&!o.demo),heroic:String(hero)};
 const location=new URL('https://game.test/v'+o.edition+'/?capture=1&battle='+encodeURIComponent(id));
 if(!o.demo)location.searchParams.set('journey','1');
 Object.assign(globalThis,{self:globalThis,window:globalThis,location,devicePixelRatio:o.ratio,
  innerWidth:o.width,innerHeight:o.height,Path2D,HTMLCanvasElement:Canvas,
  matchMedia:q=>({matches:o.coarse&&q==='(pointer:coarse)'}),cancelAnimationFrame(){},
  document:{documentElement:{dataset},createElement(tag){
   assert.equal(tag,'canvas');return createCanvas(1,1);
  }}});
 const T=await load('shrine/vendor/three.module.min.js'),textures={};
 T.TextureLoader.prototype.loadAsync=async url=>{
  const file=fileURLToPath(url);
  const {data,info}=await sharp(file).ensureAlpha().flip().raw().toBuffer({resolveWithObject:true});
  textures[path.basename(file)]=[info.width,info.height];
  const texture=new T.DataTexture(new Uint8Array(data),info.width,info.height);
  texture.generateMipmaps=true;
  texture.minFilter=T.LinearMipmapLinearFilter;texture.magFilter=T.LinearFilter;
  texture.needsUpdate=true;
  return texture;
 };
 const {rasterSize}=await load('shrine/resolution.mjs');
 const size=rasterSize(o.width,o.height,{ratio:o.ratio,coarse:o.coarse,mode:o.quality});
 const target=context(size.x,size.y);
 const {board,rules,mapId}=await load('v2/edition.mjs');
 assert.equal(mapId,id,'Incorrect board');
 assert.equal(!!board.heroic,hero,'Incorrect battle mode');
 return {id,encounter,...target,size,board,rules,textures};
}
async function film(o,env){
 const {id,canvas}=env;
 const {heroicPlan,heroicView,makeHeroicStage}=await load('v3/heroic/film.mjs');
 const {openBook,formation}=await load('lantern/book.mjs');
 const plan=heroicPlan(id,o.film==='out');
 const shot=plan.shots[Number(o.shot||0)];assert.ok(shot,'Select a valid shot number');
 const scene=await makeHeroicStage(canvas,plan,formation(openBook(2).profile,id),()=>{});
 return {scene,tag:plan.filmId+' '+shot.frame,draw(dt){
  const p=Math.min(1,o.progress+dt/shot.duration);
  const view=heroicView(scene.board,plan,shot,p,o.width/o.height);
  scene.draw({shot,p,time:shot.start+shot.duration*p,view,reduce:false});
 }};
}
async function battle(o,env){
 const {encounter,canvas,board,rules}=env;
 const stage=encounter==='glassfen'?'v'+o.edition+'/glassfen':encounter==='campaign'?'v2/acts':encounter==='choir'?'v2':encounter;
 const [{makeScene},{frameCourt,frameSquare,homeAngle},{freshCompany}]=await Promise.all([
  load(stage+'/scene.mjs'),load('v2/framing.mjs'),load('v2/acts/profile.mjs')]);
 const company=['lantern','varda'].includes(encounter)?{}:freshCompany();
 if(o.party!==undefined){
  assert.equal(encounter,'varda','Use --party for a Varda encounter');
  const {candidates}=await load('varda/gear.mjs');
  const pair=String(o.party).split(',');
  assert.ok(pair.length===2&&new Set(pair).size===2&&pair.every(key=>candidates.some(c=>c.id===key)),'Expected two distinct recruit IDs');
  company.party=pair;
 }
 let state=rules.start(company);
 const scene=await makeScene(canvas,state,()=>{});
 const pose={yaw:homeAngle+Number(o.yaw||0),zoom:1,x:0,z:0,tilt:o.diorama?1:0};
 // On a wide V3 screen the watch moves to the side. Leave room for
 // the star above the apse just as the real HUD's bounds() does.
 const bounds={...o.bounds};
 if(encounter==='glassfen'&&o.edition===3&&o.width>=640&&o.height>=360&&o.width>=o.height){
  bounds.vista=(await load('v3/glassfen/apse.mjs')).apseSummit;
 }
 let locked;
 if(o.focus){
  const unit=state.units.find(u=>u.id===o.focus&&u.hp);
  assert.ok(unit,'No such active unit: '+o.focus);
  const {focusHeight}=await load('v2/edition.mjs');
  locked=unit.at;
  assert.ok(frameSquare(pose,[o.width,o.height],bounds,locked,scene.art.u.sea.value,focusHeight(unit.id)+.22,true));
 }
 const base=frameCourt(o.width,o.height,pose,bounds);
 const lens=o.edition===3?(await load('v3/lens/camera.mjs')).focusTrack():v=>v;
 let clip,shot=base,tag=locked?'focus '+o.focus:'board';
 if(o.action){
  const late=encounter==='lantern',city=encounter==='varda';
  const choose=late?(await load('lantern/auto.mjs')).nextOrder:(await load(city?'varda/auto.mjs':'v2/autoplay.mjs')).autoOrder;
  const {battleFocus,summonShot}=await load('v2/action-camera.mjs');
  const {mobileDisplay}=await load('shrine/resolution.mjs');
  const {support}=await load('v2/effects-steps.mjs');
  const {motion}=await load('v2/terrain-motion.mjs');
  // Follow the same directors as the player. A generic focus on the
  // battle grid misses the phoenix's head and the staged apparitions.
  const camera=late?(await load('lantern/lens.mjs')).makeLens(scene,board,{
   auto:true,cinema:true,edition:o.edition
  }):battleFocus();
  if(late){
   Object.assign(camera.cam,pose);
   camera.resize([o.width,o.height],bounds);
  }
  let i=0;
  orders:for(let n=0;!state.result&&n<150;n++){
   const command=choose(state,rules,board);
   const r=rules.apply(state,command.id||command.order,command.tile||command.to);
   assert.ok(r.ok,'Invalid Auto order');
   for(const event of r.events){
    const time=i++;
    const progress=i===Number(o.action)?o.progress:.52;
    if(late)shot=camera.sample(state,{event,progress},time,time*1000);
    else if(scene.summonView&&summonShot(event.order,{auto:true,third:o.edition===3})){
     camera.reset();
     shot=scene.summonView(state,event,progress,o.width/o.height,base);
    }else shot=camera.follow(base,{event,progress,surfaces:board.cells,
     point:at=>board.cell(at)?support(state,at,scene.art.u.sea.value):null,
     units:state.units,time,auto:true,width:o.width,height:o.height,phone:mobileDisplay(),anchor:scene.anchor});
    if(i===Number(o.action)){
     tag=i+' '+event.actor+' '+event.kind;
     clip={event,progress};
     break orders;
    }
    state=late?event.frame:motion(state,event);
   }
   state=r.state;
  }
  assert.ok(clip,'No event '+o.action);
 }
 return {scene,tag,draw(dt){
  const view=lens(shot,{base,locked,zoom:pose.zoom,mode:o.lens||(o.diorama?'diorama':'gentle'),
   state,width:o.width,height:o.height,board,world:scene,clip,auto:!!clip});
  scene.draw({state,time:2.315+dt,view,mode:'',target:'',clip,clean:true,redraw:!o.steady||dt===0});
 }};
}
function meshStorage(stage){
 const seen=new Set(),attributes={};
 let bytes=0;
 stage.traverse(node=>{
  const geo=node.geometry;
  if(!geo)return;
  for(const [name,attr] of Object.entries({...geo.attributes,index:geo.index})){
   const raw=attr?.isInterleavedBufferAttribute?attr.data.array:attr?.array;
   if(!raw||seen.has(raw))continue;
   seen.add(raw);
   attributes[name]=(attributes[name]||0)+raw.byteLength;
   bytes+=raw.byteLength;
  }
 });
 return {bytes,attributes};
}
async function run(o){
 const env=await environment(o);
 const {gl,canvas,size}=env;
 const start=now(),{scene,draw,tag}=await (o.film?film:battle)(o,env);
 // A local render should never certify the provisional painting on a slow
 // machine. Wait for the final image, even when play has already started.
 const painted=new Set();
 scene.art.actors.traverse(node=>{
  const u=node.material?.uniforms;
  if(u?.tempera||u?.visageBox)painted.add(node.material);
 });
 if(painted.size){
  // Old comparison checkouts have no tempera materials or helper.
  const {finalPortrait}=require('node:fs').existsSync(path.join(dist,'shrine/painted-head.mjs'))?
   await load('shrine/painted-head.mjs'):{finalPortrait:p=>p};
  await Promise.all([...painted].map(m=>finalPortrait(m.userData.ready)));
 }
 function checkFaces(){
  for(const {uniforms:u} of painted){
   if(u.visageBox)assert.equal(u.visageBox.value.w,1,'Unfinished companion portrait on '+o.id);
   if(!u.tempera)continue;
   assert.equal(u.tempera.value,1,'Provisional painting on '+o.id);
   const panel=u.temperaMap.value?.image;
   assert.deepEqual([panel?.width,panel?.height],[887,887],'Missing HD portrait on '+o.id);
  }
 }
 checkFaces();
 scene.resize(o.width,o.height,1,o.quality);
 assert.deepEqual([canvas.width,canvas.height],[size.x,size.y]);
 const setup=round(now()-start),timings=[];
 const {gl:renderer,u}=scene.art,{info}=renderer;
 const history=[];
 // Read Three's counters around each pass. No timer queries or extra
 // GPU flushes, so the timings still include the cost of the whole frame.
 if(o.detail){
  const render=renderer.render;
  renderer.render=function(root,camera){
   const target=this.getRenderTarget();
   const pass=!target?'finish':root.overrideMaterial?'shadow':u.reflection.value?'mirror':'surface';
   const {calls,triangles}=info.render;
   const result=render.call(this,root,camera);
   history.at(-1).push({pass,calls:info.render.calls-calls,triangles:info.render.triangles-triangles,
    pixels:target?[target.width,target.height]:[size.x,size.y]});
   return result;
  };
 }
 try{
  for(let i=0;i<o.frames;i++){
   if(o.detail)history.push([]);
   const t=now();
   draw(i/30);gl.finish();
   timings.push(round(now()-t));
   checkFaces();
   assert.equal(gl.getError(),gl.NO_ERROR,'OpenGL error');
   assert.ok(info.render.triangles>1000,'Empty stage');
   assert.ok(info.programs.every(p=>p.diagnostics?.runnable!==false),'Shader compilation');
  }
  const pixels=new Uint8Array(size.x*size.y*4);
  gl.readPixels(0,0,size.x,size.y,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
  assert.equal(gl.getError(),gl.NO_ERROR,'Readback');
  let lo=255,hi=0;
  for(let i=0;i<pixels.length;i+=4*43){lo=Math.min(lo,pixels[i]);hi=Math.max(hi,pixels[i])}
  assert.ok(hi-lo>42,'No image contrast');
  if(o.image)await sharp(pixels,{raw:{width:size.x,height:size.y,channels:4}}).flip().webp({quality:Number(o.webp||90)}).toFile(o.image);
  const report={
   battle:o.id,edition:o.edition,heroic:o.heroic,shot:tag,pixels:[size.x,size.y],
   coarse:o.coarse,mode:o.quality,msaa:size.samples,blurPixels:round(Math.max(0,u.lensSpec?.value.y||0)),relief:round(u.detailTier.value),
   engraving:u.cuts.value?.image?.width||0,shadow:u.shadowInk.value?.image?.width||0,
   ...info.memory,drawCalls:info.render.calls,triangles:info.render.triangles,programs:info.programs.length,
   setupMs:setup,firstFrameMs:timings[0],medianWarmMs:timings.length>1?median(timings.slice(1)):null
  };
  if(o.detail)Object.assign(report,{sources:env.textures,frameMs:timings,renderer:gl.getParameter(gl.RENDERER),
   offscreen:env.offscreen,redraw:o.steady?'on demand':'forced',passes:history,
   meshes:meshStorage(scene.art.stage)});
  console.log(JSON.stringify(report));
 }finally{
  if(scene.dispose)scene.dispose();else scene.art.gl.dispose();
  gl.destroy?.();
 }
}
if(require.main===module)run(options(process.argv.slice(2))).catch(e=>{console.error(e);process.exitCode=1});
else module.exports={environment,options,load};
