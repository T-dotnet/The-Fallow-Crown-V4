import {Scene,Mesh,PlaneGeometry,OrthographicCamera,WebGLRenderer,WebGLRenderTarget,
 DepthTexture,MeshBasicMaterial,DoubleSide,NearestFilter} from '../../shrine/vendor/three.module.min.js';
import {cos,sin,PI} from '../../shrine/forge.mjs';
import {reliefData,regionOf} from './coast.mjs';
import {paints} from './enamel.mjs';

// The orthographic projection matches the old discovery map at sea level.
// A pin has one position in both views, even during a two-finger gesture.
export function cameraBounds({x,y,w,width,height}){
 const pixels=w/16.72;
 return {left:-8.36-x/pixels,right:-8.36+(width-x)/pixels,
  top:4.705+y/pixels,bottom:4.705-(height-y)/pixels};
}
export function relief(world,onLost){
 const canvas=document.createElement('canvas');
 const gl=canvas.getContext('webgl2',{alpha:false,antialias:true,powerPreference:'low-power'});
 if(!gl||gl.isContextLost())return;
 const renderer=new WebGLRenderer({canvas,context:gl,antialias:true});
 const scene=new Scene(),camera=new OrthographicCamera(-8,8,4,-4,.05,156);
 const paint=paints(),water=new Mesh(new PlaneGeometry(132,132),paint.sea);
 camera.position.set(0,61*sin(.67),61*cos(.67));
 camera.lookAt(0,0,0);camera.updateMatrixWorld();
 const sun=new OrthographicCamera(-12,12,10,-10,1,52);
 sun.position.set(-15.6,20,10.2);sun.lookAt(0,0,0);sun.updateMatrixWorld();
 const white=new MeshBasicMaterial({side:DoubleSide});
 const depth=new WebGLRenderTarget(1,1,{minFilter:NearestFilter,magFilter:NearestFilter,generateMipmaps:false});
 depth.depthTexture=new DepthTexture(1,1);
 paint.lighting.sun.value.multiplyMatrices(sun.projectionMatrix,sun.matrixWorldInverse);
 function shadows(low){
  const n=Math.min(renderer.capabilities.maxTextureSize,low?768:1536);
  depth.setSize(n,n);paint.lighting.pixel.value=1/n;
  scene.overrideMaterial=white;water.visible=false;
  try{renderer.setRenderTarget(depth);renderer.render(scene,sun)}
  finally{renderer.setRenderTarget(null);scene.overrideMaterial=null;water.visible=true}
  paint.lighting.reliefDepth.value=depth.depthTexture;
 }
 water.rotation.x=-PI/2;water.position.y=-.3;
 scene.add(water);
 canvas.setAttribute('aria-hidden','true');
 // Keep the canvas above the old paint surfaces, inside their own stacking
 // context. The sibling folio holds everything the player can tap.
 world.style.isolation='isolate';
 Object.assign(canvas.style,{position:'absolute',inset:'0',width:'100%',height:'100%',zIndex:'2',pointerEvents:'none'});
 canvas.hidden=true;
 canvas.dataset.atlas='relief';
 world.append(canvas);
 let models=[],vessels=[],key,last=-100,raf=0,state,disposed=false;
 const stop=()=>{cancelAnimationFrame(raf);raf=0};
 const clear=()=>{
  const used=new Set();
  for(const mesh of models){
   scene.remove(mesh);used.add(mesh.geometry);
  }
  for(const g of used)g.dispose();
  models=[];vessels=[];
 };
 function build(next){
  const {coords,visible,selected,cleared}=next;
  const nextKey=[regionOf(coords),...visible,selected,next.low,...cleared].join('.');
  if(key===nextKey)return;
  const data=reliefData(coords,visible,selected,cleared);
  clear();
  paint.chart(data,selected);
  const add=geometry=>{
   const mesh=new Mesh(geometry,paint.surface);
   scene.add(mesh);models.push(mesh);return mesh;
  };
  add(data.m.geometry());add(data.rocks.geometry());
  shadows(next.low);
  if(data.vessels.length){
   const boat=data.boat.geometry();
   for(const v of data.vessels){
    const mesh=add(boat);mesh.scale.setScalar(v.size);vessels.push({...v,mesh});
   }
  }
  key=nextKey;
 }
 function draw(now){
  const t=state.still?2.8:now*.001;
  paint.seconds.value=t;
  for(const {pos,yaw,mesh} of vessels){
   mesh.position.set(pos[0]+.096*cos(t*.51+yaw),-.30+.011*sin(t*2.1+yaw),pos[2]+.179*sin(.34*t+yaw));
   mesh.rotation.set(.053*sin(t*1.8+yaw),yaw+.167*sin(.57*t+yaw),.072*cos(1.66*t));
  }
  renderer.render(scene,camera);last=now;
 }
 function tick(now){
  raf=0;
  if(!state||disposed||document.hidden)return;
  if(!canvas.isConnected){dispose();return}
  if(now-last>=1000/24)draw(now);
  if(!state.still)raf=requestAnimationFrame(tick);
 }
 function place(next){
  if(disposed||gl.isContextLost())return false;
  build(next);state=next;
  const {width,height,low}=next;
  const ratio=Math.min(devicePixelRatio||1,low?1:2,Math.sqrt((low?640000:2220000)/width/height));
  const pw=Math.round(width*ratio),ph=Math.round(height*ratio);
  if(canvas.width!==pw||canvas.height!==ph)renderer.setSize(pw,ph,false);
  Object.assign(camera,cameraBounds(next));camera.updateProjectionMatrix();
  draw(performance.now());canvas.hidden=false;
  world.dataset.model='relief';
  if(next.still)stop();
  else if(!raf&&!document.hidden)raf=requestAnimationFrame(tick);
  return true;
 }
 function hide(){
  stop();state=null;canvas.hidden=true;delete world.dataset.model;
 }
 function visibility(){
  stop();
  if(!document.hidden&&state&&!state.still)raf=requestAnimationFrame(tick);
 }
 function lost(e){e.preventDefault();dispose();onLost()}
 function dispose(){
  if(disposed)return;
  disposed=true;hide();clear();
  document.removeEventListener('visibilitychange',visibility);
  canvas.removeEventListener('webglcontextlost',lost);
  water.geometry.dispose();paint.sea.dispose();paint.surface.dispose();depth.dispose();white.dispose();
  renderer.dispose();canvas.remove();
 }
 document.addEventListener('visibilitychange',visibility);
 canvas.addEventListener('webglcontextlost',lost);
 return {place,hide,dispose};
}
