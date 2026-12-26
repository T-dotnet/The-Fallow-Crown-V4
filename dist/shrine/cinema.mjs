import {atmosphere} from '../v5/film/atmosphere.mjs';
import {qualityMode} from './resolution.mjs';
import {filmClock,filmScale} from '../v5/film/cadence.mjs';
import {isV5} from '../v5/film/edition.mjs';
import {icon} from './icons.mjs';
import {filmWebGL} from '../v5/webgl.mjs';
import {isV4} from '../v3/routes.mjs';
import {reelById,shotAt} from './cinema-catalog.mjs';
import {createScore} from './cinema-score.mjs';
import {chapterPainting,chapterCrop} from './campaign-art.mjs';
import {saveData} from './arrival-frame.mjs';
import {diaryArt} from './diary-art.mjs';
export {films,filmById} from './cinema-catalog.mjs';

let closeCurrent=null;
const clock=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
const button=(key,label,glyph,words='')=>'<button type="button" data-film="'+key+'" title="'+label+'" aria-label="'+label+'">'+
 (glyph?icon(glyph):'')+(words?'<span>'+words+'</span>':'')+'</button>';
const medallion=()=>{
 const rays=Array.from({length:16},(_,i)=>'<path d="M47 13 50 2 53 13 50 21Z" transform="rotate('+i*22.5+' 50 50)"/>').join('');
 return '<svg class="cine-seal" aria-hidden="true" viewBox="0 0 100 100">'+
 '<g fill="currentColor">'+rays+'</g><g fill="none" stroke="currentColor"><circle cx="50" cy="50" r="36"/>'+
 '<circle cx="50" cy="50" r="31" stroke-dasharray="2 3"/><circle cx="50" cy="50" r="26"/></g>'+
 '<path d="M50 24Q52 48 76 50Q52 52 50 76Q48 52 24 50Q48 48 50 24" fill="currentColor"/>'+
 '<path d="m50 41 6 9-6 9-6-9Z" fill="#ab3220" stroke="#fff1b7"/></svg>';
};
function frame(reel,{replay,endLabel}){
 const dialog=document.createElement('dialog');
 dialog.className='cinema';
 dialog.dataset.filmId=reel.id;
 dialog.setAttribute('aria-label',reel.title+' · Cutscene');
 // Diary and chapter previews supply a return label even for opening reels.
 const battle=isV4()&&reel.phase==='in'&&!endLabel;
 const exit=replay?'Close':battle?'Skip to battle':'Skip';
 const chapter='Act '+(['I','II','III'][reel.act-1]||'I')+' · '+reel.place;
 const advance=button('next','Next','right','Next');
 dialog.innerHTML='<div class="cine-picture" aria-hidden="true"><canvas></canvas></div>'+
  '<div class="cine-flash"></div><div class="cine-shade"></div>'+
  '<div class="cine-opening" aria-hidden="true">'+medallion()+'<small>'+chapter+'</small><strong>'+reel.title+'</strong></div>'+
  '<div class="cine-head"><div class="cine-brand">'+medallion()+'<div><small>'+chapter+'</small><h2>'+reel.title+'</h2></div></div>'+
   '<div class="cine-tools">'+button('voice','Mute English dialogue','','EN')+button('sound','Enable music and effects','muted')+button('exit',exit,'',exit)+'</div></div>'+
  button('listen','Enable English dialogue','sound','Tap for voices')+
  '<div class="cine-foot"><div class="cine-delay" hidden><span role="status">Loading the 3D scene…</span>'+
   button('illustrated','Play illustrated version','quill','Play illustrated version')+'</div>'+
   '<div class="cine-lines" role="status" aria-atomic="true" aria-live="polite">'+
   '<strong></strong><blockquote></blockquote></div>'+
   '<div class="cine-controls">'+button('prev','Previous','left')+button('pause','Pause','pause')+
   '<div class="cine-track"><div class="cine-bar" aria-hidden="true">'+
   reel.shots.slice(1).map(s=>'<i style="left:'+100*s.start/reel.duration+'%"></i>').join('')+
   '</div><input type="range" min="0" max="'+reel.duration+'" step="0.05" value="0" aria-label="Cutscene position"></div>'+
   '<time></time>'+advance+'</div></div>';
 // The same poster is used from /crown.html, /visit/ and /v2/scene/.
 const poster=new URL(reel.poster,new URL('../',import.meta.url));
 dialog.querySelector('.cine-picture').style.backgroundImage='url("'+poster.href+'")';
 // The printed title card lifts away when the film is ready. Keep the
 // underlying film poster intact for illustrated playback and recovery.
 const chapterArt={id:reel.battle,act:reel.act};
 const print=chapterPainting(chapterArt);
 if(print&&!saveData()){
  const opening=dialog.querySelector('.cine-opening');
  opening.style.setProperty('--chapter-print','url("'+print+'")');
  opening.style.setProperty('--chapter-crop',chapterCrop(chapterArt));
 }
 return dialog;
}

