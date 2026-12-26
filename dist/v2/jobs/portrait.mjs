import {cadence as frameCadence} from '../../shrine/frame-cadence.mjs';
// The wardrobe uses the battle rig and its actual attach points. A preview
// only swaps meshes here. No campaign or combat state enters the renderer.
import {makePaint} from '../../shrine/lacquer.mjs';
import {soldier} from '../../shrine/figures.mjs';
import {animate} from '../../shrine/motion.mjs';
import {fittingRoom} from '../../shrine/island.mjs';
import {dais,portraitView,wardrobe} from '../../shrine/wardrobe.mjs';
import {densityChanges,villageQuality} from '../../shrine/resolution.mjs';
import {viewSettings} from '../preferences.mjs';
import {Forge,TAU,add,shift,arc,spin,clamp,gold,gilt,brass,ivory,METAL,STONE,GLOW} from '../../shrine/forge.mjs';

// Extend the apse beneath the wardrobe disc. The candles stand behind
// Mara's sword arm so that even the longest blade can sweep past them.
function plinth(art){
 const m=new Forge(),yaw=-.394,place=(x,y,z)=>add(dais,spin([x,y,z],yaw));
 m.box(place(0,-.62,-.12),[9,.85,2.7],'19212d',STONE,yaw);
 for(let i=-5;i<=5;i++){
  m.box(place(.758*i,-.149,-.1),[.753,.181,2.05],i%2?'474658':'394053',STONE,yaw);
  m.box(place(.758*i,-.087,.928),[.755,.016,.012],gold,METAL,yaw);
 }
 m.lathe(dais,[[-.22,.94],[-.19,.96],[-.15,.96],[-.145,.917],[-.14,.898],[-.086,.881],[-.07,.89],[-.04,.87],[-.02,.751]],
  i=>['15263b','394758',brass,'99733e','262c41',gold,'485165','818077'][i],STONE,64);
 m.lathe(dais,[[-.071,.894],[-.062,.894],[-.044,.875]],i=>i?brass:gilt,METAL,64);
 for(let i=0;i<64;i++){
  const a=i*TAU/64;
  m.quad(arc(dais,a-.036,.834,-.033),arc(dais,a,.864,-.037),arc(dais,a+.036,.834,-.033),arc(dais,a,.769,-.022),i%2?gold:brass,METAL);
 }
 for(const sign of [-1,1])for(let i=0;i<10;i++){
  const x=sign*(.78+.138*i),z=-.61+(i%3-1)*.19;
  const foot=place(x,-.057,z),h=[.13,.27,.18,.36,.14][i%5];
  const flame=shift(foot,0,h);
  m.lathe(foot,[[0,.066],[.013,.071],[.028,.038],[.074,.014],[.107,.053],[.115,.057]],(j,k)=>j===1||k%4?gold:gilt,METAL,12);
  m.lathe(foot,[[.11,.026],[.113,.028],[h+.083,.021],[h+.091,.015]],ivory,STONE,9);
  m.lathe(flame,[[.092,.005],[.118,.015],[.15,.008,.008,.004],[.179,.001,.001,.013]],j=>['ff790c','fff8ad','ffcf35'][j],GLOW,7);
 }
 m.bake(art.solids,art.paint);
}

