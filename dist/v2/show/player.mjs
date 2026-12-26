import {cadence as frameCadence} from '../../shrine/frame-cadence.mjs';
import {icon} from '../../shrine/icons.mjs';
import {metal,arch,chapterCorners,gildedSun,brocade} from '../../shrine/battle-ornaments.mjs';
import {viewSettings} from '../preferences.mjs';
import {heroes,actions,subject,signature,seconds,readOptions,poseLink,stepClock} from './rehearsal.mjs';
import {camera} from './camera.mjs';
import {renderer} from './renderer.mjs';

const $=id=>document.getElementById(id);
const prefs=viewSettings('2','auto'),state=readOptions(location.search,prefs.reduce);
const canvas=document.querySelector('canvas'),guide=document.querySelector('dialog');
const pressed=(button,on)=>button.setAttribute('aria-pressed',String(on));
const click=(id,fn)=>$(id).addEventListener('click',fn);
const caption=()=>subject(state.hero)?.fullName||'The Company';
const duration=()=>seconds(state.hero,state.action,state.artID);
const fullCast={name:'All nine',fullName:'The full company',id:'all'};

$('gold').innerHTML=metal;
$('corners').innerHTML=chapterCorners;
document.querySelector('header').insertAdjacentHTML('afterbegin',brocade);
document.querySelector('footer').insertAdjacentHTML('afterbegin',brocade);
for(const node of document.querySelectorAll('[data-icon]'))node.innerHTML=icon(node.dataset.icon);
for(const [i,h] of [...heroes,fullCast].entries()){
 const b=document.createElement('button');
 b.dataset.hero=h.id;
 b.title=h.fullName+' ('+((i+1)%10)+')';
 b.setAttribute('aria-label',h.fullName);
 b.innerHTML='<span class="portrait">'+(h.portrait?'<img alt="" draggable="false" src="'+h.portrait+'">'+arch:gildedSun)+'</span><span>'+h.name+'</span>';
 b.addEventListener('click',()=>choose(h.id));
 $('roster').append(b);
}
for(const {id,label,mark} of actions){
 const b=document.createElement('button');
 b.dataset.action=id;b.innerHTML=icon(mark)+'<span>'+label+'</span>';
 b.addEventListener('click',()=>perform(id));
 $('actions').append(b);
}

let engine,selection=0,busy=true,broken=false,dirty=true,frame=null,last=0;
function refresh(){
 dirty=true;
 if(frame===null&&!busy&&!broken&&!document.hidden&&!guide.open)frame=requestAnimationFrame(draw);
}
function timeline(){
 const t=state.t,length=duration(),elapsed=(length*t).toFixed(2),total=length.toFixed(2);
 $('seek').value=String(Math.round(t*1000));
 $('seek').style.setProperty('--progress',t*100+'%');
 $('seek').setAttribute('aria-valuetext',elapsed+' of '+total+' seconds');
 $('clock').textContent=elapsed+' / '+total;
}
function update(){
 const h=subject(state.hero),title=caption();
 const motion=actions.find(a=>a.id===state.action).label;
 const skill=signature(state.hero,state.artID);
 const role=h?h.role:'Nine heroes';
 $('name').textContent=title;
 $('role').textContent=role;
 canvas.setAttribute('aria-label',title+' · '+role+' · '+(state.action==='art'&&skill?skill.label:motion));
 for(const b of $('roster').children)pressed(b,b.dataset.hero===state.hero);
 for(const b of $('actions').children)pressed(b,b.dataset.action===state.action);
 for(const b of $('speed').children)pressed(b,Number(b.dataset.speed)===state.speed);
 pressed($('reel'),state.reel);
 pressed($('fx'),state.effects);
 $('play').innerHTML=icon(state.playing?'pause':'play');
 $('play').setAttribute('aria-label',state.playing?'Pause':'Play');
 $('play').title=(state.playing?'Pause':'Play')+' (Space)';
 if($('signature').dataset.hero!==state.hero){
  $('signature').dataset.hero=state.hero;
  const list=h?.arts||[{id:'all',label:'Group arts'}];
  $('signature').innerHTML=list.map(a=>'<option value="'+a.id+'">'+a.label+'</option>').join('');
  $('signature').disabled=list.length<=1;
  $('signature').parentElement.classList.toggle('fixed',list.length<=1);
 }
 $('signature').value=skill?.id||'all';
 $('mark').innerHTML=icon(h?.mark||'magic');
 document.body.classList.toggle('clean',state.clean);
 $('restore').hidden=!state.clean;
 timeline();refresh();
}
const frameDue=frameCadence();
function draw(now){
 frame=null;
 if(busy||broken||document.hidden||guide.open){last=0;return}
 // Limit idle GPU use. Combat still samples the exact time, regardless of
 // how many frames the device was able to draw between two contacts.
 const dt=last?Math.max(0,now-last):0;
 if(frameDue(now,dirty,state.action==='idle'?30:60)){
  const action=state.action;
  if(state.playing)stepClock(state,Math.min(.15,dt/1000));
  if(action!==state.action)update();
  else if(state.playing)timeline();
  try{
   engine.draw(state,dirty);
  }catch(error){failed(error);return}
  last=now;dirty=false;
  if(document.body.dataset.ready!=='true'){
   document.body.dataset.ready='true';
   $('curtain').hidden=true;
   $('screen').setAttribute('aria-busy','false');
  }
 }
 if(state.playing&&frame===null)frame=requestAnimationFrame(draw);
}

