import {cadence as frameCadence} from '../../../shrine/frame-cadence.mjs';
// Figures on the dais, the camera and the hands that move them. One figure
// can act while the rest of the company keeps breathing behind it.
import {makePaint} from '/shrine/lacquer.mjs';
import {createStage} from '/v4/company/model.mjs';
import {sample,seconds} from '/v2/show/rehearsal.mjs';
import {soldier} from '/shrine/figures.mjs';
import {dress} from '/varda/cast.mjs';
import {add,mul,clamp} from '/shrine/forge.mjs';
import {axes,blendView} from '/shrine/director.mjs';
import {densityChanges,villageQuality} from '/shrine/resolution.mjs';
import {tint} from '/v4/company/skins.mjs';
import {sculpt,detail} from '../figures.mjs';
import {posts,direct,seaLevel} from './hall.mjs';

export async function makeStage(canvas,{reduce=false,profile,dye,onframe}){
 const single=new URLSearchParams(location.search).has('capture');
 const dressing=()=>document.body.dataset.tab==='jobs';
 const art=await makePaint(canvas);
 let cast=[],hero='mara',open=false,action='idle',artID,began=0,spin={},turn={yaw:0,pitch:0},zoom=1,lift=0;
 let view=null,desired=null,from=null,start=0,length=700,frame=0,dirty=true;
 const stage=createStage(art,()=>profile()),{rigs}=stage;
 const fitted={};
 function mara(){
  const {job,weapon,shield}=profile(),rig=soldier('mara',art);
  sculpt({mara:rig});dress(rig,art,{job,weapon,shield});rig.fitting={job,weapon,shield};rigs.mara=rig;
  art.illumination?.dress(rig);
 }
 function prepare(id){
  if(fitted[id])return rigs[id];
  if(id==='mara')mara();const rig=stage.prepare(id);
  detail(rigs,{units:[{id,side:'hero'}]});fitted[id]=true;tint(rig,dye(id));return rig;
 }
 function refit(){
  const now=profile(),old=rigs.mara?.fitting;
  if(!old||['job','weapon','shield'].every(k=>old[k]===now[k]))return;
  rigs.mara.root.removeFromParent();rigs.mara.root.traverse(m=>{if(m.isMesh)m.geometry.dispose()});
  delete rigs.mara;delete fitted.mara;prepare('mara');wake();
 }
 async function company(party,roster){
  cast=posts(party,roster);
  for(const {id} of cast)if(!id.startsWith('open'))await prepare(id).ready;
  if(!cast.some(c=>c.id===hero))hero='mara';
  size();wake();
 }
 const place=id=>cast.find(c=>c.id===id);
 function size(){
  const w=innerWidth,h=innerHeight;art.resize(w,h,1,villageQuality(w,h));
  const box=q=>document.querySelector(q)?.getClientRects()[0],head=box('.v-head')?.bottom||0,sheet=box('.c-sheet'),dock=box('.v-dock'),moves=box('.c-moves');
  const wide=sheet&&sheet.width<w*.75,side=wide?Math.max(0,w-sheet.left-90):0,low=sheet&&!wide?sheet.top:moves?moves.top:dock?dock.top:h,bottom=h-low;
  const yaw=turn.yaw,pitch=clamp((open?.10:.20)+turn.pitch,.04,.62),{right,up}=axes(yaw,pitch),boxW=w-side,boxH=Math.max(120,h-head*(open?.72:.55)-bottom);
  let look,span;
  if(dressing()&&open&&place('mara')){
   // The entire outfit belongs in the clear space beside (or above) the sheet.
   const mobile=!wide,full=!sheet,top=full?box('.j-controls')?.bottom||0:mobile?0:head;
   const base=full?box('.j-cycle')?.top||h:mobile?sheet.top:dock?.top||h;
   const width=mobile?w:sheet.left+58,height=Math.max(106,base-top);
   const p=place('mara').p;
   span=Math.max(2.16*w/width,2.25*w/height)/zoom;
   look=add(add([p[0],p[1]+.94,p[2]],mul(up,(top+base-h)*span/(2*w)+lift)),mul(right,(w-width)*span/(2*w)));
   desired={look,span,yaw,pitch};dirty=true;return;
  }
  if(open&&place(hero)){
   // Room for a raised staff or a full swing, with the feet clear of the dock.
   const p=place(hero).p,acting=action!=='idle';
   look=[p[0],p[1]+(acting?.98:.90),p[2]];
   span=Math.max(2.35*w/boxW,(acting?2.75:2.34)*w/boxH);
  }else{look=[0,2.62,-.4];span=Math.max((w<h?6.7:9.3)*w/boxW,4.95*w/boxH)}
  span/=zoom;
  const top=head*(open?.72:.55);
  look=add(add(look,mul(up,(top-bottom)*span/(2*w)+lift)),mul(right,side*span/(2*w)));
  desired={look,span,yaw,pitch};dirty=true;
 }
 function glide(ms=760){if(view&&!reduce&&!single){from=view;start=performance.now();length=ms}size();wake()}
 function render(now){
  const t=from?clamp((now-start)/length):1;if(t>=1)from=null;
  view=from?blendView(from,desired,1-(1-t)**3):desired;
  let u=0;
  if(action!=='idle'){u=Math.max(0,now-began)/(1000*seconds(hero,action,artID));if(u>=1){action='idle';u=0;glide(500)}}
  const clock=single||reduce?1.7:now/1000;
  const mine=place(hero);
  direct(open?[mine]:cast,view);
  // The performer keeps the same breath and gaze through a demonstration.
  const phase=id=>clock+cast.findIndex(c=>c.id===id)*1.37;
  stage.frame({clockFor:phase,width:innerWidth,height:innerHeight,party:[],roster:[],hero:open?hero:'all',selected:hero,action,artID,t:action==='idle'?.08:u});
  for(const {id,p,yaw} of cast){
   if(id.startsWith('open'))continue;
   const rig=prepare(id);rig.root.visible=true;
   // The stage has posed every visible station. Only the background
   // company needs another pass during a single-character close-up.
   if(dressing()&&id!=='mara'){rig.root.visible=false;continue}
   if(open&&id!==hero)sample(rig,id,'idle',0,art.u,undefined,phase(id));
   rig.root.position.set(...p);rig.root.rotation.y=yaw+(spin[id]||0)+(open&&id===hero?.18:0);
  }
  const set=art.u;set.sea.value=seaLevel;set.night.value=.42;set.focus.value=open?.42:.23;
  const near=open?mine.p:[0,1,.2],focus=near[2]*cos(view.yaw)+near[0]*sin(view.yaw);
  art.draw({...view,time:clock,moving:!!from||action!=='idle',redraw:dirty,
   focusBand:{plane:[sin(view.yaw),cos(view.yaw),focus,open?.62:2.7],feather:open?1.5:3.2,radius:open?4.6:2.4,guards:[]}});
  dirty=false;onframe?.(art,view,cast);
 }
 const {sin,cos}=Math;
 function wake(){dirty=true;if(!frame&&!document.hidden)frame=requestAnimationFrame(loop)}
 const frameDue=frameCadence();
 function loop(now){
  frame=0;if(document.hidden||!cast.length)return;
  if(frameDue(now,dirty||from||action!=='idle',open?60:30))render(now);
  if(!single&&(!reduce||from||action!=='idle'))frame=requestAnimationFrame(loop);
 }
 // A figure answers anywhere between its feet and its crown, with room
 // around it for a finger. While one is open, its neighbours still answer.
 function hit(x,y){
  if(dressing())return '';
  let best='',near=Infinity;
  for(const {id,p} of cast){
   if(open&&(id===hero||id.startsWith('open')))continue;
   const [fx,fy]=screenPoint([p[0],p[1]-.05,p[2]]),[hx,hy]=screenPoint([p[0],p[1]+2,p[2]]);
   const wide=Math.max(26,Math.abs(fy-hy)*.30),d=Math.abs(x-(fx+hx)/2)/wide;
   if(d<1&&y>hy-14&&y<fy+18&&d<near){near=d;best=id}
  }
  return best;
 }
 let hot='';
 const hover=id=>{canvas.style.cursor=id?'pointer':'grab';if(id!==hot){hot=id;canvas.dispatchEvent(new CustomEvent('hover',{detail:id}))}};
 const screenPoint=p=>art.project(p);
 const fingers=new Map();let spread=0,drag=null;
 const gap=()=>{const [a,b]=fingers.values();return b?Math.hypot(a.x-b.x,a.y-b.y):0};
 canvas.addEventListener('pointerdown',e=>{
  if(!view)return;canvas.setPointerCapture(e.pointerId);fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});spread=gap();
  drag={id:hit(e.clientX,e.clientY),x:e.clientX,y:e.clientY,moved:false};
 });
 canvas.addEventListener('pointermove',e=>{
  const old=fingers.get(e.pointerId);
  if(!old){if(view&&e.pointerType==='mouse')hover(hit(e.clientX,e.clientY));return}
  const dx=e.clientX-old.x,dy=e.clientY-old.y;fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  // A fingertip rolls as it lifts. Only a real pull turns the view.
  if(drag&&(fingers.size>1||Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>(e.pointerType==='mouse'?6:16)))drag.moved=true;
  if(!drag?.moved)return;from=null;
  const now=gap();
  if(now&&spread){zoom=clamp(zoom*now/spread,.8,3.4);spread=now}
  else if(open){spin[hero]=(spin[hero]||0)+dx*.011;lift=clamp(lift+(zoom>1.05?dy*view.span/innerWidth:0),-.95,.95)}
  else turn={yaw:clamp(turn.yaw-dx*.0040,-.62,.62),pitch:clamp(turn.pitch+dy*.003,-.12,.34)};
  size();wake();
 });
 for(const end of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(end,e=>{
  if(end==='pointerup'&&drag&&!drag.moved&&drag.id&&fingers.size===1)canvas.dispatchEvent(new CustomEvent('choose',{detail:drag.id}));
  fingers.delete(e.pointerId);spread=gap();if(!fingers.size)drag=null;
 });
 canvas.addEventListener('wheel',e=>{e.preventDefault();from=null;zoom=clamp(zoom*Math.exp(-clamp(e.deltaY,-200,200)*.0018),.8,3.4);if(zoom<=1.05)lift=0;size();wake()},{passive:false});
 addEventListener('resize',()=>{from=null;size();wake()});densityChanges(()=>{size();wake()});
 document.addEventListener('visibilitychange',wake);
 return {art,company,refit,prepare,resize(){size();wake()},
  show(id,close){const same=id===hero&&close===open;hero=id;open=close;action='idle';if(!same){zoom=1;lift=0;turn={yaw:0,pitch:0};spin={}}glide()},
  play(key,id){action=key;artID=id;began=performance.now();zoom=1;lift=0;glide(300)},
  tint(id,n){tint(prepare(id),n);wake()},
  magnify(k){zoom=k?clamp(zoom*k,.8,3.4):1;if(!k){turn={yaw:0,pitch:0};spin={};lift=0}glide(300)},
  settings(v){reduce=v;wake()},screenPoint,now(t=performance.now()){size();render(t)}};
}
