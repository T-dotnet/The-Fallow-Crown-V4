// Glassfen keeps the same controller, previews, markers, accessibility
// announcements and combat rules. Only the permanent instruments change.
import {createHud as fieldHud} from '../../v2/hud.mjs';
import {editionName,isV4} from '../routes.mjs';
import {battlePortrait,battleName} from '../../v4/ui/battle-portrait.mjs';
import {turnCaption} from '../../v4/ui/orders.mjs';
import {heroPortrait} from '../../shrine/portraits.mjs';
import {options,objective,board,rules} from '../../v2/edition.mjs';
import {condition,conditionSeal,skyDial} from '../command/weather.mjs';
import {focusAfterDraw,orderFace} from '../command/field.mjs';
import {waterLevel} from '../../v2/tactics.mjs';
import {phoneBar} from '../../v2/phone-command.mjs';
import {actionPoints,currentAP,turns} from '../../v2/campaign-hud.mjs';
import {enamel,compass,illumination,arabesque} from './hud-icons.mjs';
import {apseSummit} from './apse.mjs';
import {faces as portraits} from './plates.mjs';

const shortcuts={move:'M',strike:'X',arts:'C',bag:'V',guard:'G'};
const faces={mara:'mara.webp',ivo:'ally-archer.jpg',sela:'ally-mage.jpg',mire:'diary/glassfen-mire.webp',extra:'diary/glassfen-extra.webp',thorn:'diary/glassfen-thorn.webp'};
const portrait=u=>'<span class="g3-face" data-unit="'+u.id+'" style="background-image:url('+(heroPortrait(u)||portraits?.[u.id]||'../shrine/art/'+faces[u.id])+')"></span>';
const hp=u=>'style="--hp:'+Math.max(0,100*u.hp/u.max)+'%"';
const tip=label=>'title="'+label+'" aria-label="'+label+'"';

