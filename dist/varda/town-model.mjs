// A single portrait stage serves Mara's fittings and the tavern. Only the
// actor changes. The chapel, light, camera and drag angle stay in place.
import {makePaint} from '../shrine/lacquer.mjs';
import {fittingRoom} from '../shrine/island.mjs';
import {dais,portraitView} from '../shrine/wardrobe.mjs';
import {soldier} from '../shrine/figures.mjs';
import {animate} from '../shrine/motion.mjs';
import {densityChanges,villageQuality} from '../shrine/resolution.mjs';
import {Forge,TAU,clamp,arc,shift,spin,add,gold,gilt,brass,ivory,STONE,GLOW,METAL} from '../shrine/forge.mjs';
import {recruit,dress} from './cast.mjs';
import {viewSettings} from '../v2/preferences.mjs';

function pedestal(art){
 const m=new Forge(),yaw=-.394;
 const at=(x,y,z)=>add(dais,spin([x,y,z],yaw));
 m.box(at(0,-.45,-.1),[8,.61,2.3],'2c2734',STONE,yaw);
 m.lathe(dais,[[-.22,1.06],[-.14,1.04],[-.132,.959],[-.072,.959],[-.059,.936],[-.045,.933],[-.032,.918],[-.004,.876]],
   i=>['122639',gold,'123533',brass,gilt,'154740','b7854b'][i],METAL,64);
 m.lathe(dais,[[-.005,.877],[0,0]],'632229',STONE,64);
 m.ring(dais,.703,.718,gold,METAL,64);
 for(let i=0;i<64;i++){
  const p=(a,r,h=.002)=>arc(dais,(i+a)*TAU/64,r,h);
  m.quad(p(-.48,.812),p(0,.853),p(.48,.812),p(0,.733),i%2?gold:brass,METAL);
  if(!(i%4))m.quad(p(-.36,.5),p(0,.675),p(.36,.5),p(0,.41),gilt,METAL);
 }
 for(const side of [-1,1])for(let i=0;i<7;i++){
  const h=[.19,.34,.23,.36,.29,.26,.39][i];
  const pos=at(side*(.8+.15*i),-.142,-.48-(i%3)*.19);
  m.lathe(pos,[[0,.07],[.025,.065],[.045,.028],[.094,.022],[.137,.054],[.15,.051]],j=>j%2?brass:gilt,METAL,10);
  m.lathe(pos,[[.144,.03],[h+.106,.024],[h+.12,.017]],ivory,STONE,10);
  m.lathe(pos,[[h+.12,.001],[h+.149,.013],[h+.18,.007,.007,.005],[h+.2,.001,.001,.012]],
    j=>['ffb032','ffef8f','ff921e'][j],GLOW,8);
 }
 m.bake(art.solids,art.paint);
}

