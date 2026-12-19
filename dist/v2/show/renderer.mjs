import {makePaint} from '../../shrine/lacquer.mjs';
import {densityChanges,villageQuality} from '../../shrine/resolution.mjs';
import {createStage} from './stage.mjs';
import {heroes} from './rehearsal.mjs';

export async function renderer(canvas,quality,refresh,lost,restored){
 const art=await makePaint(canvas),stage=createStage(art);
 let width,height,view;
 function resize(){
  width=Math.max(1,canvas.clientWidth);
  height=Math.max(1,canvas.clientHeight);
  art.resize(width,height,1,villageQuality(width,height,quality));
  refresh();
 }
 new ResizeObserver(resize).observe(canvas);
 densityChanges(resize);
 canvas.addEventListener('webglcontextlost',event=>{
  event.preventDefault();
  lost();
 });
 canvas.addEventListener('webglcontextrestored',()=>{
  resize();restored();
 });
 resize();

 function draw(state,redraw){
  view=stage.frame({...state,width,height});
  art.draw({...view,redraw,moving:state.playing&&state.action!=='idle'});
  canvas.dataset.hero=state.hero;
  canvas.dataset.action=state.action;
  canvas.dataset.time=state.t.toFixed(5);
 }
 function pick(x,y){
  if(!view)return;
  const scale=width/view.span;
  let closest,range=.9;
  for(const [id,rig] of Object.entries(stage.rigs)){
   if(!rig.root.visible)continue;
   const p=rig.root.position;
   const [u,v]=art.project([p.x,p.y+.706,p.z]);
   const d=Math.hypot((u-x)*1.21,v-y)/scale;
   if(d<range){closest=id;range=d}
  }
  return closest;
 }
 // Yield between sculptures on first assembly of the full company so
 // switching back to a single hero never waits behind the entire cast.
 async function assemble(hero,progress,current){
  const list=hero==='all'?heroes:[heroes.find(h=>h.id===hero)];
  const faces=[];
  for(const [i,h] of list.entries()){
   if(!stage.rigs[h.id]){
    progress(h,i+1,list.length);
    await new Promise(resolve=>requestAnimationFrame(resolve));
    if(!current())return;
   }
   faces.push(stage.prepare(h.id).ready);
  }
  await Promise.all(faces);
 }
 return {draw,assemble,pick,get span(){return view?.span||3}};
}