export function initiative(s,target){
 const v4=isV4();
 const actors=s.timeline.map(id=>s.units.find(u=>u.id===id)).filter(u=>u?.hp);
 const round='Round '+s.round+' · '+waterLevel[s.tide]+' · Enemy plans (T)';
 const dial='<button data-do="forecast" aria-keyshortcuts="T" class="g3-dial" '+tip(round)+'>'+compass+'<b>'+s.round+'</b>'+
  (v4?'<span class="v4-line-title">Turn order</span>':'')+'</button>';
 return '<section class="g3-initiative" aria-label="Round '+s.round+'">'+dial+
  '<ol aria-label="Turn order this round">'+actors.map((u,i)=>{
   const intent=s.intents.find(p=>p.actor===u.id);
   const turn=!i?'Now':i===1?'Next':'Turn '+(i+1);
   const state=condition(s,board,u,rules.wet);
   const aimed=target===u.at;
   const msg=turn+' · '+u.name+' · '+u.at+' · '+u.hp+' HP · '+(intent?intent.label:u.ap+' AP')+(state?' · '+state:'')+(aimed?' · Preview target':'');
   return '<li class="g3-'+u.side+'"><button data-do="details" data-key="'+u.id+'"'+(aimed?' data-aimed':'')+' title="'+msg+'" aria-label="Inspect '+msg+'"'+(i?'':' aria-current="step"')+'>'+
    portrait(u)+conditionSeal(state)+'<i '+hp(u)+'></i><small>'+(i<2?turn:i+1)+'</small>'+
    (v4?turnCaption(u,intent):'')+'</button></li>';
  }).join('')+'</ol></section>';
}
function header(s,target){
 return '<button class="g3-objective" data-do="guide" aria-keyshortcuts="?" title="How to play · Glassfen"><span class="g3-silk">'+enamel('beacon')+'</span>'+
  '<span><strong>Glassfen'+(isV4()?' <small class="v4-destination">Help</small>':'')+'</strong><span>'+objective(s)+'</span></span></button>'+initiative(s,target)+skyDial(s,board)+
  '<section class="g3-settings"><button class="g3-tide" data-do="forecast" '+tip('Enemy plans · '+waterLevel[s.tide]+' · Round '+s.round)+'>'+
  enamel('wave')+'<span><b>Round '+s.round+'</b>'+waterLevel[s.tide]+'</span></button>'+
  (s.result?'':'<button class="g3-auto" data-do="auto" aria-keyshortcuts="Shift+A" '+tip('Auto battle (Shift + A) · Never uses supplies')+'>'+enamel('auto')+'Auto</button>')+
  '<button class="g3-menu" data-do="menu" '+tip('Options')+'>'+enamel('menu')+'</button></section>';
}
function gauge(count,total,label){
 return '<span class="g3-'+label.toLowerCase()+'">'+label+' <b>'+count+'</b><i aria-hidden="true">'+
  Array.from({length:total},(_,i)=>'<i'+(i<count?' class="g3-full"':'')+'></i>').join('')+'</i></span>';
}
function hero(u){
 const status=u.ward||u.light||u.poison?currentAP(u):'';
 const stats=u.name+' · '+u.at+' · '+u.hp+' of '+u.max+' HP · '+u.ap+' of '+u.maxAP+' AP · '+u.focus+' of '+u.maxFocus+' Focus'+(u.ward?' · Warded':'')+(u.light?' · Lantern':'')+(u.poison?' · Poisoned':'');
 return '<button class="g3-portrait" data-do="details" data-key="'+u.id+'" '+tip('Inspect '+stats)+'>' +
  (isV4()?battlePortrait(u):'')+'<span class="g3-locket">'+portrait(u)+illumination+status+'</span><span class="g3-stats">'+
  '<span class="g3-vitals"><strong>'+(isV4()?battleName(u):u.name)+'</strong><small>'+u.at+'</small><span>'+u.hp+'<small> / '+u.max+' HP</small></span></span>'+
  '<i class="g3-life" '+hp(u)+'></i><span class="g3-resources">'+gauge(u.ap,u.maxAP,'AP')+gauge(u.focus,u.maxFocus,'Focus')+'</span></span></button>';
}
export function commandRow(vm,items=options(vm.state)){
 const {state:s,mode}=vm,u=s.units.find(a=>a.id===s.active);
 const arts=items.filter(o=>o.group==='art'),choice=items.find(o=>o.id===mode);
 const commands=s.result?'':['move','strike','arts','bag','guard'].map(id=>{
  const slot=id==='arts'||id==='bag';
  const group=id==='arts'?'art':'bag';
  const armed=slot&&choice?.group===group;
  const action=slot?{id,label:id==='arts'?'Arts':'Bag',enabled:true}:items.find(o=>o.id===id);
  const on=mode===id||armed;
  const price=actionPoints(id,action,arts,choice);
  const info=(armed?choice:action),cost=info.cost?' · '+info.cost+' Focus':'';
  const label=info.label+' · '+price+cost+(info.reason||info.description?' · '+(info.reason||info.description):'');
  const face=isV4()?orderFace(enamel(info.id),action.label,price,shortcuts[id],armed&&{label:info.label,focus:info.cost}):
   '<i>'+enamel(info.id)+'</i><span>'+(armed&&group==='art'?info.label:action.label)+'</span><small>'+price+
   (info.cost?' <b>'+info.cost+'◆</b>':'')+'</small>';
  return '<button class="g3-order" data-do="'+id+'" aria-keyshortcuts="'+shortcuts[id]+'" '+tip(label)+' aria-pressed="'+on+'" aria-disabled="'+!action.enabled+'">'+face+'</button>';
 }).join('');
 return '<div class="stack g3-row">'+hero(u)+'<nav class="g3-commands" aria-label="Orders for '+u.name+'">'+commands+'</nav>'+
  '<button class="g3-end" '+(s.result?'':'aria-keyshortcuts="End" ')+'data-do="'+(s.result?'conclusion':'end')+'">'+enamel('end')+'<span>'+(s.result?'Result':'End turn')+'</span></button></div>';
}

