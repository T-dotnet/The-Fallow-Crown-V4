import {cadence as frameCadence} from '../shrine/frame-cadence.mjs';
import {board,rules} from '../v2/edition.mjs';
import {isV4} from '../v3/routes.mjs';
import {duration} from '../v2/tempo.mjs';
import {bindControls,cycle,tileOrder} from '../v2/controls.mjs';
import {readSquare,stepSquare,model} from '../v2/framing.mjs';
import {battleResolution} from '../v2/battle-resolution.mjs';
import {densityChanges} from '../shrine/resolution.mjs';
import {toggleSetting} from '../v2/preferences.mjs';
import {makeLens} from './lens.mjs';
import {toggleGraphics,toggleBattleMaps} from '../v5/graphics.mjs';
import {battleView} from '../v5/battle-view.mjs';
import {browseTargets} from '../v5/move-preview.mjs';
import {fail as failLoad} from '../shrine/arrival-frame.mjs';
import {makeOptics} from '../v3/lens/controls.mjs';
import {approachDuration,approachView,shouldApproach,stageApproach} from './approach.mjs';
import {makeHud} from './hud.mjs';
import {parts} from './hud-orders.mjs';
import {makeMarks} from './marks.mjs';
import {makeOverlay} from './overlay.mjs';
import {nextOrder} from './auto.mjs';
import {unit,standing} from './roster.mjs';
import {restore,formation} from './book.mjs';
import {trainingSummary} from './training.mjs';
import {inBattle} from './progress.mjs';
import {makeSound} from './sound.mjs';
import {noCinematic} from '../v4/ui/cinematic.mjs';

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
 '<div id="marks"></div><div id="hud"></div><div id="inspect-tile" hidden></div><div id="overlay"></div>';

