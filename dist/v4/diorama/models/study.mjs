import {roster,viewCount,openingAngle} from './cast.mjs';
import {gallery} from './player.mjs';

// The campaign carries one view per model and extra turns for the
// main beasts. The downloadable study carries every turn inline.
function views(key){
 if(window.angles?.[key])return window.angles[key];
 const count=viewCount(key);
 return Array.from({length:count},(_,i)=>new URL('./stills/'+key+'-'+i+'.webp',import.meta.url).href);
}
const $=id=>document.getElementById(id);
const canvas=$('court'),flat=$('flat'),model=$('model');
if(globalThis.__place){
 $('menu').href=new URL('menu.html',document.baseURI).href;
 $('menu').hidden=false;
}
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const tau=2*Math.PI;
let index=0,triangles=0,live=null,busy=true,dirty=true,images=[];
const defaults={turn:openingAngle(roster[0].key),pitch:.171,zoom:1,lift:0,view:'full'};
const s={...defaults,clock:0,wireframe:false,mode:'v5',spin:false,action:'idle',paused:true};
const format=new Intl.NumberFormat('en-US');
function label(){
 const title=document.createElement('strong'),meta=document.createElement('small');
 title.textContent=roster[index].name;
 meta.textContent=live?format.format(triangles)+' triangles · '+(s.mode==='v5'?'V5':'V4b')+' paint':images.length>1?'Rendered views · '+images.length+' angles':'Rendered view · V5 paint';
 $('labels').replaceChildren(title,meta);
}
function sync(){
 for(const b of document.querySelectorAll('button[data-control]'))b.setAttribute('aria-pressed',String(s[b.dataset.control]===b.dataset.value));
 $('spin').setAttribute('aria-pressed',String(s.spin));
 $('mesh').setAttribute('aria-pressed',String(s.wireframe));
 $('play').textContent=s.paused?'Play':'Pause';
 $('away').disabled=s.zoom<=.72;
 $('closer').disabled=s.zoom>=4;
 label();dirty=true;
}
function group(id,items,control,change){
 for(const [value,text] of items){
  const b=document.createElement('button');
  b.textContent=text;b.dataset.control=control;b.dataset.value=value;
  b.onclick=()=>{s[control]=value;change?.();sync()};
  $(id).append(b);
 }
}
for(const [i,spec] of roster.entries()){
 let parent=model.lastElementChild;
 if(!parent||parent.label!==spec.group){
  parent=document.createElement('optgroup');
  parent.label=spec.group;model.append(parent);
 }
 parent.append(new Option(spec.name,i));
}
group('versions',[['v5','V5'],['v4b','V4b']],'mode');
group('actions',[['idle','Idle'],['move','Move'],['attack','Attack']],'action',()=>{
 s.clock=0;s.paused=s.action==='idle';
 if(s.action!=='idle'&&s.view!=='full')Object.assign(s,{view:'full',zoom:1,lift:0});
});
group('views',[['full','Full'],['head','Head'],['legs','Legs']],'view',()=>{s.zoom=1;s.lift=0});
const play=document.createElement('button');play.id='play';play.title='Play or pause the pose animation';$('actions').append(play);
play.onclick=()=>{s.paused=!s.paused;sync()};
$('mesh').onclick=()=>{s.wireframe=!s.wireframe;sync()};
$('spin').onclick=()=>{s.spin=!s.spin;sync()};
$('reset').onclick=()=>{Object.assign(s,defaults);s.spin=false;sync()};
const zoom=k=>{s.zoom=clamp(s.zoom*k,.72,4);sync()};
$('closer').onclick=()=>zoom(1.23);$('away').onclick=()=>zoom(1/1.23);
const pinch=new Map();
function distance(){
 const [a,b]=pinch.values();
 return Math.hypot(a.x-b.x,a.y-b.y);
}
function drag(target){
 target.addEventListener('pointerdown',e=>{
  s.spin=false;sync();target.focus({preventScroll:true});target.setPointerCapture(e.pointerId);
  pinch.set(e.pointerId,{x:e.clientX,y:e.clientY});
 });
 target.addEventListener('pointermove',e=>{
  const a=pinch.get(e.pointerId);if(!a)return;
  const x=e.clientX,y=e.clientY,dx=x-a.x,dy=y-a.y;
  const step=pinch.size===2?distance():0;
  pinch.set(e.pointerId,{x,y});
  if(step){zoom(distance()/step);return}
  s.turn+=dx*.009;
  if(e.shiftKey||s.zoom>1.19||!live)s.lift=clamp(s.lift+dy/(target.clientHeight*s.zoom)*2,-1.4,1.7);
  else s.pitch=clamp(s.pitch+dy*.006,-.09,1.07);
  dirty=true;
 });
 target.onlostpointercapture=target.onpointerup=target.onpointercancel=e=>pinch.delete(e.pointerId);
 target.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.00145))},{passive:false});
 target.onkeydown=e=>{
  const delta=tau/(live?32:images.length);
  switch(e.key){
   case 'ArrowLeft':s.turn-=delta;break;
   case 'ArrowRight':s.turn+=delta;break;
   case 'ArrowUp':s.lift+=.039;break;
   case 'ArrowDown':s.lift-=.039;break;
   case '=':case '+':zoom(1.16);break;
   case '-':zoom(.86);break;
   case '0':$('reset').click();break;
   case ' ':if(live)play.click();else if(images.length>1)$('spin').click();break;
   default:return;
  }
  e.preventDefault();dirty=true;
 };
}
flat.tabIndex=0;
drag(canvas);drag(flat);
function fallback(){
 const spec=roster[index];
 if(!images.length)return;
 const i=(Math.round((s.turn-defaults.turn)/tau*images.length)%images.length+images.length)%images.length;
 if(flat.dataset.key!==spec.key+i){
  flat.onerror=()=>{$('status').hidden=false;$('status').textContent='Could not load the view. Choose another enemy or reload.'};
  flat.onload=()=>{if(!live)$('status').hidden=true};
  flat.dataset.key=spec.key+i;flat.src=images[i];
  flat.alt=spec.name+' · angle '+(i+1)+' of '+images.length;
 }
 flat.style.transform='scale('+s.zoom+') translateY('+(s.lift*43)+'%)';
}
function resize(){
 live?.resize(canvas.clientWidth,canvas.clientHeight);
 dirty=true;
}
new ResizeObserver(resize).observe(canvas);
function flatOnly(){
 live=null;canvas.hidden=true;flat.hidden=false;
 document.body.classList.add('stills');
 document.querySelector('footer').prepend($('lens'));
 for(const id of ['mesh','versions','actions','views'])$(id).hidden=true;
 setStillControls();
}
function setStillControls(){
 const still=images.length===1;
 $('spin').hidden=still;
 if(still)s.spin=false;
 $('note').textContent=still?'Scroll or pinch to zoom':'Drag to rotate · Scroll or pinch to zoom';
}
function display(){
 if(live)live.draw(s);else fallback();
 dirty=false;
}
async function choose(n){
 if(busy)return;
 busy=true;
 index=(n+roster.length)%roster.length;
 model.value=index;
 defaults.turn=openingAngle(roster[index].key);
 for(const el of [model,$('previous'),$('next')])el.disabled=true;
 Object.assign(s,defaults,{clock:0,paused:true,action:'idle'});
 const spec=roster[index];
 images=views(spec.key);
 if(globalThis.__place&&document.body.dataset.ready==='true'){
  const url=new URL(document.URL);
  url.searchParams.set('model',spec.key);
  history.replaceState(history.state,'',url.href);
 }
 if(!live)setStillControls();
 if(live){
  $('status').hidden=false;$('status').textContent='Preparing '+spec.name+'…';
  await new Promise(requestAnimationFrame);
  try{
   triangles=await live.select(spec);
   resize();
   display();
  }catch(err){console.error(err);flatOnly()}
 }
 $('status').hidden=true;
 for(const el of [model,$('previous'),$('next')])el.disabled=false;
 sync();busy=false;
 if(!live)display();
}
$('previous').onclick=()=>choose(index-1);$('next').onclick=()=>choose(index+1);
model.onchange=()=>choose(+model.value);
let last=performance.now();
function frame(now){
 const delta=Math.min(.1,(now-last)/1000);last=now;
 if(!busy&&!document.hidden){
  if(!s.paused&&live){s.clock+=delta;dirty=true}
  if(s.spin){s.turn+=delta*.6;dirty=true}
  if(dirty)display();
 }
 requestAnimationFrame(frame);
}
async function init(){
 const key=new URLSearchParams(location.search).get('model');
 index=Math.max(0,roster.findIndex(spec=>spec.key===key));
 model.value=index;model.disabled=true;$('next').disabled=true;$('previous').disabled=true;
 defaults.turn=s.turn=openingAngle(roster[index].key);
 images=views(roster[index].key);
 if(window.angles?.[roster[index].key]){
  $('status').hidden=true;flat.hidden=false;fallback();
 }
 try{
  if(typeof WebGL2RenderingContext==='undefined'||!canvas.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance'}))flatOnly();
  else{live=await gallery(canvas);flat.hidden=true}
 }catch(err){console.error(err);flatOnly()}
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();flatOnly();s.paused=true;s.spin=false;sync()});
 busy=false;
 await choose(index);
 document.body.dataset.ready='true';
 requestAnimationFrame(frame);
}
init();
