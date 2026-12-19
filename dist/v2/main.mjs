import {frameCourt,planePoint,screenPoint,readSquare,slide} from './framing.mjs';
import {makeScene,mainView} from './scene.mjs';
import {motion} from './terrain-motion.mjs';
import * as rules from './rules.mjs';
import {cell,bells,cells,point,aim} from './board.mjs';
import {createHud} from './hud.mjs';
import {clamp,sin,cos,lerp,mix,smooth,PI} from '../shrine/forge.mjs';
import {createAudio} from '../shrine/audio.mjs';

const $=q=>document.querySelector(q);
const canvas=$('#court'),loader=$('#load'),audio=createAudio();
const params=new URLSearchParams(location.search),capture=params.has('capture');
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const vm={state:rules.start(),mode:'move',target:'',pending:false,message:'',busy:false,
 high:!matchMedia('(pointer:coarse)').matches,fast:reduce,cinema:!reduce,reduce,sound:false};
const hud=createHud(send);
const active=s=>s.units.find(a=>a.id===s.active);
const living=(s,id)=>s.units.find(a=>a.at===id&&a.hp);
const events={strike:1.26,guard:.54,parry:1.16,frost:1.64,storm:1.84,pin:1.18,bash:1.32,
 ring:1.54,move:.35,repair:1.05,interrupt:.48,volley:1.22,cleave:1.36,fire:1.24,slam:1.55,
 tide:.89,break:1.17,burn:.62,rally:1.63,ember:1.48,win:1.8,loss:1.62};
