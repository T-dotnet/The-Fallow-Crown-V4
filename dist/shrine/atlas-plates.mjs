import {campaignArt} from './campaign-art.mjs';
import {plateDetail} from './plate-detail.mjs';
// Private coordinates of the original painted maps. At walking scale,
// independent illustrations add detail below the gold route and fog.
// rect = left, top, width, height. feather = left, top, right, bottom.
export const panels=[
 {key:'glassfen',rect:[48,534,410,343],feather:[10,24,7,9]},
 {key:'reedmarket',rect:[405,535,440,342],feather:[41,26,20,7]}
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
 const visible=entries.filter(({key,anchor=key,also,rect:[a,b,c,d]})=>
  (!known||known.has(anchor)||also?.some(id=>known.has(id))) &&
  (a+c)*scale+x>0 && a*scale+x<viewportWidth &&
  (b+d)*h/941+y>top && b*h/941+y<bottom);
 // Keep overview continuous, even on Retina screens. Fade in at walking
 // scale only once the full painting would start to stretch.
 const near=Math.min(1,Math.max(0,(ratio*scale-.88)*3.2));
 const overview=Math.min(viewportWidth,(bottom-top)*1672/941);
 const mix=Math.min(1,Math.max(0,(w/overview-1.01)*3.85));
 return {visible,opacity:mix*near};
}
const fade=(a,b,length)=>'transparent,black '+100*a/length+'%,black '+(100-100*b/length)+'%,transparent';
export function createPanels(image,custom){
 const host=document.createElement('div'),loaded=new Map();
 const detail=plateDetail(host,loaded);
 let reduced=false;
 host.setAttribute('aria-hidden','true');host.id='atlas-plates';
 Object.assign(host.style,{position:'absolute',display:'none',pointerEvents:'none',userSelect:'none',isolation:'isolate'});
 // Below the glints, crossing lights and clouds, above reconstruction.
 (image.parentElement.querySelector('#engraving')||image).after(host);
 function load(entry,width,order){
  const {key,rect:[x,y,w,h],feather:[l,t,r,b]}=entry;
  const el=document.createElement('img');
  el.alt='';el.decoding='async';el.draggable=false;el.dataset.site=key;
  const mask='linear-gradient(to right,'+fade(l,r,w)+'),linear-gradient(to bottom,'+fade(t,b,h)+')';
  // Overlap in the painter's order regardless of decode or visit order.
  Object.assign(el.style,{position:'absolute',left:x/width*100+'%',top:y/941*100+'%',
   width:w/width*100+'%',height:h/941*100+'%',opacity:0,pointerEvents:'none',
   maskImage:mask,maskComposite:'intersect',zIndex:order});
  el.src=campaignArt(key);
  host.append(el);loaded.set(entry,el);
  el.decode().then(()=>{
   if(loaded.get(entry)!==el)return;
   if(!reduced)el.style.transition='opacity .22s ease-out';
   el.style.opacity=1;
   if(!el.hidden)detail.schedule();
  }).catch(()=>{el.remove();if(loaded.get(entry)===el)loaded.delete(entry)});
 }
 function hide(){detail.hide();host.style.display='none'}
 function place({x,y,w,h,top,bottom,winter,known,still,mode,selected}){
  reduced=still;
  const entries=custom||(winter?winterPanels:panels);
  // The northern master is one pixel narrower than its design grid.
  const width=winter&&!custom?1671:1672;
  const {visible,opacity}=windowInto(x,y,w,h,top,bottom,innerWidth,devicePixelRatio,{entries,sourceWidth:width,known});
  if(!opacity||!visible.length)return hide();
  // Leave room to pan back without retaining every decoded painting
  // from two campaigns in the DOM on small devices.
  for(const [entry,el] of loaded){
   el.hidden=!visible.includes(entry);
   if(el.hidden&&el.complete&&(!entries.includes(entry)||loaded.size>visible.length+2)){
    el.remove();loaded.delete(entry);
   }
  }
  for(const entry of visible)if(!loaded.has(entry))load(entry,width,entries.indexOf(entry));
  Object.assign(host.style,{display:'block',left:x+'px',top:y+'px',width:w+'px',height:h+'px',opacity});
  detail.place({x,y,w,h,top,bottom,master:width,viewport:innerWidth,ratio:devicePixelRatio,opacity,mode,selected});
 }
 return {place,hide};
}
