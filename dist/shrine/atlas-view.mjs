// The atlas, its clouds and its gilding share a 1672 by 941 design grid.
// The first two roads have a village at the far end of the opening view.
// Preserve the familiar close-up unless the village would fall offscreen.
export const openingBounds={
 glassfen:[52,548,710,808],
 scales:[92,576,824,842]
};
export const riverAnchors={
 glassfen:[.157,.792],town:[.407,.853],ford:[.693,.776],ferry:[.823,.568],
 archive:[.525,.57],kiln:[.2,.537],gate:[.357,.410],bell:[.636,.374]
};
const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));

// Use the renderer's existing physical-width threshold before fetching
// its optional reconstruction filters as well as before drawing them.
export function needsEngraving(w,mode){
 if(mode==='low'||w*(globalThis.devicePixelRatio||1)<1240)return false;
 return mode==='high'||innerWidth>=740||!globalThis.matchMedia?.('(pointer:coarse)').matches;
}

// Fit the important part of a painting, independently of the position of
// its caption. Bounds are [west, north, east, south] in the design grid.
export function atlasFrame({width,height,room,anchor,first,bounds}){
 if(!anchor||width<=0||room<=0)return {zoom:1,left:0,top:0};
 const base=Math.min(width/1672,room/941);
 let zoom=width/height<.84?Math.min(3.2,Math.max(2.33,1.53*room/width)):
  Math.min(3.18,Math.max(first?2.08:1.9,width/room*(first?1.01:.88)));
 const [u,v]=anchor;
 if(bounds){
  const [west,north,east,south]=bounds;
  zoom=Math.max(1,Math.min(zoom,width/(east-west)/base,room/(south-north)/base));
 }
 const scale=base*zoom,w=1672*scale,h=941*scale;
 const offset=Math.min((first?.075:.17)*h,Math.max(0,room*.5-36));
 let left=(.5-u)*w,top=(.5-v)*h+offset;
 if(bounds){
  const [west,north,east,south]=bounds;
  left=clamp(left,(836-west)*scale-width/2,(836-east)*scale+width/2);
  top=clamp(top,(470.5-north)*scale-room/2,(470.5-south)*scale+room/2);
 }
 const limitX=Math.max(0,(w-width)/2),limitY=Math.max(0,(h-room)/2);
 return {zoom,left:clamp(left,-limitX,limitX),top:clamp(top,-limitY,limitY)};
}

// Choose the closest clear spot on the same row. Only a crowded seal
// changes rows. Never cover another destination or either tool group.
function fitPin(pin,width,height,compact,area,taken){
 const {left,right,top,bottom}=area;
 const half=width/2,pad=height*(compact?.30:.12);
 if(right-left<width||bottom-top<height)return;
 const x=clamp(pin.x,left+half,right-half),y=clamp(pin.y-pad,top,bottom-height);
 let best;
 function row(t){
  if(t<top||t+height>bottom)return;
  const obstacles=taken.filter(b=>t<b.bottom+3&&t+height>b.top-3);
  const options=[x,...obstacles.flatMap(b=>[b.left-half-4,b.right+half+4])];
  for(const mid of options){
   if(mid<left+half||mid>right-half||obstacles.some(b=>mid+half>b.left-3&&mid-half<b.right+3))continue;
   const distance=(mid-x)**2+(t-y)**2;
   if(!best||distance<best.distance)best={mid,t,pad,distance,width,height,compact};
  }
 }
 row(y);
 if(!best||best.distance>9){
  for(const b of taken){row(b.top-height-4);row(b.bottom+4)}
 }
 return best;
}

// A paused fight takes priority over a new story objective. These are
// existing pins only, so a shortcut cannot expose a hidden chapter.
export function activePin(nodes,preferred){
 const paused=nodes.filter(n=>n.classList.contains('resumable'));
 return paused.find(n=>n.dataset.anchor===preferred)||paused[0]||nodes.find(n=>n.classList.contains('open'));
}

// Name the selected level first. In a crowded overview keep its name
// readable while using numbered seals for the surrounding locations.
export function atlasPins(pins,area,rails,chip,overview){
 const placed=new Map(),taken=rails.filter(r=>r?.width&&r.height);
 const inside=p=>p.x>=0&&p.x<=area.width&&p.y>=area.top-2&&p.y<=area.bottom+4;
 const visible=pins.filter(p=>p.objective||inside(p));
 const priority=p=>p.selected?2:p.objective?1:0;
 visible.sort((a,b)=>priority(b)-priority(a));
 for(const pin of visible){
  const name=priority(pin)||!overview||visible.length<=2;
  let box=name&&fitPin(pin,pin.width,pin.height,false,area,taken);
  if(!box||box.distance>(priority(pin)?40:12)**2)box=fitPin(pin,chip,chip,true,area,taken);
  if(!box)continue;
  const {mid,t,width,height,pad,compact}=box;
  taken.push({left:mid-width/2,right:mid+width/2,top:t,bottom:t+height});
  // When browsing a replay, a distant objective stays tappable on the
  // nearest edge. Its arrow follows the destination during a free pan.
  const bearing=inside(pin)?null:Math.atan2(pin.y-t-height/2,pin.x-mid);
  placed.set(pin.id,{x:mid,y:t+pad,compact,bearing});
 }
 return placed;
}