// The player does not write to the vault or advance a campaign. The caller
// decides whether a completed film leads to combat, the map or the diary.
export async function playFilm(id,options={}){
 return playReel(reelById(id),options);
}
async function buildStage(canvas,reel,settings){
 if(!filmWebGL(canvas))return;
 const {makeFilmStage}=await import('./cinema-stage.mjs');
 if(!settings.signal.aborted)return makeFilmStage(canvas,reel,settings);
}

// Campaigns can supply a reel without loading every other act's cast or
// introducing story spoilers into the unlocked diary catalogue.
export async function playReel(reel,options={},prepare=buildStage){
 if(!reel||typeof document==='undefined')return 'unavailable';
 const {signal,replay=false,profile,prefs={}}=options;
 if(signal?.aborted)return 'aborted';
 closeCurrent?.('aborted');
 const v5=isV5();
 const reduce=prefs.reduce??matchMedia('(prefers-reduced-motion: reduce)').matches;
 const scale=v5&&!reduce&&qualityMode(prefs.quality)==='auto'?filmScale():null;
 const dialog=frame(reel,options),query=selector=>dialog.querySelector(selector);
 const picture=query('.cine-picture'),canvas=query('canvas'),foot=query('.cine-foot');
 const caption=query('.cine-lines'),text=query('blockquote'),speaker=query('.cine-lines strong');
 const timer=query('time'),track=query('.cine-track'),slider=query('input'),flash=query('.cine-flash');
 const delay=query('.cine-delay'),loading=new AbortController();
 const action=key=>query('[data-film="'+key+'"]');
 const lifecycle=new AbortController(),listen=(el,key,fn,opts={})=>
  el.addEventListener(key,fn,{...opts,signal:lifecycle.signal});
 const due=filmClock(v5,12);
 let air,finish,done=false,ready=false,paused=false,drag=false,stage,still=false;
 let playhead=0,previous=null,raf=0,stamp=null,lastUI=0,stallTimer,recovery;
 const score=createScore(reel,options,()=>playhead,sound);
 const settled=new Promise(resolve=>finish=resolve);
 function close(result){
  if(done)return;
  done=true;closeCurrent=null;
  lifecycle.abort();loading.abort();cancelAnimationFrame(raf);clearTimeout(stallTimer);cancelRecovery();
  if(dialog.open)dialog.close();
  dialog.remove();
  score.stop();stage?.dispose();stage=null;
  finish(result);
 }
 function change(key,label,glyph,words){
  const el=action(key);
  el.setAttribute('aria-label',label);el.title=label;
  el.innerHTML=icon(glyph)+(words?'<span>'+label+'</span>':'');
 }
 function sound(){
  change('sound',score.enabled?'Mute music and effects':'Enable music and effects',score.enabled?'sound':'muted');
  const voice=action('voice'),state=score.speech.state;
  const label=state==='unavailable'?'Retry English dialogue':score.speech.enabled?'Mute English dialogue':'Enable English dialogue';
  voice.setAttribute('aria-label',label);voice.title=label;
  voice.setAttribute('aria-pressed',String(score.speech.enabled&&state!=='unavailable'));
  voice.dataset.state=state;
  const retry=state==='unavailable';
  change('listen',retry?'Retry voices':'Tap for voices','sound',true);
  action('listen').hidden=!retry&&state!=='blocked';
  if(recovery&&(state==='ready'||retry||state==='off'))finishRecovery(state==='ready');
 }
 function playing(){return ready&&(stage||still)&&!paused&&!document.hidden&&!drag&&!done&&!recovery}
 function cancelRecovery(){
  clearTimeout(recovery?.timer);recovery=null;
 }
 function finishRecovery(restart){
  if(!recovery)return;
  const {shot}=recovery;
  cancelRecovery();
  if(restart&&previous===shot){playhead=shot.start;draw(true)}
  resume();
 }
 function retryVoices(){
  if(!score.speech.enabled)return;
  // A deliberate unlock should play the whole caption even when iOS
  // resumes the audio context asynchronously. Let a stalled request give
  // way to the captions. Pause, Skip and seeking remain available.
  if(!recovery&&ready&&previous?.caption){
   recovery={shot:previous,timer:setTimeout(()=>finishRecovery(false),4000)};
   resume();
  }
  score.speech.retry();score.prime();sound();
 }
 function resume(){
  stamp=null;
  if(playing()){
   const shot=shotAt(reel,playhead);
   score.prime();score.play(shot,playhead-shot.start);
   request();
  }else{
   score.quiet();cancelAnimationFrame(raf);raf=0;
  }
 }
 function toggle(){
  paused=!paused;
  change('pause',paused?'Play':'Pause',paused?'play':'pause');
  if(paused){
   flash.style.opacity='0';
   caption.getAnimations?.().forEach(animation=>animation.cancel());
  }
  dialog.classList.toggle('is-paused',paused);resume();
 }
 function fallback(){
  if(still)return;
  // Keep the small still in place while loading the full V4 painting.
  // Ordinary WebGL playback never fetches the recovery image.
  const src=diaryArt(reel.poster);
  if(src!==reel.poster&&!saveData())picture.style.backgroundImage='url("'+src+'"),'+picture.style.backgroundImage;
  still=true;loading.abort();canvas.hidden=true;
  stage?.dispose();stage=null;
  dialog.classList.add('is-still');
  if(v5&&!reduce)air=atmosphere(picture);
 }
 function draw(force=false){
  if(done||!ready)return;
  const shot=shotAt(reel,playhead),changed=shot!==previous;
  const at=Math.max(0,playhead-shot.start);
  if(changed){
   previous=shot;
   dialog.dataset.shot=String(shot.index);
   const phrase=shot.caption;
   if(reel.act===3&&shot.event==='release')picture.style.backgroundImage='url("/screens/seventh-tooth.jpg")';
   else if(reel.act===3)picture.style.backgroundImage='url("'+reel.poster+'")';
   caption.hidden=!phrase;
   speaker.textContent=phrase?.speaker??'';text.textContent=phrase?.line??'';
   const last=shot===reel.shots[reel.shots.length-1];
   const endLabel=replay?'Replay':options.endLabel||(reel.phase==='in'?'Begin battle':'Continue');
   change('next',last?endLabel:'Next',last&&replay?'replay':'right',true);
   change('prev',shot.index?'Previous':'Restart',shot.index?'left':'replay');
   if(playing())score.play(shot,at);
   if(!reduce&&phrase&&playing())caption.animate?.([{opacity:.25},{opacity:1}],{duration:195});
  }
  if(force||changed||playhead-lastUI>.075){
   slider.value=String(playhead);lastUI=playhead;
   const stamp=clock(playhead)+' / '+clock(reel.duration);
   if(timer.textContent!==stamp){timer.textContent=stamp;slider.setAttribute('aria-valuetext',stamp)}
   track.style.setProperty('--played',(100*playhead/reel.duration).toFixed(3)+'%');
  }
  if(!reduce){
   const fadeIn=v5&&shot.index?0:Math.max(0,1-at/.19);
   const fadeOut=playhead>reel.duration-.53?1-(reel.duration-playhead)/.53:0;
   flash.style.opacity=String(paused||drag?0:Math.max(fadeOut,fadeIn*.29));
  }
  air?.draw(playhead,reel.battle);
  if(stage&&(!reduce||force||changed)){
   try{
    if(changed&&scale?.cut())sizeStage();
    stage.draw(shot,at/shot.duration);
   }catch(error){
    console.warn('Using the cutscene still.',error);fallback();
   }
  }
 }
 function seek(seconds){
  if(done)return;
  cancelRecovery();
  if(seconds>=reel.duration&&!drag){close('ended');return}
  playhead=Math.max(0,Math.min(seconds,reel.duration-.002));stamp=null;
  const current=shotAt(reel,playhead);
  if(!ready)start();else{
   if(playing()&&current===previous)score.play(current,playhead-current.start);
   draw(true);request();
  }
 }
 function skip(step){
  const shot=shotAt(reel,playhead);
  const target=reel.shots[shot.index+step];
  seek(target?.start??(step<0?0:reel.duration));
 }
 function request(){if(!raf&&playing())raf=requestAnimationFrame(loop)}
 function loop(now){
  raf=0;if(!playing())return;
  if(stamp===null)stamp=now;
  // Preserve reading time after a shader compile or other long frame.
  const elapsed=Math.max(0,now-stamp)/1000;stamp=now;
  playhead+=Math.min(.4,elapsed);
  if(playhead>=reel.duration){close('ended');return}
  // Web Audio keeps running across long frames. Rejoin the current
  // caption without replaying its accompanying music or Foley.
  if(elapsed>.4&&previous?.caption&&previous===shotAt(reel,playhead))score.speech.play(previous);
  if(stage)scale?.sample(elapsed*1000);
  if(due(now,reduce||still&&!air))draw();
  request();
 }
 function control(key){
  if(key==='exit')close(replay?'closed':'skipped');
  if(key==='illustrated'&&!still&&!stage){fallback();start()}
  if(key==='sound'){score.toggle();sound();resume()}
  if(key==='listen'||key==='voice'&&score.speech.state==='unavailable')retryVoices();
  else if(key==='voice'){score.speech.toggle();score.prime();sound()}
  if(key==='pause')toggle();
  if(key==='next'&&replay&&previous===reel.shots[reel.shots.length-1]){
   seek(0);if(paused)toggle();
  }else if(key==='next'||key==='prev')skip(key==='next'?1:-1);
 }
 function sizeStage(){stage?.resize(dialog.clientWidth,dialog.clientHeight,scale?.value??1)}
 function resize(){
  air?.resize();sizeStage();draw(true);
 }
 function start(){
  if(done)return;
  // Next and scrubbing can preview captions during loading. Hold the
  // selected shot until its stage arrives or the player chooses stills.
  delay.hidden=!!stage||still;
  if(delay.hidden){
   clearTimeout(stallTimer);
   if(ready)previous=null;
  }
  ready=true;
  canvas.hidden=!stage;
  dialog.classList.add('is-ready');
  dialog.removeAttribute('aria-busy');
  score.prime();sound();resize();request();
 }
 function stopDrag(){
  if(!drag)return;
  drag=false;resume();
 }
 closeCurrent=close;
 dialog.classList.toggle('is-reduced',reduce);
 dialog.setAttribute('aria-busy','true');
 document.body.append(dialog);
 if(!dialog.showModal){close('unavailable');return settled}
 dialog.showModal();
 dialog.tabIndex=-1;dialog.focus({preventScroll:true});sound();
 listen(dialog,'click',e=>{
  const cmd=e.target.closest('button');
  if(cmd)control(cmd.dataset.film);
  else if(!foot.contains(e.target)&&!query('.cine-head').contains(e.target))toggle();
 });
 listen(dialog,'pointerdown',e=>{if(!e.target.closest('[data-film=listen],[data-film=voice]'))score.prime()});
 listen(slider,'pointerdown',()=>{drag=true;resume()});
 listen(slider,'input',()=>seek(Number(slider.value)));
 listen(window,'pointerup',stopDrag);
 listen(window,'pointercancel',stopDrag);
 listen(slider,'lostpointercapture',stopDrag);
 listen(slider,'blur',stopDrag);
 listen(dialog,'keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey||e.key==='Tab')return;
  e.stopPropagation();
  const key=e.key.toLowerCase();
  if(e.target===slider&&['arrowleft','arrowright','home','end'].includes(key))return;
  if(e.target.tagName==='BUTTON'&&(key==='enter'||key===' '))return;
  const cmd=({arrowright:'next',arrowleft:'prev',' ':'pause',enter:'next',m:'sound',v:'voice',escape:'exit'})[key];
  if(cmd){e.preventDefault();if(!e.repeat)control(cmd)}
  else if(key==='home'){e.preventDefault();seek(0)}
 });
 listen(dialog,'cancel',e=>{e.preventDefault();control('exit')});
 listen(dialog,'close',()=>close('closed'));
 // Switching apps can swallow both pointerup and pointercancel. Release
 // the scrub without starting audio while hidden or undoing Pause.
 listen(document,'visibilitychange',()=>{
  if(document.hidden)drag=false;
  resume();
 });
 listen(window,'resize',resize);
 listen(window,'pagehide',()=>close('aborted'));
 if(signal)listen(signal,'abort',()=>close('aborted'));
 listen(canvas,'webglcontextlost',()=>{
  if(done||still)return;
  const pending=!stage;
  fallback();if(pending)start();
 });
 // Slow downloads should never consume a film behind its title card.
 stallTimer=setTimeout(()=>{
  dialog.removeAttribute('aria-busy');
  delay.hidden=false;
 },12000);
 async function open(){
  const world=await prepare(canvas,reel,{profile,prefs,reduce,signal:loading.signal});
  if(done||still){world?.dispose();return}
  if(world)stage=world;else fallback();
  start();
 }
 open().catch(error=>{
  if(done||still)return;
  console.warn('Playing cutscene from its still.',error);
  fallback();start();
 });
 return settled;
}
