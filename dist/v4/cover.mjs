import {battleSettings} from '../v2/preferences.mjs';

const screenButton=document.querySelector('#fullscreen');
const root=document.documentElement;
const enter=root.requestFullscreen||root.webkitRequestFullscreen;
const exit=document.exitFullscreen||document.webkitExitFullscreen;
const full=()=>Boolean(document.fullscreenElement||document.webkitFullscreenElement);
// Only the packaged V5 campaign carries the enemy viewer. Use an ordinary
// link so opening it in a second tab doesn't disturb the current game.
if(globalThis.__place&&root.dataset.cinema==='v5'){
 const study=document.createElement('a');
 study.id='enemy-models';
 study.href=new URL('models.html',document.baseURI).href;
 study.title='Enemy models';
 study.setAttribute('aria-label',study.title);
 study.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" aria-hidden="true"><path d="M12 2 21 7v10l-9 5-9-5V7Zm0 20V12L3 7m9 5 9-5"/></svg><span>Enemy models</span>';
 screenButton.parentNode.prepend(study);
}
if(enter&&exit&&(document.fullscreenEnabled??document.webkitFullscreenEnabled)){
 function display(){
  const active=full();
  screenButton.hidden=false;
  screenButton.setAttribute('aria-pressed',String(active));
  screenButton.title=active?'Exit full screen':'Enter full screen';
  screenButton.setAttribute('aria-label',screenButton.title);
  screenButton.querySelector('path').setAttribute('d',active?
   'M9 3V9H3M15 3V9H21M15 21V15H21M3 15H9V21':'M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15');
 }
 screenButton.addEventListener('click',async()=>{
  try{await (full()?exit.call(document):enter.call(root))}
  catch{screenButton.hidden=true}
 });
 for(const event of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(event,display);
 display();
}

// Keep the painted panel still. A few motes above the lights of the city
// follow the same reduced motion preference as combat and the prologue.
const dust=document.querySelector('.starlight');
const quiet=matchMedia('(prefers-reduced-motion: reduce)');
const phone=matchMedia('(max-aspect-ratio: 9/10)');
function starlight(){
 dust.textContent='';
 if(quiet.matches||battleSettings().reduce)return;
 const count=phone.matches?12:36;
 for(let i=0;i<count;i++){
  const mote=document.createElement('i');
  const x=phone.matches?12+Math.random()*45:40+Math.random()*20;
  const y=phone.matches?16+Math.random()*17:39+Math.random()*22;
  mote.style.left=x+'%';
  mote.style.top=y+'%';
  mote.style.animationDuration=(4+Math.random()*5)+'s';
  mote.style.animationDelay=(-Math.random()*9)+'s';
  dust.append(mote);
 }
}
starlight();
for(const media of [quiet,phone]){
 if(media.addEventListener)media.addEventListener('change',starlight);
 else media.addListener(starlight);
}
// The fallback menu calls onclose directly when native dialogs are absent.
document.querySelector('#panel').onclose=starlight;
