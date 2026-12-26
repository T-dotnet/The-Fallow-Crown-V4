import {isV5} from '../v5/film/edition.mjs';
import {densityChanges,villageQuality} from '../shrine/resolution.mjs';
import {makePaint} from '../shrine/lacquer.mjs';
import {axes} from '../shrine/director.mjs';
import {add,mul,clamp,rgb} from '../shrine/forge.mjs';
import {viewSettings} from '../v2/preferences.mjs';
import {buildTown,townView,marketView} from './town-island.mjs';
import {courtFinish} from './land-finish.mjs';

// Frame the whole relief between the actual safe areas, including the
// second row of actions on narrow screens. Pan is measured in world units.
export function townFrame({w,h,top,bottom,trader},zoom=1,x=0,y=0){
 const tall=clamp(((bottom-top)/w-.814)/.67);
 const preset=trader?marketView:{...townView,pitch:townView.pitch+.236*tall};
 const {up,right,toward}=axes(preset.yaw,preset.pitch);
 const span=trader?Math.max(marketView.span,w/h*5.4):Math.max(townView.span-2.63*tall,10.23*w/(bottom-top))/zoom;
 // The provisions panel changes sides in portrait. Frame the bottle
 // counter inside the visible window, clear of the lower quotation.
 const cx=trader?trader.left+trader.width*.5:w*.5;
 const cy=trader?trader.top+trader.height*(trader.width<w*.9 ? .384 : .5):(top+bottom)*.5;
 const dx=(w*.5-cx)*span/w+clamp(x,-6.36,6.36);
 const dy=(cy-h*.5)*span/w+clamp(y,-3.14,3.14);
 let look=add(add(preset.look,mul(right,dx)),mul(up,dy));
 if(w<h)look=add(look,mul(toward,19));
 return {...preset,look,span};
}

// Keep every merchant tappable even when the player pans to one facade.
// Stays expressed in the shops nav's own coordinate system.
export function placard(id,[x,y],{left,top,width,height},w,h){
 const west=id==='workshop'||id==='tavern',upper=id==='workshop'||id==='jobs';
 const lo=west?0:width/2+3,hi=west?width/2-3:width;
 const mid=height/2,slack=Math.min(height*.046,16);
 const ymin=upper?0:mid+slack,ymax=upper?mid-slack:height;
 const air=height*clamp((height/width-.71)*.298,0,.193);
 const outward=clamp((width-2.55*height)*.218,0,72);
 return [clamp(x-left+(west?-outward:outward),lo+w/2,hi-w/2),clamp(y-top+(upper?-air:air),ymin+h/2,ymax-h/2)];
}

