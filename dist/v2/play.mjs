import {cadence as frameCadence} from '../shrine/frame-cadence.mjs';
import {diorama} from '../v5/reactions.mjs';
import {browseTargets} from '../v5/move-preview.mjs';
import {step as stepLoad,fail as failLoad} from './acts/arrival.mjs';
import {readProfile,freshCompany} from './acts/profile.mjs';
import {iconEdition,varda,campaign,board,journey,mapId,cell,bells,point,aim,rules,glassfen,contextActions,titleOfBattle,focusHeight,openingOrder} from './edition.mjs';
import {isV4} from '../v3/routes.mjs';
import {frameCourt,homeAngle,tacticalBeat,screenPoint,readSquare,frameSquare,stepSquare,zoomCourt,turnCourt,panCourt,model} from './framing.mjs';
import {bindControls,cycle,tileOrder} from './controls.mjs';
import {motion,settle,lowered} from './terrain-motion.mjs';
import {duration} from './tempo.mjs';
import {rite} from '../shrine/callings.mjs';
import {battleFocus,followAction,manualBeat,summonShot} from './action-camera.mjs';
import {focusLock,trackActor} from './turn-focus.mjs';
import {toggleGraphics,toggleBattleMaps} from '../v5/graphics.mjs';
import {battleView} from '../v5/battle-view.mjs';
import {makeOptics} from '../v3/lens/controls.mjs';
import {support} from './effects-steps.mjs';
import {mobileDisplay,densityChanges} from '../shrine/resolution.mjs';
import {battleResolution} from './battle-resolution.mjs';
import {clamp,sin,cos,mix,smooth,PI} from '../shrine/forge.mjs';
import {createAudio} from '../shrine/audio.mjs';
import {battleSettings,toggleSetting} from './preferences.mjs';
import {noCinematic} from '../v4/ui/cinematic.mjs';