export async function portrait(canvas,controls){
 const art=await makePaint(canvas),{u}=art,units={mara:soldier('mara',art)};
 const dress=wardrobe(art,units);
 art.illumination?.dress(units.mara);
 fittingRoom(art);
 plinth(art);
 u.night.value=.07;
 u.focus.value=.54;
 u.energy.value.set(.31,.185,.046);
 u.spell.value.set(1.11,4.52,-2.34);

 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const prefs=viewSettings('2','auto');
 let key='',width=1,height=1,orbit=0,zoom=1,lift=0,dirty=true,frame;
 const frameDue=frameCadence();
 function draw(now){
  frame=null;
  if(document.hidden||!key||art.gl.getContext().isContextLost())return;
  if(frameDue(now,dirty,30)){
   const reduce=prefs.reduce,time=reduce?0:now*.001;
   const view=portraitView(width,height,{right:0,bottom:0},zoom,lift);
   const {mara}=units;
   mara.root.position.set(...shift(dais,0,.013));
   mara.root.rotation.y=.11+orbit;
   animate(mara,time,null,1,{reduce});
   art.draw({...view,time,redraw:dirty});
   dirty=false;
   canvas.dataset.fitting=key;
  }
  if(!prefs.reduce)frame=requestAnimationFrame(draw);
 }
 function refresh(){
  dirty=true;
  if(frame==null)frame=requestAnimationFrame(draw);
 }
 function resize(){
  width=Math.max(1,canvas.clientWidth);
  height=Math.max(1,canvas.clientHeight);
  art.resize(width,height,1,villageQuality(width,height,prefs.quality));
  refresh();
 }
 new ResizeObserver(resize).observe(canvas);
 densityChanges(resize);
 motion.addEventListener('change',refresh);
 document.addEventListener('visibilitychange',refresh);
 canvas.addEventListener('webglcontextlost',e=>{
  e.preventDefault();
  canvas.closest('figure').dataset.scene='lost';
 });
 canvas.addEventListener('webglcontextrestored',()=>{
  canvas.closest('figure').dataset.scene='ready';
  resize();
 });
 resize();

 const pointers=new Map(),angle=Math.PI/6;
 function adjust(turn=0,scale=1,rise=0){
  orbit=(orbit+turn)%TAU;
  zoom=clamp(zoom*scale,.93,2.75);
  const limit=Math.max(0,(zoom-1)*.39);
  lift=clamp(lift+rise,-limit,limit*.45);
  refresh();
 }
 const actions={
  left:()=>adjust(-angle),right:()=>adjust(angle),
  in:()=>adjust(0,1.2),out:()=>adjust(0,1/1.2),
  reset:()=>{orbit=0;zoom=1;lift=0;refresh()}
 };
 controls.addEventListener('click',e=>{
  const action=e.target.closest('button')?.dataset.turn;
  if(Object.hasOwn(actions,action))actions[action]();
 });
 canvas.addEventListener('keydown',e=>{
  const action={ArrowLeft:'left',ArrowRight:'right','+':'in','=':'in','-':'out',Home:'reset'}[e.key];
  if(action){e.preventDefault();actions[action]()}
  if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();adjust(0,1,e.key==='ArrowUp'?.09:-.09)}
 });
 canvas.addEventListener('wheel',e=>{
  if(e.ctrlKey||!e.deltaY)return;
  e.preventDefault();
  adjust(0,Math.exp(-clamp(e.deltaY*(e.deltaMode?16:1),-120,120)*.0016));
 },{passive:false});
 canvas.addEventListener('pointerdown',e=>{
  if(e.button!==0||pointers.size>=2)return;
  canvas.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId,e);
 });
 const gap=(a,b)=>Math.max(8,Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY));
 canvas.addEventListener('pointermove',e=>{
  const old=pointers.get(e.pointerId);
  if(!old)return;
  pointers.set(e.pointerId,e);
  const other=[...pointers.values()].find(p=>p!==e);
  if(other){adjust(0,gap(other,e)/gap(other,old));return}
  adjust((e.clientX-old.clientX)*TAU/Math.min(width,height),1,(e.clientY-old.clientY)*2/(height*zoom));
 });
 for(const type of ['lostpointercapture','pointerup','pointercancel'])canvas.addEventListener(type,e=>pointers.delete(e.pointerId));
 return ({job,weapon,shield})=>{
  const next=[job,weapon,shield].join('-');
  if(key===next)return;
  dress({job,weapon,shield},true);
  key=next;
  refresh();
 };
}
