import {mobileDisplay} from './resolution.mjs';

// The art host permits displaying its paintings, but not reading their
// pixels. Work on the browser's displayed image, before its feather mask.
// A single pair of filters is shared by every district on this atlas.
let serial=0;
function filter(id,gain){
 // A clipped Laplacian measures fine strokes on the physical raster.
 // Overlay tapers the correction to zero near black and white, so even
 // a navy/gold border changes by at most gain/2 in each colour channel.
 const levels=['R','G','B'].map(c=>'<feFunc'+c+' type="linear" slope="'+gain+'" intercept="'+(.5-gain/2)+'"/>').join('');
 return '<filter id="'+id+'" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB">'+
  '<feConvolveMatrix order="3" kernelMatrix="0 -1 0 -1 4 -1 0 -1 0" divisor=".43" bias=".5" preserveAlpha="true" edgeMode="duplicate"/>'+
  '<feComponentTransfer>'+levels+'</feComponentTransfer>'+
  '<feBlend in2="SourceGraphic" mode="overlay"/></filter>';
}

// Charge each *whole* filtered rectangle, including the part off screen.
// We never allocate an enlarged atlas, canvas or texture per district.
export function platePlan(loaded,view){
 const {x,y,w,h,master,top,bottom,viewport,ratio,selected,mode}=view;
 const high=mode==='high',area=(bottom-top)*viewport,options=[];
 if(!high&&mode!=='auto'||area<=0)return [];
 for(const [entry,img] of loaded){
  if(img.hidden||!img.naturalWidth||!img.naturalHeight||img.style.opacity!=='1')continue;
  const [a,b,c,d]=entry.rect;
  const left=x+a*w/master,start=y+b*h/941,width=c*w/master,height=d*h/941;
  const pw=Math.ceil(width*ratio),ph=Math.ceil(height*ratio);
  const stretch=Math.max(pw/img.naturalWidth,ph/img.naturalHeight);
  if(stretch<(high?1.12:1.25)||Math.max(pw,ph)>4096)continue;
  const visibleX=Math.max(0,Math.min(viewport,left+width)-Math.max(0,left));
  const visibleY=Math.max(0,Math.min(bottom,start+height)-Math.max(top,start));
  const coverage=visibleX*visibleY/area;
  if(coverage<.05)continue;
  const focus=selected&&(entry.key===selected||entry.anchor===selected||entry.also?.includes(selected));
  options.push({img,strong:stretch>=1.34,pixels:pw*ph,score:coverage+(focus?1:0)});
 }
 let available=high?9500000:6800000;
 const plan=[];
 for(const plate of options.sort((a,b)=>b.score-a.score)){
  if(plate.pixels>available)continue;
  available-=plate.pixels;
  plan.push(plate);
  if(plan.length===2)break;
 }
 return plan;
}

export function plateDetail(host,loaded){
 // No timers, extra elements, or per-frame device queries on touch screens.
 if(!globalThis.SVGFEConvolveMatrixElement||!globalThis.SVGFEBlendElement||
  !globalThis.SVGFEComponentTransferElement||globalThis.navigator?.deviceMemory<4||mobileDisplay())
  return {place(){},hide(){},schedule(){}};
 const active=new Set(),prefix='atlas-ink-'+(++serial);
 let view,key,defs,delay,idle,waiting=false;
 function clear(){
  for(const image of active)image.style.removeProperty('filter');
  active.clear();
 }
 function cancel(){
  clearTimeout(delay);
  if(idle!==undefined)cancelIdleCallback(idle);
  if(waiting){document.removeEventListener('visibilitychange',schedule);waiting=false}
  idle=undefined;
 }
 function hide(){
  cancel();clear();view=key=undefined;
 }
 function draw(){
  idle=undefined;
  if(!view)return;
  if(document.hidden){
   waiting=true;
   document.addEventListener('visibilitychange',schedule,{once:true});
   return;
  }
  const plan=platePlan(loaded,view);
  if(plan.length&&!defs){
   defs=document.createElementNS('http://www.w3.org/2000/svg','svg');
   defs.style.cssText='position:absolute;width:0;height:0;pointer-events:none';
   defs.innerHTML='<defs>'+filter(prefix,.04)+filter(prefix+'-strong',.07)+'</defs>';
   host.append(defs);
  }
  for(const image of active)if(!plan.some(p=>p.img===image)){
   image.style.removeProperty('filter');active.delete(image);
  }
  for(const {img,strong} of plan){
   img.style.filter='url("#'+prefix+(strong?'-strong':'')+'")';
   active.add(img);
  }
 }
 function schedule(){
  if(!view)return;
  cancel();
  // Let camera motion and the original 220 ms decode fade finish first.
  delay=setTimeout(()=>{
   if(globalThis.requestIdleCallback&&globalThis.cancelIdleCallback)idle=requestIdleCallback(draw,{timeout:400});
   else draw();
  },245);
 }
 function place(next){
  if((next.mode!=='high'&&next.mode!=='auto')||next.opacity<1)return hide();
  const nextKey=Object.values(next).join('|');
  if(key===nextKey)return;
  clear();key=nextKey;view=next;schedule();
 }
 return {place,hide,schedule};
}
