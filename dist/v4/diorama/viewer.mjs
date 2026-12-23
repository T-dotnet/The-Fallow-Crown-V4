import {frameCourt,homeAngle} from '../../v2/framing.mjs';
import {rules} from '../../v2/edition.mjs';
import {clamp} from '../../shrine/forge.mjs';
const q=new URLSearchParams(location.search),original=q.get('look')==='original';
const number=(k,d)=>q.has(k)&&Number.isFinite(Number(q.get(k)))?Number(q.get(k)):d;
const $=id=>document.getElementById(id),canvas=$('court');
// Points of interest on the board, in camera space offsets.
const views={board:{zoom:1,x:0,z:0},falls:{zoom:2.5,x:.7,z:-.6},willow:{zoom:2.5,x:-3.6,z:0},bridge:{zoom:2.6,x:0,z:2.2},beacon:{zoom:2.6,x:4.4,z:1.8}};
const start=views[q.get('view')]?q.get('view'):'board';
const cam={yaw:homeAngle+number('turn',0)*Math.PI/180,...views[start]};
const still=q.has('t')||matchMedia('(prefers-reduced-motion: reduce)').matches;
let tide=clamp(Math.round(number('tide',0)),0,2),dirty=true;
$('look').innerHTML=[['realistic','Realistic'],['original','Original']].map(([id,label])=>'<a href="?look='+id+'"'+((id==='original')===original?' aria-current="page"':'')+'>'+label+'</a>').join('')+'<a href="play/">Play</a>';
function buttons(id,items,active,pick){
 for(const [value,label] of items){
  const b=document.createElement('button');b.textContent=label;
  b.setAttribute('aria-pressed',String(value===active));
  b.onclick=()=>{for(const o of $(id).children)o.setAttribute('aria-pressed',String(o===b));pick(value);dirty=true};
  $(id).append(b);
 }
}
buttons('views',[['board','Board'],['falls','Falls'],['willow','Willow'],['bridge','Bridge'],['beacon','Beacon']],start,v=>Object.assign(cam,views[v]));
buttons('tides',[[0,'Low water'],[1,'Rising'],[2,'High water']],tide,v=>{tide=v});

async function run(){
 const {makeScene}=await import(original?'../../v3/glassfen/scene.mjs':'./scene.mjs');
 const state=rules.start(),scene=await makeScene(canvas,state,()=>{});
 let w,h;
 const resize=()=>{w=innerWidth;h=innerHeight;scene.resize(w,h,1,q.get('quality')||'auto');dirty=true};
 addEventListener('resize',resize);resize();
 let last=-1;
 function draw(now){
  requestAnimationFrame(draw);
  if(document.hidden||still&&!dirty||now-last<15)return;
  last=now;
  const view=frameCourt(w,h,cam);
  scene.draw({state:{...state,tide,round:clamp(Math.round(number('round',1)),1,9)},time:still?number('t',2.4):now/1000,view,clean:true,redraw:dirty});
  dirty=false;
  if(document.body.dataset.ready!=='true'){document.body.dataset.ready='true';$('status').hidden=true}
 }
 requestAnimationFrame(draw);
}
const fingers=new Map();let pinch=0;
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);fingers.set(e.pointerId,[e.clientX,e.clientY]);pinch=0};
canvas.onpointermove=e=>{
 const old=fingers.get(e.pointerId);if(!old)return;
 fingers.set(e.pointerId,[e.clientX,e.clientY]);
 if(fingers.size===1)cam.yaw-=(e.clientX-old[0])*.0055;
 else{const [a,b]=[...fingers.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)cam.zoom=clamp(cam.zoom*d/pinch,.8,4.5);pinch=d}
 dirty=true;
};
canvas.onpointerup=canvas.onpointercancel=e=>{fingers.delete(e.pointerId);pinch=0};
canvas.addEventListener('wheel',e=>{e.preventDefault();cam.zoom=clamp(cam.zoom*Math.exp(-e.deltaY*.0012),.8,4.5);dirty=true},{passive:false});
canvas.onkeydown=e=>{const d={ArrowLeft:-.12,ArrowRight:.12}[e.key];if(d){cam.yaw+=d;dirty=true;e.preventDefault()}};
run().catch(error=>{$('status').hidden=false;$('status').textContent='The diorama could not start. It needs WebGL 2.';console.error(error)});
