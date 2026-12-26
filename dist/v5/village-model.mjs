// A live harbour replaces its painting only after the first successful
// frame. Projection, picking and the visible signs share that same frame.
import {clamp} from '../shrine/forge.mjs';
import {densityChanges,villageQuality} from '../shrine/resolution.mjs';
import {mountHarbour} from './village-light.mjs';
import {homePose,villageFrame,shopPoints,spreadSigns,nearestDoor,rimPoint,harbours,harbourLens} from './village-frame.mjs';
import {modelTools,modelKey,pointAt,placeNote} from './village-tools.mjs';

export function harbour({art,canvas,root,scene,act,signal,prefs,capture,plate,release}){
 const arcade=act===3;
 const surface=arcade?canvas:root.querySelector('.vh-view');
 const panel=root.querySelector('dialog'),head=root.querySelector('.mn-head,.vh-head'),foot=root.querySelector('.landing,.vh-foot');
 const layer=root.querySelector('.shops,.vh-paint');
 const points=shopPoints(act,scene.anchors).map(p=>({...p,node:layer.querySelector(arcade?'[data-shop='+p.id+']':'[data-site='+p.id+']')}));
 const pointers=new Map(),events=new AbortController();
 const on=(node,type,fn,opts)=>node?.addEventListener(type,fn,{...opts,signal:events.signal});
 const pose=homePose();
 let view,area,tools,stop,finish,watch,grab,raf=0,dirty=true,last=0,closed=false,ready=false;
 const motion=window.matchMedia('(prefers-reduced-motion: reduce)');

 const previous=layer.getAttribute('style');
 const original=points.map(p=>p.node.getAttribute('style'));
 const restore=(node,style)=>style===null?node.removeAttribute('style'):node.setAttribute('style',style);

 function close(){
  if(closed)return;
  closed=true;events.abort();stop?.();watch?.disconnect();tools?.remove();finish?.dispose();
  cancelAnimationFrame(raf);
  delete root.dataset.relief;
  surface.style.removeProperty('cursor');surface.classList.remove('dragging');
  restore(layer,previous);
  for(const [i,p] of points.entries()){
   restore(p.node,original[i]);p.node.classList.remove('v-outside','pointed','v-above');
  }
  if(plate){plate.style.removeProperty('visibility');canvas.remove()}
  else canvas.removeAttribute('tabindex');
  release();
 }
 function queue(){
  if(!closed&&!raf&&!document.hidden&&(!panel?.open||dirty))raf=requestAnimationFrame(draw);
 }
 function layout(){
  const {w,top,bottom}=area,k=w/view.span;
  const rows=[[],[]],origin=layer.getBoundingClientRect(),bar=tools.nav.getBoundingClientRect();
  for(const p of points){
   const [cx,cy]=art.project(p.door);
   const [x,y]=art.project(p.sign||rimPoint(harbours[act],p.door,view.yaw));
   Object.assign(p,{cx,cy,rx:Math.max(22,p.rx*k*Math.cos(view.yaw)),ry:Math.max(22,p.ry*k),
    x,y,width:p.node.offsetWidth,height:p.node.offsetHeight});
   const outside=cx<0||cx>w||cy+p.ry*k<top||cy-p.ry*k>bottom;
   p.node.classList.toggle('v-outside',outside);
   if(!outside)rows[Number(p.upper)].push(p);
  }
  const available=bar.height>bar.width?bar.left-3:w;
  for(const row of rows){
   const width=items=>items.reduce((sum,p)=>sum+p.width+6,8);
   // On a phone preserve the nearest full-size signs. The fixed service
   // row still opens every building, including ones behind the camera.
   if(width(row)>available){
    row.sort((a,b)=>Math.abs(a.x-w/2)-Math.abs(b.x-w/2));
    while(row.length>1&&width(row)>available)row.pop().node.classList.add('v-outside');
   }
   for(const p of spreadSigns(row,available)){
    const {node,upper,left,width,height}=p;
    const min=left+width>bar.left&&left<bar.right?bar.bottom+5:top+4;
    const y=clamp(p.y+(upper?-height-8:9),min,bottom-height-5);
    node.style.left=Math.round(left+width/2-origin.left)+'px';
    node.style.top=Math.round(y-origin.top)+'px';
    node.style.setProperty('--pin',clamp(p.x-left,15,width-15)+'px');
    placeNote(node,left+width/2,w);
   }
  }
 }
 function draw(now){
  raf=0;
  if(closed||document.hidden||panel?.open&&!dirty)return;
  try{
   const still=prefs.reduce||capture;
   if(dirty||now-last>=1000/23){
    if(dirty)view=villageFrame(act,area,pose);
    const time=still?2.36:now/1000;
    scene.tick(time,view,still);finish.tick(time);
    if(arcade)art.u.beacon.value=.807+.064*Math.sin(time*3.74);
    art.draw({...view,time,redraw:dirty,focusBand:harbourLens(act,view,pose.zoom)});
    if(!ready){
     ready=true;
     canvas.style.removeProperty('visibility');
     if(plate)plate.style.visibility='hidden';
     else canvas.tabIndex=0;
     root.dataset.relief='ready';
     tools=modelTools(root,act,command,id=>{
      const door=points.find(p=>p.id===id)?.door;
      if(finish.illuminate(door)){dirty=true;queue()}
     },(press,event)=>{down(press,true);move(event)});
     for(const p of points){p.node.classList.remove('vh-at-edge','vh-near-west','vh-near-east');p.node.classList.toggle('v-above',p.upper)}
    }
    if(dirty)layout();
    dirty=false;last=now;
   }
   if(!still)queue();
  }catch(error){close();console.warn('Using the village painting.',error)}
 }
 function resize(force=false){
  const w=canvas.clientWidth,h=canvas.clientHeight;
  if(!w||!h||closed)return;
  const top=head.getBoundingClientRect().bottom,bottom=foot.getBoundingClientRect().top;
  if(force!==true&&area&&area.w===w&&area.h===h&&area.top===top&&area.bottom===bottom)return;
  area={w,h,top,bottom};
  art.resize(w,h,1,villageQuality(w,h,prefs.quality));dirty=true;queue();
 }
 function adjust(dx=0,dy=0,factor=1){
  if(!view||closed)return;
  const k=view.span/area.w;
  pose.zoom=clamp(pose.zoom*factor,view.minZoom,2.85);
  pose.u-=dx*k;pose.v+=dy*k;
  const next=villageFrame(act,area,pose);
  pose.u=next.u;pose.v=next.v;
  if(pose.zoom<=view.minZoom+.001)pose.u=pose.v=0;
  dirty=true;queue();
 }
 function rotate(yaw,pitch=0){
  pose.yaw=clamp(pose.yaw+yaw,-.57,.57);
  pose.pitch=clamp(pose.pitch+pitch,-.11,.25);
  adjust();
 }
 function command(id){
  if(id==='reset')Object.assign(pose,homePose());
  if(id==='left'||id==='right')return rotate(id==='left'?-.155:.155);
  // One step out of a portrait close-up shows the complete tray.
  if(view.portrait&&id==='out'&&pose.zoom<=1.001)pose.zoom=view.minZoom;
  else if(view.portrait&&id==='in'&&pose.zoom<1)pose.zoom=1;
  else return adjust(0,0,id==='in'?1.26:id==='out'?1/1.26:1);
  adjust();
 }
 const hit=e=>nearestDoor(points,e.clientX,e.clientY);
 function indicate(next){
  for(const p of points)if(p!==next)pointAt(p.node,false);
  if(next)pointAt(next.node,true);
  surface.style.cursor=next?'pointer':'';
 }
 const gap=()=>{
  const [a,b]=pointers.values();
  return b?Math.max(8,Math.hypot(a.x-b.x,a.y-b.y)):0;
 };
 function down(e,draggingSign=false){
  if(!ready||e.button!==0||pointers.size>=2||!draggingSign&&e.target.closest('button,a'))return;
  grab=pointers.size?null:{id:e.pointerId,x:e.clientX,y:e.clientY,shop:hit(e)};
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});surface.setPointerCapture(e.pointerId);
 }
 function move(e){
  const old=pointers.get(e.pointerId);
  if(!old){if(!pointers.size&&e.pointerType==='mouse')indicate(e.target.closest('button,a')?null:hit(e));return}
  if(grab&&Math.hypot(e.clientX-grab.x,e.clientY-grab.y)<7)return;
  grab=null;indicate(null);surface.classList.add('dragging');
  const dx=e.clientX-old.x,dy=e.clientY-old.y,before=gap();
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(before)adjust(dx/2,dy/2,gap()/before);
  else if(!e.shiftKey&&(pose.zoom>1.25||view.portrait&&view.span<20))adjust(dx,dy);
  else rotate(-dx*.0042,dy*.0029);
 }
 function up(e){
  if(e.type==='lostpointercapture'&&e.target!==surface)return;
  if(!pointers.delete(e.pointerId))return;
  const enter=e.type==='pointerup'&&e.pointerId===grab?.id&&grab.shop&&grab.shop===hit(e)&&
   Math.hypot(e.clientX-grab.x,e.clientY-grab.y)<7;
  grab=null;surface.classList.remove('dragging');indicate(null);
  if(enter)hit(e).node.click();
 }
 try{
  finish=mountHarbour(art,act);
  on(canvas,'webglcontextlost',close);
  on(signal,'abort',close);
  on(motion,'change',()=>{dirty=true;queue()});
  on(document,'visibilitychange',()=>{if(!document.hidden){resize();queue()}});
  on(window,'pagehide',e=>{if(!e.persisted)close()});on(window,'pageshow',()=>{resize();queue()});
  on(panel,'close',queue);
  on(surface,'pointerdown',down);on(surface,'pointermove',move);on(surface,'pointerleave',()=>indicate(null));
  for(const type of ['pointerup','pointercancel','lostpointercapture'])on(surface,type,up);
  on(surface,'wheel',e=>{
   if(e.ctrlKey||!e.deltaY)return;
   e.preventDefault();adjust(0,0,Math.exp(-clamp(e.deltaY,-200,200)*.0018));
  },{passive:false});
  on(window,'keydown',e=>{
   if(!tools||panel?.open||e.defaultPrevented)return;
   const op=modelKey(e);
   if(op){e.preventDefault();return tools.run(op)}
   if(e.target!==surface||e.ctrlKey||e.metaKey||e.altKey)return;
   const step={ArrowLeft:[60,0],ArrowRight:[-60,0],ArrowUp:[0,60],ArrowDown:[0,-60]}[e.key];
   if(step){e.preventDefault();adjust(...step)}
  });
  watch=new ResizeObserver(resize);
  for(const node of [head,foot,canvas])watch.observe(node);
  stop=densityChanges(()=>resize(true));
  resize();
  if(raf){cancelAnimationFrame(raf);draw(performance.now())}
  document.fonts.ready.then(()=>{if(!closed&&ready)layout()});
 }catch(error){close();throw error}
 return {get model(){return ready&&!closed},move(){},view:command};
}
