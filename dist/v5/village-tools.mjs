// The same controls in every town. Keep the existing campaign links in
// the dock live when the player puts the signs away to look at the model.
import {services} from './village-nav.mjs';
const commands=[
 ['left','Turn left','Q','M6 4v6H1 M6 10C8 3 19 4 21 11s-6 12-12 8L5 16'],
 ['right','Turn right','E','M18 4v6h5 M18 10C16 3 5 4 3 11s6 12 12 8l4-3'],
 ['out','Zoom out','−','M5 12h14'],
 ['reset','Reset view','Home','M9 4H4v5 M15 4h5v5 M4 15v5h5 M20 15v5h-5 M9 12h6 M12 9v6'],
 ['in','Zoom in','+','M5 12h14 M12 5v14'],
 ['signs','Hide signs','H','M2 12Q12 -3 22 12Q12 27 2 12Z M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0']
];
// The canvas and the service bar share the same highlight. Leave native
// button focus in charge of keyboard navigation.
export function pointAt(node,active){
 if(node.classList.contains('pointed')===active)return;
 node.classList.toggle('pointed',active);
 node.dispatchEvent(new CustomEvent('villagepoint',{bubbles:true,detail:active?
  node.dataset.anchor||node.dataset.shop||node.dataset.site:''}));
}
export function placeNote(node,x,width){
 const note=node.querySelector('span:not(.v-caption)');
 if(!note)return;
 const half=note.offsetWidth/2+6;
 const adjust=Math.min(width-half,Math.max(half,x))-x;
 node.style.setProperty('--note','calc(50% + '+Math.round(adjust)+'px)');
}

// A sign is still a real button or link. Transfer capture to the camera
// only after a drag so a short tap, Enter and modified links stay native.
function dragFrom(node,drag,signal){
 let start,moved=false;
 const on=(type,fn)=>node.addEventListener(type,fn,{signal});
 on('dragstart',e=>e.preventDefault());
 on('pointerdown',e=>{
  moved=false;
  if(e.button!==0||e.ctrlKey||e.altKey||e.metaKey||e.shiftKey)return;
  start=e;node.setPointerCapture(e.pointerId);
 });
 on('pointermove',e=>{
  if(start?.pointerId!==e.pointerId||Math.hypot(e.clientX-start.clientX,e.clientY-start.clientY)<7)return;
  moved=true;e.stopPropagation();drag(start,e);start=null;
 });
 for(const type of ['pointerup','pointercancel','lostpointercapture'])on(type,e=>{
  if(e.pointerId===start?.pointerId)start=null;
 });
 on('click',e=>{if(moved&&e.detail){e.preventDefault();e.stopImmediatePropagation()}});
}

export function modelTools(root,act,command,illuminate,drag){
 const nav=document.createElement('nav');
 nav.className='v-model-tools';nav.setAttribute('aria-label','Village view');
 nav.innerHTML=commands.map(([id,label,key,d])=>
  '<button type="button" data-camera="'+id+'" aria-label="'+label+'" title="'+label+' ('+key+')">'+
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+d+'"/>'+
  (id==='signs'?'<path class="v-slash" d="M3 3l18 18"/>':'')+'</svg></button>').join('');
 const eye=nav.querySelector('[data-camera=signs]');
 const compact=matchMedia('(max-height: 500px) and (orientation: landscape)');
 let preference;
 function show(on){
  root.classList.toggle('v-no-signs',!on);
  const title=on?'Hide signs':'Show signs';
  eye.title=title+' (H)';eye.setAttribute('aria-label',title);
 }
 function run(key){
  if(key==='signs'){preference=root.classList.contains('v-no-signs');show(preference)}
  else command(key);
 }
 nav.addEventListener('click',e=>{
  const key=e.target.closest('button')?.dataset.camera;
  if(key)run(key);
 });
 root.dataset.model=String(act);root.append(nav);
 // The service bar stays visible in short landscape layouts. Give the
 // village the space by default, respecting an explicit toggle thereafter.
 const display=()=>show(preference??!compact.matches);
 display();compact.addEventListener('change',display);
 // Keep each real button and its destination. On the model show the
 // short service name, with the local shop name on focus or hover.
 const gestures=new AbortController();
 const badges=[...root.querySelectorAll('.v-sign,.vh-sign,.port[data-shop]')].map(node=>{
  dragFrom(node,drag,gestures.signal);
  const id=node.dataset.anchor||node.dataset.site||node.dataset.shop;
  const label=id==='jobs'?'Company':services[id][0];
  const short=document.createElement('span');
  short.className='v-caption';short.textContent=label;short.setAttribute('aria-hidden','true');
  node.append(short);
  return short;
 });
 const head=root.querySelector('.mn-head,.v-head,.vh-head');
 const foot=root.querySelector('.v-dock,.landing,.vh-foot');
 const focus=e=>illuminate?.(e.detail);
 root.addEventListener('villagefocus',focus);
 const guide=root.querySelector('#town-controls,#vh-gestures');
 const original=guide?.textContent;
 if(guide)guide.textContent='Select a building or its sign to enter. Q and E turn the village. Plus and minus zoom. Drag to move when close. Home resets the view. H hides or shows the signs.';
 function place(){
  const top=head.getBoundingClientRect().bottom+7;
  const middle=(top+foot.getBoundingClientRect().top-nav.offsetHeight-7)/2;
  nav.style.top=Math.round(compact.matches?Math.max(top,middle):top)+'px';
 }
 place();
 const watch=new ResizeObserver(place);
 for(const el of [head,foot,nav])watch.observe(el);

 function remove(){
  gestures.abort();watch.disconnect();root.removeEventListener('villagefocus',focus);
  compact.removeEventListener('change',display);
  if(guide)guide.textContent=original;
  for(const n of badges)n.remove();
  nav.remove();delete root.dataset.model;root.classList.remove('v-no-signs');
 }
 return {nav,run,remove};
}

export function modelKey(e){
 if(e.altKey||e.ctrlKey||e.metaKey||e.defaultPrevented||e.target?.closest?.('input,textarea,select,dialog,[contenteditable=true]'))return;
 const k=e.key.toLowerCase();
 if(k==='h'&&e.repeat)return;
 return {q:'left',e:'right',h:'signs',home:'reset','0':'reset','+':'in','=':'in','-':'out'}[k];
}
