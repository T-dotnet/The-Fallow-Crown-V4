import {board,rules} from '../v2/edition.mjs';
import {duration} from '../v2/tempo.mjs';
import {bindControls,cycle} from '../v2/controls.mjs';
import {stepSquare} from '../v2/framing.mjs';
import {battleResolution} from '../v2/battle-resolution.mjs';
import {densityChanges} from '../shrine/resolution.mjs';
import {toggleSetting} from '../v2/preferences.mjs';
import {makeLens} from './lens.mjs';
import {makeHud} from './hud.mjs';
import {makeMarks} from './marks.mjs';
import {makeOverlay} from './overlay.mjs';
import {nextOrder} from './auto.mjs';
import {unit,standing} from './roster.mjs';
import {restore,formation} from './book.mjs';
import {trainingSummary} from './training.mjs';
import {inBattle} from './progress.mjs';
import {makeSound} from './sound.mjs';

const extra={rebirth:2.83,shatter:1.51,hatch:1.75,launch:2.78,dive:2.51,peck:1.26,
 gust:2.33,decree:2.45,sweep:2.05,breach:3.38,attack:1.61,end:.33,thaw:1.86,fracture:1.69,
 summon:5.16,harbour:4.95,bastion:4.94,river:5.09,charge:1.92,surge:2.02};
export function seconds(e,settings){
 const length=extra[e.order]??extra[e.kind];
 if(!length)return duration(e,settings);
 return settings.reduce?Math.min(.36,length):length*(settings.fast?.69:1);
}
const fields=['guard','end','undo'];
const court='<canvas id="court" tabindex="0" aria-label="Battlefield. Tap a tile to preview, then confirm. Drag to pan, twist to turn and pinch to zoom. Press L for a tile list."></canvas>'+
 '<div id="marks"></div><div id="hud"></div><div id="overlay"></div>';

