import {isV5} from '../../v5/film/edition.mjs';
import {makePaint} from '../../shrine/lacquer.mjs';
import {densityChanges,villageQuality} from '../../shrine/resolution.mjs';
import {courtFinish} from '../../varda/land-finish.mjs';
import {viewSettings} from '../../v2/preferences.mjs';
import {settlement,frameFor,directions} from './districts.mjs';

function release(art){
 if(!art)return;
 const materials=new Set([art.paint]);
 art.stage.traverse(node=>{
  node.geometry?.dispose();
  if(node.material)materials.add(node.material);
 });
 for(const material of materials)material.dispose();
 art.gl.dispose();
 // A single trip can visit both ports many times within one document.
 // Return the shadow, reflection and colour targets to the GPU promptly.
 if(!art.gl.getContext().isContextLost())art.gl.forceContextLoss?.();
}

// One orthographic stage beneath the original doors. Work is deferred to
// the first frame after the painting so the signs can already be tapped.
export async function illuminate(root,surface,plate,signal,locate,renderer=makePaint){
 const canvas=document.createElement('canvas');
 canvas.setAttribute('aria-hidden','true');
 canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;visibility:hidden;pointer-events:none';
 const prefs=viewSettings(root.dataset.edition,'high');
 const capture=new URLSearchParams(location.search).has('capture');
 if(!capture)await new Promise(resolve=>requestAnimationFrame(resolve));
 if(signal.aborted)return;
 const context=canvas.getContext?.('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance'});
 if(!context)return;
 let art;
 try{art=await renderer(canvas,courtFinish)}
 catch(error){
  context.getExtension?.('WEBGL_lose_context')?.loseContext();
  throw error;
 }
 if(signal.aborted||art.gl.getContext().isContextLost()){release(art);return}
 if(isV5()){
  const {harbour}=await import('../../v5/village-model.mjs');
  if(signal.aborted){release(art);return}
  const act=Number(root.dataset.act);
  let scene;
  try{scene=settlement(art,act,true);surface.prepend(canvas)}
  catch(error){release(art);throw error}
  return harbour({root,act,art,canvas,scene,prefs,capture,plate,signal,release(){
   art.finish.dispose();release(art);
   if(!signal.aborted)locate(null);
  }});
 }
 const dialog=root.querySelector('.vh-desk'),events=new AbortController();
 const on=(target,name,fn)=>target?.addEventListener(name,fn,{signal:events.signal});
 let scene,frame,w,h,pan,raf=0,dirty=false,seen=false,closed=false,last=0,stop;
 function close(){
  if(closed)return;
  closed=true;
  if(raf)cancelAnimationFrame(raf);
  stop?.();events.abort();canvas.remove();
  if(seen){
   plate.style.removeProperty('visibility');delete root.dataset.relief;
   if(!signal.aborted)locate(null);
  }
  release(art);
 }
 function queue(){
  if(!closed&&!raf&&frame&&!document.hidden&&(!dialog?.open||dirty))raf=requestAnimationFrame(draw);
 }
 function draw(now){
  raf=0;
  if(closed||document.hidden||dialog?.open&&!dirty)return;
  const still=capture||prefs.reduce;
  try{
   if(dirty||now-last>=1000/23||still){
    const time=still?2.36:now/1000;
    scene.tick(time);
    art.draw({...frame,time,redraw:dirty});
    last=now;dirty=false;
    if(!seen){
     seen=true;
     canvas.style.visibility='visible';
     plate.style.visibility='hidden';
     root.dataset.relief='ready';
     locate(directions(scene.anchors));
    }
   }
   if(!still)queue();
  }catch(error){close();console.warn('Using the village painting.',error)}
 }
 function move(width,height,view,force=false){
  if(closed||!width||!height)return;
  const resize=w!==width||h!==height||force;
  if(!resize&&view.z===pan.z&&view.u===pan.u&&view.v===pan.v)return;
  try{
   w=width;h=height;pan=view;
   if(resize)art.resize(w,h,1,villageQuality(w,h,prefs.quality));
   frame=frameFor(w,h,pan.u,pan.v,pan.z);
   dirty=true;queue();
  }catch(error){close();console.warn('Using the village painting.',error)}
 }
 function refresh(){if(frame)move(w,h,pan,true)}
 try{
  on(canvas,'webglcontextlost',close);
  on(signal,'abort',close);
  scene=settlement(art,root.dataset.act);
  surface.prepend(canvas);
  on(dialog,'close',queue);
  on(document,'visibilitychange',refresh);
  on(globalThis.matchMedia?.('(prefers-reduced-motion: reduce)'),'change',refresh);
  on(window,'pagehide',e=>{if(!e.persisted)close()});
  on(window,'pageshow',refresh);
  stop=densityChanges(refresh);
 }catch(error){close();throw error}
 return {move};
}