// Each edition supplies a scene and its instruments. Pointer input, AP,
// aiming, turn timing and camera movement stay on this one controller.
export function play({makeScene,mainView,createHud,ctx=null,log=null,ready,planner}){
const $=q=>document.querySelector(q);
const canvas=$('#court'),loader=$('#load'),audio=createAudio();
const params=new URLSearchParams(location.search),capture=params.has('capture');
if(campaign){
 document.title=titleOfBattle+' · The Fallow Crown';
 $('#play').setAttribute('aria-label',titleOfBattle);
 $('#load h1').textContent=titleOfBattle;
}
const start=()=>{
 if(log)return log.restore();
 const profile=iconEdition?freshCompany():varda?ctx.profile:journey?readProfile():undefined;
 return rules.start(diorama()?{...profile,reactions:1}:profile);
};
const vm={state:start(),profile:journey?(log?.profile||ctx?.profile||readProfile()):null,earned:log?.earned||0,rewards:null,auto:false,mode:'move',target:'',cursor:'',pending:false,message:'',busy:false,
 ...battleSettings(ctx?.edition)};
audio.setEnabled(vm.sound);
addEventListener('pointerdown',audio.unlock,{passive:true});
addEventListener('keydown',audio.unlock);
const hud=varda?createHud(send,ctx,board,rules):createHud(send);
loader.dataset.reduce=String(vm.reduce);
const advance=varda?ctx.loader.step:stage=>stepLoad(loader,stage);
advance('hud');
const active=s=>s.units.find(a=>a.id===s.active);
const living=(s,id)=>s.units.find(a=>a.at===id&&a.hp&&!a.safe&&!a.yielded);
const sound={skin:'plank',steal:'lantern',sunder:'bash',relief:'lantern',seal:'frost',relay:'plank',prism:'lightning',spill:'weather',hour:'beacon',deluge:'beacon',veyrahour:'beacon',writ:'lantern',charge:'bash',decree:'lightning',hammer:'bash',hook:'spear',dressing:'lantern',oath:'beacon',salt:'lantern',balm:'lantern',tonic:'lantern',ring:'beacon',repair:'plank',pin:'arrow',volley:'arrow',fire:'ember',cleave:'strike',storm:'lightning',slam:'bash',tide:'weather',rally:'lantern',interrupt:'guard'};
let world,intro,size=[0,0],dirty=true,stamp=0,play=null,clock=2.15;
const display=battleResolution((w,h,scale,mode)=>world.resize(w,h,scale,mode));
const cam={zoom:1,yaw:mainView.yaw,x:0,z:0};
let bounds={},glide=null,locked=null,keyboard=false,lastCursor='',selection;
const optics=makeOptics(cam,vm,()=>{dirty=true},{capture,refit(){
 if(locked&&!glide)frameSquare(cam,size,bounds,locked.id,locked.sea,locked.height,true);
}});
const focus=battleFocus();
let cine=noCinematic;
let phone=false,displayed=null,measured=false;
function measure(){
 const next=hud.bounds(...size);
 optics?.mount();
 // Hiding the order rail during Auto and victory changes its DOM box.
 // Preserve the original fit, remeasuring on rotation and manual input.
 if(next&&(!measured||!vm.auto&&!vm.state.result)){bounds=next;measured=true}
}
function view(){return frameCourt(...size,cam,bounds)}
function legal(){
 if(selection?.state!==vm.state||selection.mode!==vm.mode){
  const list=['','arts','bag','guard','undo','end'].includes(vm.mode)?[]:rules.targets(vm.state,vm.mode);
  selection={state:vm.state,mode:vm.mode,list};
 }
 return selection.list;
}
function atScreen({x,y,tile,plate}){
 if(tile&&!plate)return tile;
 if(board.boss&&!tile&&world.pick)return world.pick(x,y,vm.state,legal());
 const frame=displayed||view();
 return readSquare(p=>screenPoint(p,frame,...size),x,y,world.art.u.sea.value,vm.state,legal(),tile);
}
function ground(p){
 const square=cell(atScreen(p));
 return Math.max(square?.y??.35,world.art.u.sea.value);
}
function aimAt(){
 return vm.target||vm.cursor||active(vm.state)?.at;
}
function hover(p){
 if(!p&&keyboard)return false;
 const id=p&&world&&!vm.busy&&!vm.state.result&&!hud.paper.open?atScreen(p):'';
 vm.cursor=id||'';keyboard=false;
 return !!id&&(legal().includes(id)||!!living(vm.state,id)||bells.includes(id));
}
function easeCamera(adjust,duration=205,wheel=false){
 const next={...(glide?.to||cam)};
 if(adjust(next)===false)return;
 if(capture||vm.reduce||!duration){
  Object.assign(cam,next);glide=null;
 }else glide={from:{...cam},to:next,at:performance.now(),duration,wheel};
 dirty=true;
}
function cameraStep(now){
 if(!glide)return;
 const {from,to,at,duration,wheel}=glide;
 const t=wheel?1-(1-clamp((now-at)/duration))**3:smooth(0,duration,now-at);
 for(const key of ['zoom','yaw','x','z'])cam[key]=mix(from[key],to[key],t);
 if(t>=1)glide=null;
 dirty=true;
}
function home(instant=false){
 locked=null;
 easeCamera(v=>Object.assign(v,{zoom:1,yaw:v.yaw+Math.atan2(sin(mainView.yaw-v.yaw),cos(mainView.yaw-v.yaw)),x:0,z:0}),instant?0:219);
}
function reveal(id,focus=false){
 if(!cell(id))return;
 const hero=living(vm.state,id),height=hero?focusHeight(hero.id)+.22:.15;
 if(focus)locked=focusLock(id,world.art.u.sea.value,height,vm.auto);
 else if(!locked?.follow&&locked?.id!==id)locked=null;
 easeCamera(v=>{
  if(!focus&&v.zoom<=1&&!v.x&&!v.z)return false;
  return frameSquare(v,size,bounds,id,world.art.u.sea.value,height,focus);
 });
}
function manual(adjust,orbit=false){
 focus.interrupt(clock);
 if(!orbit)locked=null;
 glide=null;adjust(cam);dirty=true;
}
function zoom(factor,from,to,level,source){
 focus.interrupt(clock);
 const change=v=>zoomCourt(v,size,bounds,factor,level,from,to);
 if(source==='wheel'){
  locked=null;
  easeCamera(change,100,true);
 }else manual(change);
}
function cameraButton(id){
 if(['focus','reset','rotate-left','rotate-right','in','out'].includes(id))focus.interrupt(clock);
 if(id==='reset')home();
 else if(id==='focus')reveal(aimAt(),true);
 else if(id==='rotate-left'||id==='rotate-right'){
  easeCamera(v=>turnCourt(v,size,bounds,(id==='rotate-left'?-1:1)*PI/4,locked));
 }else if(id==='in'||id==='out'){
  locked=null;
  easeCamera(v=>{
   const a=cell(vm.target||vm.cursor),height=a?Math.max(a.y,world.art.u.sea.value):.35;
   const projected=a&&screenPoint([a.x,height,a.z],frameCourt(...size,v,bounds),...size);
   const pin=projected?{x:projected[0],y:projected[1]}:null;
   zoomCourt(v,size,bounds,id==='in'?1.25:.8,height,pin);
  },137);
 }else return false;
 return true;
}
const summon=e=>world.summonView&&summonShot(e?.order,{auto:play?.auto,fast:vm.fast,third:!!optics});
function followView(base,clip,state){
 return focus.follow(base,{
  time:clock,width:size[0],height:size[1],insets:bounds,phone,progress:clip?.progress,
  point:id=>cell(id)?support(state,id,world.art.u.sea.value):null,
  anchor:world.anchor,surfaces:board.cells,units:state.units,
  event:clip?.event,auto:play?.auto??vm.auto,finished:!!vm.state.result&&!play
 });
}
function actionView(base,clip,s){
 const {event:e,progress:t}=clip;
 if(!vm.cinema||vm.fast||vm.reduce||!e.actor||['prism','spill'].includes(e.order)||['move','interrupt','guard','win','loss'].includes(e.kind))return base;
 if(summon(e))return world.summonView(s,e,t,size[0]/size[1],base);
 const from=point(e.from),to=point(e.to);
 if(!from||!to)return base;
 const [w,h]=size,r=w/h;
 if(play.auto||ctx?.edition==='1')return tacticalBeat(base,e,t,from,to,r,{
  auto:play.auto,zoom:cam.zoom,enemy:s.units.find(u=>u.id===e.actor)?.side!=='hero'
 });
 return manualBeat(base,from,to,t,aim(e.from,e.to),r);
}
// The film uses the whole screen and its own bearing. The player's camera
// waits underneath, unchanged, for the controls to return.
function filmView(clip,state,now,tactical){
 const base=frameCourt(...size,{zoom:1,yaw:homeAngle,x:0,z:0},{top:0,bottom:0,left:0,right:0});
 const authored=clip&&world.summonView&&summonShot(clip.event.order,{fast:vm.fast,third:true})?
  world.summonView(play.frame,clip.event,clip.progress,size[0]/size[1],base):null;
 const view=cine.frame({base,from:displayed||tactical,state,clip,authored,time:now/1000,
  width:size[0],height:size[1],reduce:vm.reduce,anchor:world.anchor,
  point:id=>cell(id)?support(state,id,world.art.u.sea.value):null});
 return {base,view};
}
function step(){
 if(!play)return;
 if(play.event)play.frame=motion(play.frame,play.event);
 const e=play.queue.shift();
 if(!e){complete();return}
 play.event=e;play.elapsed=0;play.length=duration(e,vm);
 play.track=trackActor(cam,locked,play.frame,e,{
  size,bounds,length:play.length,reduce:vm.reduce,height:focusHeight(e.actor)+.22
 });
 hud.busy(e);
 if(vm.sound){
  const reaction=e.hits.find(h=>h.reaction)?.reaction;
  const answer=play.frame.reactions&&e.kind==='parry';
  const cue=answer?({ivo:'arrow',sela:'frost',scout:'spear',healer:'lantern',torch:'lantern',marshal:'spear'}[e.actor]||'strike'):
   rite(e.order)?.motion||sound[e.order]||e.order||sound[e.kind]||e.kind;
  audio.play(cue,play.length);
  if(reaction)audio.play(reaction.toLowerCase(),play.length);
 }
 dirty=true;
}
const frameDue=frameCadence();
function update(now){
 if(document.hidden)return;
 const dt=stamp?clamp((now-stamp)*.001,0,.115):0;stamp=now;
 cameraStep(now);
 if(optics?.step(now))dirty=true;
 if(!capture)clock+=dt;
 cine.tick(dt);
 const filming=cine.sync();
 if(filming)dirty=true;
 if(play&&!capture){
  play.elapsed+=dt*cine.rate({event:play.event,progress:play.elapsed/play.length});
  if(play.elapsed>=play.length)step();
 }
 if(!world)return;
 const presenting=!!intro?.open;
 if(display.frame(now,capture||vm.reduce||hud.paper.open,presenting,cine.active))dirty=true;
 // A 48 Hz cutoff discards alternate animation frames on 60 Hz displays.
 // Follow the display during movement, keeping the idle water on its budget.
 const moved=vm.cursor!==lastCursor;
 if(!dirty&&!moved&&(capture||!play&&vm.reduce))return;
 if(!frameDue(now,dirty||moved||play,vm.high?30:20))return;
 const clip=play?{event:play.event,progress:clamp(play.elapsed/play.length)}:null;
 play?.track?.(clip.progress);
 const tactical=presenting?intro.view(size,cam):view(),state=play?.frame||vm.state,settling=focus.live;
 const follow=!presenting&&!(play?.track&&clip.event.kind==='move')&&
  followAction({phone,edition:ctx?.edition,auto:play?.auto??vm.auto,cinema:vm.cinema,reduce:vm.reduce})&&
  !summon(clip?.event);
 if(!follow&&settling)focus.reset();
 const film=cine.active&&!presenting?filmView(clip,state,now,tactical):null;
 const shot=film?film.view:follow?followView(tactical,clip,state):clip?actionView(tactical,clip,play.frame):tactical;
 displayed=optics?optics.frame(shot,{board,model,world,state,clip,briefing:presenting,base:tactical,width:size[0],height:size[1],
  tracking:!!film||follow&&focus.live,
  manual:!film&&!phone&&!follow&&!play?.auto&&clip&&!summon(clip.event),
  selected:vm.pending&&vm.target,locked:film?undefined:locked?.id,
  ...(film?{base:film.base,zoom:1,cinema:true,film:{time:now/1000}}:{})}):shot;
 const target=vm.pending?vm.target:keyboard||legal().includes(vm.cursor)?vm.cursor:'';
 const bare=!!film;
 world.draw({state,time:clock,view:displayed,clip,mode:presenting||bare?'':vm.mode,target:bare?'':target,reduce:vm.reduce,redraw:dirty,clean:presenting||bare||vm.clean,bare});
 display.rendered(now);
 if(!presenting&&!bare&&(clip||dirty||moved||settling))hud.place(vm,world,state,clip);
 dirty=false;lastCursor=vm.cursor;
}
function loop(now){automate(now);update(now);requestAnimationFrame(loop)}
function resize(){
 if(!world)return;
 const changed=size[0]&&(size[0]!==canvas.clientWidth||size[1]!==canvas.clientHeight);
 size=[Math.max(1,canvas.clientWidth),Math.max(1,canvas.clientHeight)];
 phone=mobileDisplay();
 if(changed){measured=false;focus.reset();displayed=null}
 display.resize(...size,vm.quality);measure();dirty=true;
 if(changed&&!vm.busy)reveal(locked?.follow?locked.id:aimAt(),locked?.follow);
}
function paint(){
 hud.render(vm);measure();dirty=true;
}
function mode(){
 const opts=rules.options(vm.state).filter(o=>o.enabled);
 return openingOrder(vm.state,opts)?.id||[...contextActions,'move','strike'].find(k=>opts.some(o=>o.id===k))||'';
}
function resetChoice(next=mode(),message=''){
 keyboard=false;vm.cursor='';
 vm.moveFilter=undefined;
 vm.mode=next;vm.target='';vm.pending=false;vm.message=message;paint();
}
function complete(){
 const out=play.out,filming=cine.active;
 play=null;vm.busy=false;hud.busy(null);vm.state=lowered(out.state,out.events);
 if(vm.state.result)vm.auto=false;
 resetChoice(mode(),vm.saveWarning||'');
 // A filmed victory takes its curtain call before the spoils.
 if(vm.state.result&&filming)cine.finale(()=>hud.overlay('conclusion',vm));
 else if(vm.state.result)hud.overlay('conclusion',vm);
 else reveal(active(vm.state)?.at,locked?.follow);
}
function commit(id,tile){
 const out=rules.apply(vm.state,id,tile||undefined);
 if(!out.ok){vm.message=out.reason;paint();return false}
 if(log&&!vm.saveWarning){
  if(!log.record(id,tile,out.state,out.events)){
   vm.saveWarning='Autosave paused. Reload to recover your last saved order.';
   $('#voice').textContent=vm.saveWarning;
   vm.auto=false;
  }else{
   vm.profile=log.profile;vm.earned=log.earned;vm.rewards=log.rewards;
  }
 }
 if(!out.events.length){
  vm.state=out.state;resetChoice(mode(),vm.saveWarning||'');
  if(id==='undo'||locked?.follow&&id!=='select')reveal(active(vm.state)?.at,locked?.follow);
  return true;
 }
 if(glide){Object.assign(cam,glide.to);glide=null}
 keyboard=false;vm.cursor='';vm.busy=true;play={queue:settle(vm.state,out.events,out.state).slice(),out,frame:vm.state,event:null,elapsed:0,auto:vm.auto};
 if(vm.sound)audio.play('confirm',.7);
 step();return true;
}
function arm(id,target,filter){
 const q=rules.preview(vm.state,id,target||undefined);
 if(!q.ok){vm.message=q.reason;paint();return}
 vm.moveFilter=filter;
 keyboard=false;vm.cursor='';vm.pending=true;vm.target=target||'';vm.mode=id;vm.message='';paint();reveal(target);
}
function choose(id){
 if(!cell(id))return;
 const s=vm.state,a=living(s,id);
 if(vm.pending&&!vm.target)return resetChoice();
 if(vm.pending&&vm.target===id)return vm.mode==='hour'?undefined:commit(vm.mode,id);
 if(legal().includes(id))return arm(vm.mode,id);
 if(vm.mode==='hour')return resetChoice(vm.mode,'Choose a marked fighter to return to their earlier position.');
 const context=['','move',...contextActions,'arts'].includes(vm.mode);
 if(a?.side==='enemy'){
  if(context&&rules.targets(s,'strike').includes(id))return arm('strike',id);
  const attack=s.intents.find(i=>i.actor===a.id);
  return resetChoice(vm.mode,a.name+' · '+a.hp+' HP · '+(attack?.interrupted?'Interrupted':attack?.label||'Waiting'));
 }
 if(glassfen&&context&&a?.id===s.active){
  for(const order of contextActions)if(rules.targets(s,order).includes(id))return arm(order,id);
 }
 if(a?.side==='hero'){
  if(s.timeline)return resetChoice(mode(),a.name+' · '+a.hp+' HP · '+a.ap+' AP'+(a.id===s.active?' · In command':''));
  return send('select',a.id);
 }
 if(varda&&a?.side==='neutral')return hud.overlay('details',vm,a.id);
 if(varda&&context&&rules.targets(s,'beacon').includes(id))return arm('beacon',id);
 if(!varda&&bells.includes(id)){
  if(rules.targets(s,'ring').includes(id))return arm('ring',id);
  return resetChoice(vm.mode,s.bells.includes(id)?'This bell has already rung.':'Move next to '+id+' to ring it.');
 }
 if(s.broken.includes(id)&&rules.targets(s,'repair').includes(id))return arm('repair',id);
 if(context&&!vm.pending&&rules.targets(s,'move').includes(id))return arm('move',id);
 resetChoice(vm.mode,cell(id).name+' · '+id+(rules.danger(s)[id]?' · Threatened':''));
}
function cursor(id){
 if(!cell(id))return;
 if(vm.pending&&!vm.target||vm.mode==='arts'||vm.mode==='bag')vm.mode=mode();
 vm.moveFilter=undefined;
 keyboard=true;vm.pending=false;vm.target='';vm.cursor=id;
 const occupant=living(vm.state,id),risk=rules.danger(vm.state)[id];
 vm.message=[id,occupant?.name||cell(id).name,risk?'Threatened':'',legal().includes(id)?'Enter to preview':''].filter(Boolean).join(' · ');
 paint();reveal(id);
}
function cycleTarget(step){
 const target=cycle(browseTargets(legal(),vm.target,vm.moveFilter),vm.target||vm.cursor,step);
 if(!target){hud.overlay('list',vm);return}
 // A target change while the confirmation is visible updates the preview
 // only. Reaching the same square again can never commit the action.
 if(vm.pending)arm(vm.mode,target,vm.moveFilter);else cursor(target);
}
function cycleHero(step){
 const s=vm.state;
 if(s.timeline){
  const other=cycle(s.timeline,s.active,step);
  if(other)return hud.overlay('details',vm,other);
  return;
 }
 const ready=rules.targets(s,'select');
 const next=cycle(ready,active(s)?.at,step);
 if(next)send('select',living(s,next).id);
 else{vm.message='No more hero orders this round.';paint()}
}
function chooseFromKeys(){
 if(vm.cursor)return choose(vm.cursor);
 const suggestion=openingOrder(vm.state,rules.options(vm.state));
 if(suggestion&&suggestion.id===vm.mode)return arm(vm.mode,suggestion.at);
 const hint=rules.hint(vm.state).match(/\b[A-Z]\d{1,2}\b/)?.[0];
 const id=legal().includes(hint)?hint:legal()[0];
 if(id)return arm(vm.mode,id);
 hud.overlay('list',vm);
}
// Auto issues only legal orders through commit(), with time between choices
// for the player to stop. Pausing, inspecting or leaving the tab halts play.
let decide,deadline=0,autoSteps=0;
function stopAuto(note=''){
 vm.auto=false;hud.auto?.(false);
 if(!play)resetChoice(mode(),note);
}
async function enableAuto(){
 if(vm.state.result||vm.auto||play||hud.paper.open||document.hidden)return;
 if(locked?.follow)locked=null;
 // Make Stop available before the strategy module loads. A slow download
 // must never start making moves after the player returned to manual play.
 vm.auto=true;autoSteps=0;deadline=performance.now()+500;
 resetChoice('','Auto battle · Supplies reserved');
 try{decide??=(await planner()).autoOrder}
 catch{if(vm.auto)stopAuto('Auto battle unavailable. Check your connection.')}
}
function automate(now){
 if(!vm.auto||!decide||play||!world||document.hidden||hud.paper.open)return;
 if(!deadline){deadline=now+(vm.fast||vm.reduce?220:cine.active?850:510);return}
 if(now<deadline)return;
 deadline=0;
 try{
  if(++autoSteps<=360){
   const q=decide(vm.state,rules,board);
   if(q&&!['undo','tonic','salt','balm'].includes(q.id)&&commit(q.id,q.tile))return;
  }
 }catch(err){console.error(err)}
 stopAuto('Auto battle paused · Choose the next order.');
}
function send(id,key,filter){
 if(!world)return;
 if(hud.phoneCommand(id))return;
 if(id==='stop-auto'||id==='auto'&&vm.auto)return stopAuto('Manual control');
 if(id==='auto')return enableAuto();
 if(vm.auto&&!['skip','pan','focus','reset','in','out','rotate-left','rotate-right'].includes(id))stopAuto();
 if(id==='skip'&&play){audio.skip?.();complete();return}
 if(play)return;
 if(id==='pan'){
  const [x,y]={w:[0,1],a:[1,0],s:[0,-1],d:[-1,0]}[key];
  const distance=clamp(size[0]/view().span*.54,15,56);
  manual(v=>panCourt(v,size,bounds,x*distance,y*distance));
  return;
 }
 if(id==='pick'){
  const square=atScreen(key),order=tileOrder(key,square);
  return order==='preview'?arm(vm.mode,square):send(order,square);
 }
 if(id==='close'){dirty=true;return}
 if(id==='locate'){
  const u=vm.state.units.find(u=>u.id===key);
  if(u?.hp)reveal(u.at,true);
  return;
 }
 if(id==='details'&&!key)key=living(vm.state,vm.target||vm.cursor)?.id||vm.state.active;
 if(id==='cancel'){resetChoice();return}
 if(id==='restart'){
  if(log&&!log.reset()&&log.resumed)return location.reload();
  if(varda&&board.revision===1)return location.reload();
  const old=vm.state;
  vm.state=start();vm.rewards=null;vm.earned=0;vm.saveWarning='';
  if(log)vm.profile=log.profile;
  const cast=s=>JSON.stringify(s.units.filter(u=>u.side==='hero').map(u=>[u.id,u.loadout]));
  if(cast(old)!==cast(vm.state))return location.reload();
  home(true);resetChoice();intro?.show();return;
 }
 if(cameraButton(id))return;
 if(['guide','controls','list','details','forecast','menu','conclusion','restart-check'].includes(id)){hud.overlay(id,vm,key);return}
 if(id==='battle-maps'){
  if(!toggleBattleMaps())vm.message='The map style will last until you leave this battle.';
  dirty=true;
  hud.overlay('menu',vm);return;
 }
 if(id==='graphics'){
  if(!toggleGraphics())vm.message='Graphics style will last until you leave this battle.';
  dirty=true;
  hud.overlay('menu',vm);return;
 }
 if(id==='blur'&&optics){
  if(!optics.toggleBlur())vm.message='Blur settings will last until you leave this battle.';
  hud.overlay('menu',vm);return;
 }
 if(['sound','cinema','quality','fast','reduce'].includes(id)){
  const reduced=vm.reduce,quality=vm.quality,sound=vm.sound;
  if(!toggleSetting(vm,id,ctx?.edition))vm.message='Settings will last until you leave this battle.';
  if(sound!==vm.sound)audio.setEnabled(vm.sound);
  if(reduced!==vm.reduce||quality!==vm.quality)resize();
  if(vm.reduce)glide=null;
  dirty=true;
  hud.overlay('menu',vm);return;
 }
 if(vm.state.result){hud.overlay('conclusion',vm);return}
 if(id==='cursor')return cursor(stepSquare(aimAt(),key,glide?.to.yaw??cam.yaw));
 if(id==='choose')return chooseFromKeys();
 if(id==='next-target'||id==='prev-target')return cycleTarget(id==='next-target'?1:-1);
 if(id==='next-hero'||id==='prev-hero')return cycleHero(id==='next-hero'?1:-1);
 if(id==='hero'){
  const u=vm.state.units.filter(u=>u.side==='hero')[key];
  if(u)return send(vm.state.timeline?'details':'select',u.id);
  return;
 }
 if(id==='art'){
  const art=rules.options(vm.state).filter(o=>o.group==='art')[key];
  if(art)return send(art.id);
  return;
 }
 if(id==='context'){
  const action=rules.options(vm.state).find(o=>o.enabled&&contextActions.includes(o.id));
  if(action)return send(action.id);
  vm.message=campaign?rules.objective(vm.state):glassfen?'Stand on the rune or beacon, or beside a broken bridge.':'Stand beside a bell or a broken bridge first.';paint();return;
 }
 if(vm.sound)audio.play('select',.37);
 if(vm.state.timeline&&(id==='select'||id==='reselect')){
  if(id==='reselect')reveal(active(vm.state).at,true);
  else hud.overlay('details',vm,key||vm.state.active);
  return;
 }
 if(id==='select'||id==='reselect'){
  if(commit('select',key||vm.state.active))reveal(active(vm.state).at,id==='reselect'||locked?.follow);
  return;
 }
 // A list choice only previews, even if this square was already armed.
 if(id==='preview'&&legal().includes(key))return arm(vm.mode,key,filter);
 if(id==='aim-strike'&&rules.targets(vm.state,'strike').includes(key))return arm('strike',key);
 if(id==='tile')return choose(key);
 if(varda&&id==='skin'&&key)return arm('skin',key);
 if(id==='confirm'&&vm.pending)return commit(vm.mode,vm.target);
 if(id==='bag'&&vm.state.bag)return resetChoice(vm.mode==='bag'?mode():'bag');
 if(id==='arts')return resetChoice(vm.mode==='arts'?mode():'arts');
 const opt=rules.options(vm.state).find(o=>o.id===id);
 if(!opt)return;
 if(!opt.enabled)return resetChoice(mode(),opt.reason);
 if(id==='undo')return commit(id);
 if(id==='guard'||id==='end')return arm(id);
 const tiles=rules.targets(vm.state,id);
 if(id==='move'&&isV4()&&mapId==='glassfen'&&tiles.includes(rules.hint(vm.state).match(/\b[A-Z]\d{1,2}\b/)?.[0]))
  return resetChoice(id);
 if(id!=='hour'&&(contextActions.includes(id)||opt.group==='bag'||opt.range===0&&opt.group==='art')&&tiles.length===1)return arm(id,tiles[0]);
 resetChoice(id,opt.description);
}
bindControls(canvas,{
 enabled:()=>!!world&&!intro?.open&&!hud.paper.open,
 state:{get turn(){return vm.state},get busy(){return vm.busy},get auto(){return vm.auto},get pending(){return vm.pending},get zoom(){return cam.zoom}},
 command:send,zoom,hover,level:ground,
 pan:(dx,dy)=>manual(v=>panCourt(v,size,bounds,dx,dy)),
 rotate:(dx,angle)=>manual(v=>turnCourt(v,size,bounds,angle??(-dx*3.25/size[0]),locked),true)
});
addEventListener('resize',resize);
document.fonts?.ready?.then(resize);
document.addEventListener('visibilitychange',()=>{
 display.pause();
 stamp=0;dirty=true;if(document.hidden&&vm.auto)stopAuto();
});
// Restored pages can still have the old party mounted in their GPU scene.
addEventListener('pageshow',e=>{if(e.persisted&&log)location.reload()});
addEventListener('storage',e=>{
 if(log&&(!e.key||(varda?e.key===ctx.key:e.key==='fallow.v2.epoch'||e.key==='fallow.v2.orders.'+mapId||e.key==='fallow.v2.profile'))){
  if(vm.auto)stopAuto();
  if(!play&&!hud.paper.open)location.reload();
  else vm.saveWarning='Campaign changed in another tab. Reload before continuing.';
 }
});
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fail('The graphics context was interrupted.')});
function fail(message){
 if(intro?.open)intro.hide();
 if(varda)return ctx.loader.fail(message);
 failLoad(loader,message);
}
async function init(){
 advance('scene');
 if(isV4()&&!capture){
  const {makeCinematic}=await import('../v4/ui/cinematic.mjs');
  cine=makeCinematic($('#play'),{auto:()=>vm.auto,stop:()=>stopAuto('Manual control'),changed:()=>{dirty=true}});
  const {battleIntro}=await import('../v4/ui/battle-intro.mjs');
  intro=battleIntro(canvas,vm,()=>{dirty=true});
 }
 world=await battleView(makeScene,canvas,vm.state,advance,()=>{dirty=true});
 if(log?.resumed){
  vm.mode=mode();
  if(!varda&&!vm.state.timeline)vm.message='Saved formation · Restart for the new turn order and party.';
 }
 if(log?.warning)vm.message=vm.saveWarning=log.warning;
 resize();paint();densityChanges(resize);
 update(performance.now());
 advance('ready');
 if(log&&!varda)ready?.()
 loader.hidden=true;document.body.dataset.ready='true';
 if(!log?.resumed)intro?.show();
 if(capture)window.choir={vm,send,world,cam,view,resize,paint,render:()=>{dirty=true;update(performance.now())},get play(){return play},seek:t=>{if(play)play.elapsed=play.length*t;dirty=true;update(performance.now())}};
 if(capture&&varda)window.varda=window.choir;
 else if(capture&&glassfen)window.glassfen2=window.choir;
 requestAnimationFrame(loop);
}
return init();
}
