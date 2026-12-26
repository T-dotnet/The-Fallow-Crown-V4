import {illuminations} from './cartography.mjs';
import {createPanels} from './atlas-plates.mjs';
import {northernAtlas,winterAnchors} from './winter-cartography.mjs';
import {densityChanges} from './resolution.mjs';
import {activePin,atlasFrame,atlasPins,openingBounds,riverAnchors,needsEngraving} from './atlas-view.mjs';
import {icon} from './icons.mjs';
import {isV5} from '../v5/film/edition.mjs';

export function mapControls(name){
 const tool=(action,caption,label,sign,key)=>'<button type="button" class="seal" data-act="'+action+
  '" aria-label="'+label+'" aria-keyshortcuts="'+key+'" title="'+label+' ('+key+')">'+
  icon(sign)+'<span>'+caption+'</span></button>';
 return '<div class="map-zoom" role="group" aria-label="Map view">'+
  tool('north','Overview','Map overview','reset','Home')+tool('focus','Center','Center on '+name,'targets','End')+
  (isV5()?'<button type="button" class="seal" data-act="landscape" hidden>'+icon('map')+'<span>Paint</span></button>':'')+'</div>';
}

export function mapKey(e,camera,id,cycle){
 if(e.ctrlKey||e.altKey||e.metaKey||e.defaultPrevented)return false;
 switch(e.key){
  case 'Home':camera.focus();break;
  case 'End':camera.focus(id);break;
  case '+':case '=':camera.magnify(1.28);break;
  case '-':case '_':camera.magnify(1/1.28);break;
  case 'ArrowRight':case 'ArrowDown':cycle(1);break;
  case 'ArrowLeft':case 'ArrowUp':cycle(-1);break;
  default:return false;
 }
 e.preventDefault();return true;
}

