// Positions are fractions of the painting, never the viewport. Keep labels
// and hit areas in screen pixels while the panorama moves beneath them.
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
export function compose(w,h,ratio,zoom=1,u=.5,v=.5){
 const z=clamp(zoom,1,2.25),width=Math.max(w,h*ratio)*z,height=width/ratio;
 const x=clamp(w*.5-width*u,w-width,0),y=clamp(h*.5-height*v,h-height,0);
 return {x,y,width,height,z,u:(w*.5-x)/width,v:(h*.5-y)/height};
}
// The doors and hanging emblems in the painting are live, as well as the
// labelled signs. A click on a roof, the river or a passing boat does nothing.
export function doorway(sites,x,y){
 return sites.find(({door:[left,right,top,bottom]})=>x>=left&&x<=right&&y>=top&&y<=bottom)?.id;
}
// Ferry Steps has a dedicated painted plate. Keep it visible in V4 instead
// of replacing it with the differently composed procedural waterfront.
export function useRelief(act,edition,illumination,view){
 if(edition!=='v3'||view==='paint')return false;
 return !(illumination==='v4'&&Number(act)===5&&view!=='relief');
}
export function panorama(root,sites,home,enter){
 const surface=root.querySelector('.vh-view'),field=surface.querySelector('.vh-paint'),art=field.querySelector('img');
 const controls=root.querySelector('.vh-viewtools'),signs=[...field.querySelectorAll('.vh-sign')];
 const abort=new AbortController(),listen=(el,key,fn,options)=>el.addEventListener(key,fn,{signal:abort.signal,...options});
 let ratio=16/9,frame=null,w=0,h=0,base=null,swallow=false,live;
 const pointers=new Map();
 function paint(u,v,z){
  frame=compose(w,h,ratio,z,u,v);
  field.style.width=frame.width+'px';field.style.height=frame.height+'px';
  field.style.transform='translate('+frame.x+'px,'+frame.y+'px)';
  controls.querySelector('[data-lens=in]').disabled=frame.z>=2.25;
  controls.querySelector('[data-lens=out]').disabled=frame.z<=1;
  root.dataset.pan=frame.width>w+12?'yes':'no';
  // At the home view a 4:3 tablet can just crop the two outer
  // inscriptions. Draw those slightly inward without moving the painting.
  const tablet=frame.z===1&&w/h>=1.18&&w/h<1.65;
  field.style.setProperty('--vh-scroll',(-frame.x)+'px');
  signs[0].classList.toggle('vh-near-west',tablet&&frame.x+sites[0].x*frame.width<92);
  signs.at(-1).classList.toggle('vh-near-east',tablet&&frame.x+sites.at(-1).x*frame.width>w-92);
  const cropped=frame.width>w+12&&w/h<1.2,edge=w>765?85:45;
  signs.forEach((el,i)=>{
   const x=frame.x+frame.width*sites[i].x;
   el.classList.toggle('vh-at-edge',cropped&&(x<edge||x>w-edge));
  });
  live?.move(w,h,frame);
 }
 function resize(){
  if(live?.model)return;
  const {width,height}=surface.getBoundingClientRect();
  if(!width||!height)return;
  w=width;h=height;
  if(art.naturalHeight)ratio=art.naturalWidth/art.naturalHeight;
  paint(frame?.u??home,.5,frame?.z??1);
 }
 function view(action){
  if(live?.model)return live.view(action);
  if(!frame)return;
  if(action==='reset')paint(home,.5,1);
  else if(action==='in'||action==='out')paint(frame.u,frame.v,frame.z*(action==='in'?1.24:1/1.24));
  else paint(frame.u+(action==='left'?-1:1)*Math.min(w*.6/frame.width,.175),frame.v,frame.z);
 }
 function point(){
  const [a,b=a]=pointers.values();
  return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(a.x-b.x,a.y-b.y)};
 }
 function track(e){
  const bounds=surface.getBoundingClientRect();
  pointers.set(e.pointerId,{x:e.clientX-bounds.left,y:e.clientY-bounds.top});
 }
 function reset(){
  base=pointers.size?{...point(),frame}:null;
  if(!base)surface.classList.remove('dragging');
 }
 function scale(before,anchor,after,z){
  const {width,height}=compose(w,h,ratio,z);
  paint((anchor.x-before.x)/before.width+(w/2-after.x)/width,
   (anchor.y-before.y)/before.height+(h/2-after.y)/height,z);
 }
 listen(surface,'pointerdown',e=>{
  if(live?.model)return;
  if(!frame||e.button!==0)return;
  if(!pointers.size)swallow=false;
  track(e);reset();
  // Capture on the actual door so a tap retains its button click.
  e.target.setPointerCapture?.(e.pointerId);
 });
 function at(e){
  const {left,top}=surface.getBoundingClientRect();
  return doorway(sites,(e.clientX-left-frame.x)/frame.width,(e.clientY-top-frame.y)/frame.height);
 }
 listen(surface,'pointermove',e=>{
  if(live?.model)return;
  if(!base||!pointers.has(e.pointerId)){
   if(frame&&e.pointerType==='mouse')surface.classList.toggle('door',!!at(e));
   return;
  }
  track(e);const now=point();
  if(!swallow&&Math.hypot(now.x-base.x,now.y-base.y)<6&&Math.abs(now.d-base.d)<5)return;
  swallow=true;surface.classList.add('dragging');
  scale(base.frame,base,now,base.frame.z*(base.d>2?now.d/base.d:1));
 });
 for(const key of ['pointerup','pointercancel','lostpointercapture'])listen(surface,key,e=>{
  if(pointers.delete(e.pointerId))reset();
 });
 listen(surface,'click',e=>{
  if(live?.model)return;
  if(swallow&&e.detail){e.stopPropagation();e.preventDefault();swallow=false;return}
  if(!frame||!e.detail||e.target.closest('button'))return;
  const destination=at(e);
  if(destination)enter(destination);
 },{capture:true});
 listen(surface,'wheel',e=>{
  if(live?.model)return;
  if(!frame||e.ctrlKey||!e.deltaY)return;
  e.preventDefault();const r=surface.getBoundingClientRect(),at={x:e.clientX-r.left,y:e.clientY-r.top};
  scale(frame,at,at,frame.z*Math.exp(-.002*e.deltaY));
 },{passive:false});
 listen(surface,'keydown',e=>{
  if(live?.model)return;
  const action={ArrowLeft:'left',ArrowRight:'right',Home:'reset','+':'in','=':'in','-':'out'}[e.key];
  if(action){e.preventDefault();view(action)}
 });
 listen(surface,'focusin',e=>{
  if(live?.model)return;
  const button=e.target.closest('[data-site]');
  if(!button||pointers.size||!frame)return;
  const r=button.getBoundingClientRect();
  if(r.left>=4&&r.right<w-4&&r.top>=4&&r.bottom<h-4&&!button.classList.contains('vh-at-edge'))return;
  const {x,y}=sites.find(s=>s.id===button.dataset.site);
  paint(x,y,frame.z);
 });
 listen(art,'load',resize);
 const observer=new ResizeObserver(resize);
 observer.observe(surface);resize();
 // Keep the illustrated shops operable through every loading state, and
 // share the panorama transform with the relief. The canvas never handles
 // input and can disappear at any point without orphaning an open shop.
 const edition=globalThis.document?.documentElement?.dataset;
 const requestedView=new URLSearchParams(globalThis.location?.search).get('view');
 if(useRelief(root.dataset.act,edition?.edition,edition?.illumination,requestedView)){
  const original=sites;
  const locate=points=>{
   sites=points?original.map(site=>({...site,...points[site.id]})):original;
   signs.forEach((el,i)=>{
    el.style.setProperty('--site-x',100*sites[i].x+'%');
    el.style.top=100*sites[i].y+'%';
   });
   if(frame)paint(frame.u,frame.v,frame.z);
  };
  import('../v3/settlements/relief.mjs').then(async ({illuminate})=>{
   if(abort.signal.aborted)return;
   live=await illuminate(root,surface,art,abort.signal,locate);
   if(live&&frame)live.move(w,h,frame);
  }).catch(error=>{
   if(!abort.signal.aborted)console.warn('Using the village painting.',error);
  });
 }
 return {view,destroy(){abort.abort();observer.disconnect()}};
}