const sound={ring:'beacon',repair:'plank',pin:'arrow',volley:'arrow',fire:'ember',cleave:'strike',storm:'lightning',slam:'bash',tide:'weather',rally:'lantern',interrupt:'guard'};
let world,size=[0,0],dirty=true,previous=0,stamp=0,play=null,clock=2.15,lastDraw=-Infinity;
const cam={zoom:1,yaw:mainView.yaw,x:0,z:0};
function home(){Object.assign(cam,{zoom:1,yaw:mainView.yaw,x:0,z:0});dirty=true}
let bounds={};
function measure(){
 const next=hud.bounds(...size);
 if(next)bounds=next;
}
function view(){return frameCourt(...size,cam,bounds)}
function atScreen(x,y){
 return readSquare(world.art.project,x,y,world.art.u.sea.value,vm.state,rules.targets(vm.state,vm.mode));
}
function reveal(id){
 const square=cell(id);if(!square||cam.zoom<=1)return;
 const [w,h]=size,v=view(),[x,y]=screenPoint(square.p,v,w,h);
 if(x<bounds.left+8||x>w-bounds.right-8||y<bounds.top+16||y>h-bounds.bottom-13){
  // Preserve the player's facing and scale when selecting via the list.
  const goal=planePoint(w*.5,(bounds.top+h-bounds.bottom)*.5,square.y,v,w,h);
  slide(cam,square.x-goal[0],square.z-goal[1]);dirty=true;
 }
}
function actionView(base,clip,s){
 const {event:e,progress:t}=clip;
 if(!vm.cinema||vm.fast||vm.reduce||!e.actor||['move','interrupt','guard','win','loss'].includes(e.kind))return base;
 const from=point(e.from),to=point(e.to);
 if(!from||!to)return base;
 const [w,h]=size,r=w/h,dist=Math.hypot(to[0]-from[0],to[2]-from[2]);
 const k=smooth(0,.27,t)*(1-smooth(.71,1,t));
 const swing=Math.sin(t*Math.PI)-.48;
 const focus=lerp(from,to,dist>3?smooth(.14,.61,t)*.73+.14:.48);
 const toward=aim(e.from,e.to);
 const side=cos(toward-base.yaw+PI/2)>0?1:-1;
 const angle=toward+side*PI/2;
 const yaw=base.yaw+Math.atan2(sin(angle-base.yaw),cos(angle-base.yaw))*.46*k;
 const span=Math.max(4.5+Math.min(dist,4)*.68,3.98*r);
 focus[1]+=1+.23*swing;
 return {look:lerp(base.look,focus,k),span:base.span*Math.pow(span/base.span,k),yaw,pitch:mix(base.pitch,.31,k)};
}
function step(){
 if(!play)return;
 if(play.event)play.frame=motion(play.frame,play.event);
 const e=play.queue.shift();
 if(!e){complete();return}
 play.event=e;play.elapsed=0;play.length=(events[e.kind]||1)*(e.kind==='move'?Math.max(1,e.path.length-1):1);
 play.length*=vm.fast?.24:1;
 if(vm.reduce)play.length=Math.min(.36,play.length);
 hud.busy(e);
 if(vm.sound)audio.play(sound[e.kind]||e.kind,play.length);
 dirty=true;
}
function update(now){
 if(document.hidden)return;
 const dt=stamp?clamp((now-stamp)*.001,0,.115):0;stamp=now;
 if(!capture)clock+=dt;
 if(play&&!capture){
  play.elapsed+=dt;
  if(play.elapsed>=play.length)step();
 }
 if(!world)return;
 const frameTime=capture?Infinity:play?1000/48:vm.reduce?Infinity:vm.high?1000/26:1000/20;
 if(!dirty&&now-lastDraw<frameTime)return;
 const clip=play?{event:play.event,progress:clamp(play.elapsed/play.length)}:null;
 const tactical=view(),shot=clip?actionView(tactical,clip,play.frame):tactical;
 const state=play?.frame||vm.state;
 world.draw({state,time:clock,view:shot,clip,mode:vm.mode,target:vm.target,reduce:vm.reduce,redraw:dirty,clean:vm.clean});
 if(clip||dirty)hud.place(vm,world,state,clip);
 dirty=false;lastDraw=now;
}
function loop(now){update(now);requestAnimationFrame(loop)}
function resize(){
 if(!world)return;
 size=[canvas.clientWidth,canvas.clientHeight];
 const scale=Math.min(1,Math.sqrt((vm.high?2130000:940000)/(size[0]*size[1]*Math.min(1.85,devicePixelRatio)**2)));
 world.resize(...size,Math.max(.5,scale));measure();dirty=true;
}
function paint(){
 hud.render(vm);measure();dirty=true;
}
function mode(){
 const opts=rules.options(vm.state).filter(o=>o.enabled);
 return ['ring','repair','move','strike'].find(k=>opts.some(o=>o.id===k))||'';
}
function resetChoice(next=mode(),message=''){
 focused='';
 vm.mode=next;vm.target='';vm.pending=false;vm.message=message;paint();
}
function complete(){
 const out=play.out;play=null;vm.busy=false;hud.busy(null);vm.state=out.state;
 resetChoice();
 if(vm.state.result)hud.overlay('conclusion',vm);
}
function commit(id,tile){
 const out=rules.apply(vm.state,id,tile||undefined);
 if(!out.ok){vm.message=out.reason;paint();return}
 if(!out.events.length){vm.state=out.state;resetChoice();return}
 vm.busy=true;play={queue:out.events.slice(),out,frame:vm.state,event:null,elapsed:0};
 if(vm.sound)audio.play('confirm',.7);
 step();
}
function arm(id,target){
 const q=rules.preview(vm.state,id,target||undefined);
 if(!q.ok){vm.message=q.reason;paint();return}
 vm.pending=true;vm.target=target||'';vm.mode=id;vm.message='';paint();reveal(target);
}
function choose(id){
 if(!cell(id))return;
 const s=vm.state,a=living(s,id);
 if(vm.pending&&vm.target===id)return commit(vm.mode,id);
 if(rules.targets(s,vm.mode).includes(id))return arm(vm.mode,id);
 if(a?.side==='hero')return send('select',a.id);
 if(a?.side==='enemy'){
  if(rules.targets(s,'strike').includes(id))return arm('strike',id);
  const attack=s.intents.find(i=>i.actor===a.id);
  return resetChoice(vm.mode,a.name+' · '+a.hp+' HP · '+(attack?.interrupted?'Interrupted':attack?.label||'Waiting'));
 }
 if(bells.includes(id)){
  if(rules.targets(s,'ring').includes(id))return arm('ring',id);
  return resetChoice(vm.mode,s.bells.includes(id)?'This bell has already rung.':'Move next to '+id+' to ring it.');
 }
 if(s.broken.includes(id)&&rules.targets(s,'repair').includes(id))return arm('repair',id);
 if(!vm.pending&&rules.targets(s,'move').includes(id))return arm('move',id);
 resetChoice(vm.mode,cell(id).name+' · '+id+(rules.danger(s)[id]?' · Threatened':''));
}
function send(id,key){
 if(!world)return;
 if(id==='skip'&&play){audio.skip?.();complete();return}
 if(play)return;
 if(vm.sound)audio.play('select',.37);
 if(['close','cancel'].includes(id)){resetChoice();return}
 if(id==='restart'){vm.state=rules.start();home();resetChoice();return}
 if(['guide','list','details','forecast','menu','conclusion','restart-check'].includes(id)){hud.overlay(id,vm);return}
 if(['sound','cinema','quality','fast'].includes(id)){
  if(id==='sound'){vm.sound=!vm.sound;audio.setEnabled(vm.sound)}
  if(id==='cinema'){vm.cinema=!vm.cinema;if(vm.cinema)vm.reduce=false}
  if(id==='quality'){vm.high=!vm.high;resize()}
  if(id==='fast')vm.fast=!vm.fast;
  hud.overlay('menu',vm);return;
 }
 if(id==='in'||id==='out'){zoom(id==='in'?1.25:.8);return}
 if(id==='reset'){home();return}
 if(vm.state.result){hud.overlay('conclusion',vm);return}
 if(id==='select'){commit('select',key);reveal(active(vm.state).at);return}
 if(id==='tile')return choose(key);
 if(id==='confirm'&&vm.pending)return commit(vm.mode,vm.target);
 if(id==='arts')return resetChoice(vm.mode==='arts'?mode():'arts');
 const opt=rules.options(vm.state).find(o=>o.id===id);
 if(!opt)return;
 if(!opt.enabled)return resetChoice(mode(),opt.reason);
 if(id==='undo')return commit(id);
 if(id==='guard'||id==='end')return arm(id);
 const legal=rules.targets(vm.state,id);
 if(['ring','repair'].includes(id)&&legal.length===1)return arm(id,legal[0]);
 resetChoice(id,opt.description);
}
function zoom(f,from,to=from){
 const prev=view();
 cam.zoom=clamp(cam.zoom*f,.7,2.95);
 if(cam.zoom<=1.05){cam.x=cam.z=0}
 else if(from){
  const level=drag?.plane??cell(atScreen(from.x,from.y))?.y??.35;
  const [x,z]=planePoint(from.x,from.y,level,prev,...size);
  const target=planePoint(to.x,to.y,level,view(),...size);
  slide(cam,x-target[0],z-target[1]);
 }
 dirty=true;
}
const contacts=new Map();
let drag=null;
function separation(){const [a,b]=contacts.values();return a&&b?Math.max(2,Math.hypot(a.x-b.x,a.y-b.y)):0}
function midpoint(){
 const [a,b]=contacts.values();
 return {x:(a.x+b.x)*.5,y:(a.y+b.y)*.5};
}
const pointer=e=>({x:e.clientX,y:e.clientY});
canvas.addEventListener('pointerdown',e=>{
 if(vm.busy||!world||contacts.size>=2||e.button!==0)return;
 canvas.setPointerCapture(e.pointerId);contacts.set(e.pointerId,pointer(e));
 if(contacts.size===1)drag={...pointer(e),last:pointer(e),moved:false};
 else if(drag){
  drag.moved=true;drag.distance=separation();drag.centre=midpoint();
  drag.plane=cell(atScreen(drag.centre.x,drag.centre.y))?.y??.35;
 }
});
canvas.addEventListener('pointermove',e=>{
 if(!contacts.has(e.pointerId)||!drag)return;
 const p=pointer(e);contacts.set(e.pointerId,p);
 if(contacts.size>=2){
  const next=separation(),centre=midpoint();if(drag.distance)zoom(next/drag.distance,drag.centre,centre);drag.centre=centre;
  drag.distance=next;drag.last=p;return;
 }
 if(!drag.moved&&Math.hypot(p.x-drag.x,p.y-drag.y)<6)return;
 drag.moved=true;
 const dx=p.x-drag.last.x,dy=p.y-drag.last.y;drag.last=p;
 if(cam.zoom>1.09||e.shiftKey){
  const v=view(),scale=v.span/size[0],c=cos(cam.yaw),s=sin(cam.yaw);
  const dz=dy/sin(v.pitch);
  slide(cam,-scale*(dx*c+dz*s),-scale*(-dx*s+dz*c));
 }else cam.yaw-=dx*5/size[0];
 dirty=true;
});
function up(e){
 if(!contacts.has(e.pointerId))return;
 contacts.delete(e.pointerId);
 if(contacts.size){drag.last=[...contacts.values()][0];drag.distance=0;return}
 if(drag&&!drag.moved&&e.type==='pointerup'){
  const id=atScreen(e.clientX,e.clientY);
  if(id)send('tile',id);else send('cancel');
 }
 drag=null;
}
for(const type of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,up);
canvas.addEventListener('wheel',e=>{
 if(e.ctrlKey||e.metaKey||!world||vm.busy)return;
 e.preventDefault();zoom(Math.exp(-e.deltaY*.0012),pointer(e));
},{passive:false});
let focused='';
addEventListener('keydown',e=>{
 if(hud.paper.open||e.altKey||e.metaKey||e.ctrlKey)return;
 if(e.key==='Escape')return send(vm.busy?'skip':'cancel');
 if(e.key==='+'||e.key==='=')return send('in');
 if(e.key==='-')return send('out');
 if(vm.busy)return;
 if(e.key==='Enter'&&e.target.tagName!=='BUTTON'){
  if(vm.pending)send('confirm');else if(focused)send('tile',focused);
 }
 const dir={ArrowUp:[0,-1],ArrowRight:[1,0],ArrowDown:[0,1],ArrowLeft:[-1,0]}[e.key];
 if(dir){
  e.preventDefault();
  const c=cell(focused)||cell(active(vm.state).at);
  const next=cells.find(x=>x.x===c.x+dir[0]&&x.z===c.z+dir[1]);
  if(next){focused=next.id;vm.pending=false;vm.target=focused;vm.message=focused+' · '+next.name;paint();reveal(next.id)}
 }
});
addEventListener('resize',resize);
document.fonts.ready.then(resize);
document.addEventListener('visibilitychange',()=>{stamp=0;dirty=true});
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fail('The graphics context was interrupted.')});
function fail(message){
 loader.hidden=false;loader.innerHTML='<div><h1>The Sunken Choir</h1><p>'+message+'</p><button>Reload</button> <a href="../visit/">Gallery</a></div>';
 loader.querySelector('button').onclick=()=>location.reload();
}
async function init(){
 world=await makeScene(canvas);resize();paint();
 update(performance.now());
 loader.hidden=true;document.body.dataset.ready='true';
 if(capture)window.choir={vm,send,world,cam,view,resize,paint,render:()=>{dirty=true;update(performance.now())},get play(){return play},seek:t=>{if(play)play.elapsed=play.length*t;dirty=true;update(performance.now())}};
 requestAnimationFrame(loop);
}
init().catch(err=>{console.error(err);fail('Unable to open WebGL. Check your connection and graphics settings.')});