import {tint} from '../v4/company/skins.mjs';
export async function fitting(figure){
 const canvas=figure.querySelector('canvas'),art=await makePaint(canvas);
 fittingRoom(art);
 pedestal(art);
 art.u.night.value=.08;
 art.u.focus.value=.54;
 art.u.energy.value.set(.36,.15,.048);
 art.u.spell.value.set(1.06,4.03,-2.1);
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const prefs=viewSettings(document.body.dataset.version);
 const cache=new Map(),touches=new Map();
 let current,key,job,angle=0,zoom=1,lift=0,w,h,frame,last=-Infinity,dirty=true;
 function draw(now){
  frame=null;
  if(!current||document.hidden||art.gl.getContext().isContextLost())return;
  if(dirty||now-last>=1000/22){
   const reduce=prefs.reduce,time=reduce?0:now*.001;
   const safe=job==='regent'||current.id==='guard'?.94:1;
   const view=portraitView(w,h,{right:0,bottom:0},zoom*safe,lift+.035);
   current.root.position.set(...shift(dais,0,.009));
   current.root.rotation.y=angle+.11;
   animate(current,time,null,1,{reduce});
   art.draw({...view,time,redraw:dirty,onPortrait:refresh});
   dirty=false;
   last=now;
   canvas.dataset.fitting=key;
   figure.dataset.scene='ready';
  }
  if(!prefs.reduce)frame=requestAnimationFrame(draw);
 }
 function refresh(){
  dirty=true;
  if(frame==null)frame=requestAnimationFrame(draw);
 }
 function resize(){
  w=Math.max(1,canvas.clientWidth);
  h=Math.max(1,canvas.clientHeight);
  art.resize(w,h,1,villageQuality(w,h,prefs.quality));
  refresh();
 }
 function change(yaw=0,scale=1,rise=0){
  angle=(angle+yaw)%TAU;
  zoom=clamp(zoom*scale,.91,2.75);
  const cap=Math.max(0,zoom-1)*.4;
  lift=clamp(lift+rise,-cap,cap*.4);
  refresh();
 }
 const controls={
  left:()=>change(-TAU/12),right:()=>change(TAU/12),
  in:()=>change(0,1.2),out:()=>change(0,1/1.2),
  reset:()=>{zoom=1;angle=lift=0;refresh()}
 };
 figure.addEventListener('click',e=>{
  const action=e.target.closest('[data-turn]')?.dataset.turn;
  if(Object.hasOwn(controls,action))controls[action]();
 });
 canvas.addEventListener('keydown',e=>{
  const action={ArrowLeft:'left',ArrowRight:'right',Home:'reset','+':'in','=':'in','-':'out'}[e.key];
  if(action){e.preventDefault();controls[action]()}
  if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();change(0,1,e.key==='ArrowUp'?.08:-.08)}
 });
 canvas.addEventListener('wheel',e=>{
  if(e.ctrlKey||!e.deltaY)return;
  e.preventDefault();
  change(0,Math.exp(-clamp(e.deltaY*(e.deltaMode?16:1),-120,120)*.0016));
 },{passive:false});
 canvas.addEventListener('pointerdown',e=>{
  if(touches.size>=2||e.button!==0)return;
  canvas.setPointerCapture(e.pointerId);
  touches.set(e.pointerId,e);
 });
 const gap=(a,b)=>Math.max(8,Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY));
 canvas.addEventListener('pointermove',e=>{
  const old=touches.get(e.pointerId);
  if(!old)return;
  touches.set(e.pointerId,e);
  const other=[...touches.values()].find(p=>p!==e);
  if(other)change(0,gap(other,e)/gap(other,old));
  else change((e.clientX-old.clientX)*TAU/Math.min(w,h),1,(e.clientY-old.clientY)*2/(h*zoom));
 });
 for(const type of ['lostpointercapture','pointerup','pointercancel'])canvas.addEventListener(type,e=>touches.delete(e.pointerId));
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();figure.dataset.scene='lost'});
 canvas.addEventListener('webglcontextrestored',resize);
 document.addEventListener('visibilitychange',refresh);
 reduced.addEventListener('change',refresh);
 new ResizeObserver(resize).observe(canvas);
 densityChanges(resize);
 resize();
 return p=>{
  const id=p.recruit||[p.job,p.weapon,p.shield].join('-');
  if(key===id)return;
  current?.root.removeFromParent();
  key=id;
  job=p.job;
  if(!cache.has(id)){
   const actor=p.recruit?recruit(p.recruit,art):dress(soldier('mara',art),art,p);
   if(!p.recruit)actor.fitting={job:p.job,weapon:p.weapon,shield:p.shield};
   if(art.illumination)tint(actor);
   cache.set(id,actor);
  }
  current=cache.get(id);
  art.actors.add(current.root);
  if(cache.size>8){
   const first=cache.keys().next().value;
   cache.get(first).root.traverse(m=>{
    if(!m.isMesh)return;
    m.geometry.dispose();
    if(m.material!==art.paint)m.material.dispose();
   });
   cache.delete(first);
  }
  refresh();
 };
}
