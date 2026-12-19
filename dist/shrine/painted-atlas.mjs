import {illuminations} from './cartography.mjs';
import {createPanels} from './atlas-plates.mjs';
import {northernAtlas,winterAnchors} from './winter-cartography.mjs';
import {densityChanges} from './resolution.mjs';

// Each painted route uses the same camera, gesture handling and pin layout.
// A later act can supply its own painting, coordinates and fog.
export function paintedAtlas(root,read,plate){
 const $=q=>document.querySelector(q);
 const art=id=>new URL('./art/'+id,import.meta.url).href;
 const image=document.createElement('img');image.alt='';image.id='painted';image.draggable=false;
 $('#world').append(image);
 const plates=plate&&!plate.panels?null:createPanels(image,plate?.panels);
 let fx,coords,ready,active,detail,loading;
 const scenes=new Map();
 function edition(winter){
  if(active===winter)return;
  fx?.hide();stop();fingers.clear();lastWidth=0;
  active=winter;
  if(!loading)loading=import('./atlas-detail.mjs').then(({engraving})=>{
   detail=engraving(image);update();
  }).catch(()=>{});
  detail?.hide();
  image.src=plate?.src||art(winter?'winter-atlas.webp':'atlas.webp');
  ready=image.decode().catch(()=>{});
  if(plate){
   fx=plate.create($('#world'));coords=fx.coords;
   return;
  }
  if(!scenes.has(winter))scenes.set(winter,illuminations($('#world'),winter?northernAtlas:undefined));
  fx=scenes.get(winter);coords=winter?winterAnchors:river;
 }
 const river={glassfen:[.157,.792],town:[.407,.853],ford:[.693,.776],ferry:[.823,.568],
  archive:[.525,.57],kiln:[.2,.537],gate:[.357,.410],bell:[.636,.374]};
 let zoom=1,left=0,top=0,frame=0,framed=null,lastWidth=0;
 const fingers=new Map();
 function update(resized=false){
  if(!document.body.classList.contains('illuminated'))return;
  const {selected,reveal,cleared,prefs,capture,chapters,roman,space}=read();
  const w=innerWidth,h=innerHeight;
  const a=$('.world-head')?.getBoundingClientRect()?.bottom||0,b=$('.world-foot')?.getBoundingClientRect()?.top||h;
  const room=b-a;
  if(room<=0)return;
  const width=Math.min(w,room*1672/941)*zoom,height=width*941/1672;
  if(resized&&lastWidth){left*=width/lastWidth;top*=width/lastWidth}
  lastWidth=width;
  const limitX=Math.max(0,(width-w)/2),limitY=Math.max(0,(height-room)/2);
  left=Math.max(-limitX,Math.min(limitX,left));top=Math.max(-limitY,Math.min(limitY,top));
  const x=(w-width)/2+left,y=a+(room-height)/2+top;
  Object.assign(image.style,{width:width+'px',height:height+'px',left:x+'px',top:y+'px'});
  detail?.place({x,y,w:width,h:height,top:a,bottom:b,mode:prefs.quality});
  const nodes=[...root.querySelectorAll('.atlas .site')];
  plates?.place({x,y,w:width,h:height,top:a,bottom:b,winter:active,still:capture||prefs.reduce,mode:prefs.quality,selected,
   known:plate?.known||(active?new Set(nodes.map(n=>n.dataset.anchor)):null)});
  fx.place(x,y,width,height,{selected,reveal,cleared,reduce:prefs.reduce,capture,quality:prefs.quality});
  const rail=$('.map-zoom')?.getBoundingClientRect();
  const crew=$('.map-links')?.getBoundingClientRect();
  // Keep the painting full bleed. Only the interactive seals need to
  // clear the screen insets reserved by the outer folio.
  const edges=getComputedStyle(root);
  const west=parseFloat(edges.paddingLeft)||0,east=w-(parseFloat(edges.paddingRight)||0);
  // Edge clamping can bring two long names together on a short phone.
  // Measure first, then switch to the numbered seals only if necessary.
  function place(compact){
   document.body.classList.toggle('indices',compact);
   const sizes=nodes.map(node=>[node.offsetWidth*.5+3,node.offsetHeight]);
   const boxes=[];
   for(const [i,node] of nodes.entries()){
    const id=node.dataset.anchor,coord=coords[id],px=x+coord[0]*width,py=y+coord[1]*height;
    const [half,high]=sizes[i],pad=high*(compact?.30:.12);
    if(px<0||px>w||py<a||py>b){node.style.visibility='hidden';continue}
    let t=Math.max(a+2,Math.min(b-high-4,py-pad));
    const hits=r=>r&&t+high>r.top-3&&t<r.bottom+3;
    if(hits(rail)&&rail.width>=w*.46)t=rail.bottom+5;
    const min=hits(crew)?crew.right+4:west,max=hits(rail)?rail.left-5:east;
    let mid=Math.max(min+half,Math.min(max-half,px));
    if(!compact&&boxes.some(p=>Math.abs(p.mid-mid)<p.half+half&&t<p.end&&p.t<t+high+3))return false;
    // At overview scale two nearby docks can be closer than one seal.
    // Nudge only a crowded marker and leave the painting in map space.
    if(compact){
     const row=boxes.filter(p=>t+high>p.t+3&&t<p.end-6);
     const clear=x=>x>=min+half&&x<=max-half&&row.every(p=>Math.abs(p.mid-x)>=p.half+half-4);
     if(!clear(mid)){
      const sides=row.flatMap(p=>[p.mid-p.half-half+3,p.mid+p.half+half-3]);
      mid=sides.filter(clear).sort((x,y)=>Math.abs(x-mid)-Math.abs(y-mid))[0]??mid;
     }
    }
    boxes.push({mid,half,t,end:t+high+3});
    node.style.left=mid+'px';node.style.top=t+pad+'px';node.style.visibility='';
    const n=chapters.findIndex(c=>c.id===id);
    if(n>=0)node.dataset.n=roman[n];
    node.title=space(id);
   }
   return true;
  }
  if(!place(width<665))place(true);
 }
 const stop=()=>{cancelAnimationFrame(frame);frame=0};
 function focus(id,instant=false){
  stop();
  if((id&&!coords[id])||!image.width)return;
  const {departed,prefs,capture}=read();
  framed=id||'';
  const [u,v]=coords[id]||[.5,.67];
  const aspect=innerWidth/innerHeight;
  const room=($('.world-foot')?.getBoundingClientRect().top||innerHeight)-($('.world-head')?.getBoundingClientRect().bottom||0);
  const first=plate?id===plate.first:id==='glassfen'||id==='scales';
  const target=!id?1:aspect<.84?Math.min(3.2,Math.max(2.33,1.53*room/innerWidth)):
   Math.min(3.18,Math.max(first?2.08:1.9,innerWidth/room*(first?1.01:.88)));
  const w=Math.min(innerWidth,room*1672/941)*target;
  const h=w*941/1672;
  // Keep the selected seal above the quest panel even at maximum zoom.
  const offset=Math.min((first?.075:.17)*h,Math.max(0,room*.5-36));
  const z=zoom,ox=left,oy=top,endX=(.5-u)*w,endY=(.5-v)*h+offset;
  const start=performance.now(),duration=departed?1590:910;
  function slide(now){
   const t=instant||prefs.reduce||capture?1:Math.min(1,Math.max(0,(now-start)/duration));
   const k=t*t*t*(t*(t*6-15)+10);
   zoom=z+(target-z)*k;
   left=ox+(endX-ox)*k;top=oy+(endY-oy)*k;
   update();
   if(t<1)frame=requestAnimationFrame(slide);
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
 const distance=()=>{const [a,b]=[...fingers.values()];return b?Math.hypot(a.x-b.x,a.y-b.y):0};
 image.addEventListener('pointerdown',e=>{stop();image.setPointerCapture(e.pointerId);fingers.set(e.pointerId,{x:e.clientX,y:e.clientY})});
 image.addEventListener('pointermove',e=>{
  const p=fingers.get(e.pointerId);if(!p)return;
  framed=null;
  const before=distance(),[a,b]=fingers.values(),anchor=b&&{x:(a.x+b.x)/2,y:(a.y+b.y)/2};
  left+=(e.clientX-p.x)/fingers.size;top+=(e.clientY-p.y)/fingers.size;
  p.x=e.clientX;p.y=e.clientY;
  if(before)magnify(distance()/before,anchor);else update();
 });
 image.addEventListener('lostpointercapture',e=>fingers.delete(e.pointerId));
 image.addEventListener('wheel',e=>{e.preventDefault();magnify(Math.exp(-Math.max(-180,Math.min(180,e.deltaY))*.002),e)},{passive:false});
 window.addEventListener('resize',()=>{
  if(!document.body.classList.contains('illuminated'))return;
  if(framed===null)update(true);else focus(framed,true);
 });
 densityChanges(()=>update(true));
 return {edition,update,magnify,focus,hide(){stop();fx?.hide();plates?.hide();detail?.hide()},get ready(){return ready}};
}
