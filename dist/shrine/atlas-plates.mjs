import {campaignArt} from './campaign-art.mjs';
import {plateDetail} from './plate-detail.mjs';
// Private coordinates of the original painted maps. At walking scale,
// independent illustrations add detail below the gold route and fog.
// rect = left, top, width, height. feather = left, top, right, bottom.
export const panels=[
 {key:'glassfen',rect:[48,534,410,343],feather:[10,24,7,9]},
 {key:'reedmarket',anchor:'town',rect:[405,535,440,342],feather:[41,26,20,7]}
];
export const riverPanels=[
 ...panels,
 {key:'ford',rect:[806,514,816,356],feather:[38,47,25,20]},
 {key:'ferry',rect:[1105,288,512,306],feather:[60,45,20,45]},
 {key:'archive',rect:[618,310,576,302],feather:[72,18,63,46]},
 {key:'kiln',rect:[54,282,602,312],feather:[11,56,65,34]},
 {key:'gate',rect:[54,53,781,345],feather:[12,12,63,55]},
 {key:'bell',rect:[804,52,556,307],feather:[50,8,48,23]}
];
export const winterPanels=[
 {key:'rope',rect:[48,48,732,327],feather:[17,24,92,62]},
 {key:'thresh',rect:[640,48,773,308],feather:[95,16,61,37]},
 {key:'letter',rect:[48,296,444,314],feather:[13,54,49,43]},
 {key:'mill',rect:[390,299,420,318],feather:[67,31,72,47]},
 {key:'weir',rect:[698,309,491,335],feather:[82,56,63,55]},
 {key:'orchard',rect:[1100,302,524,298],feather:[66,50,22,47]},
 {key:'furrow',rect:[966,557,658,322],feather:[93,55,21,19]},
 {key:'loafbridge',anchor:'town',rect:[411,549,720,330],feather:[100,57,66,17]},
 {key:'scales',rect:[48,549,486,330],feather:[19,42,67,17]}
];
export const vardaPanels=[
 {key:'lastkey',also:['toll'],rect:[865,0,807,470],feather:[75,0,0,62]},
 {key:'glass',rect:[345,0,641,401],feather:[82,0,83,63]},
 {key:'witness',also:['courier'],rect:[0,0,563,658],feather:[0,0,69,63]},
 {key:'hospice',rect:[1056,338,616,456],feather:[83,63,0,74]},
 {key:'cistern',rect:[437,318,732,366],feather:[88,67,83,61]},
 {key:'dye',rect:[390,563,824,378],feather:[133,72,91,0]},
 {key:'feast',also:['town','salvage'],rect:[0,522,646,419],feather:[0,73,81,0]}
];

