import {TAU,clamp} from '../../shrine/forge.mjs';

export function camera(canvas,state,{refresh,span,tap}){
 const pointers=new Map();
 function adjust(turn,scale=1,rise=0,slide=0){
  state.turn=(state.turn+turn)%TAU;
  state.zoom=clamp(state.zoom*scale,.84,3.3);
  const limit=Math.max(0,state.zoom-1)/state.zoom;
  const high=limit*(state.hero==='all'?3.26:1.55),wide=limit*(state.hero==='all'?5.49:1.49);
  state.lift=clamp(state.lift+rise,-high,high);
  state.pan=clamp(state.pan+slide,-wide,wide);
  refresh();
 }
 const controls={
  left:()=>adjust(-TAU/12),right:()=>adjust(TAU/12),
  up:()=>adjust(0,1,.12),down:()=>adjust(0,1,-.12),
  in:()=>adjust(0,1.2),out:()=>adjust(0,1/1.2),
  reset:()=>{Object.assign(state,{turn:0,zoom:1,lift:0,pan:0});refresh()}
 };
 canvas.addEventListener('wheel',e=>{
  if(e.ctrlKey||!e.deltaY)return;
  e.preventDefault();
  adjust(0,Math.exp(-clamp(e.deltaY*(e.deltaMode?16:1),-120,120)*.0019));
 },{passive:false});
 const gap=(a,b)=>Math.max(8,Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY));
 let origin;
 canvas.addEventListener('pointerdown',e=>{
  if(e.button!==0||pointers.size>=2)return;
  canvas.setPointerCapture(e.pointerId);
  origin=pointers.size?null:e;
  pointers.set(e.pointerId,e);
 });
 canvas.addEventListener('pointermove',e=>{
  const old=pointers.get(e.pointerId);
  if(!old)return;
  pointers.set(e.pointerId,e);
  if(origin&&Math.hypot(e.clientX-origin.clientX,e.clientY-origin.clientY)>5)origin=null;
  const other=[...pointers.values()].find(p=>p!==e);
  const w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight);
  const scale=span()/w,dx=e.clientX-old.clientX,dy=e.clientY-old.clientY;
  if(other)adjust(0,gap(other,e)/gap(other,old),dy*scale/2,-dx*scale/2);
  else if(e.shiftKey)adjust(0,1,dy*scale,-dx*scale);
  else adjust(dx*TAU/Math.min(w,h),1,dy*scale);
 });
 canvas.addEventListener('pointerup',e=>{
  if(!pointers.delete(e.pointerId)||!origin)return;
  origin=null;
  const box=canvas.getBoundingClientRect();
  tap(e.clientX-box.left,e.clientY-box.top);
 });
 for(const type of ['lostpointercapture','pointercancel'])canvas.addEventListener(type,e=>{
  if(pointers.delete(e.pointerId))origin=null;
 });
 return controls;
}
