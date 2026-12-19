import {viewSettings} from '../../v2/preferences.mjs';
import {paint,lengths} from './accent-paint.mjs';

// Compare committed records. Rebuilding the same screen, hovering a job,
// removing a skill and moving an existing companion never earn an accent.
export function fitting(before,after){
 if(!before||!after||before===after)return;
 const added=key=>Array.isArray(after[key])&&after[key].some(id=>!before[key]?.includes(id));
 if(added('roster')||added('travellers'))return 'hire';
 if(added('crafted'))return 'craft';
 const changed=key=>after[key]&&after[key]!==before[key];
 if(changed('job'))return 'job';
 if(changed('weapon')||changed('shield'))return 'gear';
 if(changed('active')||changed('trait'))return 'skill';
}
export function afterSave(root,before,next){
 play(root,fitting(before,next));
}

const selected='[aria-pressed=true]';
const job='.arm-job'+selected+' .arm-glyph',pattern='.pattern'+selected;
const purse=['.xc-purse .xc-coin','.xc-purse','.vh-silver','.xc-order .xc-icon'];
const anchors={
 hire:['.recruit.picked .effigy img','.vh-profile .vh-portrait','.vh-profile .vh-face',
  '.vh-candidates button'+selected+' img','.vh-candidates button'+selected+' .vh-face',
  '.candidate'+selected+' .cameo','figure','.hire .roster img','.vh-desk header .vh-seal'],
 job:['figure',job],
 skill:[job],
 gear:['.arm-slot'+selected+' svg','.arm-piece'+selected+' svg','.mn-inset svg',pattern+' svg',pattern],
 craft:['.mn-inset svg',pattern+' svg',pattern],
 gem:['.gb-sun','.gb-slots button'+selected+' svg'],
 relic:['.rq-icon .rq-medal','.rq-case button'+selected+' .rq-medal'],
 buy:purse,sell:purse
};
const clamp=(v,lo,hi)=>Math.min(hi,Math.max(lo,v));
export function placement(rect,kind,stage=false){
 const {left,top,width,height}=rect,x=left+width/2;
 const y=top+height*(stage?.374:kind==='hire'?.432:.5);
 const shop=kind==='buy'||kind==='sell';
 const radius=stage?clamp(Math.min(width*.209,height*.157),32,86):
  shop?clamp(height*.964,20,32):clamp(Math.min(width,height)*.489,22,82);
 return {x,y,side:Math.round(250*radius/64)};
}

function target(root,doc,kind){
 const width=doc.documentElement.clientWidth,height=doc.documentElement.clientHeight;
 for(const selector of anchors[kind]){
  const el=root.querySelector(selector);
  if(!el||!el.getBoundingClientRect)continue;
  const rect=el.getBoundingClientRect();
  if(rect.width<4||rect.height<4)continue;
  const pose=placement(rect,kind,selector==='figure');
  const {x,y}=pose;
  if(x<=0||x>=width||y<=0||y>=height)continue;
  // A phone can scroll the chosen portrait out of a nested list. In
  // that case prefer a visible slot or the fixed header in the dialog.
  const seen=doc.elementFromPoint?.(x,y);
  if(seen&&!el.contains(seen)&&!seen.contains(el)&&!el.closest('button')?.contains(seen))continue;
  return {el,...pose};
 }
}

const active=new WeakMap();

// The receipt is already on screen before the accent starts. One small,
// inert plate per document, including inside the native dialog top layer.
// No motion task is kept alive after a navigation or an interrupted glint.
export function play(root,kind){
 if(!root||root.isConnected===false||!Object.hasOwn(anchors,kind))return;
 const doc=root.ownerDocument||root;
 if(doc.documentElement?.dataset?.edition!=='v3'||doc.hidden)return;
 const win=doc.defaultView||globalThis;
 let canvas,raf,expiry,events;
 function end(){
  if(raf)win.cancelAnimationFrame(raf);
  if(expiry)win.clearTimeout(expiry);
  events?.abort();canvas?.remove();
  if(active.get(doc)===end)active.delete(doc);
 }
 try{
  active.get(doc)?.();
  const found=target(root,doc,kind);
  if(!found)return;
  const {el,x,y,side}=found;
  const dialog=el.closest('dialog[open]');
  canvas=doc.createElement('canvas');
  canvas.dataset.accent=kind;
  canvas.setAttribute('aria-hidden','true');
  canvas.width=canvas.height=Math.round(side*clamp(win.devicePixelRatio||1,1,2.25));
  canvas.style.cssText='position:fixed;display:block;margin:0;padding:0;border:0;inset:auto;'+
   'pointer-events:none;user-select:none;z-index:2147483646;background:none;'+
   'left:'+(x-side/2)+'px;top:'+(y-side/2)+'px;width:'+side+'px;height:'+side+'px';
  const g=canvas.getContext('2d');
  if(!g)return;
  const reduced=viewSettings('2').reduce||win.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  (dialog||doc.body).append(canvas);
  active.set(doc,end);
  events=new AbortController();
  const listen=(target,type)=>target?.addEventListener(type,end,{once:true,passive:true,capture:true,signal:events.signal});
  for(const name of ['pointerdown','keydown','wheel','visibilitychange'])listen(doc,name);
  for(const name of ['resize','pagehide'])listen(win,name);
  listen(dialog,'close');
  if(reduced||!win.requestAnimationFrame){
   paint(g,kind,.504);
   expiry=win.setTimeout(end,484);
   return;
  }
  const start=win.performance.now(),duration=lengths[kind];
  let previous=-Infinity;
  function step(now){
   raf=0;
   if(!el.isConnected||!canvas.isConnected||doc.hidden||now-start>=duration)return end();
   try{
    if(now-previous>=1000/45){
     paint(g,kind,clamp((now-start)/duration,0,1));
     previous=now;
    }
    raf=win.requestAnimationFrame(step);
   }catch{end()}
  }
  raf=win.requestAnimationFrame(step);
 }catch{end()}
}
