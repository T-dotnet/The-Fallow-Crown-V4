import {isV5} from '../../v5/film/edition.mjs';
// The combat resolvers supply the portraits, order queue, costs, and actions.
// This module only paints those values. No turns, inventory, or storage here.
import {enamel,corner,crownFrame,nimbus} from './enamel.mjs';
import {icon} from '../../shrine/icons.mjs';
import {condition,conditionSeal,skyDial} from './weather.mjs';
import {heroPortrait} from '../../shrine/portraits.mjs';
import {isV4} from '../routes.mjs';
import {battlePortrait,battleName} from '../../v4/ui/battle-portrait.mjs';
import {swallowTime} from '../../siege/fields/bloom-rules.mjs';
import {turnCaption} from '../../v4/ui/orders.mjs';

const esc=value=>String(value??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const parts=(...values)=>values.filter(Boolean).join(' · ');
const tip=label=>' title="'+esc(label)+'" aria-label="'+esc(label)+'"';
const health=u=>'style="--v3-hp:'+Math.min(100,Math.max(0,100*u.hp/(u.max||1)))+'%"';
const keys={move:'M',strike:'X',arts:'C',bag:'V',guard:'G'};
const number=i=>i===0?'Now':i===1?'Next':String(i+1);

// Two different attackers can announce the same technique over a square.
// Count both hits without repeating the same name across a narrow card.
export function threatLine(names){
 const counts=new Map();
 for(const name of names)if(name)counts.set(name,(counts.get(name)??0)+1);
 return [...counts].map(([name,n])=>n===1?name:name+' ×'+n).join(' · ');
}

// The list is the alternative to aiming on the board, including on touch
// screens where the player cannot hover to read a title attribute.
export function squareChoice({at,subject,hp,condition,objective,threats=[],extra,selected,suggested}){
 const name=parts(subject,hp!=null&&hp+' HP',condition);
 const danger=threatLine(threats);
 const note=parts(suggested&&'Suggested',objective&&'Objective',danger&&'Threat · '+danger);
 return '<button type="button" class="v3-square choice square" data-do="tile" data-key="'+esc(at)+'"'+
  (danger?' data-threat':'')+(objective?' data-objective':'')+(suggested?' data-suggested':'')+' aria-pressed="'+!!selected+'"'+
  tip(parts(at,name,note,extra))+'><b>'+esc(at)+'</b>'+
  '<span><strong>'+esc(name)+'</strong>'+(note?'<small>'+esc(note)+'</small>':'')+'</span></button>';
}

function paintedFace(u){
 const src=heroPortrait(u);
 return src?'<img alt="" draggable="false" src="'+src+'">':'';
}
export function turnStrip(s,picture,choose,board,wet,target){
 const party=!s.timeline||s.turnOrder==='party';
 const live=u=>u?.hp>0&&!u.safe&&!u.swallowed;
 const ordered=s.timeline?.map(id=>s.units.find(u=>u.id===id)).filter(live);
 const seats=party?[...s.units.filter(u=>u.side==='hero'),...(ordered||s.units).filter(u=>u.side==='enemy'&&live(u))]:ordered;
 if(!seats.length)return '';
 const buttons=seats.map((u,i)=>{
  const hero=u.side==='hero',active=party?u.id===s.active:i===0;
  const action=party&&hero?choose?.(u)||'details':'details';
  const aimed=target&&live(u)&&u.at===target;
  const ordinal=u.swallowed?swallowTime(s,u):party?(active?'Now':!u.hp?'Fallen':!hero?'':u.maxAP?u.ap+' AP':u.acted&&u.moved?'Done':u.name.split(' ')[0]):number(i);
  const intent=s.intents?.find(a=>a.actor===u.id);
  const status=board&&!u.swallowed?condition(s,board,u,wet):'';
  const allowance=u.swallowed?'Swallowed until round '+u.swallowed.until:u.hp?(u.maxAP?u.ap+' AP':[!u.moved&&'Move',!u.acted&&'Action'].filter(Boolean).join(' + ')):'Fallen';
  const title=(action==='select'?'Choose ':'Inspect ')+parts(!party&&(i>1?'Turn '+(i+1):ordinal),u.name,!u.swallowed&&u.at,
   aimed&&'Preview target',u.hp+' / '+u.max+' HP',hero&&allowance,status,intent?.interrupted?'Interrupted':intent?.label||intent?.name,
   action==='select'&&s.undo&&'Closes Undo');
  return '<li><button type="button" class="v3-seat" data-side="'+u.side+'" data-do="'+action+'" data-key="'+esc(u.id)+'"'+
   (active?' aria-current="step"':'')+(party&&hero?' aria-keyshortcuts="'+(i+1)+'"':'')+
   (aimed?' data-aimed':'')+(u.swallowed?' data-swallowed':'')+(u.hp?'':' data-fallen')+tip(title)+'><span class="v3-face">'+(paintedFace(u)||picture(u))+'</span>'+crownFrame+
   conditionSeal(status)+'<i class="v3-thread" '+health(u)+'></i>'+(ordinal?'<small>'+esc(ordinal)+'</small>':'')+
   (isV4()&&!party&&i<2?turnCaption(u,intent):'')+'</button></li>';
 }).join('');
 return '<ol class="v3-turns" aria-label="'+(party?'Company and enemies':'Turn order this round')+'">'+buttons+'</ol>';
}

export function header({s,act,title,objective,level,links,picture,choose,jp,weak,threats,standalone,board,wet,forecastOpen,target}){
 function nav(id,label,content,cls){
  const href=links?.[id];
  const control=href?'a href="'+esc(href)+'"':'button type="button" data-do="'+id+'"';
  return '<'+control+' class="'+cls+'"'+tip(label)+'>'+content+(href?'</a>':'</button>');
 }
 const back=board?.dungeon?.diorama?'Return to Castle Siege':board?.dungeon?.siege?'Leave the siege':
  board?.dungeon?'Dungeon floors':standalone?'Chapter select':'Open Act '+act+' map';
 const map=nav('atlas',parts(back,title,objective),'<span class="v3-silk">'+enamel(act)+'</span>'+
  '<span class="v3-mission"><strong role="heading" aria-level="1">'+esc(title)+(isV4()&&title==='Glassfen'&&!standalone?' <small class="v4-destination">Map</small>':'')+'</strong><span>'+esc(objective)+'</span></span>','v3-map');
 const town=act==='III'?'Town':'Village',company=isV5();
 const travel=standalone?'':'<nav class="v3-places" aria-label="Campaign">'+nav('village',town,town,'v3-place')+
  nav('jobs',parts(company?'Company':'Jobs and gear',jp),(company?'Company':'Jobs')+(jp?' <small>'+esc(jp)+'</small>':''),'v3-place')+'</nav>';
 const round='Round '+s.round+(s.limit?' / '+s.limit:'');
 const mode=typeof threats==='boolean';
 const weather='<button type="button" class="v3-weather" data-do="forecast" aria-keyshortcuts="T"'+
  (mode?' aria-pressed="'+threats+'"':'')+tip(parts(round,level,mode?'Toggle threats':'Enemy plans and forecast'))+'>'+
  (weak?'<i style="--v3-stone:'+esc(weak)+'"></i>':enamel('tide'))+
  '<span><strong>'+esc(round)+'</strong><small>'+esc(level)+'</small></span></button>';
 return '<section class="v3-placehead">'+map+'</section>'+turnStrip(s,picture,choose,board,wet,target)+skyDial(s,board,mode,forecastOpen)+
  '<section class="v3-watch">'+travel+weather+'<button type="button" data-do="menu" class="v3-menu"'+tip('Battle menu')+'>'+enamel('menu')+'</button></section>';
}

// Both rails keep their keyboard shortcuts when an Art or item is armed.
// On very narrow buttons use the short name of a supply or the slot name.
export function orderFace(glyph,label,price,key,selection){
 const name=selection?.label?.split(',')[0];
 const cost=selection?.focus;
 const short=name&&name.length>7?(name.match(/ (Tonic|Salt|Balm)$/)?.[1]||label):'';
 const caption=name?esc(name):label;
 return '<i>'+glyph+'</i><span'+(short?' data-long':'')+'>'+caption+'</span>'+
  (short?'<span data-short aria-hidden="true">'+short+'</span>':'')+
  (price||cost?'<small>'+price+(cost?' <b>'+cost+'◆</b>':'')+'</small>':'')+
  '<kbd aria-hidden="true">'+key+'</kbd>';
}
export function orderButton(id,label,title,pressed,enabled,glyph,price='',selection){
 const key=keys[id],armed=!!glyph&&(id==='arts'||id==='bag');
 const selected=isV4()&&pressed&&selection;
 const focus=selected?.focus?selected.focus+' Focus':'';
 const info=parts(title,price&&!title.includes(price)&&price,focus&&!title.includes(focus)&&focus);
 const mark=armed?glyph:enamel(id)||glyph;
 return '<button type="button" class="v3-order" data-do="'+id+'" title="'+info+' ('+key+')" aria-label="'+info+
  '" aria-keyshortcuts="'+key+'" aria-disabled="'+!enabled+'" aria-pressed="'+!!pressed+'">'+
  orderFace(mark,label,isV4()&&id==='guard'&&price?'Ends turn':price,key,selected)+'</button>';
}

function gauge(label,n,total){
 if(!total)return '';
 const jewels=Array.from({length:Math.min(10,total)},(_,i)=>'<i'+(i<n?' data-lit':'')+'></i>').join('');
 return '<span class="v3-gauge" data-meter="'+label+'">'+label+' <b>'+n+'<small>/'+total+'</small></b>'+
  '<span aria-hidden="true">'+jewels+'</span></span>';
}
export function actor(u,picture){
 picture=paintedFace(u)||(u.id==='mara'?'<img alt="" src="/shrine/art/combat-mara.webp">':picture);
 const effects=[[u.ward,'guard','Warded'],[u.guard,'armor','Guarding'],[u.light,'lantern','Lantern'],[u.poison,'leaf','Poisoned']].filter(([value])=>value);
 const status=parts(...effects.map(([,id,label])=>label));
 const ready=u.maxAP?u.ap+' of '+u.maxAP+' AP':u.side!=='hero'?'':u.moved&&u.acted?'Done':u.moved?'Action left':u.acted?'Move left':'Ready';
 const stats=parts(u.name,u.at,u.hp+' of '+u.max+' HP',ready,u.maxFocus&&u.focus+' of '+u.maxFocus+' Focus',status);
 const pips=u.maxAP?gauge('AP',u.ap,u.maxAP):'<span class="v3-legacy">'+ready+'</span>';
 return '<button type="button" class="v3-actor" data-do="details" data-hero="'+esc(u.id)+'" data-key="'+esc(u.id)+'" aria-keyshortcuts="I"'+
  tip('Inspect '+stats)+'>'+(isV4()?battlePortrait(u):'')+'<span class="v3-icon"><span class="v3-face">'+picture+'</span>'+nimbus+'</span>'+
  '<span class="v3-meters"><span class="v3-name"><strong>'+esc(isV4()?battleName(u):u.name.split(' ')[0])+'</strong><em>'+esc(u.at)+'</em></span>'+
  '<span class="v3-health">'+enamel('heart')+'<b>'+u.hp+'</b><small>/ '+u.max+' HP</small></span>'+
  '<i class="v3-life" '+health(u)+'></i><span class="v3-resources">'+pips+gauge('Focus',u.focus,u.maxFocus)+'</span></span>'+
  (status?'<small class="v3-ailment" aria-hidden="true">'+effects.map(([,id])=>icon(id)).join('')+'</small>':'')+'</button>';
}
export function commandRow({u,picture,commands,done=false,round=false,canEnd=true}){
 const label=done?'Result':round?'End round':'End turn';
 return '<div class="stack v3-rail">'+actor(u,picture)+'<nav class="v3-orders" aria-label="Orders for '+esc(u.name)+'">'+commands+'</nav>'+
  '<button type="button" class="v3-end" data-do="'+(done?'conclusion':'end')+'"'+(done?'':' aria-keyshortcuts="End" aria-disabled="'+!canEnd+'"')+
  '>'+corner+enamel('end')+'<span>'+label+'</span></button></div>';
}

export function viewTools(moves,finished=false){
 const buttons=moves.map(([key,label,mark,shortcut,title])=>'<button type="button" data-do="'+key+'" aria-keyshortcuts="'+shortcut+'"'+
  tip(title||label)+'>'+mark+'<span>'+label+'</span></button>').join('');
 const item=(id,text,title,key='',extra='')=>'<button class="v3-tool" type="button" data-do="'+id+'"'+tip(title)+
  (key?' aria-keyshortcuts="'+key+'"':'')+extra+'>'+enamel(id)+'<span>'+text+'</span></button>';
 return item('camera','View','Camera controls','',' aria-expanded="false" aria-controls="camera-tray"')+
  '<div id="camera-tray" role="group" aria-label="Camera controls" hidden>'+buttons+'</div>'+
  item('forecast','Threats','Threats and enemy plans','T')+item('list','Tiles','Choose by square','L')+
  (finished?'':item('auto','Auto','Auto battle','Shift+A'));
}

// Keep a full-width board on a phone. In short landscape, fold the five
// instruments into two columns if a single column would touch the dock.
export function toolLayout(w,h,header,stack){
 const upper=Math.ceil(header.bottom)+5;
 const free=Math.floor(stack.top-upper-(h<=510?44:w<680?57:70));
 const type=w<535||free<117?'row':free<205?'fold':'side';
 const count=type==='row'?1:type==='fold'?3:5;
 const unit=type==='row'?42:Math.min(type==='fold'?45:58,Math.floor(free/count));
 return {type,unit,y:upper+Math.max(0,type==='row'?0:Math.floor((free-count*unit)/2))};
}

// Only keyboard activation from the command panel should move focus,
// except to protect a lethal handoff initiated via a field shortcut.
// On returning to the field, Enter must choose the cursor's tile rather
// than activate a stale order. Never focus a destructive confirmation.
export function focusAfterDraw(doc){
 const current=doc.activeElement;
 const field=current?.id==='court'&&current.matches?.(':focus-visible');
 if(!field&&!current?.matches?.('#dock button:focus-visible'))return;
 return ()=>{
  if(doc.querySelector('dialog[open]')||doc.activeElement!==doc.body&&doc.activeElement!==current)return;
  const cancel=doc.querySelector('#dock :is(.aim,.g3-aim):is(.fatal,.lethal) [data-do=cancel]');
  if(field&&!cancel)return;
  // Enter on a target arrow must keep browsing, even after the DOM is
  // rebuilt. Moving focus to the canvas would turn the next Enter into an order.
  const key=current?.dataset?.do;
  const arrow=(key==='prev-target'||key==='next-target')&&doc.querySelector('#dock .v4-targets [data-do="'+key+'"]');
  const sheet=doc.querySelector('#dock > :is(.field-orders,.palette,.arts)');
  const next=sheet?sheet.querySelector('button[aria-disabled=false]')||sheet.querySelector('button[data-do=cancel]'):
   cancel||arrow||doc.querySelector('#court');
  next?.focus({preventScroll:true});
 };
}
