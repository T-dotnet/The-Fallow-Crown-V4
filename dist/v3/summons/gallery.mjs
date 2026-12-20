import {catalogue,indexOfOrder,returnLink,returnInHistory} from './catalogue.mjs';
import {definitions,portrait,corner,leafwork,icon} from './icons.mjs';

const pad=n=>String(n).padStart(2,'0');
const ordinary=e=>!e.button&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey;
const stamp=seconds=>'0:'+seconds.toFixed(1).padStart(4,'0');

export function collection(){
 return catalogue.map((e,i)=>
  '<a href="#'+e.order+'" data-index="'+i+'" aria-label="'+e.label+' · '+e.kind+'">'+
  portrait(e.order)+'<span>'+(e.heroic?e.label.split(',')[0]:e.label)+'</span></a>').join('');
}
export function notes(e){
 return '<div class="front">'+portrait(e.order)+'<div><small>'+e.kind+'</small><h2>'+e.label+'</h2></div></div>'+
  '<p class="story">'+e.story+'</p>'+leafwork()+
  '<p class="cost">'+icon('spark')+e.ap+' AP <i></i>'+icon('focus')+(e.note?'1–2':e.focus)+' Focus</p>'+
  '<p class="effect">'+e.effect+'</p>'+
  '<p class="terms">'+(e.note||'Once per battle')+'</p>'+
  '<div class="source"><small>Act '+e.act+' · '+e.source+'</small><p>'+e.unlock+'</p>'+
  (e.relic?'<p class="relic">Relic · '+e.relic+'</p>':'')+'</div>';
}

// Time is kept in seconds at the current speed. A selected poster is a
// separate state so the first press of Play always begins at the opening.
export function transport({duration,still},paint){
 let order,elapsed=0,seconds=0,playing=false,poster=false;
 function draw(){
  paint({order,elapsed,seconds,progress:elapsed/seconds,playing});
 }
 function select(id,reduce){
  order=id;seconds=duration(id);poster=reduce;
  elapsed=poster?seconds*still(id):0;playing=!reduce;draw();
 }
 function seek(amount){
  poster=false;playing=false;elapsed=seconds*Math.max(0,Math.min(1,amount));draw();
 }
 function replay(){
  poster=false;elapsed=0;playing=true;draw();
 }
 function toggle(){
  if(!playing&&(poster||elapsed>=seconds))return replay();
  playing=!playing;draw();
 }
 function advance(delta,speed=1){
  if(!playing)return;
  elapsed=Math.min(seconds,elapsed+Math.max(0,delta)*speed);
  playing=elapsed<seconds;draw();
 }
 return {select,replay,seek,toggle,advance,draw,get playing(){return playing}};
}

