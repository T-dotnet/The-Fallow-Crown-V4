// Private coordinate system of the original painted maps. Use independent,
// hand-illustrated panels at walking scale and the continuous plate at atlas
// scale. Adjacent water margins overlap. The seals and road stay in map space.
export const panels=[
 {key:'glassfen',rect:[48,534,410,343],feather:[10,24,7,9]},
 {key:'reedmarket',rect:[405,535,440,342],feather:[41,26,20,7]}
];
export function windowInto(x,y,w,h,top,bottom,viewportWidth,ratio){
 const scale=w/1672;
 const visible=panels.filter(({rect:[a,b,c,d]})=>
  (a+c)*scale+x>0 && a*scale+x<viewportWidth &&
  (b+d)*h/941+y>top && b*h/941+y<bottom);
 // Don't exchange the entire map every time a seal moves. The near
 // paintings overlap the original only once individual strokes are visible.
 const near=Math.min(1,Math.max(0,(ratio*scale-.88)*3.2));
 const overview=Math.min(viewportWidth,(bottom-top)*1672/941);
 const mix=Math.min(1,Math.max(0,(w/overview-1.01)*3.85));
 return {visible,opacity:mix*near};
}
const fade=(a,b,length)=>'transparent,black '+100*a/length+'%,black '+(100-100*b/length)+'%,transparent';
export function createPanels(image){
 const host=document.createElement('div'),loaded=new Map();
 host.setAttribute('aria-hidden','true');host.id='atlas-plates';
 Object.assign(host.style,{position:'absolute',display:'none',pointerEvents:'none',userSelect:'none'});
 // Paint above reconstruction, below the glints, crossing lights and clouds.
 (image.parentElement.querySelector('#engraving')||image).after(host);
 function get({key,rect:[x,y,w,h],feather:[l,t,r,b]}){
  if(loaded.has(key))return loaded.get(key);
  const el=document.createElement('img');
  el.alt='';el.decoding='async';el.draggable=false;el.dataset.site=key;
  const mask='linear-gradient(to right,'+fade(l,r,w)+'),linear-gradient(to bottom,'+fade(t,b,h)+')';
  Object.assign(el.style,{position:'absolute',left:(x/1672*100)+'%',top:(y/941*100)+'%',
   width:w/1672*100+'%',height:h/941*100+'%',opacity:0,pointerEvents:'none',
   maskImage:mask,maskComposite:'intersect'});
  el.src=new URL('./art/atlas-'+key+'.webp',import.meta.url).href;
  host.append(el);loaded.set(key,el);
  el.decode().then(()=>{
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&!location.search.includes('capture'))el.style.transition='opacity .22s ease-out';
   el.style.opacity=1;
  }).catch(()=>{el.remove();loaded.delete(key)});
  return el;
 }
 function hide(){host.style.display='none'}
 function place({x,y,w,h,top,bottom,winter}){
  if(winter)return hide();
  const {visible,opacity}=windowInto(x,y,w,h,top,bottom,innerWidth,devicePixelRatio);
  if(!opacity||!visible.length)return hide();
  for(const entry of visible)get(entry);
  Object.assign(host.style,{display:'block',left:x+'px',top:y+'px',width:w+'px',height:h+'px',opacity});
 }
 return {place,hide};
}