// Keep the same precomputed damage, interruptions, handoff and item prices
// as the accessible square list and spoken cue. Don't simulate a second turn.
function preparePrompt(dock){
 const pre=dock.querySelector('.aim,.field-orders,.hint');
 if(!pre)return null;
 if(pre.classList.contains('field-orders')){
  for(const b of pre.querySelectorAll('.field-choices button')){
   const glyph=b.querySelector('svg');
   if(glyph)glyph.outerHTML=enamel(b.dataset.do);
  }
  pre.classList.add('g3-book');
  return pre;
 }
 const aim=pre.classList.contains('aim');
 pre.classList.remove('hint','aim');
 pre.classList.add(aim?'g3-aim':'g3-hint');
 for(const b of pre.querySelectorAll('button')){
  const glyph=b.querySelector('svg');
  if(glyph)glyph.outerHTML=enamel(b.dataset.do==='cancel'?'close':b.dataset.do);
 }
 if(!aim)pre.insertAdjacentHTML('afterbegin',arabesque);
 return pre;
}
function instruments(){
 const bar=document.createElement('nav');
 bar.id='g3-kit';bar.setAttribute('aria-label','View and tactics');
 // Keep the existing keyboard bindings and the accessible labels on the
 // six camera controls. The same flyout works at every screen size.
 bar.innerHTML=phoneBar(true);
 for(const [id,label] of [['camera','Camera'],['forecast','Threats'],['list','Tiles']]){
  bar.querySelector('[data-do="'+id+'"]').innerHTML=enamel(id)+label;
 }
 bar.insertAdjacentHTML('beforeend','<button data-do="details" aria-keyshortcuts="I" '+tip('Inspect unit (I)')+'>'+enamel('details')+'Inspect</button>');
 return bar;
}
export function createHud(send){
 const field=fieldHud(send);
 const top=document.getElementById('top'),dock=document.getElementById('dock'),tools=document.getElementById('tools');
 const kit=instruments(),panel=kit.querySelector('#camera-tray'),lens=kit.querySelector('[data-do="camera"]');
 function open(show){
  panel.hidden=!show;
  lens.setAttribute('aria-expanded',String(show));
  if(show){
   document.addEventListener('pointerdown',outside,{capture:true,passive:true});
   document.addEventListener('keydown',escape,true);
  }else{
   document.removeEventListener('pointerdown',outside,true);
   document.removeEventListener('keydown',escape,true);
  }
 }
 function outside(event){if(!panel.contains(event.target)&&!lens.contains(event.target))open(false)}
 function escape(event){
  if(event.key!=='Escape'||event.defaultPrevented)return;
  event.preventDefault();open(false);lens.focus({preventScroll:true});
 }
 function phoneCommand(id){
  if(id==='camera'){open(panel.hidden);return true}
  if(!panel.hidden&&![...panel.children].some(b=>b.dataset.do===id))open(false);
  return false;
 }
 function render(vm){
  if(!panel.hidden)open(false);
  const v4=isV4(),focus=v4?focusAfterDraw(document):null;
  field.render(vm);
  const pre=preparePrompt(dock);
  top.innerHTML=header(vm.state,v4&&vm.pending&&vm.target);
  dock.innerHTML=commandRow(vm);
  if(pre)dock.prepend(pre);
  tools.replaceChildren(kit);
  focus?.();
 }
 function bounds(w,h){
  let b=field.bounds(w,h);
  // The V2 phone layout can rebuild #tools when the device rotates.
  if(b&&!tools.contains(kit)){
   tools.replaceChildren(kit);
   b=field.bounds(w,h);
  }
  // Only the wide-screen watch opens the central sky. Let the same
  // camera fit used for the capital roofs see the crest of the apse.
  if(b&&getComputedStyle(top).getPropertyValue('--g3-watch'))b.vista=apseSummit;
  return b;
 }
 function overlay(key,vm,who){
  field.overlay(key,vm,who);
  const {paper}=field;
  for(const link of paper.querySelectorAll('a[href^="/v2/"]'))link.remove();
  if(key==='menu')paper.querySelector('p').textContent='Standalone encounter · '+(isV4()?editionName():'V3');
  if(key==='guide'){
   // The campaign guide discusses progression beyond this encounter.
   // This standalone field book follows the same AP and turn rules.
   const controls=paper.querySelector('[data-do="controls"]');
   paper.replaceChildren(paper.querySelector('.read'));
   paper.insertAdjacentHTML('beforeend',
    '<h3>Light the beacon at K6</h3><p>Get a hero to K6 with 1 AP left, then choose Light beacon. You can slip past the patrol.</p>'+
    '<p>Cross the causeway through E6 and G6, or take the steps at B5. Read Still water at F3 once to hold the tide low and restore up to 2 Focus per hero.</p>'+
    turns+
    '<h3>Enemy plans</h3><p>Tap the compass for enemy plans and the tide forecast. Red crosses mark incoming attacks. Bash, Pin and Frost interrupt an attack. Guard counters the Warden or Thornback up close.</p>'+
    '<h3>Control the water</h3><p>Freeze timber before the Sentry fires or repair a lost span from the bank. Steam and stone shelters block arrows. Storm travels through water and steam. Ice breaks the circuit.</p>'+
    '<h3>Supplies</h3><p>Mara can use one item each round for 0 AP. Supplies reset when you restart. Campaign saves stay separate.</p>');
   paper.append(controls);
  }
 }
 return {...field,render,bounds,overlay,phoneCommand};
}
