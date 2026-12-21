import {route as editionURL,isV4} from '../../v3/routes.mjs';
import {paintedPortrait} from '../../shrine/portraits.mjs';
import {playFilm} from '../../shrine/cinema.mjs';
import {diaryArt} from '../../shrine/diary-art.mjs';
import {icon} from '../../shrine/icons.mjs';
import {soundtrack} from '../../shrine/media-source.mjs';
import {discover} from '../acts/progress.mjs';
import {enterGlassfen,enterEnding} from '../menu/records.mjs';
import {sceneRoute} from './route.mjs';
import {viewSettings} from '../preferences.mjs';

const route=sceneRoute(location.search);
const key='fallow.v2.scene.sound';
const preferences={...viewSettings(),sound:true};
try{preferences.sound=localStorage.getItem(key)!=='off'}catch{}
function remember(on){
 preferences.sound=on;
 try{localStorage.setItem(key,on?'on':'off')}catch{}
}

// Chapters without a filmed scene use the same conversations as the campaign.
// They stay on each line until advanced, including on tiny screens.
function illustrate({chapter,id,lines,out,diary,preview},leave){
 document.body.append(document.querySelector('#script').content.cloneNode(true));
 const dialog=document.querySelector('#folio'),at=s=>dialog.querySelector(s);
 const portrait={Mara:'mara.webp',Vesna:'queen.webp',Ana:'ally-healer.jpg',Tovin:'ally-guard.jpg',
  Ivo:'ally-archer.jpg',Borin:'ally-smith.jpg',Zora:'ally-scout.jpg','Fen Warden':'diary/glassfen-mire.webp'};
 const back=at('[data-film=prev]'),advance=at('[data-film=next]'),sound=at('[data-film=sound]');
 at('small').textContent=(chapter.contract?'Tavern':chapter.act===2?'Act II':'Act I')+(out?' · After battle':' · Before battle');
 at('#chapter').textContent=chapter.title;
 const original='/shrine/art/diary/'+id+'.webp';
 const plate=diaryArt(original);
 at('.cine-picture').style.backgroundImage='url("'+plate+'")'+(plate===original?'':',url("'+original+'")');
 back.innerHTML=icon('left');
 const ambience=new Audio('/shrine/sound/ambient.mp3');
 const background=soundtrack(ambience);
 ambience.loop=true;ambience.volume=.25;
 function audioIcon(){
  const label=ambience.paused?'Play ambience':'Mute ambience';
  sound.setAttribute('aria-label',label);sound.title=label;sound.innerHTML=icon(ambience.paused?'muted':'sound');
 }
 function play(){background.play().catch(audioIcon)}
 ambience.addEventListener('playing',audioIcon);ambience.addEventListener('pause',audioIcon);
 sound.onclick=()=>{
  if(ambience.paused){remember(true);play()}else{remember(false);background.pause()}
 };
 let index=0;
 function paint(){
  const {speaker,line}=lines[index];
  at('.cine-lines img').src=paintedPortrait(speaker)||'/shrine/art/'+(portrait[speaker]||'crown.svg');
  at('strong').textContent=speaker;at('blockquote').textContent=line;
  at('.pages').innerHTML=lines.map((_,i)=>'<i class="'+(i<=index?'lit':'')+'"></i>').join('');
  back.disabled=index===0;
  const label=index<lines.length-1?'Next':preview?'Chapters':diary?'Diary':out?'Continue':'Begin battle';
  advance.innerHTML=icon('right')+'<span>'+label+'</span>';
 }
 function stop(){
  document.removeEventListener('visibilitychange',visibility);
  background.release();
  if(dialog.close)dialog.close();
  dialog.remove();
  leave();
 }
 function next(){
  if(index===lines.length-1)return stop();
  if(preferences.sound&&ambience.paused)play();
  index++;paint();
 }
 back.onclick=()=>{if(index>0){index--;paint()}};
 advance.onclick=next;
 if(isV4()&&!out&&!diary&&!preview)at('[data-film=exit]').textContent='Skip to battle';
 at('[data-film=exit]').onclick=stop;
 dialog.oncancel=e=>{e.preventDefault();stop()};
 dialog.onkeydown=e=>{
  if(e.ctrlKey||e.altKey||e.metaKey||e.repeat)return;
  if(e.key==='ArrowLeft'){e.preventDefault();back.click()}
  if(e.key==='ArrowRight'){e.preventDefault();next()}
 };
 function visibility(){if(document.hidden)background.pause();else if(preferences.sound)play()}
 document.addEventListener('visibilitychange',visibility);
 audioIcon();paint();
 if(typeof dialog.showModal==='function')dialog.showModal();
 else{
  document.querySelector('#cover').hidden=true;
  dialog.setAttribute('role','dialog');
  dialog.setAttribute('open','');
 }
 advance.focus({preventScroll:true});
 if(preferences.sound)play();
}

function show(){
 if(!route){location.replace(editionURL('/v2/acts/'));return}
 const {id,diary,preview,film,chapter,destination}=route;
 document.title=(film?.title||chapter.title)+' · The Fallow Crown';
 const back=document.querySelector('#cover a');
 back.href=diary?destination:editionURL('/v2/acts/#'+id);
 back.textContent=diary?'Back to diary':'Back to chapters';
 if(!diary&&!preview)discover(id);
 const finish=diary||preview?null:route.out?enterEnding(id):id==='glassfen'?enterGlassfen():null;
 const leave=()=>location.replace(finish?.()===false?editionURL('/v2/menu/'):destination);
 async function present(){
  if(film){
   try{
    const endLabel=preview||diary?back.textContent:undefined;
    const result=await playFilm(film.id,{prefs:preferences,onSound:remember,endLabel});
    if(result==='aborted')return;
    if(result!=='unavailable')return leave();
   }catch(error){console.warn('Opening the illustrated conversation.',error)}
  }
  illustrate(route,leave);
 }
 // pagehide disposes the film and its 3D context. Forward can restore
 // this document without running the module again. Reopen the film with
 // the original checkpoint so a newly loaded game remains untouched.
 addEventListener('pageshow',event=>{
  if(event.persisted&&!document.querySelector('dialog[open]'))present();
 });
 present();
}
show();
