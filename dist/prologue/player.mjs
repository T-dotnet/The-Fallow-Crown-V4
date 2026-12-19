import {icon} from '../shrine/icons.mjs';
import {duration,leaves} from './cues.mjs';
import {title,place,pathFor,clock,nextLeaf,sequence} from './chronicle.mjs';
import {createSound} from './sound.mjs';
import {stage} from './stage.mjs';

const $=s=>document.querySelector(s),film=$('dialog.cinema');
const route=pathFor(location.search),reduced=matchMedia('(prefers-reduced-motion: reduce)');
const chapters=$('#chapters'),slider=$('input'),track=$('.cine-bar'),lines=$('.cine-lines');
const numerals=['I','II','III','IV','V','VI','VII'];
const initial=route.replay?leaves.find(x=>'#'+x.id===location.hash)?.start||0:0;
let position=initial,anchor,run=false,disposed=false,prompt=false,attempted=false,raf=0;
let lastLeaf,lastCue,lastTime=-1,scrub=false,resume=false,menuPlaying=false;
const frames=stage($('.cine-picture'),invalidate);
const mix=createSound({edition:route.edition,onChange:()=>queueMicrotask(audioUI)});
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
$('#skip').textContent=route.replay?'Close':'Skip';
$('#recover').innerHTML=icon('sound')+'Retry sound';
$('#listen').innerHTML=icon('play')+'Play with sound';
document.title=title+' · The Fallow Crown';

function controls(){
 film.classList.toggle('is-paused',!run);
 film.classList.toggle('has-prompt',prompt);
 $('#consent').hidden=!prompt;
 $('#index').hidden=prompt;
 $('#sound').hidden=prompt;
 button('pause',run?'Pause':'Play',run?'pause':'play');
}
function audioUI(){
 if(disposed)return;
 if(!attempted&&!prompt&&mix.blocked&&run){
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
 if(!raf&&!disposed)raf=requestAnimationFrame(frame);
}
function draw(){
 const state=place(position);
 const {shot,leaf,cue,shade}=state;
 film.classList.toggle('is-reduced',reduced.matches);
 film.classList.toggle('is-ready',!prompt&&position>=1.47);
 if(film.dataset.shot!==shot.id)film.dataset.shot=shot.id;
 if(lastLeaf!==leaf){
  lastLeaf=leaf;
  $('#folio').textContent='Prologue · '+numerals[leaf.index];
  $('#title').textContent=leaf.title;
  const end=leaf===leaves.at(-1);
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
 $('.cine-flash').style.opacity=shade;
 frames.draw(state,reduced.matches);
}
function frame(now){
 raf=0;if(disposed)return;
 if(run){
  position=Math.max(0,Math.min(duration,(now-anchor)/1000));
  if(position>=duration){leave();return}
  mix.sync(position,true);
 }
 draw();
 if(run)invalidate();
}
function start(gesture=true){
 if(disposed||document.hidden||chapters.open)return;
 attempted||=gesture;
 prompt=false;run=true;
 anchor=performance.now()-1000*position;
 controls();mix.play(position,gesture);audioUI();invalidate();
}
function stop(){
 if(disposed)return;
 run=false;mix.pause();controls();
}
function toggle(){
 if(run)stop();else start();
}
function seek(to){
 if(disposed)return;
 position=Math.min(duration,Math.max(0,to));
 if(position>=duration){leave();return}
 anchor=performance.now()-1000*position;
 mix.seek(position);
 invalidate();
}
function dispose(){
 if(disposed)return;
 disposed=true;run=false;
 cancelAnimationFrame(raf);mix.dispose();frames.dispose();
}
function leave(){
 if(disposed)return;
 if(!route.replay)try{localStorage.setItem(route.key,'1')}catch{}
 dispose();
 location.replace(route.href);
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
    menuPlaying=false;chapters.close();seek(leaf.start);start();
   };
   item.append(choice);$('#chapters ol').append(item);
  }
 }
 const list=Array.from(chapters.querySelectorAll('li button'));
 list.forEach((node,i)=>node.setAttribute('aria-current',String(i===lastLeaf.index)));
 chapters.showModal();
 list[lastLeaf.index].scrollIntoView({block:'center'});
}
chapters.onclose=()=>{if(menuPlaying)start();menuPlaying=false};
$('#index').onclick=browse;
$('#close').onclick=()=>chapters.close();
$('#listen').onclick=()=>start();
$('#silent').onclick=()=>{
 if(mix.enabled)mix.toggle(position,false);
 start();
};
$('#recover').onclick=()=>{if(run)mix.play(position,true);else start()};
$('#sound').onclick=()=>mix.toggle(position,run);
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
 if(resume&&!document.hidden)start();
 resume=false;
}
window.addEventListener('pointerup',release);
window.addEventListener('pointercancel',release);
slider.addEventListener('blur',release);
window.addEventListener('keydown',event=>{
 if(chapters.open||disposed||event.altKey||event.metaKey||event.ctrlKey||event.defaultPrevented)return;
 if(event.key==='Escape'){event.preventDefault();leave();return}
 if(prompt||event.target===slider)return;
 if(event.key===' '&&event.target.closest('button'))return;
 switch(event.key.toLowerCase()){
  case ' ':case 'k':toggle();break;
  case 'm':mix.toggle(position,run);break;
  case 'c':browse();break;
  case 'arrowleft':seek(event.shiftKey?nextLeaf(position,-1):Math.max(0,position-5));break;
  case 'arrowright':seek(event.shiftKey?nextLeaf(position,1):position+5);break;
  default:return;
 }
 event.preventDefault();
});
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){
  menuPlaying=resume=false;
  stop();
 }
});
window.addEventListener('pagehide',event=>{if(event.persisted)stop();else dispose()});
window.addEventListener('pageshow',event=>{if(event.persisted)invalidate()});
window.addEventListener('resize',invalidate);
reduced.addEventListener('change',invalidate);
draw();controls();audioUI();start(false);