function loading(text){
 // A clean capture normally hides Menu. Never strand a player there if
 // graphics fail or the WebGL context is lost while the camera is open.
 if(broken){
  state.clean=false;
  $('clean').disabled=true;
  update();
 }
 $('curtain').hidden=false;
 $('loading').textContent=text;
 $('screen').setAttribute('aria-busy','true');
 document.body.dataset.ready='false';
}
function failed(error){
 broken=true;
 loading('The 3D stage needs WebGL 2. Check graphics support and try again.');
 $('screen').setAttribute('aria-busy','false');
 $('retry').hidden=false;
 console.error('Glassfen stage',error);
}
async function assemble(){
 if(!engine||broken)return;
 const token=++selection;
 busy=true;
 const current=()=>token===selection&&!broken;
 try{
  await engine.assemble(state.hero,(h,n,total)=>{
   loading('Preparing '+h.fullName+(total>1?' · '+n+' of '+total:'…'));
  },current);
  if(!current())return;
  busy=false;last=0;refresh();
 }catch(error){if(current())failed(error)}
}
function choose(hero){
 if(hero===state.hero)return;
 if(hero==='all'||state.hero==='all')Object.assign(state,{zoom:1,lift:0,pan:0});
 state.hero=hero;
 state.artID=signature(hero)?.id;
 state.hold=0;
 update();assemble();
 const selected=$('roster').querySelector('[aria-pressed="true"]');
 selected.scrollIntoView({block:'nearest',inline:'nearest'});
}
function perform(action){
 state.action=action;
 if(state.playing)state.t=0;
 state.hold=0;last=0;
 update();
}
function play(){
 state.playing=!state.playing;
 if(state.playing&&state.t===1)state.t=0;
 state.hold=0;last=0;update();
}
function seek(t){
 state.playing=false;
 state.t=Math.max(0,Math.min(1,t));
 state.hold=0;
 update();
}
function step(n){seek(state.t+n/(duration()*30))}
function reel(){
 state.reel=!state.reel;
 if(state.reel&&!state.playing)play();else update();
}
function clean(){
 if(broken)return;
 state.clean=!state.clean;
 update();
 canvas.focus({preventScroll:true});
}
function effects(){state.effects=!state.effects;update()}
function help(){
 $('copied').textContent='';$('address').hidden=true;
 guide.showModal();
}
guide.addEventListener('close',()=>{last=0;refresh()});
click('link',async()=>{
 const url=poseLink(location.href,state);
 try{
  await navigator.clipboard.writeText(url);
  $('copied').textContent='Pose link copied.';
 }catch{
  $('address').value=url;$('address').hidden=false;$('address').select();
  $('copied').textContent='Copy this link to reopen the pose.';
 }
});
click('help',help);
click('retry',()=>location.reload());
click('reel',reel);
click('play',play);
click('previous',()=>step(-1));
click('next',()=>step(1));
click('fx',effects);
click('clean',clean);
click('restore',clean);
$('seek').addEventListener('input',e=>seek(Number(e.target.value)/1000));
$('signature').addEventListener('change',e=>{
 state.artID=e.target.value;
 perform('art');
});
for(const button of $('speed').children)button.addEventListener('click',()=>{
 state.speed=Number(button.dataset.speed);update();
});

const orbit=camera(canvas,state,{
 refresh,span:()=>engine?.span||3,
 tap:(x,y)=>{
  if(state.clean){clean();return}
  if(state.hero!=='all'||busy)return;
  const id=engine?.pick(x,y);
  if(id)choose(id);
 }
});
for(const node of document.querySelectorAll('[data-camera]'))node.addEventListener('click',orbit[node.dataset.camera]);
const keys={
 ArrowLeft:orbit.left,ArrowRight:orbit.right,ArrowUp:orbit.up,ArrowDown:orbit.down,
 '-':orbit.out,'+':orbit.in,'=':orbit.in,Home:orbit.reset,' ':play,'[':()=>step(-1),']':()=>step(1),
 f:clean,e:effects,a:reel,'?':help,Escape:()=>{if(state.clean)clean()}
};
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey||guide.open||e.defaultPrevented)return;
 const input=e.target.closest('input,select');
 if(input&&(!['Escape','?','[',']','f','e','a',' '].includes(e.key)||e.target===$('signature')&&e.key===' '))return;
 if(/^\d$/.test(e.key)){
  e.preventDefault();choose(heroes[Number(e.key)-1]?.id||'all');return;
 }
 if(!Object.hasOwn(keys,e.key))return;
 e.preventDefault();
 if(!e.repeat||e.key.length>1||'[]+-='.includes(e.key))keys[e.key]();
});
document.addEventListener('visibilitychange',()=>{last=0;refresh()});
matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',()=>{
 if(prefs.reduce&&state.playing)play();
});

update();
try{
 engine=await renderer(canvas,prefs.quality,refresh,()=>{
  broken=true;
  loading('The stage will return when graphics resume.');
 },()=>{
  broken=false;
  $('clean').disabled=false;
  assemble();
 });
 await assemble();
}catch(error){failed(error)}
