// Battle pages load ./hud.css. It imports the shared battle skin, command
// rail and phone camera tray. The host supplies #play, #court and #hud.
import {metal} from '../shrine/battle-ornaments.mjs';
import {commandMetal} from '../v2/command-art.mjs';
import {phoneCommands} from '../v2/phone-command.mjs';
import {cycle} from '../v2/controls.mjs';
import {browseTargets,chosenFilter} from '../v5/move-preview.mjs';
import {campaign3,isV4} from '../v3/routes.mjs';
import {previewInset} from '../v4/ui/orders.mjs';
import {callFor} from './honours.mjs';
import {unit} from './roster.mjs';
import {glyph} from './hud-signs.mjs';
import {heading,panel,rail,pending,heroAction,parts} from './hud-orders.mjs';

const lenses={in:'Zoom in',out:'Zoom out','rotate-left':'Rotate left','rotate-right':'Rotate right',reset:'Full field',focus:'Focus'};
const buttons=Object.entries({...lenses,list:'Tiles',auto:'Auto battle'}).map(([id,title])=>
 '<button data-do="'+id+'" title="'+title+'" aria-label="'+title+'">'+glyph(id)+(id==='auto'?'Auto':'')+'</button>').join('');
const viewKeys=['mode','target','moveFilter','auto','busy','hint','open','threats','grid','reduce'];