export function windowInto(x,y,w,h,top,bottom,viewportWidth,ratio,{entries=panels,sourceWidth=1672,known}={}){
 const scale=w/sourceWidth;
 const visible=entries.filter(({key,anchor=key,also,rect,extent:[a,b,c,d]=rect})=>
  (!known||known.has(anchor)||also?.some(id=>known.has(id))) &&
  (a+c)*scale+x>0 && a*scale+x<viewportWidth &&
  (b+d)*h/941+y>top && b*h/941+y<bottom);
 // Keep overview continuous, even on Retina screens. Fade in at walking
 // scale only once the full painting would start to stretch.
 const near=Math.min(1,Math.max(0,(ratio*scale-.88)*3.2));
 const overview=Math.min(viewportWidth,(bottom-top)*1672/941);
 const mix=Math.min(1,Math.max(0,(w/overview-1.01)*3.85));
 // The masked late encounter paintings have a different perspective. Never
 // leave two towers superimposed when a pinch comes to rest mid-transition.
 const opacity=mix*near;
 return {visible,opacity:visible.some(e=>e.mask)?Number(opacity>=.5):opacity};
}
const fade=(a,b,length)=>'transparent,black '+100*a/length+'%,black '+(100-100*b/length)+'%,transparent';
export function createPanels(image,custom){
 const host=document.createElement('div'),loaded=new Map();
 const detail=plateDetail(host,loaded);
 const third=document.documentElement?.dataset?.campaign==='true';
 const reserve=third&&globalThis.matchMedia?.('(pointer:coarse)').matches?1:2;
 const failures=new Map();
 let reduced=false,expiry,view;
 host.setAttribute('aria-hidden','true');host.id='atlas-plates';
 Object.assign(host.style,{position:'absolute',display:'none',pointerEvents:'none',userSelect:'none',isolation:'isolate'});
 // Below the glints, crossing lights and clouds, above reconstruction.
 (image.parentElement.querySelector('#engraving')||image).after(host);
 function load(entry,width,order,hidden=false,priority=false){
  const {key,rect:[x,y,w,h],feather:[l,t,r,b]}=entry;
  const el=document.createElement('img');
  el.alt='';el.decoding='async';el.draggable=false;el.dataset.site=key;
  const mask=entry.mask||'linear-gradient(to right,'+fade(l,r,w)+'),linear-gradient(to bottom,'+fade(t,b,h)+')';
  // Overlap in the painter's order regardless of decode or visit order.
  Object.assign(el.style,{position:'absolute',left:x/width*100+'%',top:y/941*100+'%',
   width:w/width*100+'%',height:h/941*100+'%',opacity:0,pointerEvents:'none',
   maskImage:mask,maskComposite:'intersect',zIndex:order});
  if(third){
   el.hidden=hidden;
   if(priority)el.fetchPriority='high';
  }
  host.append(el);loaded.set(entry,el);
  function reveal(){
   if(loaded.get(entry)!==el)return;
   failures.delete(entry);
   if(!reduced)el.style.transition='opacity .22s ease-out';
   el.style.opacity=1;
   if(!el.hidden)detail.schedule();
  }
  function failed(){
   if(loaded.get(entry)!==el)return;
   if(third&&el.complete&&el.naturalWidth)return reveal();
   el.remove();loaded.delete(entry);
   if(!third)return;
   // A cached error can otherwise reissue the same request on every
   // camera frame. Retry once while still, then wait for a later visit.
   const first=!failures.has(entry),retry={after:performance.now()+(first?1200:5000)};
   failures.set(entry,retry);
   if(first)retry.timer=setTimeout(()=>{
    if(view&&failures.get(entry)===retry){retry.after=0;place(view)}
   },1200);
  }
  if(third&&!el.decode){el.onload=reveal;el.onerror=failed}
  el.src=entry.src||campaignArt(key);
  if(el.decode)el.decode().then(reveal).catch(failed);
 }
 function blank(){detail.hide();host.style.display='none'}
 function shown(key){
  if(host.style.display==='none')return false;
  for(const [entry,el] of loaded)if(entry.key===key)return !el.hidden&&Number(el.style.opacity)===1;
  return false;
 }
 function reconnect(){
  for(const retry of failures.values())clearTimeout(retry.timer);
  failures.clear();
 }
 function release(entry,el){
  loaded.delete(entry);el.remove();
  el.onload=el.onerror=null;
  el.removeAttribute('src');
 }
 function hide(){
  blank();
  if(!third)return;
  view=null;reconnect();
  clearTimeout(expiry);expiry=undefined;
  for(const [entry,el] of loaded)release(entry,el);
 }
 function place(options){
  const {x,y,w,h,top,bottom,winter,known,still,mode,selected,goal}=options;
  reduced=still;
  const entries=custom||(winter?winterPanels:third?riverPanels:panels);
  // The northern master is one pixel narrower than its design grid.
  const width=winter&&!custom?1671:1672;
  const crop={entries,sourceWidth:width,known};
  const here=windowInto(x,y,w,h,top,bottom,innerWidth,devicePixelRatio,crop);
  const {opacity}=here,visible=opacity?here.visible:[];
  if(third){
   view=options;
   // Keep the current art during motion. The destination uses the same
   // crop, density and discovery gates as the final stationary frame.
   const end=goal?windowInto(goal.x,top+goal.y,goal.w,goal.h,top,bottom,innerWidth,devicePixelRatio,crop):here;
   const wanted=end.opacity?end.visible:[];
   if(!visible.length&&!wanted.length){
    // Do not throw away fresh decodes during a brief pinch to overview.
    if(loaded.size&&expiry===undefined)expiry=setTimeout(hide,900);
    return blank();
   }
   if(expiry!==undefined){clearTimeout(expiry);expiry=undefined}
   const spare=[];
   for(const [entry,el] of loaded){
    el.hidden=!visible.includes(entry);
    if(!entries.includes(entry))release(entry,el);
    else if(el.hidden&&!wanted.includes(entry))spare.push(entry);
   }
   // In-flight images count too. Each district decodes to about 6 MiB.
   for(let i=0;i<spare.length-reserve;i++)release(spare[i],loaded.get(spare[i]));
   const focus=wanted.find(e=>e.key===selected||e.anchor===selected||e.also?.includes(selected));
   const request=entry=>{
    if(loaded.has(entry))return;
    const retry=failures.get(entry);
    if(retry&&retry.after>performance.now())return;
    load(entry,width,entries.indexOf(entry),!visible.includes(entry),entry===focus);
   };
   if(focus)request(focus);
   for(const entry of wanted)if(entry!==focus)request(entry);
   if(!visible.length)return blank();
  }else{
   if(!visible.length)return blank();
   for(const [entry,el] of loaded){
    el.hidden=!visible.includes(entry);
    if(el.hidden&&el.complete&&(!entries.includes(entry)||loaded.size>visible.length+2)){
     el.remove();loaded.delete(entry);
    }
   }
   for(const entry of visible)if(!loaded.has(entry))load(entry,width,entries.indexOf(entry));
  }
  Object.assign(host.style,{display:'block',left:x+'px',top:y+'px',width:w+'px',height:h+'px',opacity});
  detail.place({x,y,w,h,top,bottom,master:width,viewport:innerWidth,ratio:devicePixelRatio,opacity,mode,selected});
 }
 return {place,hide,reconnect,shown};
}
