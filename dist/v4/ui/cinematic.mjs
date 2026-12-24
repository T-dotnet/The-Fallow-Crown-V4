// Cinematic Auto battle: the field alone, filmed. The choice is remembered,
// but the view only takes over while Auto is running and for the curtain call
// after its last blow. Stopping Auto always brings the controls back.
import {makeDirector,slowMotion} from './cinematic-camera.mjs';
import {keyOrder} from '../../v2/controls.mjs';

export const cinematicKey='fallow.v4.cinematic';
const curtain=6.5,wake=2600;

export function makeCinematic(root,{auto,stop,changed,store=globalThis.localStorage}){
 const doc=root.ownerDocument,view=doc.defaultView,director=makeDirector(),events=new view.AbortController();
 let wanted=false,active=false,finale=null,sleep=0;
 try{wanted=store.getItem(cinematicKey)==='1'}catch{}

 const button=(id,label,keys)=>'<button type="button" data-cine="'+id+'"'+(keys?' aria-keyshortcuts="'+keys+'"':'')+'>'+label+'</button>';
 root.insertAdjacentHTML('beforeend',
  '<button type="button" class="cine-enter" data-cine="enter" aria-keyshortcuts="Shift+C" title="Hide the controls and film the battle (Shift + C)" hidden>Cinematic</button>'+
  '<div class="cine" hidden><i class="cine-grade"></i><i class="cine-fade"></i>'+
  '<i class="cine-bar"></i><i class="cine-bar"></i>'+
  '<p class="cine-title" aria-hidden="true"><b></b><span></span></p><div class="cine-controls">'+
  button('exit','Show controls','Escape Shift+C')+button('stop','Stop auto','Shift+A')+'</div>'+
  '<p class="cine-note" role="status"></p></div>');
 const enter=root.querySelector('.cine-enter'),layer=root.querySelector('.cine'),note=layer.querySelector('.cine-note');

 // The opening caption repeats the battle's own heading and objective.
 function caption(){
  const heading=root.querySelector('.v3-mission [role=heading],.chapter h1,.heading h1');
  layer.querySelector('.cine-title b').textContent=heading?.firstChild?.textContent.trim()||'';
  layer.querySelector('.cine-title span').textContent=heading?.nextElementSibling?.textContent.replace('◇','').trim()||'';
 }

 // Each page places Stop auto differently. Sit beside it, or above it when
 // a narrow screen has no room.
 let placed='';
 function place(){
  const beside=root.querySelector('[data-do="stop-auto"]')?.getBoundingClientRect();
  if(!beside?.width)return;
  const gap=8,w=enter.offsetWidth,h=enter.offsetHeight,fits=beside.right+gap+w<=view.innerWidth-gap;
  const x=Math.round(fits?beside.right+gap:beside.left+(beside.width-w)/2);
  const y=Math.round(fits?beside.top+(beside.height-h)/2:beside.top-h-gap);
  if(placed!==x+' '+y){placed=x+' '+y;enter.style.left=x+'px';enter.style.top=y+'px'}
 }
 function rouse(){
  layer.classList.add('awake');
  view.clearTimeout(sleep);
  sleep=view.setTimeout(()=>layer.classList.remove('awake'),wake);
 }
 // The covered controls can't take focus or be read out behind the film.
 function cover(on){
  for(const el of root.children){
   if(el===layer||el.id==='court'||el.id==='persistence')continue;
   el.inert=on;
  }
  root.classList.toggle('cinematic',on);
 }
 function sync(){
  const running=!!auto();
  const next=wanted&&(running||!!finale);
  enter.hidden=!running||next;
  if(!enter.hidden)place();
  if(next===active)return active;
  active=next;
  director.reset();
  if(active)caption();
  layer.hidden=!active;
  cover(active);
  note.textContent=active?'Cinematic view. Press Escape to show the controls.':'';
  if(active){rouse();root.querySelector('#court')?.focus({preventScroll:true})}
  changed();
  return active;
 }
 function choose(on){
  wanted=on;
  try{store.setItem(cinematicKey,on?'1':'0')}catch{}
  if(!on&&finale)close();
  else sync();
 }
 function close(){
  const done=finale?.done;
  finale=null;
  sync();
  done?.();
 }

 root.addEventListener('click',event=>{
  const id=event.target.closest?.('[data-cine]')?.dataset.cine;
  if(id==='enter')choose(true);
  else if(id==='exit')choose(false);
  else if(id==='stop'){stop();sync()}
  else if(finale&&layer.contains(event.target))close();
 },{signal:events.signal});
 layer.addEventListener('pointermove',rouse,{signal:events.signal});
 layer.addEventListener('pointerdown',rouse,{signal:events.signal});
 view.addEventListener('keydown',event=>{
  if(event.defaultPrevented||event.ctrlKey||event.metaKey||event.altKey||event.target.closest?.('input,textarea,select,dialog'))return;
  const swallow=()=>{event.preventDefault();event.stopImmediatePropagation()};
  if(event.shiftKey&&event.key.toLowerCase()==='c'){
   if(!active&&!auto())return;
   swallow();
   if(!event.repeat)choose(!active);
   return;
  }
  if(!active)return;
  if(finale){
   if(event.key!=='Tab'&&event.key!=='Shift'){swallow();if(!event.repeat)close()}
   return;
  }
  rouse();
  if(event.key==='Escape'){swallow();if(!event.repeat)choose(false);return}
  // Shift + A still stops Auto. A stray battle key must not do the same.
  const order=keyOrder(event,{auto:true,busy:false,pending:false});
  if(order&&order[0]!=='stop-auto')swallow();
 },{capture:true,signal:events.signal});

 return {
  sync,
  get active(){return active},
  // Advance the curtain call with the battle's own frame clock.
  tick(dt){if(finale&&(finale.left-=dt)<=0)close()},
  finale(done){finale={left:curtain,done};sync()},
  rate:clip=>active?slowMotion(clip):1,
  frame:options=>director.frame(options),
  destroy(){
   events.abort();view.clearTimeout(sleep);cover(false);
   enter.remove();layer.remove();
  }
 };
}

// Other editions, capture tools and tests run without it.
export const noCinematic={active:false,sync:()=>false,tick(){},rate:()=>1,finale(done){done()},destroy(){}};