export function makeHud(root,{edition,board,rules,order,select,go,camera,toggle,inspect}){
 const modern=Number(edition)===2,doc=root.ownerDocument,play=root.closest('#play');
 doc.body.dataset.version=modern?'2':'1';
 root.innerHTML=metal+commandMetal+'<header id="top"></header><div id="tools" role="group" aria-label="View and tactics"></div>'+
  '<div id="dock"></div><div id="beats"><span></span><button data-do="skip">Skip</button></div>'+
  '<button class="stop" data-do="stop-auto" hidden aria-keyshortcuts="Escape Shift+A">'+glyph('pause')+'Stop auto</button>'+
  '<span class="sr" aria-live="polite" aria-atomic="true"></span>';
 const $=q=>root.querySelector(q);
 const top=$('#top'),tools=$('#tools'),dock=$('#dock'),stop=$('.stop'),voice=$('.sr'),beats=$('#beats span');
 const phone=phoneCommands(tools,String(edition));
 phone.render(buttons);
 let ctx,previous,boundsCache;
 function bounds(w=doc.documentElement.clientWidth,h=doc.documentElement.clientHeight){
  const stack=dock.querySelector('.stack');
  if(!stack)return boundsCache;
  const header=top.getBoundingClientRect(),bar=stack.getBoundingClientRect();
  play.style.setProperty('--head',Math.ceil(header.bottom)+'px');
  phone.layout(w,h,header,bar);
  const danger=tools.querySelector('[data-do="forecast"]');
  if(danger){
   danger.title='Toggle threats';danger.setAttribute('aria-label','Toggle threats');
   danger.setAttribute('aria-pressed',String(!!ctx.ui.threats));
  }
  const nav=tools.getBoundingClientRect();
  const margin=h<=510?39:w<680?55:65;
  boundsCache={top:Math.ceil(header.bottom+5),left:Math.ceil(header.left),right:Math.ceil(w-header.right),
   bottom:Math.ceil(h-bar.top+(isV4()?previewInset(w,h,margin):margin))};
  if(nav.width>nav.height)boundsCache.top=Math.ceil(nav.bottom+4);
  else if(nav.width)boundsCache.right=Math.ceil(w-nav.left+4);
  return boundsCache;
 }
 function paint(){
  const {s,ui}=ctx;
  const focus=doc.activeElement;
  const key=focus?.dataset.do,listButton=campaign3()&&tools.querySelector('[data-do=list]');
  const keyboard=listButton&&focus?.id==='court'&&focus.matches?.(':focus-visible');
  const move=key&&root.contains(focus)&&(!tools.contains(focus)||focus===listButton);
  if(listButton)listButton.setAttribute('aria-expanded',String(ctx.pane==='list'));
  play.classList.toggle('alternating',s.turnOrder!=='party');
  const headingHTML=heading(ctx);
  if(previous!==headingHTML){top.innerHTML=previous=headingHTML}
  play.classList.toggle('automatic',!!ui.auto);
  play.classList.toggle('performing',!!ui.busy);
  play.classList.toggle('finished',!!s.result);
  play.classList.toggle('still',!!ui.reduce);
  stop.hidden=!ui.auto||!!s.result;
  beats.textContent=ui.busy?ui.hint||'Resolving order':'';
  if(!ui.busy&&!ui.auto&&!s.result){
   dock.innerHTML=panel(ctx)+rail(ctx);
   const notice=ctx.pane&&ctx.pane!=='weather'?dock.querySelector('header'):dock.firstElementChild;
   voice.textContent=parts(ctx.u.name,ctx.u.ap+' AP',notice.innerText);
  }else{
   if(!dock.children.length)dock.innerHTML=rail(ctx);
   voice.textContent=beats.textContent;
  }
  // The L and End shortcuts originate on the canvas. Leave it focused for
  // normal aiming so Enter still previews the highlighted square.
  const safe=(move||keyboard)&&campaign3()&&$('.aim.lethal [data-do=cancel]');
  if((move||safe||keyboard&&ctx.pane==='list')&&!ui.open&&!ui.busy&&!ui.auto&&!s.result){
   const match=[...root.querySelectorAll('[data-do]')].find(b=>(b.dataset.do===key||key==='select'&&b.dataset.do==='details')&&b.dataset.key===focus.dataset.key);
   const chosen=ctx.pane==='list'&&$('.v3-square[aria-pressed=true]');
   const next=safe||chosen||(ctx.pane==='weather'?$('.sky-report'):ctx.pane?$('.palette button[aria-disabled=false],.square')||$('.palette [data-do=cancel]'):
    key==='tile'||key===ctx.current?.id?$('[data-do=confirm]')||match||$('.aim [data-do=list]'):match);
   (next||$('[data-do="move"]'))?.focus({preventScroll:!chosen});
  }
  return bounds();
 }
 function draw(s,ui){
  if(ctx?.s===s&&viewKeys.every(k=>ctx.ui[k]===ui[k]))return boundsCache;
  const keep=ctx?.s===s&&!ui.open&&!ui.busy&&!ui.auto&&ctx.ui.mode===ui.mode&&ctx.ui.target===ui.target;
  if(!keep)phone.command('cancel');
  const u=unit(s,s.active)||s.units[0];
  const playing=!s.result&&u.side==='hero'&&!ui.busy&&!ui.auto;
  const items=playing?rules.options(s):[];
  const current=items.find(o=>o.id===(ui.mode||'move'));
  const targets=current?.enabled&&!['guard','end','undo'].includes(current.id)?rules.targets(s,current.id):[];
  ctx={s,u,ui:{...ui},board,modern,rules,items,current,targets,arts:items.filter(o=>o.group==='art'),pane:keep?ctx.pane:''};
  return paint();
 }
 function choose(...args){
  const old=ctx;
  ctx.pane=ctx.message='';
  select(...args);
  // Selecting the current mode again still closes an open local palette.
  if(ctx===old)paint();
 }
 function command(id,key,filter){
  if(!ctx||ctx.ui.open)return false;
  const {s,u,ui,items,targets,current}=ctx;
  if(id==='stop-auto'||id==='auto'&&ui.auto){toggle('auto');return true}
  if(id==='skip'&&ui.busy){toggle('skip');return true}
  if(ui.busy||ui.auto||s.result)return false;
  if(phone.command(id))return true;
  if(Object.hasOwn(lenses,id)){camera(id);return true}
  if(id==='select'){
   const action=heroAction(s,rules,unit(s,key));
   if(!action)return false;
   if(action==='select')order('select',key);
   else inspect(key);
   return true;
  }
  if(id==='details'){inspect(key);return true}
  if(['atlas','village','jobs'].includes(id)){go(id,board.id);return true}
  if(['menu','auto','grid','forecast'].includes(id)){toggle(id==='forecast'?'threats':id);return true}
  if(['list','bag','arts'].includes(id)||id==='weather'&&campaign3()&&s.weatherVersion===1){
   ctx.pane=ctx.pane===id?'':id;ctx.message='';paint();return true;
  }
  if(id==='cancel'){
   if(ctx.pane||ctx.message){
    const leaveWeather=ctx.pane==='weather',leaveList=ctx.pane==='list'&&campaign3();
    ctx.pane=ctx.message='';paint();
    if(leaveWeather)$('[data-do="weather"]')?.focus({preventScroll:true});
    if(leaveList)tools.querySelector('[data-do=list]')?.focus({preventScroll:true});
   }
   else choose('move');
   return true;
  }
  if(id==='prev-target'||id==='next-target'){
   if(!current||!targets.includes(ui.target))return false;
   const group=browseTargets(targets,ui.target,ui.moveFilter);
   choose(current.id,cycle(group,ui.target,id==='next-target'?1:-1),ui.moveFilter);
   return true;
  }
  if(id==='tile'){
   if(!targets.includes(key))return false;
   choose(current.id,key,filter);return true;
  }
  if(id==='aim-strike'){
   if(!rules.targets(s,'strike').includes(key))return false;
   choose('strike',key);return true;
  }
  if(id==='confirm'){
   if(ctx.pane)return false;
   const ready=pending(ctx);
   if(!ready)return false;
   if(ready.target)order(ready.id,ready.target);
   else order(ready.id);
   return true;
  }
  const o=items.find(x=>x.id===id);
  if(!o)return false;
  ctx.pane='';
  if(!o.enabled){ctx.message=o.label+' · '+(o.reason||'Unavailable');paint();return true}
  ctx.message='';
  if(id==='undo')order(id);
  else if(id==='use'||id==='tonic'||o.group==='art'&&o.range===0||callFor(id)){
   const sites=rules.targets(s,id);
   if(sites.length===1)choose(id,sites[0]);
   else if(id==='tonic'&&sites.includes(u.at))choose(id,u.at);
   else choose(id);
  }
  else choose(id);
  return true;
 }
 function click(event){
  const b=event.target.closest('button[data-do]');
  if(b&&root.contains(b)&&!b.disabled)command(b.dataset.do,b.dataset.key,chosenFilter(b));
 }
 // Let the browser scroll this report and open its native disclosure.
 // The window's battle shortcuts would otherwise move the cursor or act.
 function readWeather(event){
  if(ctx?.pane!=='weather'||!event.target.closest?.('#sky-report'))return;
  if([' ','Enter','Home','End','PageUp','PageDown'].includes(event.key)||event.key.startsWith('Arrow'))event.stopPropagation();
 }
 function escape(event){
  if(event.key!=='Escape'||event.defaultPrevented||!ctx||ctx.ui.open||ctx.ui.busy||ctx.ui.auto||ctx.s.result)return;
  if($('#camera-tray:not([hidden])'))return;
  if(ctx.pane||ctx.message||ctx.ui.target||ctx.ui.mode&&ctx.ui.mode!=='move'){
   event.preventDefault();command('cancel');
  }
 }
 root.addEventListener('click',click);
 root.addEventListener('keydown',readWeather);
 doc.addEventListener('keydown',escape,true);
 function destroy(){
  phone.command('cancel');
  root.removeEventListener('click',click);
  root.removeEventListener('keydown',readWeather);
  doc.removeEventListener('keydown',escape,true);
 }
 return Object.assign(draw,{bounds,command,destroy,hasPanel:()=>!!(ctx?.pane||ctx?.message)});
}
