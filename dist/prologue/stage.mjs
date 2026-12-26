import {sequence} from './chronicle.mjs';
import {isV5} from '../v5/film/edition.mjs';

const key=shot=>(shot.theatre||isV5())?shot.id:'panels';
const load={
 ...Object.fromEntries(sequence.filter(shot=>!shot.theatre).map(shot=>
  [shot.id,()=>import('../v5/film/memories.mjs')])),
 lesson:()=>import('./lesson.mjs'),panels:()=>import('./panels.mjs'),
 sluice:()=>import('./sluice.mjs'),bell:()=>import('./bell.mjs'),
 crossing:()=>import('./crossing.mjs')
};
async function createRenderer(canvas,context,valid){
 const T=await import('../shrine/vendor/three.module.min.js');
 if(!valid())return;
 const renderer=new T.WebGLRenderer({canvas,context,antialias:true});
 renderer.outputColorSpace=T.SRGBColorSpace;
 if(isV5()){renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap}
 return renderer;
}

// All eleven shots share one context. The current set and the incoming
// set are the only residents, including when scrubbing backwards.
export function stage(picture,redraw,makeRenderer=createRenderer){
 const canvas=picture.querySelector('canvas'),cover=picture.querySelector('img');
 let gl,renderer,alive=true,lost=false,board,next,w=0,h=0,scale=0;
 let active,upcoming,still,shown,illustrated=false,booting=false,generation=0;
 const coverFor=shot=>{
  if(still===shot)return;
  still=shot;
  cover.style.objectPosition=shot.x*100+'% 50%';
  cover.src=shot.file;
 };
 const useCanvas=value=>{
  if(value===shown)return;
  shown=value;
  canvas.style.visibility=value?'visible':'hidden';
  cover.style.visibility=value?'hidden':'visible';
  picture.dataset.medium=value?'3d':'plate';
 };
 function free(set){
  if(!set||set.freed)return;
  set.freed=true;set.instance?.dispose();
 }
 function drop(){
  generation++;booting=false;
  free(board);free(next);board=next=null;
  active=upcoming=undefined;
  renderer?.dispose();renderer=null;
  useCanvas(false);
 }
 function interrupted(event){
  event.preventDefault();
  lost=true;drop();redraw();
 }
 function restored(){
  if(!alive)return;
  lost=false;boot();
 }
 async function boot(){
  if(!gl||!alive||lost||illustrated)return;
  const attempt=++generation,valid=()=>attempt===generation;
  booting=true;
  try{
   const ready=await makeRenderer(canvas,gl,valid);
   if(!valid()){ready?.dispose();return}
   renderer=ready;w=h=0;
  }catch{if(valid())renderer=null}
  if(valid()){booting=false;redraw()}
 }
 try{
  gl=canvas.getContext('webgl2',{alpha:false,antialias:true,powerPreference:'high-performance'});
 }catch{}
 canvas.addEventListener('webglcontextlost',interrupted);
 canvas.addEventListener('webglcontextrestored',restored);
 useCanvas(false);boot();

 function size(){
  const width=picture.clientWidth,height=picture.clientHeight;
  if(!width||!height)return false;
  const budget=width<740?2750000:8400000;
  const ratio=Math.min(devicePixelRatio||1,3,Math.sqrt(budget/width/height));
  if(w!==width||h!==height||ratio!==scale){
   w=width;h=height;scale=ratio;
   renderer.setSize(Math.round(w*ratio),Math.round(h*ratio),false);
  }
  return true;
 }
 function select(set,shot){
  const name=key(shot);
  if(!set||set.name!==name){
   set={name};
   set.loading=load[name]().then(async module=>{
    if(set.freed)return;
    set.instance=module[name]();
    await set.instance.ready;
   });
  }
  const target={shot,set};
  set.loading.then(async()=>{
   if(set.freed||target!==active&&target!==upcoming)return;
   const model=set.instance;
   await model.prepare?.(shot);
   if(set.freed||target!==active&&target!==upcoming)return;
   if(set.name!=='panels'&&target===upcoming&&renderer?.compileAsync&&w&&h){
    model.tick(shot.start,w/h,false);
    // Some phones have synchronous shader compilation. Warm this while
    // the previous leaf still has several seconds to run.
    try{await renderer.compileAsync(model.scene,model.camera)}catch{}
   }
   if(set.freed)return;
   target.ready=true;
   if(target===active)redraw();
  }).catch(()=>{
   target.unavailable=true;
   if(!set.freed&&target===active)redraw();
  });
  return target;
 }
 function switchTo(shot){
  const preloaded=upcoming?.shot===shot;
  const reuse=board?.name===key(shot);
  const target=preloaded?upcoming:select(reuse?board:null,shot);
  if(target.set!==board)free(board);
  if(target.set!==next)free(next);
  active=target;board=target.set;upcoming=undefined;next=null;
 }
 function warm(shot){
  if(!shot||upcoming?.shot===shot)return;
  if(board!==next)free(next);
  upcoming=select(board.name===key(shot)?board:null,shot);
  next=upcoming.set;
 }
 let prefetched;
 function draw({shot,time},reduced){
  if(!alive)return;
  coverFor(shot);
  const after=sequence[shot.index+1];
  if(after&&shot.end-time<4.2&&after.file!==prefetched?.dataset.file){
   prefetched=new Image();prefetched.dataset.file=after.file;prefetched.src=after.file;
  }
  if(booting)return 'loading';
  if(!renderer||lost||illustrated)return 'plate';
  try{
   if(shot!==active?.shot)switchTo(shot);
   if(active.unavailable){useCanvas(false);return 'plate'}
   if(!active.ready||!size()){useCanvas(false);return 'loading'}
   const model=board.instance;
   if(model.tick(time,w/h,reduced)===false){useCanvas(false);return 'plate'}
   renderer.render(model.scene,model.camera);useCanvas(true);
   if(shot.end-time<3.7)warm(after);
   return '3d';
  }catch{
   // A bad texture or frame on one set must not discard the later sets.
   if(active)active.unavailable=true;
   useCanvas(false);return 'plate';
  }
 }
 function dispose(){
  if(!alive)return;
  alive=false;
  canvas.removeEventListener('webglcontextlost',interrupted);
  canvas.removeEventListener('webglcontextrestored',restored);
  drop();
  gl?.getExtension('WEBGL_lose_context')?.loseContext();
 }
 return {draw,dispose,illustrate(){illustrated=true;drop();redraw()}};
}