export async function playBattle(root,{book,prefs,edition,id,go,step,capture,ready}){
 if(id!==board.id)throw Error('Unmatched battlefield');
 const params=new URLSearchParams(location.search),key='fallow.lantern.view.'+edition;
 // Refit a pristine deployment after the Jeweller or Reliquary. Once an
 // order affects play, replay it against the exact original loadout.
 const held=!capture&&book.current.battles[id];
 const record=inBattle(held)&&held;
 const saved=record&&restore(record,rules);
 if(record&&!saved)throw Error('This set of orders could not be resumed.');
 const start=saved?record.formation:book.formation?.()??formation(book.profile,id,edition);
 const log=saved?[...record.orders]:[];
 let selection;
 const ui={...prefs,mode:'move',target:'',cursor:'',open:'',unit:'',clean:capture&&params.has('clean'),
  edition,auto:false,reduce:prefs.reduce,busy:false,hint:'',threats:true,grid:true,capture,state:saved||rules.start(start)};
 try{
  const old=JSON.parse(localStorage.getItem(key));
  if(old){ui.grid=old.grid!==false;ui.threats=old.threats!==false}
 }catch{}
 Object.defineProperties(ui,{
  turn:{get:()=>ui.state},
  pending:{get:()=>!!ui.target||fields.includes(ui.mode)}
 });
 root.innerHTML=court;
 const canvas=root.querySelector('#court'),tileInfo=root.querySelector('#inspect-tile'),listen=new AbortController(),{signal}=listen;
 const sound=makeSound({edition,enabled:ui.sound,board});
 const active=()=>unit(ui.state,ui.state.active)||ui.state.units[0];
 const changed=()=>{dirty=true};
 // The standalone field has its own start screen and opens on the first order.
 const fieldOnly=!!board.dungeon?.diorama&&board.dungeon.diorama===root.ownerDocument.documentElement.dataset.fieldOnly;
 const intro=isV4()&&!saved&&!capture&&!fieldOnly?
  (await import('../v4/ui/battle-intro.mjs')).battleIntro(canvas,ui,changed):null;
 let dirty=true,raf=0,previous=0,next=0,clock=2.31,size=[0,0],bounds={},run=null,clip=null,stopped=false;
 let world,marks,buffer,controls,watch,approach,elapsed=0,cine=noCinematic;
 const hud=makeHud(root.querySelector('#hud'),{edition,board,rules,order,select,go,camera:button=>lens.button(button),toggle,inspect});
 const modal=makeOverlay(root.querySelector('#overlay'),{edition,board,rules,go,toggle,restart,close,fieldOnly});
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
  if(s.result)ui.settlement={saved,...(book.after?{after:book.after()}:{}),training:saved&&held&&!board.heroic&&!board.dungeon?trainingSummary(before,book.profile.training,held.formation):null};
  if(!saved){
   ui.auto=false;
   warning('Could not autosave. Check storage or other open tabs.');
  }
 }
 function restart(){
  const setup=fieldOnly?book.formation():formation(book.profile,id,edition);
  if(!book.checkpoint(id,setup,[],rules.start(setup))){
   const text='Could not restart. Check storage or other open tabs.';
   if(ui.state.result){
    // A resolved board ignores orders. Keep Retry and Map reachable,
    // including when storage changes while the result panel is open.
    const panel=root.querySelector('#paper .fc-result');
    if(panel){
     let alert=panel.querySelector('[data-retry-warning]');
     if(!alert){
      alert=document.createElement('div');
      alert.className='fc-caution';alert.setAttribute('role','alert');
      alert.setAttribute('data-retry-warning','');
      panel.querySelector('.fc-actions').before(alert);
     }
     alert.textContent=text;
     return;
    }
   }else close();
   warning(text);return;
  }
  location.reload();
 }
 function inspect(id){
  if(ui.auto||ui.busy||ui.state.result)return;
  ui.unit=unit(ui.state,id)?.id||standing(ui.state,ui.target||ui.cursor)?.id||ui.state.active;
  ui.open='details';refresh();
 }
 function close(){
  ui.open='';ui.unit='';previous=0;refresh();
 }
 function toggle(name){
  if(name==='auto'){
   if(ui.state.result)return;
   ui.auto=!ui.auto;ui.hint=run?ui.hint:'';ui.target=ui.cursor='';ui.mode='move';ui.moveFilter=undefined;
   if(ui.auto)lens.release();
   else lens.reset();
   next=clock+.15;refresh();return;
  }
  if(name==='skip'){if(run)done();return}
  if(name==='menu'||name==='guide'){ui.guide=name==='guide';ui.open='menu';refresh();return}
  if(['threats','grid'].includes(name)){
   ui[name]=!ui[name];
   try{localStorage.setItem(key,JSON.stringify({grid:ui.grid,threats:ui.threats}))}catch{}
  }else if(name==='battle-maps'){
   if(!toggleBattleMaps())warning('The map style will last until you leave this battle.');
  }else if(name==='graphics'){
   if(!toggleGraphics())warning('Graphics style will last until you leave this battle.');
  }else if(name==='blur'&&optics){
   if(!optics.toggleBlur())warning('Blur settings could not be saved.');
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
 function select(mode='move',target='',filter){
  if(ui.busy||ui.auto||ui.open||ui.state.result)return;
  ui.moveFilter=filter;
  ui.mode=mode;ui.target=target;ui.cursor='';ui.hint='';refresh();
  if(target)lens.toSquare(target);
 }
 function order(name,to){
  if(stopped||run||ui.open||ui.state.result)return false;
  const result=rules.apply(ui.state,name,to);
  if(!result.ok){ui.hint=result.reason;refresh();return false}
  // Resolve and record the whole command, including the enemy response,
  // before animating it. A hidden tab can never pay for one action twice.
    ui.firstWin=!board.dungeon&&!(board.heroic?book.profile.heroic?.cleared:book.profile.cleared)?.includes(id);
  // Browsing the party cannot fill the save. Preserve a switch that closed
  // Undo, even if the player immediately returns to the previous fighter.
  if(name==='select'){
   selection??={index:log.length,base:ui.state.undo?null:ui.state.active};
   log.length=selection.index;
   if(to!==selection.base)log.push([name,to]);
  }else{
   selection=null;
   log.push([name,to??null]);
  }
  checkpoint(result.state);
  run={state:ui.state,result,queue:[...result.events],elapsed:0};
  ui.busy=true;ui.target=ui.cursor='';ui.moveFilter=undefined;
  advance();
  return true;
 }
 function advance(){
  if(!run.queue.length){done();return}
  const event=run.queue.shift();
  run.length=seconds(event,ui);run.elapsed=0;
  clip={event,progress:0,track:lens.track(run.state,event,run.length)};ui.hint=event.text||'';
  sound.play(event,run.state,run.length);refresh();
 }
 function done(){
  const filming=cine.active;
  ui.state=run.result.state;
  run=null;clip=null;
  ui.busy=false;ui.hint='';ui.mode='move';ui.cursor=ui.target='';
  if(ui.state.result){
   ui.auto=false;
   // A filmed victory takes its curtain call before the spoils.
   if(filming)cine.finale(()=>{ui.open=ui.state.result;refresh()});
   else ui.open=ui.state.result;
  }
  else if(!ui.state.undo&&!rules.targets(ui.state,'move').length){
   const actions=rules.menu(ui.state).filter(x=>x.enabled);
   ui.mode=actions.find(x=>x.id==='use')?.id||actions.find(x=>x.id==='strike')?.id||'move';
  }
  next=clock+(ui.reduce?.16:cine.active?.8:.45);refresh();
  if(!ui.auto&&!ui.open)lens.resume();
 }
 function update(dt){
  clock+=dt;
  if(run){
   run.elapsed+=dt*cine.rate(clip);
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
  if(optics?.step(now))dirty=true;
  const presenting=!!approach||intro?.open;
  const home=presenting&&intro?intro.view(size,lens.cam):lens.sample(state,clip,clock,now);
  // The film leaves the player's camera where it was for their return.
  const bare=cine.active&&!presenting;
  const film=bare?lens.film(state,clip):null;
  const shot=approach?approachView(board,state,home,size[0]/size[1],elapsed/(board.heroic?3.2:approachDuration)):
   film?cine.frame({...film,from:home,state,clip,time:now/1000,width:size[0],height:size[1],reduce:ui.reduce,sight:lens.sight,
    anchor:world.anchor,point:id=>board.cell(id)?board.point(id):null}):home;
  const view=optics?optics.frame(shot,{board,model,world,state,clip,approach:!!approach,briefing:!!intro?.open,base:lens.tactical,
   width:size[0],height:size[1],tracking:lens.tracking,manual:lens.manual,selected:ui.target,locked:lens.locked,
   ...(film?{base:film.base,zoom:1,cinema:true,tracking:true,film:{time:now/1000},manual:false,selected:'',locked:undefined}:{})}):shot;
  world.draw({state,view,clip,time:clock,mode:presenting||bare?'':ui.mode,target:presenting||bare?'':ui.target||ui.cursor,
   threats:!presenting&&!bare&&ui.threats,lines:!presenting&&!bare&&ui.grid,reduce:ui.reduce,
   redraw:!!approach||bare||dirty||lens.sliding,clean:presenting||bare||ui.clean,bare});
  if(!presenting&&!bare)marks(state,ui,clip,size,bounds);
  const tile=!presenting&&!bare&&!clip&&!ui.auto&&!ui.open&&!ui.pending&&!ui.clean&&board.cell(ui.cursor);
  tileInfo.hidden=!tile;
  if(tile){
   const here=standing(state,ui.cursor);
   const threats=state.intents.filter(i=>i.tiles.includes(ui.cursor)).map(i=>i.name);
   const text=parts(ui.cursor,here?.name||tile.name,here&&here.hp+' HP',...threats);
   if(tileInfo.textContent!==text)tileInfo.textContent=text;
  }
  dirty=false;
 }
 function arrive(natural){
  approach(natural);approach=null;
  intro?.show();
  changed();
  if(!natural){sound.unlock();render()}
 }
 const frameDue=frameCadence();
 function tick(now){
  if(stopped)return;
  raf=requestAnimationFrame(tick);
  if(document.hidden||ui.open&&!dirty){previous=0;buffer.pause();return}
  const delta=previous?Math.max(0,(now-previous)/1000):0;
  const dt=Math.min(.1,delta);
  previous=now;
  cine.tick(dt);
  if(cine.sync())dirty=true;
  if(approach){
   elapsed+=delta;clock+=dt;
   if(elapsed>=(board.heroic?3.2:approachDuration))arrive(true);
  }else if(!ui.open)update(dt);
  const resized=buffer.frame(now,!!ui.open||ui.reduce&&!ui.busy,!!intro?.open,cine.active);
  const moving=approach||dirty||resized||run||lens.sliding||optics?.moving;
  if(!moving&&ui.reduce||!frameDue(now,moving,30))return;
  render(now);buffer.rendered(now);
 }
 let choices;
 function legal(){
  if(choices?.state!==ui.state||choices.mode!==ui.mode){
   const list=fields.includes(ui.mode)?[]:rules.targets(ui.state,ui.mode);
   choices={state:ui.state,mode:ui.mode,list};
  }
  return choices.list;
 }
 function under(p){
  if(!p.tile)return world.pick(p.x,p.y,ui.state,legal());
  if(!p.plate)return p.tile;
  // An overlapping health plate can hide a reachable square. A tap
  // through the plate may preview that square, never spend an order.
  return readSquare(world.art.project,p.x,p.y,.032,null,legal(),p.tile);
 }
 function hover(p){
  const next=p&&!ui.auto&&!ui.busy&&!ui.open?under(p):'';
  if(ui.cursor!==next){ui.cursor=next||'';changed()}
  return !!next&&(legal().includes(next)||!!standing(ui.state,next));
 }
 function tap(at,preview=false){
  const atUnit=standing(ui.state,at),mode=ui.mode;
  if(hud.hasPanel()){hud.command('cancel');return}
  if(at&&legal().includes(at)){
   if(ui.target===at&&!preview)order(mode,at);
   else select(mode,at);
  }else if(preview)return;
  else if(atUnit?.side==='hero'&&atUnit.id!==ui.state.active)hud.command('select',atUnit.id);
  else if(mode==='move'&&atUnit?.side==='enemy'&&rules.targets(ui.state,'strike').includes(at))select('strike',at);
  else if(mode==='move'&&rules.targets(ui.state,'use').includes(at))select('use',at);
  else if(atUnit)inspect(atUnit.id);
  else hud.command('cancel');
 }
 function command(id,key){
  if(id==='stop-auto'||id==='skip'){hud.command(id);return}
  if(ui.auto||ui.busy||ui.open||ui.state.result)return;
  if(id==='pick'){
   const at=under(key);
   return tap(at,tileOrder(key,at)==='preview');
  }
  if(id==='tile')return tap(key);
  if(id==='choose'){
   if(ui.cursor)return tap(ui.cursor);
   const at=legal()[0];
   return at?select(ui.mode,at):hud.command('list');
  }
  if(id==='cursor'){
   const at=stepSquare(ui.cursor||ui.target||active().at,key,lens.cam.yaw);
   if(at){
    if(hud.hasPanel())hud.command('cancel');
    ui.mode=fields.includes(ui.mode)?'move':ui.mode;
    ui.target='';ui.cursor=at;ui.moveFilter=undefined;
    const fighter=standing(ui.state,at);
    ui.hint=parts(at,fighter?.name||board.cell(at)?.name,legal().includes(at)&&'Enter to preview');
    lens.toSquare(at);refresh();
   }
   return;
  }
  if(id==='next-target'||id==='prev-target'){
   const tile=cycle(browseTargets(legal(),ui.target,ui.moveFilter),ui.target||ui.cursor,id==='next-target'?1:-1);
   if(tile)select(ui.mode,tile,ui.moveFilter);
   return;
  }
  if(id==='pan')return lens.pan(({a:65,d:-65})[key]||0,({w:65,s:-65})[key]||0);
  if(id==='hero'){
   const hero=ui.state.units.filter(a=>a.side==='hero')[key];
   if(hero)return hud.command('select',hero.id);
   return;
  }
  if(id==='prev-hero'||id==='next-hero'){
   const dir=id==='next-hero'?1:-1,s=ui.state;
   if(s.turnOrder!=='party')return inspect(cycle(s.timeline,s.active,dir));
   const at=cycle(rules.targets(s,'select'),active().at,dir);
   if(at&&at!==active().at)return hud.command('select',standing(s,at)?.id);
   return;
  }
  if(id==='art')return hud.command(rules.menu(ui.state).filter(x=>x.group==='art')[key]?.id);
  if(id==='context')return hud.command('use');
  if(['guide','controls'].includes(id))return toggle('guide');
  if(id==='cancel'&&!ui.target&&ui.mode==='move')return toggle('menu');
  hud.command(id);
 }
 step('scene');
 const {makeScene}=await import('./scene.mjs');
 world=await battleView(makeScene,canvas,ui.state,step,changed);
 const lens=makeLens(world,board,ui,active,changed);
 const optics=makeOptics(lens.cam,ui,changed,{capture,refit:lens.refit});
 optics?.mount();
 marks=makeMarks(root.querySelector('#marks'),board,rules,world);
 if(isV4()&&!capture){
  const {makeCinematic}=await import('../v4/ui/cinematic.mjs');
  cine=makeCinematic(root,{auto:()=>ui.auto,stop:()=>{if(ui.auto)toggle('auto')},changed});
 }
 buffer=battleResolution(world.resize);
 if(!fieldOnly&&shouldApproach({capture,held,reduce:ui.reduce,cinema:ui.cinema})){
  approach=stageApproach(root,canvas,ui,()=>arrive(false));
 }
 controls=bindControls(canvas,{state:ui,command,hover,pan:lens.pan,zoom:lens.zoom,
  rotate:(dx,angle)=>lens.rotate(angle??(-dx*3.25/size[0])),
  level:p=>Math.max(.032,board.cell(under(p))?.y??.35),enabled:()=>!stopped&&!approach&&!intro?.open&&!ui.open});
 root.querySelector('#marks').addEventListener('click',e=>{
  const marker=e.target.closest('button[data-do="tile"]');
  if(marker&&e.detail===0)command('tile',marker.dataset.key);
 },{signal});
 addEventListener('pointerdown',sound.unlock,{passive:true,signal});
 addEventListener('keydown',sound.unlock,{signal});
 addEventListener('resize',resize,{signal});
 watch=densityChanges(resize);
 document.addEventListener('visibilitychange',()=>{
  previous=0;sound.pause(document.hidden);
  if(document.hidden&&ui.auto)toggle('auto');
 },{signal});
 document.fonts?.ready?.then(()=>{if(!stopped)resize()});
 canvas.addEventListener('webglcontextlost',e=>{
  e.preventDefault();stopped=true;sound.pause(true);
  approach?.();approach=null;
  if(intro?.open)intro.hide();
  const load=root.ownerDocument.getElementById('load');
  if(load?.querySelector('#rescue .play-tabletop'))failLoad(load,'The 3D view was interrupted. Reload or continue in 2D.');
  else warning('Display interrupted. Reload to resume.');
 },{signal});
 canvas.addEventListener('webglcontextrestored',()=>location.reload(),{signal});
 refresh();resize();
 if(!capture){render();if(!saved)checkpoint(ui.state)}
 ready();
 if(!approach)intro?.show();
 if(capture){
  window.choir={world,vm:ui,resize,render,hud,order,command,toggle,lens,rules,board,
   seek(dt){update(dt);render()},get clip(){return clip},get shown(){return run?.state||ui.state}};
 }else raf=requestAnimationFrame(tick);
 return ()=>{
  if(intro?.open)intro.hide();
  approach?.();root.classList.remove('arrived');
  stopped=true;cancelAnimationFrame(raf);listen.abort();watch();controls();hud.destroy();cine.destroy();
  modal.destroy();sound.dispose();world.dispose();
 };
}
