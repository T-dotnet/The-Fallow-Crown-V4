import {TextureLoader} from './vendor/three.module.min.js';

// Cloth and face materials copy the stage's uniforms by reference.
// Separate canvases can show the same hero without waking each other.
const owner=paint=>paint.uniforms.faceMap||paint;
const completed=new WeakMap(),updates=new WeakMap();
export const finalPortrait=ready=>completed.get(ready)||ready;

// The optional close-up filter precedes both projection functions. Older
// materials have no insertion point and still accept a simple prefix.
export function projectPortrait(fragment,layer){
 const slot='// Portrait projection';
 return fragment.includes(slot)?fragment.replace(slot,layer):layer+fragment;
}

// A failed detail request must restore the compact landmarks as well as
// its pixels. Keep the selected edition on the shared texture itself.
export function loadPortrait(paint,url,name){
 const loader=new TextureLoader();
 const compact=()=>loader.loadAsync(url.href);
 if(!name||!paint.uniforms.faceMap?.value?.userData?.closePortraits)return compact();
 const detail=new URL('../v4/art/detail/'+name+'.webp',import.meta.url);
 return loader.loadAsync(detail.href).then(texture=>{
  texture.userData.closePortrait=true;
  return texture;
 },compact);
}

// Let play start with the canvas drawing on a slow connection. Keep the
// actual upload available to captures, even if the first-frame wait ends.
export function portraitReady(paint,done){
 const ready=new Promise((resolve,reject)=>{
  const timeout=setTimeout(resolve,1800,false);
  done.then(bound=>{
   clearTimeout(timeout);
   resolve(bound);
   if(bound)updates.get(owner(paint))?.();
  },error=>{clearTimeout(timeout);reject(error)});
 });
 completed.set(ready,done);
 return ready;
}

// A normal draw already picks up the latest bindings. Only replay an
// idle frame, once per batch, without stepping the simulation or film.
export function portraitFrames(paint,replay){
 const key=owner(paint);
 let last,pending;
 function remember(frame){
  if(pending!==undefined)cancelAnimationFrame(pending);
  pending=undefined;
  last=frame;
 }
 updates.set(key,()=>{
  if(!last||pending!==undefined)return;
  if(last.onPortrait){last.onPortrait();return}
  if(typeof requestAnimationFrame!=='function')return;
  pending=requestAnimationFrame(()=>{
   pending=undefined;
   if(last)replay(last);
  });
 });
 paint.addEventListener('dispose',()=>{
  remember(null);
  updates.delete(key);
 });
 return remember;
}