export function mount(doc,view,load=()=>import('./stage.mjs')){
 const el=id=>doc.getElementById(id);
 const url=new URL(view.location.href),back=returnLink(url.search);
 // The campaign scene uses the battle parameter to select its survey.
 // Keep legacy return links distinct from the gallery's exhibition stage.
 if(url.searchParams.has('battle')){
  if(!url.searchParams.has('from'))url.searchParams.set('from',url.searchParams.get('battle'));
  url.searchParams.delete('battle');
 }
 el('back').href=back.href;el('back').querySelector('span').textContent=back.label;
 el('back').title='Back to '+back.label;el('back').setAttribute('aria-label',el('back').title);
 if(returnInHistory(url,doc.referrer,view.history.length))el('back').onclick=e=>{
  if(ordinary(e)){e.preventDefault();view.history.back()}
 };
 el('gold').innerHTML=definitions();
 for(const node of doc.querySelectorAll('[data-icon]'))node.innerHTML=icon(node.dataset.icon);
 doc.querySelector('.frame').insertAdjacentHTML('beforeend',corner().repeat(4));
 el('collection').innerHTML=collection();
 const leaves=[...el('collection').querySelectorAll('a')],rail=el('collection');
 const reduce=view.matchMedia?.('(prefers-reduced-motion: reduce)')||{matches:false};
 const stage=el('stage'),opening=el('opening'),poster=el('poster'),status=el('status');
 const play=el('play'),seek=el('seek'),rate=el('rate'),expand=el('expand');
 let selected=-1,world,clock,stampAt,raf=0,loading=0,disposed=false,full=false;
 let size='',copyTimer,dragging=false,restoreScroll=0;
 const current=()=>catalogue[selected];

 function changeButton(button,key,text){
  if(button.dataset.icon===key)return;
  button.dataset.icon=key;button.innerHTML=icon(key);
  button.title=text;button.setAttribute('aria-label',text);
 }
 function controls(active){
  for(const key of ['play','replay','seek'])el(key).disabled=!active;
 }
 function stop(){
  if(raf)view.cancelAnimationFrame(raf);
  stampAt=undefined;raf=0;
 }
 function schedule(){
  if(!raf&&clock?.playing&&!doc.hidden&&!disposed)raf=view.requestAnimationFrame(frame);
 }
 function frame(now){
  raf=0;
  if(doc.hidden||!clock?.playing)return;
  // A shader compilation or a backgrounded tab must not skip the cast.
  const dt=stampAt===undefined?0:Math.min(.125,(now-stampAt)/1000);
  stampAt=now;
  if(dt)clock.advance(dt,Number(rate.value));
  schedule();
 }
 function paint({order,elapsed,seconds,progress,playing}){
  if(!world)return;
  try{world.draw(order,progress,{reduce:reduce.matches})}
  catch(error){return failed(error)}
  const value=stamp(elapsed);
  if(el('elapsed').textContent!==value){
   el('elapsed').textContent=value;
   seek.setAttribute('aria-valuetext',elapsed.toFixed(1)+' of '+seconds.toFixed(1)+' seconds');
  }
  if(el('duration').textContent!==stamp(seconds))el('duration').textContent=stamp(seconds);
  seek.value=Math.round(progress*1000);
  seek.style.setProperty('--played',(progress*100).toFixed(2)+'%');
  changeButton(play,playing?'pause':'play',playing?'Pause':'Play');
  if(playing)schedule();else stop();
 }
 function fit(){
  if(!world)return;
  const w=opening.clientWidth,h=opening.clientHeight,dpr=Math.min(2,view.devicePixelRatio||1);
  const next=[w,h,dpr].join('/');
  if(!w||!h||size===next)return;
  size=next;
  try{world.resize(w,h,dpr);clock?.draw()}
  catch(error){failed(error)}
 }
 function reveal(){
  const item=leaves[selected];
  const x=item.offsetLeft+(item.offsetWidth-rail.clientWidth)/2;
  rail.scrollLeft=Math.max(0,x);
 }
 function choose(index){
  // The text leaf can extend below a short phone's fold. Bring the
  // player back into view before starting a newly chosen animation.
  if(selected>=0&&!full&&view.scrollY>20)view.scrollTo(0,0);
  selected=(index+leaves.length)%leaves.length;
  const entry=current();
  url.hash=entry.order;
  if(view.location.href!==url.href)view.history.replaceState(view.history.state,'',url);
  doc.title=entry.label+' · Summon Gallery · The Fallow Crown';
  el('number').textContent=pad(selected+1)+' / '+pad(catalogue.length);
  el('name').textContent=entry.label;
  el('portrait').innerHTML=portrait(entry.order);
  el('leaf').innerHTML=notes(entry);el('leaf').scrollTop=0;
  el('speech').textContent=entry.label+' · '+entry.kind;
  stage.setAttribute('aria-label',entry.label+'. '+entry.effect);
  leaves.forEach((node,i)=>{
   if(i===selected)node.setAttribute('aria-current','true');
   else node.removeAttribute('aria-current');
  });
  reveal();clearCopy();dragging=false;
  el('elapsed').textContent='';stop();clock?.select(entry.order,reduce.matches);
 }
 function fullView(value){
  if(full===value)return;
  full=value;
  if(full)restoreScroll=view.scrollY;
  doc.body.classList.toggle('full',full);
  expand.setAttribute('aria-pressed',String(full));
  changeButton(expand,full?'shrink':'expand',full?'Exit full view':'Full view');
  fit();
  if(!full){reveal();view.scrollTo(0,restoreScroll)}
 }
 function clearCopy(){
  view.clearTimeout(copyTimer);
  const node=el('copy');
  node.querySelector('i').innerHTML=icon('link');node.querySelector('span').textContent='Copy link';
 }
 async function copy(){
  const link=new URL(view.location.href);
  link.search='';link.hash=current().order;
  try{
   await view.navigator.clipboard.writeText(link.href);
   if(link.hash!==url.hash)return;
   clearCopy();
   el('copy').querySelector('i').innerHTML=icon('tick');
   el('copy').querySelector('span').textContent='Copied';
   el('speech').textContent='Link copied';
   copyTimer=view.setTimeout(clearCopy,2100);
  }catch{
   el('address').value=link.href;
   if(el('share').showModal)el('share').showModal();
   else el('share').open=true;
   el('address').select();
  }
 }
 function closeStage(){
  stop();loading++;clock=null;
  const scene=world;world=null;size='';
  scene?.dispose();
 }
 function failed(error){
  closeStage();controls(false);
  poster.hidden=false;el('retry').hidden=false;
  opening.setAttribute('aria-busy','false');
  status.textContent='The 3D stage is unavailable. You can still browse all '+catalogue.length+' illustrations.';
  console.warn('Summon stage unavailable',error);
 }
 async function start(){
  const request=++loading;
  poster.hidden=false;el('retry').hidden=true;
  opening.setAttribute('aria-busy','true');status.textContent='Preparing the stage';
  const labels={paint:'Preparing the stage',cast:'Gathering the company',effects:'Lighting the scene'};
  try{
   const player=await load();
   if(request!==loading||disposed)return;
   const instance=await player.makeStage(stage,key=>{
    if(request===loading)status.textContent=labels[key]||'Preparing the stage';
   });
   if(request!==loading||disposed){instance.dispose();return}
   world=instance;fit();if(!world)return;
   clock=transport(player,paint);clock.select(current().order,reduce.matches);
   if(!world)return;
   controls(true);poster.hidden=true;opening.setAttribute('aria-busy','false');
  }catch(error){if(request===loading)failed(error)}
 }
 function step(delta){choose(selected+delta)}
 leaves.forEach((node,i)=>{
  node.onclick=e=>{if(ordinary(e)){e.preventDefault();choose(i)}};
 });
 play.onclick=()=>clock?.toggle();
 el('replay').onclick=()=>{stop();clock?.replay()};
 el('previous').onclick=()=>step(-1);
 el('next').onclick=()=>step(1);
 el('retry').onclick=start;
 expand.onclick=()=>fullView(!full);
 el('copy').onclick=copy;
 seek.onpointerdown=()=>{dragging=!!clock?.playing};
 seek.oninput=()=>clock?.seek(Number(seek.value)/1000);
 seek.onchange=()=>{
  if(dragging&&clock&&!clock.playing&&Number(seek.value)<1000)clock.toggle();
  dragging=false;
 };
 seek.onpointercancel=()=>{dragging=false};
 seek.onkeydown=e=>{
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
   e.preventDefault();clock?.seek(Number(seek.value)/1000+(e.key==='ArrowRight'?.01:-.01));
  }
 };
 doc.addEventListener('keydown',e=>{
  if(e.defaultPrevented||!ordinary(e)||el('share').open)return;
  if(e.key==='Escape'&&full){e.preventDefault();fullView(false);return}
  if(e.target.matches('input,select,textarea'))return;
  const k=e.key.toLowerCase();
  if(k==='arrowleft'||k==='arrowright'){
   step(k==='arrowleft'?-1:1);
   if(rail.contains(e.target))leaves[selected].focus({preventScroll:true});
  }else if(k===' '&&!e.target.matches('button,a'))clock?.toggle();
  else if(k==='r'&&!e.repeat)el('replay').click();
  else if(k==='f'&&!e.repeat)fullView(!full);
  else return;
  e.preventDefault();
 });
 const observer=view.ResizeObserver&&new view.ResizeObserver(()=>{fit();if(!full)reveal()});
 observer?.observe(opening);observer?.observe(rail);
 view.addEventListener('resize',fit);
 view.addEventListener('hashchange',()=>choose(indexOfOrder(view.location.hash)));
 doc.addEventListener('visibilitychange',()=>doc.hidden?stop():schedule());
 reduce.addEventListener?.('change',()=>{if(reduce.matches)clock?.select(current().order,true)});
 stage.addEventListener('webglcontextlost',event=>{
  event.preventDefault();failed('Graphics context lost');
 });
 stage.addEventListener('webglcontextrestored',()=>{if(!disposed&&!world)start()});
 view.addEventListener('pagehide',event=>{
  if(event.persisted){stop();return}
  disposed=true;observer?.disconnect();closeStage();
 });
 view.addEventListener('pageshow',()=>{fit();schedule()});
 choose(indexOfOrder(url.hash));
 return start();
}

if(globalThis.window&&globalThis.document?.documentElement?.dataset?.gallery==='summons')mount(document,window);
