import {isV5} from '../v5/film/edition.mjs';
import {atmosphere} from '../v5/film/atmosphere.mjs';
import {icon} from '../shrine/icons.mjs';
import {isV4} from '../v3/routes.mjs';
import {duration,leaves} from './cues.mjs';
import {title,place,pathFor,handoff,clock,nextLeaf,sequence} from './chronicle.mjs';
import {createSound} from './sound.mjs';
import {stage} from './stage.mjs';
import {overture} from '../v5/film/overture.mjs';

export function playPrologue(makeStage=stage){
const $=s=>document.querySelector(s),film=$('dialog.cinema');
const route=pathFor(location.search),reduced=matchMedia('(prefers-reduced-motion: reduce)');
const chapters=$('#chapters'),slider=$('input'),track=$('.cine-bar'),lines=$('.cine-lines');
// Older WebKit treats <dialog> as a plain element. Give the chapter list
// its own page while open so the controls behind it cannot take a tap.
const nativeMenu=typeof chapters.showModal==='function'&&typeof chapters.close==='function';
if(!nativeMenu){
 chapters.hidden=true;
 chapters.setAttribute('role','dialog');
 Object.assign(chapters.style,{display:'block',margin:'4vh auto'});
}
const delay=$('.cine-delay'),illustrated=$('#illustrated'),destination=handoff(route);
const audioWait=$('#audio-wait');
const numerals=['I','II','III','IV','V','VI','VII'];
const initial=route.replay?leaves.find(x=>'#'+x.id===location.hash)?.start||0:0;
let position=initial,anchor,run=false,disposed=false,prompt=false,attempted=false,raf=0;
let air,lastLeaf,lastCue,lastTime=-1,scrub=false,resume=false,menuPlaying=false;
let waiting=false,waiter,suspended=!!document.hidden;
const frames=makeStage($('.cine-picture'),invalidate);
const opening=overture(film,$('.cine-opening'));
// Both tracks must still start in the original tap. Only the UI waits.
const mix=createSound({edition:route.edition,onChange:()=>{
 if(typeof queueMicrotask==='function')queueMicrotask(audioUI);
 else Promise.resolve().then(audioUI);
}});
const button=(id,label,glyph)=>{
 const node=$('#'+id);
 node.setAttribute('aria-label',label);node.title=label;
 node.innerHTML=icon(glyph);
};
for(const rose of document.querySelectorAll('.rose')){
 rose.innerHTML='<svg aria-hidden="true" class="cine-seal" viewBox="0 0 100 100" fill="currentColor">'+
  Array.from({length:16},(_,i)=>'<path d="M47 14 50 1 53 14 50 21Z" transform="rotate('+i*22.5+' 50 50)"/>').join('')+
  '<g stroke="currentColor" fill="none"><circle cx="50" cy="50" r="36"/><circle cx="50" cy="50" r="31" stroke-dasharray="2 3"/><circle cx="50" cy="50" r="26"/></g>'+
  '<path d="M50 24Q52 48 76 50Q52 52 50 76Q48 52 24 50Q48 48 50 24"/>'+
  '<path d="m50 41 6 9-6 9-6-9Z" fill="#ab3220" stroke="#fff1b7"/></svg>';
}
slider.max=duration;
track.innerHTML=leaves.slice(1).map(l=>'<i style="left:'+100*l.start/duration+'%"></i>').join('');
$('#prev').innerHTML=icon('left');$('#close').innerHTML=icon('close');
$('#skip').textContent=route.replay?'Close':isV4()&&route.edition!=='1'?'Skip prologue':'Skip';
$('#recover').innerHTML=icon('sound')+'Retry sound';
$('#listen').innerHTML=icon('play')+'Play with sound';
illustrated.innerHTML=icon('quill')+'Play illustrated version';
document.title=title+' · The Fallow Crown';

function controls(){
 film.classList.toggle('is-paused',!run);
 film.classList.toggle('has-prompt',prompt);
 $('#consent').hidden=!prompt;
 $('#index').hidden=prompt;
 $('#sound').hidden=prompt;
 button('pause',run?'Pause':'Play',run?'pause':'play');
}
function playing(){return run&&!waiting&&!suspended&&!document.hidden&&!chapters.open&&!disposed}
function audioUI(){
 if(disposed)return;
 // Only an initial autoplay refusal can rewind the title. A later phone
 // interruption or deliberate chapter jump keeps the current cue.
 if(!attempted&&!prompt&&mix.blocked&&playing()&&position<initial+1.47){
  stop();
  position=initial;mix.seek(position);
  prompt=true;controls();draw();
  $('#listen').focus({preventScroll:true});
 }
 button('sound',mix.enabled?'Mute sound':'Enable sound',mix.enabled?'sound':'muted');
 $('#sound').setAttribute('aria-pressed',String(mix.enabled));
 $('#recover').hidden=prompt||!mix.enabled||!(mix.blocked||mix.failed);
}
function invalidate(){
 if(!raf&&!disposed&&!suspended)raf=requestAnimationFrame(frame);
}
function rendering(status){
 if(film.dataset.renderer!==status)film.dataset.renderer=status;
 const pending=status==='loading';
 if(waiting===pending)return;
 waiting=pending;
 clearTimeout(waiter);
 if(waiting){
  mix.pause();
  waiter=setTimeout(()=>{if(!disposed&&waiting)delay.hidden=false},12000);
 }else{
  const focused=document.activeElement===illustrated;
  delay.hidden=true;
  if(focused)$('#pause').focus({preventScroll:true});
  anchor=performance.now();
  if(playing())mix.play(position);
 }
}
function draw(){
 const state=place(position);
 const {shot,leaf,cue,shade}=state;
 film.classList.toggle('is-reduced',reduced.matches);
 film.classList.toggle('is-ready',!prompt&&position>=1.47);
 opening?.(position,{reduced:reduced.matches,prompt});
 if(film.dataset.shot!==shot.id)film.dataset.shot=shot.id;
 if(lastLeaf!==leaf){
  lastLeaf=leaf;
  $('#folio').textContent='Prologue · '+numerals[leaf.index];
  $('#title').textContent=leaf.title;
  const end=leaf.index===leaves.length-1;
  const label=end?(route.replay?'Close':'Continue'):'Next chapter';
  const next=$('#next');
  next.setAttribute('aria-label',label);next.title=label;
  next.innerHTML=icon('right')+'<span>'+(end?label:'Next')+'</span>';
  slider.setAttribute('aria-description',leaf.title);
 }
 if(lastCue!==cue){
  lastCue=cue;
  $('.cine-lines strong').textContent=cue?.speaker||'';
  $('blockquote').textContent=cue?.line||'';
  lines.hidden=!cue;
 }
 if(lastTime!==Math.round(position)){
  lastTime=Math.round(position);
  $('time').textContent=clock(position)+' / '+clock(duration);
  slider.setAttribute('aria-valuetext',leaf.title+' · '+clock(position)+' of '+clock(duration));
 }
 if(!scrub)slider.value=position;
 track.style.setProperty('--played',100*position/duration+'%');
 const status=frames.draw(state,reduced.matches);
 rendering(status);
 if(status==='plate'&&isV5()&&!reduced.matches){
  if(air===undefined)air=atmosphere($('.cine-picture'));
  air?.draw(position,shot.id);
 }else if(air){air.remove();air=undefined}
 $('.cine-flash').style.opacity=waiting||!run?0:shade;
}
function frame(now){
 raf=0;if(disposed||(!nativeMenu&&chapters.open))return;
 const play=playing(),preparing=play&&mix.preparing;
 const showWait=preparing&&position<1.47;
 if(audioWait&&audioWait.hidden===showWait)audioWait.hidden=!showWait;
 if(play){
  // A slow shader compile or a suspended tab cannot spend a chapter.
  // The opening frame is already drawn. Give the decoder time to work
  // instead of sending the same 3D shot to the GPU on every frame.
  if(preparing){anchor=now;invalidate();return}
  position+=Math.max(0,Math.min(.4,(now-anchor)/1000));
  anchor=now;
  if(position>=duration){leave();return}
 }
 draw();
 if(playing()){mix.sync(position,true);invalidate()}
}
function start(gesture=true){
 if(disposed||chapters.open)return;
 if(gesture)attempted=true;
 prompt=false;run=true;
 anchor=performance.now();
 controls();
 if(playing())mix.play(position,gesture);
 audioUI();invalidate();
}
function stop(){
 if(disposed)return;
 run=false;mix.pause();controls();
 if(audioWait)audioWait.hidden=true;
}
function toggle(){
 if(run)stop();else start();
}
function seek(to){
 if(disposed)return;
 // Resting a finger at the end of the bar is still a preview. Complete
 // on playback or Next, so a paused player can return to an earlier cue.
 position=Math.min(scrub?duration-.001:duration,Math.max(0,to));
 if(position>=duration){leave();return}
 anchor=performance.now();attempted=true;
 mix.seek(position);
 draw();invalidate();
}
function dispose(){
 if(disposed)return;
 disposed=true;run=false;
 if(reduced.addEventListener)reduced.removeEventListener?.('change',invalidate);
 else reduced.removeListener?.(invalidate);
 clearTimeout(waiter);cancelAnimationFrame(raf);mix.dispose();frames.dispose();
}
function leave(){
 if(disposed)return;
 dispose();
 location.replace(destination());
}
function closeChapters(){
 if(nativeMenu){chapters.close();return}
 chapters.open=false;chapters.hidden=true;film.hidden=false;
 $('#index').focus({preventScroll:true});
 chapters.onclose();invalidate();
}
function browse(){
 menuPlaying=run;stop();
 if(!$('#chapters ol').children.length){
  for(const leaf of leaves){
   const shot=sequence.find(s=>s.start===leaf.start);
   const item=document.createElement('li');
   const choice=document.createElement('button');
   choice.type='button';
   choice.innerHTML='<img src="'+shot.file+'" alt=""><span>'+leaf.title+'</span><time>'+clock(leaf.start)+'</time>';
   choice.onclick=()=>{
    menuPlaying=false;closeChapters();seek(leaf.start);start();
   };
   item.append(choice);$('#chapters ol').append(item);
  }
 }
 const list=Array.from(chapters.querySelectorAll('li button'));
 list.forEach((node,i)=>node.setAttribute('aria-current',String(i===lastLeaf.index)));
 if(nativeMenu)chapters.showModal();
 else{
  chapters.open=true;chapters.hidden=false;film.hidden=true;
  list[lastLeaf.index].focus({preventScroll:true});
 }
 list[lastLeaf.index].scrollIntoView?.({block:'center'});
}
chapters.onclose=()=>{if(menuPlaying)start();menuPlaying=false};
$('#index').onclick=browse;
$('#close').onclick=closeChapters;
$('#listen').onclick=()=>start();
$('#silent').onclick=()=>{
 if(mix.enabled)mix.toggle(position,false);
 start();
};
$('#recover').onclick=()=>start();
$('#sound').onclick=()=>mix.toggle(position,playing());
illustrated.onclick=()=>{if(waiting&&!disposed){frames.illustrate();draw();invalidate()}};
$('#skip').onclick=leave;
$('#pause').onclick=toggle;
$('#prev').onclick=()=>seek(nextLeaf(position,-1));
$('#next').onclick=()=>seek(nextLeaf(position,1));
$('.cine-picture').onclick=toggle;
slider.onpointerdown=()=>{
 scrub=true;resume=run;stop();
};
slider.oninput=()=>seek(slider.valueAsNumber);
function release(){
 if(!scrub)return;
 scrub=false;
 if(resume)start();
 resume=false;
}
window.addEventListener('pointerup',release);
window.addEventListener('pointercancel',release);
slider.addEventListener('blur',release);
window.addEventListener('keydown',event=>{
 if(disposed||event.altKey||event.metaKey||event.ctrlKey||event.defaultPrevented)return;
 if(chapters.open){
  if(!nativeMenu&&event.key==='Escape'){event.preventDefault();closeChapters()}
  return;
 }
 if(event.key==='Escape'){event.preventDefault();leave();return}
 if(prompt||event.target===slider)return;
 if(event.key===' '&&event.target.closest('button'))return;
 switch(event.key.toLowerCase()){
  case ' ':case 'k':toggle();break;
  case 'm':mix.toggle(position,playing());break;
  case 'c':browse();break;
  case 'arrowleft':seek(event.shiftKey?nextLeaf(position,-1):Math.max(0,position-5));break;
  case 'arrowright':seek(event.shiftKey?nextLeaf(position,1):position+5);break;
  default:return;
 }
 event.preventDefault();
});
function suspend(){
 if(disposed||suspended)return;
 suspended=true;
 if(scrub){scrub=false;run=resume;resume=false;controls()}
 mix.pause();cancelAnimationFrame(raf);raf=0;
}
function wake(){
 if(disposed||document.hidden)return;
 const pausedByPage=suspended;
 suspended=false;
 if(pausedByPage&&playing()){
  anchor=performance.now();
  mix.play(position);audioUI();
 }
 invalidate();
}
document.addEventListener('visibilitychange',()=>document.hidden?suspend():wake());
window.addEventListener('pagehide',event=>{if(event.persisted)suspend();else dispose()});
window.addEventListener('pageshow',event=>{if(event.persisted)wake()});
window.addEventListener('resize',()=>{air?.resize();invalidate()});
if(reduced.addEventListener)reduced.addEventListener('change',invalidate);
else reduced.addListener?.(invalidate);
draw();controls();audioUI();start(false);
return dispose;
}