// Each painted route uses the same camera, gesture handling and pin layout.
// A later act can supply its own painting, coordinates and fog.
export function paintedAtlas(root,read,plate){
 const $=q=>document.querySelector(q);
 const art=id=>new URL('./art/'+id,import.meta.url).href;
 const third=document.documentElement?.dataset?.campaign==='true';
 const image=document.createElement('img');image.alt='';image.id='painted';image.draggable=false;
 image.fetchPriority='high';image.decoding='async';
 $('#world').append(image);
 const plates=plate&&!plate.panels?null:createPanels(image,plate?.panels);
 let fx,coords,ready,active,detail,loading,detailView,goal;
 const scenes=new Map();
 const diorama=isV5();
 let table,carving,unavailable=false,paintOnly=false,covered=false;
 if(diorama){
  root.addEventListener('click',event=>{
   if(!event.target.closest('[data-act="landscape"]'))return;
   paintOnly=!paintOnly;
   update();
  });
 }
 function fallback(){
  if(unavailable)return;
  unavailable=true;table?.dispose();table=null;
  const button=$('[data-act=landscape]');
  if(button)button.hidden=true;
  if(detailView)update();
 }
 function liftAtlas(coords,visible,selected,cleared,still,low){
  if(!diorama||unavailable)return false;
  const button=$('[data-act=landscape]');
  if(!carving)carving=import('../v5/atlas/atlas.mjs').then(({relief})=>{
   if(!detailView){carving=null;return}
   table=relief($('#world'),fallback);
   if(!table)return fallback();
   update();
  }).catch(fallback);
  if(!table)return false;
  if(button){
   button.hidden=false;
   const label=paintOnly?'Show the 3D map':'Show the painted map';
   button.setAttribute('aria-label',label);button.title=label;
   button.lastElementChild.textContent=paintOnly?'3D':'Paint';
  }
  if(paintOnly){table.hide();return false}
  try{
   return table.place({...detailView,width:innerWidth,height:innerHeight,coords,visible,selected,cleared,still,low});
  }catch{unavailable=true;table.dispose();table=null;if(button)button.hidden=true;return false}
 }
 function loadDetail(){
  loading=import('./atlas-detail.mjs').then(({engraving})=>{
   detail=engraving(image);
   if(!third)update();
   else if(detailView&&!covered)detail.place(detailView);
  }).catch(()=>{if(third)loading='failed'});
 }
 function loadPainting(){
  image.src=plate?.src||art(active?'winter-atlas.webp':'atlas.webp');
  ready=third&&!image.decode?Promise.resolve():image.decode().catch(()=>{});
 }
 function edition(winter){
  if(active===winter)return;
  fx?.hide();stop();fingers.clear();lastWidth=0;framed=null;
  active=winter;
  if(!third&&!loading)loadDetail();
  detailView=null;
  detail?.hide();
  loadPainting();
  if(plate){
   fx=plate.create($('#world'),plates?.shown);coords=fx.coords;
   return;
  }
  if(!scenes.has(winter))scenes.set(winter,illuminations($('#world'),winter?northernAtlas:undefined,read().cuts,read().visibleRoad));
  fx=scenes.get(winter);coords=winter?winterAnchors:riverAnchors;
 }
 let zoom=1,left=0,top=0,frame=0,framed=null,lastWidth=0;
 let sizes=new WeakMap(),fontChange=false,waiting=false,headerBottom=-1;
 // A selected pin can be a whole viewport away. A hidden button cannot
 // receive focus. Wait until it enters the crop, including during rapid
 // key repeats, and respect anyone who has tabbed to another control.
 function restoreFocus(action){
  if(action==='site')waiting=true;
  else if(action&&action!==document.body.dataset?.act){
   waiting=false;
   root.querySelector('[data-act="'+action+'"]')?.focus({preventScroll:true});
  }
  if(!waiting)return;
  const pin=root.querySelector('.site.picked');
  if(pin?.style.visibility==='hidden')return;
  waiting=false;
  if(!document.activeElement||document.activeElement===document.body)pin?.focus({preventScroll:true});
 }
 const fingers=new Map();
 function update(resized=false){
  if(!document.body.classList.contains('illuminated'))return;
  const {selected,preferred,reveal,cleared,prefs,capture,chapters,roman,space}=read();
  const w=innerWidth,h=innerHeight;
  const a=$('.world-head')?.getBoundingClientRect()?.bottom||0,b=$('.world-foot')?.getBoundingClientRect()?.top||h;
  const room=b-a;
  if(room<=0)return;
  // Long district headings can gain a line after the font arrives. Keep
  // the two rows of landscape tools clear of the actual header.
  if(a!==headerBottom&&third){
   headerBottom=a;
   root.style.setProperty('--atlas-start',Math.ceil(a+6)+'px');
  }
  const width=Math.min(w,room*1672/941)*zoom,height=width*941/1672;
  if(resized&&lastWidth){left*=width/lastWidth;top*=width/lastWidth}
  lastWidth=width;
  const limitX=Math.max(0,(width-w)/2),limitY=Math.max(0,(height-room)/2);
  left=Math.max(-limitX,Math.min(limitX,left));top=Math.max(-limitY,Math.min(limitY,top));
  const x=(w-width)/2+left,y=a+(room-height)/2+top;
  Object.assign(image.style,{width:width+'px',height:height+'px',left:x+'px',top:y+'px'});
  detailView={x,y,w:width,h:height,top:a,bottom:b,mode:prefs.quality};
  const nodes=[...root.querySelectorAll('.atlas .site')];
  const objective=activePin(nodes,preferred);
  const lifted=liftAtlas(coords,nodes.map(n=>n.dataset.anchor),selected,cleared||[],capture||prefs.reduce,prefs.quality==='low');
  if(lifted){
   if(!covered){plates?.hide();fx.hide();detail?.hide()}
  }else{
   if(third&&(!diorama||unavailable||paintOnly)&&!loading&&needsEngraving(width,prefs.quality))loadDetail();
   detail?.place(detailView);
   plates?.place({x,y,w:width,h:height,top:a,bottom:b,winter:active,still:capture||prefs.reduce,mode:prefs.quality,selected,goal,
    known:plate?.known||(active||third?new Set(nodes.map(n=>n.dataset.anchor)):null)});
   fx.place(x,y,width,height,{selected,reveal,cleared,reduce:prefs.reduce,capture,quality:prefs.quality});
  }
  covered=lifted;
  const tools=$('.map-zoom'),rail=tools?.getBoundingClientRect();
  const crew=$('.map-links')?.getBoundingClientRect();
  // Keep the painting full bleed. Only the interactive seals need to
  // clear the screen insets reserved by the outer folio.
  const edges=getComputedStyle(root);
  const west=parseFloat(edges.paddingLeft)||0,east=w-(parseFloat(edges.paddingRight)||0);
  const area={left:west+3,right:east-3,top:a+2,bottom:b-4,width:w};
  const chip=parseFloat(edges.getPropertyValue('--map-chip'))||32;
  // Measure each caption once per layout, even when it is hidden under
  // a number at overview scale. Pinch and drag need no font remeasurement.
  for(const node of nodes)if(!sizes.has(node))node.classList.remove('index');
  const points=nodes.map(node=>{
   const id=node.dataset.anchor,[u,v]=coords[id];
   const current=node===objective&&id!==selected;
   const fresh=!sizes.has(node);
   if(fresh){
    sizes.set(node,{width:node.offsetWidth,height:node.offsetHeight});
    const n=chapters.findIndex(c=>c.id===id);
    if(n>=0)node.dataset.n=roman[n];
   }
   if(fresh||node.classList.contains('objective')!==current){
    const label=node.getAttribute('aria-label')||space(id);
    node.classList.toggle('objective',current);
    node.title=current?'Current objective · '+label:label;
    if(current)node.setAttribute('aria-description','Current objective');
    else node.removeAttribute('aria-description');
   }
   return {id,x:x+u*width,y:y+v*height,selected:id===selected,objective:current,...sizes.get(node)};
  });
  const positions=atlasPins(points,area,[rail,crew],chip,width<665);
  for(const node of nodes){
   const id=node.dataset.anchor,box=positions.get(id);
   node.style.visibility=box?'':'hidden';
   if(!box)continue;
   node.classList.toggle('index',box.compact);
   node.classList.toggle('bearing',box.bearing!==null);
   if(box.bearing!==null)node.style.setProperty('--bearing',box.bearing+'rad');
   node.style.left=box.x+'px';node.style.top=box.y+'px';
  }
  if(waiting)restoreFocus();
  if(tools){
   const mode=zoom===1?'overview':framed===selected?'center':'free';
   if(tools.dataset.view!==mode){
    tools.dataset.view=mode;
    tools.querySelector?.('[data-act=north]')?.setAttribute('aria-pressed',String(mode==='overview'));
    tools.querySelector?.('[data-act=focus]')?.setAttribute('aria-pressed',String(mode==='center'));
   }
   tools.classList.toggle('away',!positions.has(selected));
  }
 }
 const stop=()=>{cancelAnimationFrame(frame);frame=0;fontChange=false;goal=null};
 function focus(id,instant=false){
  stop();
  // The camera is defined in design coordinates even before the first
  // image byte arrives. Slow decoding must not strand us in overview.
  if(!document.body.classList.contains('illuminated')||!coords||(id&&!coords[id]))return;
  const {departed,prefs,capture,bounds:districts}=read();
  framed=id||'';
  const room=($('.world-foot')?.getBoundingClientRect().top||innerHeight)-($('.world-head')?.getBoundingClientRect().bottom||0);
  const first=plate?id===plate.first:id==='glassfen'||id==='scales';
  const bounds=plate?plate.bounds?.[id]:openingBounds[id]||districts?.[id];
  const {zoom:target,left:endX,top:endY}=atlasFrame({width:innerWidth,height:innerHeight,room,anchor:coords[id],first,bounds});
  const z=zoom,ox=left,oy=top;
  const start=performance.now(),duration=departed?1590:480;
  if(!departed&&target===z&&ox===endX&&oy===endY)instant=true;
  // During an automatic camera move, request close-ups for the actual
  // landing, not every district briefly crossing the window on the way.
  if(third&&plates&&!instant&&!capture&&!prefs.reduce){
   const w=Math.min(innerWidth,room*1672/941)*target,h=w*941/1672;
   goal={x:(innerWidth-w)/2+endX,y:(room-h)/2+endY,w,h};
  }
  function slide(now){
   const t=instant||prefs.reduce||capture?1:Math.min(1,Math.max(0,(now-start)/duration));
   const k=t*t*t*(t*(t*6-15)+10);
   zoom=z+(target-z)*k;
   left=ox+(endX-ox)*k;top=oy+(endY-oy)*k;
   if(t===1)goal=null;
   update();
   if(t<1)frame=requestAnimationFrame(slide);
   else{
    frame=0;
    if(fontChange)focus(id,true);
   }
  }
  slide(start);
 }
 function magnify(step=0,anchor){
  stop();
  framed=step?null:'';
  if(!step){zoom=1;left=0;top=0}
  else {
   const before=zoom;zoom=Math.max(1,Math.min(3.2,zoom*step));
   const ratio=zoom/before;
   if(anchor){
    const box=image.getBoundingClientRect();
    left+=(anchor.x-box.left-box.width*.5)*(1-ratio);
    top+=(anchor.y-box.top-box.height*.5)*(1-ratio);
   }else {left*=ratio;top*=ratio}
  }
  update();
 }
 // Keep a drag continuous across the margin and the pins. A short tap on
 // a pin still selects it, but a pinch starting on a village never enters it.
 let dragging=false;
 const world=$('#world');
 const surface=e=>document.body.classList.contains('illuminated')&&
  (world.contains(e.target)?world:e.target.closest('.atlas .site'));
 const distance=()=>{const [a,b]=fingers.values();return b?Math.hypot(a.x-b.x,a.y-b.y):0};
 for(const layer of [world,root]){
  layer.addEventListener('pointerdown',e=>{
   const target=surface(e);
   if(!target||e.button!==0||fingers.size>=2)return;
   waiting=false;
   target.setPointerCapture(e.pointerId);
   dragging=!!fingers.size;
   fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  });
  layer.addEventListener('pointermove',e=>{
   const p=fingers.get(e.pointerId);if(!p)return;
   const dx=e.clientX-p.x,dy=e.clientY-p.y;
   if(!dragging&&Math.hypot(dx,dy)<(e.pointerType==='touch'?7:3))return;
   stop();framed=null;dragging=true;
   const before=distance(),[a,b]=fingers.values(),anchor=b&&{x:(a.x+b.x)/2,y:(a.y+b.y)/2};
   left+=dx/fingers.size;top+=dy/fingers.size;
   p.x=e.clientX;p.y=e.clientY;
   if(before)magnify(distance()/before,anchor);else update();
  });
  for(const event of ['pointerup','pointercancel','lostpointercapture']){
   layer.addEventListener(event,e=>fingers.delete(e.pointerId));
  }
  layer.addEventListener('wheel',e=>{
   if(!surface(e)||e.ctrlKey||!e.deltaY)return;
   e.preventDefault();
   magnify(Math.exp(-Math.max(-180,Math.min(180,e.deltaY))*.002),{x:e.clientX,y:e.clientY});
  },{passive:false});
 }
 root.addEventListener('click',e=>{
  if(dragging&&e.detail&&surface(e)){e.preventDefault();e.stopImmediatePropagation()}
 },true);
 // A font swap can change both the caption widths and the objective
 // height. Keep a travelling camera moving until its arrival finishes.
 function reframe(fonts){
  if(active===undefined||!document.body.classList.contains('illuminated'))return;
  sizes=new WeakMap();
  if(fonts&&frame){fontChange=true;update(true);return}
  if(framed!==null)return focus(framed,true);
  const tools=$('.map-zoom'),located=tools&&!tools.classList.contains('away');
  update(true);
  if(located&&tools.classList.contains('away'))focus(read().selected,true);
 }
 document.fonts.addEventListener?.('loadingdone',()=>reframe(true));
 if(third)window.addEventListener('online',()=>{
  if(!detailView||!document.body.classList.contains('illuminated'))return;
  if(loading==='failed')loading=null;
  if(image.complete&&!image.naturalWidth)loadPainting();
  plates?.reconnect();
  update();
 });
 window.addEventListener('resize',()=>reframe(false));
 densityChanges(()=>update(true));
 return {edition,update,magnify,focus,restoreFocus,hide(){
  waiting=false;detailView=null;stop();fingers.clear();fx?.hide();plates?.hide();detail?.hide();
  covered=false;table?.dispose();table=null;carving=null;
 },get ready(){return ready}};
}