export async function playBattle(root,{book,prefs,edition,id,go,step,capture,ready}){
 if(id!==board.id)throw Error('Unmatched battlefield');
 const params=new URLSearchParams(location.search),key='fallow.lantern.view.'+edition;
 // Refit a pristine deployment after the Jeweller or Reliquary. Once an
 // order affects play, replay it against the exact original loadout.
 const held=!capture&&book.current.battles[id];
 const record=inBattle(held)&&held;
 const saved=record&&restore(record,rules);
 if(record&&!saved)throw Error('This set of orders could not be resumed.');
 const start=saved?record.formation:formation(book.profile,id);
 const log=saved?[...record.orders]:[];
 const ui={...prefs,mode:'move',target:'',cursor:'',open:'',unit:'',clean:capture&&params.has('clean'),
  auto:false,reduce:prefs.reduce,busy:false,hint:'',threats:true,grid:true,capture,state:saved||rules.start(start)};
 try{
  const old=JSON.parse(localStorage.getItem(key));
  if(old){ui.grid=old.grid!==false;ui.threats=old.threats!==false}
 }catch{}
 Object.defineProperties(ui,{
  turn:{get:()=>ui.state},
  pending:{get:()=>!!ui.target||fields.includes(ui.mode)}
 });
 root.innerHTML=court;
 const canvas=root.querySelector('#court'),listen=new AbortController(),{signal}=listen;
 const sound=makeSound({edition,enabled:ui.sound,board});
 const active=()=>unit(ui.state,ui.state.active)||ui.state.units[0];
 const changed=()=>{dirty=true};
 let dirty=true,raf=0,last=0,previous=0,next=0,clock=2.31,size=[0,0],bounds={},run=null,clip=null,stopped=false;
 let world,marks,buffer,controls,watch;
 const hud=makeHud(root.querySelector('#hud'),{edition,board,rules,order,select,go,camera:button=>lens.button(button),toggle,inspect});
 const modal=makeOverlay(root.querySelector('#overlay'),{edition,board,rules,go,toggle,restart,close});
 const refresh=()=>{
  bounds=hud(ui.state,ui);
  modal(ui.state,ui,book.profile);
  if(world)lens.resize(size,bounds);
  changed();
 };
 function warning(text){
  let el=root.querySelector('#persistence');
  if(!el){
   el=document.createElement('button');el.id='persistence';el.setAttribute('role','alert');
   el.onclick=()=>el.remove();root.append(el);
  }
  el.textContent=text+' · Dismiss';
 }
 function checkpoint(s){
  if(capture)return;
  const held=s.result&&book.current.battles[id],before=book.profile.training;
  const saved=book.checkpoint(id,start,log,s);
  if(s.result)ui.settlement={saved,training:saved&&held?trainingSummary(before,book.profile.training,held.formation):null};
  if(!saved)warning('Could not autosave. Check storage or other open tabs.');
 }
 function restart(){
  const setup=formation(book.profile,id);
  if(!book.checkpoint(id,setup,[],rules.start(setup))){
   close();warning('Could not restart. Check storage or other open tabs.');return;
  }
  location.reload();
 }
 function inspect(id){
  if(ui.auto||ui.busy||ui.state.result)return;
  ui.unit=unit(ui.state,id)?.id||ui.state.active;ui.open='details';refresh();
 }
 function close(){
  ui.open='';ui.unit='';previous=0;refresh();
 }
 function toggle(name){
  if(name==='auto'){
   if(ui.state.result)return;
   ui.auto=!ui.auto;ui.hint=run?ui.hint:'';ui.target=ui.cursor='';
   if(!ui.auto)lens.reset();
   next=clock+.15;refresh();return;
  }
  if(name==='skip'){if(run)done();return}
  if(name==='menu'){ui.open='menu';refresh();return}
  if(['threats','grid'].includes(name)){
   ui[name]=!ui[name];
   try{localStorage.setItem(key,JSON.stringify({grid:ui.grid,threats:ui.threats}))}catch{}
  }else if(name==='quality'){
   if(capture)ui.quality={auto:'high',high:'low',low:'auto'}[ui.quality];
   else{
    toggleSetting(prefs,'quality',String(edition));
    ui.quality=prefs.quality;
   }
   resize();
  }else if(['sound','reduce','cinema','fast'].includes(name)){
   toggleSetting(prefs,name,String(edition));Object.assign(ui,prefs,{quality:ui.quality});
   sound.set(ui.sound);if(ui.sound)sound.unlock();
  }
  refresh();
 }
 function select(mode='move',target=''){
  if(ui.busy||ui.auto||ui.open||ui.state.result)return;
  ui.mode=mode;ui.target=target;ui.cursor='';ui.hint='';refresh();
  if(target)lens.toSquare(target);
 }
 function order(name,to){
  if(stopped||run||ui.open||ui.state.result)return false;
  const result=rules.apply(ui.state,name,to);
  if(!result.ok){ui.hint=result.reason;refresh();return false}
  // Resolve and record the whole command, including the enemy response,
  // before animating it. A hidden tab can never pay for one action twice.
  ui.firstWin=!book.profile.cleared.includes(id);
  log.push([name,to??null]);checkpoint(result.state);
  run={state:ui.state,result,queue:[...result.events],elapsed:0};
  ui.busy=true;ui.target=ui.cursor='';
  advance();
  return true;
 }
 function advance(){
  if(!run.queue.length){done();return}
  const event=run.queue.shift();
  run.length=seconds(event,ui);run.elapsed=0;
  clip={event,progress:0};ui.hint=event.text||'';
  sound.play(event,run.state,run.length);refresh();
 }
 function done(){
  ui.state=run.result.state;
  run=null;clip=null;
  ui.busy=false;ui.hint='';ui.mode='move';ui.cursor=ui.target='';
  if(ui.state.result){ui.auto=false;ui.open=ui.state.result}
  else if(!rules.targets(ui.state,'move').length){
   const actions=rules.menu(ui.state).filter(x=>x.enabled);
   ui.mode=actions.find(x=>x.id==='use')?.id||actions.find(x=>x.id==='strike')?.id||'move';
  }
  next=clock+(ui.reduce?.16:.45);refresh();
  if(!ui.auto&&!ui.open)lens.toSquare(active().at);
 }
 function update(dt){
  clock+=dt;
  if(run){
   run.elapsed+=dt;
   clip.progress=Math.min(1,run.elapsed/run.length);
   if(clip.progress>=1){
    run.state=clip.event.frame;
    advance();
   }
  }else if(ui.auto&&clock>=next){
   const ai=nextOrder(ui.state,rules);
   if(!ai||!order(ai.order,ai.to)){
    ui.auto=false;ui.hint='Auto paused. Choose an order.';refresh();
   }
  }
 }
 function resize(){
  if(!world)return;
  size=[Math.max(1,canvas.clientWidth),Math.max(1,canvas.clientHeight)];
  buffer.resize(...size,ui.quality);
  bounds=hud.bounds(...size);lens.resize(size,bounds);
  changed();
  if(capture)render();
 }
 function render(now=performance.now()){
  const state=run?.state||ui.state;
  const view=lens.sample(state,clip,clock,now);
  world.draw({state,view,clip,time:clock,mode:ui.mode,target:ui.target||ui.cursor,threats:ui.threats,
   lines:ui.grid,reduce:ui.reduce,redraw:dirty||lens.sliding,clean:ui.clean});
  marks(state,ui,clip,size,bounds);
  dirty=false;last=now;
 }
 function tick(now){
  if(stopped)return;
  raf=requestAnimationFrame(tick);
  if(document.hidden||ui.open&&!dirty){previous=0;buffer.pause();return}
  const dt=previous?Math.max(0,Math.min(.1,(now-previous)/1000)):0;
  previous=now;
  if(!ui.open)update(dt);
  const resized=buffer.frame(now,!!ui.open||ui.reduce&&!ui.busy);
  if(!dirty&&!resized&&!run&&!lens.sliding&&(ui.reduce||now-last<33))return;
  render(now);buffer.rendered(now);
 }
 function legal(){return fields.includes(ui.mode)?[]:rules.targets(ui.state,ui.mode)}
 function under(p){return p.tile||world.pick(p.x,p.y,ui.state,legal())}
 function hover(p){
  const next=p&&!ui.auto&&!ui.busy&&!ui.open?under(p):'';
  if(ui.cursor!==next){ui.cursor=next||'';changed()}
  return !!next&&(legal().includes(next)||!!standing(ui.state,next));
 }
 function tap(at,preview=false){
  const atUnit=standing(ui.state,at),mode=ui.mode;
  if(at&&legal().includes(at)){
   if(ui.target===at&&!preview)order(mode,at);
   else select(mode,at);
  }else if(mode==='move'&&atUnit?.side==='enemy'&&rules.targets(ui.state,'strike').includes(at))select('strike',at);
  else if(mode==='move'&&rules.targets(ui.state,'use').includes(at))select('use',at);
  else if(atUnit)inspect(atUnit.id);
  else hud.command('cancel');
 }
 function command(id,key){
  if(id==='stop-auto'||id==='skip'){hud.command(id);return}
  if(ui.auto||ui.busy||ui.open||ui.state.result)return;
  if(id==='pick')return tap(under(key),key.plate);
  if(id==='tile'||id==='choose')return tap(key||ui.cursor);
  if(id==='cursor'){
   const at=stepSquare(ui.cursor||ui.target||active().at,key,lens.cam.yaw);
   if(at){ui.cursor=at;lens.toSquare(at);changed()}
   return;
  }
  if(id==='next-target'||id==='prev-target'){
   const tile=cycle(legal(),ui.target,id==='next-target'?1:-1);
   if(tile)select(ui.mode,tile);
   return;
  }
  if(id==='pan')return lens.pan(({a:65,d:-65})[key]||0,({w:65,s:-65})[key]||0);
  if(id==='hero')return inspect(ui.state.units.filter(a=>a.side==='hero')[key]?.id);
  if(id==='art')return hud.command(rules.menu(ui.state).filter(x=>x.group==='art')[key]?.id);
  if(id==='context')return hud.command('use');
  if(['guide','controls'].includes(id))return toggle('menu');
  if(id==='cancel'&&!ui.target&&ui.mode==='move')return toggle('menu');
  hud.command(id);
 }
 step('scene');
 const {makeScene}=await import('./scene.mjs');
 world=await makeScene(canvas,ui.state,step);
 const lens=makeLens(world,board,ui,active,changed);
 marks=makeMarks(root.querySelector('#marks'),board,rules,world);
 buffer=battleResolution(world.resize);
 controls=bindControls(canvas,{state:ui,command,hover,pan:lens.pan,zoom:lens.zoom,rotate:lens.rotate,
  level:p=>Math.max(.032,board.cell(under(p))?.y??.35),enabled:()=>!stopped&&!ui.open});
 addEventListener('pointerdown',sound.unlock,{passive:true,signal});
 addEventListener('keydown',sound.unlock,{signal});
 addEventListener('resize',resize,{signal});
 watch=densityChanges(resize);
 document.addEventListener('visibilitychange',()=>{previous=0;sound.pause(document.hidden)},{signal});
 canvas.addEventListener('webglcontextlost',e=>{
  e.preventDefault();stopped=true;sound.pause(true);
  warning('Display interrupted. Reload to resume.');
 },{signal});
 canvas.addEventListener('webglcontextrestored',()=>location.reload(),{signal});
 refresh();resize();
 if(!capture){render();if(!saved)checkpoint(ui.state)}
 ready();
 if(capture){
  window.choir={world,vm:ui,resize,render,hud,order,command,toggle,lens,rules,board,
   seek(dt){update(dt);render()},get clip(){return clip},get shown(){return run?.state||ui.state}};
 }else raf=requestAnimationFrame(tick);
 return ()=>{
  stopped=true;cancelAnimationFrame(raf);listen.abort();watch();controls();hud.destroy();
  modal.destroy();sound.dispose();world.dispose();
 };
}