export async function relief(el,ctx){
 const market=ctx.screen==='market',canvas=el.querySelector('.mn-island');
 const festival=globalThis.document?.documentElement?.dataset?.edition==='v3';
 const prefs=viewSettings(ctx.edition,festival?'high':undefined);
 const art=await makePaint(canvas,courtFinish);
 const model=isV5()&&!market;
 const base=buildTown(art,model),u=art.u;
 const scene=festival?(await import('../v3/settlements/river.mjs')).people(art,base,3):base;
 const head=el.querySelector('.mn-head'),foot=el.querySelector('.landing'),shops=el.querySelector('.shops');
 const points=new Map();
 const events=new AbortController(),on=(node,type,fn,opts)=>node.addEventListener(type,fn,{...opts,signal:events.signal});
 let bounds,frame,zoom=1,x=0,y=0,last=0,raf=0,dirty=true,closed=false;
 u.climate.value=17;u.night.value=.289;u.veil.value=.009;u.tide.value=0;u.sea.value=0;
 u.horizon.value.set(...rgb('24505b'));u.deepTint.value.set(...rgb('113749'));u.shoalTint.value.set(...rgb('247a79'));
 u.flame.value.set(0,2.11,-1.321);
 art.water.scale.setScalar(1.3);
 if(model){
  const {harbour}=await import('../v5/village-model.mjs');
  return harbour({root:el,act:3,art,canvas,scene,prefs,capture:ctx.capture,release(){
   const materials=new Set([art.paint,art.finish]);
   art.stage.traverse(node=>{node.geometry?.dispose();if(node.material)materials.add(node.material)});
   for(const material of materials)material.dispose();
   art.gl.dispose();
  }});
 }
 function labels(){
  if(!shops)return;
  const area=shops.getBoundingClientRect();
  const positions=[...shops.querySelectorAll('[data-shop]')].map(node=>{
   const id=node.dataset.shop;
   return [node,...placard(id,art.project(scene.anchors[id]),area,node.offsetWidth,node.offsetHeight)];
  });
  for(const [node,left,top] of positions){
   node.style.left=left+'px';node.style.top=top+'px';
  }
 }
 function queue(){
  if(!raf&&!closed&&!document.hidden)raf=requestAnimationFrame(update);
 }
 function update(t){
  raf=0;
  if(closed||document.hidden)return;
  const steady=ctx.capture||prefs.reduce;
  if(dirty||t-last>=1000/23){
   if(dirty)frame=townFrame(bounds,zoom,x,y);
   const seconds=steady?2.36:t/1000;
   scene.tick(seconds);
   u.beacon.value=.807+.064*Math.sin(seconds*3.74);
   art.draw({...frame,time:seconds,redraw:dirty});
   if(dirty)labels();
   dirty=false;last=t;
  }
  if(!steady)queue();
 }
 function size(){
  const w=canvas.clientWidth,h=canvas.clientHeight;
  if(!w||!h)return;
  bounds={w,h,top:head.getBoundingClientRect().bottom,bottom:foot?.getBoundingClientRect().top??h,
   trader:el.querySelector('.trader')?.getBoundingClientRect()};
  art.resize(w,h,1,villageQuality(w,h,prefs.quality));
  dirty=true;queue();
 }
 function shift(dx=0,dy=0,scale=1){
  zoom=clamp(zoom*scale,.79,2.72);
  x=clamp(x-dx*frame.span/bounds.w,-6.36,6.36);
  y=clamp(y+dy*frame.span/bounds.w,-3.14,3.14);
  dirty=true;queue();
 }
 function command(id){
  if(id==='reset'){x=0;y=0;zoom=1}
  shift(0,0,id==='in'?1.213:id==='out'?1/1.213:1);
 }
 if(!market){
  for(const b of el.querySelectorAll('[data-lens]'))on(b,'click',()=>command(b.dataset.lens));
  const distance=()=>{
   const [a,b]=points.values();
   return Math.max(12,Math.hypot(a[0]-b[0],a[1]-b[1]));
  };
  on(canvas,'pointerdown',e=>{
   if(e.button!==0||points.size>=2)return;
   canvas.setPointerCapture(e.pointerId);
   points.set(e.pointerId,[e.clientX,e.clientY]);
  });
  on(canvas,'pointermove',e=>{
   if(!points.has(e.pointerId))return;
   const before=points.size===2?distance():0,[a,b]=points.get(e.pointerId);
   points.set(e.pointerId,[e.clientX,e.clientY]);
   const dx=e.clientX-a,dy=e.clientY-b;
   if(before)shift(dx/2,dy/2,distance()/before);
   else shift(dx,dy);
  });
  for(const key of ['pointerup','pointercancel','lostpointercapture'])on(canvas,key,e=>points.delete(e.pointerId));
  on(canvas,'wheel',e=>{
   e.preventDefault();
   shift(0,0,Math.exp(-clamp(e.deltaY,-181,181)*.0018));
  },{passive:false});
  on(canvas,'keydown',e=>{
   const move={ArrowLeft:[61,0],ArrowRight:[-61,0],ArrowDown:[0,-61],ArrowUp:[0,61]}[e.key];
   const op={Home:'reset','+':'in','=':'in','-':'out'}[e.key];
   if(!move&&!op)return;
   e.preventDefault();
   if(move)shift(...move);
   else command(op);
  });
 }
 // Keep the fully working illuminated painting if 3D is unavailable.
 size();
 if(raf)cancelAnimationFrame(raf);
 update(performance.now());
 el.dataset.relief='ready';
 if(!market)canvas.tabIndex=0;
 labels();
 const watch=new ResizeObserver(size);
 for(const node of [canvas,head,foot,shops])if(node)watch.observe(node);
 const stopDensity=densityChanges(size);
 function end(){
  if(closed)return;
  closed=true;watch.disconnect();stopDensity();events.abort();
  if(raf)cancelAnimationFrame(raf);
  delete el.dataset.relief;
  canvas.removeAttribute('tabindex');
  for(const a of el.querySelectorAll('[data-shop]'))a.removeAttribute('style');
  art.stage.traverse(o=>o.geometry?.dispose());art.paint.dispose();art.gl.dispose();
 }
 on(canvas,'webglcontextlost',end);
 on(document,'visibilitychange',()=>{if(!document.hidden)size()});
 on(window,'pagehide',end);
}
