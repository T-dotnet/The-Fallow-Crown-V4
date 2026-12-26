import {icon} from '../shrine/icons.mjs';
import {threatLine} from '../v3/command/field.mjs';
import {targetControls} from '../v4/ui/orders.mjs';
import {isV5} from './film/edition.mjs';
import {holdPosition,planMove,planRound} from './move-plan.mjs';

const esc=text=>String(text).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const parts=(...words)=>words.filter(Boolean).join(' · ');
const first=name=>name.split(' ')[0];
const delta=n=>n>0?'−'+n:n<0?'+'+(-n):'';
const end=result=>result==='loss'?'Defeat':result==='win'?'Victory':'';
const fallen=out=>out.others.filter(u=>!u.hp).map(u=>first(u.name)+' falls').join(', ');
const outcome=out=>end(out.result)||(!out.hp?'Falls':fallen(out));

export function movementGuide(s){
 if(!isV5())return '';
 return '<p><b>Compare moves.</b> Choose Move, then open Tiles (L). Filter for no HP loss, attacks, dodges or nearby actions. Choose a square to preview it. Use the arrows to compare matches. Select the filter name to change it.</p>'+
  '<p>Pass and Guard show your HP at round end if your allies pass. To guard there, confirm the move and select Guard.'+
  (!s||s.timeline?' If the move spends your last AP, the forecast stops when you regain control.':'')+'</p>'+
  (!s||s.turnOrder==='party'?'<p>In dungeons and sieges, Guard finishes one hero’s turn. End round gives up the whole party’s unused AP. Check each hero’s HP before you confirm.</p>':'');
}

// The percentages use the same HP scale for both choices, including a
// wounded hero. The numbers are still the source of truth without colour.
function health(p,out,label){
 const percent=n=>Math.max(0,Math.min(100,100*n/p.max))+'%';
 const change=delta(out.loss);
 const value=out.hp?out.hp+' HP':'Falls';
 return '<span class="v5-health" style="--from:'+percent(p.from)+';--to:'+percent(out.hp)+'">'+
  '<span>'+esc(label)+'</span><b'+(out.hp?'':' class="v5-fallen"')+'>'+value+'</b>'+(change?'<em>'+change+'</em>':'')+
  '<i aria-hidden="true"></i></span>';
}

export function roundPreview(rules,s){
 if(!isV5())return '';
 const p=planRound(rules,s);
 if(!p)return '';
 const action='End round'+(p.lethal?' anyway':'');
 const warning=p.lethal?' lethal':p.heroes.some(u=>u.loss>0)?' warning':'';
 const headline='End round '+s.round;
 const cost=p.ap+' AP unused';
 const detail=parts(p.ready+' '+(p.ready===1?'hero passes':'heroes pass'),end(p.result),p.next&&'Next up · '+first(p.next));
 return '<section class="aim v5-route v5-round'+warning+'">'+
  '<button type="button" data-do="cancel" aria-label="Cancel End round">'+icon('close')+'</button>'+
  '<div class="v5-plan"><div class="v5-destination"><b>'+headline+'</b><span>'+cost+'</span></div>'+
  '<div class="v5-comparison">'+p.heroes.map(u=>health(u,u,first(u.name))).join('')+'</div>'+
  '<div class="v5-follow">'+esc(detail)+'</div></div>'+
  '<button type="button" data-do="confirm" class="resolve" title="Confirm End round (Enter)">'+action+'</button></section>';
}

function followUp(p){
 if(p.handoff)return parts(end(p.pass.result),p.next&&'Next up · '+first(p.next));
 return parts(p.action,p.strike.length&&p.technique+' → '+(p.strike.length===1?p.strike[0]:p.strike.length+' targets'),
  p.dodge&&!p.pass.reaction&&'Dodge vs ranged',p.focus>0&&'+'+p.focus+' Focus');
}

// A hero who just moved may still have enough AP to attack or guard.
// Leave objective interactions and explicit targeting cues in charge.
export function nextOrder(rules,s,items){
 if(!isV5()||!s.undo||s.result||items.some(o=>o.enabled&&
  (o.id==='use'||o.group==='context'&&o.id!=='undo'||o.id==='skin'||o.id==='steal')))return;
 const u=s.units.find(a=>a.id===s.active);
 if(!u?.moved)return;
 const ready=id=>items.find(o=>o.id===id&&o.enabled);
 const risk=s.intents.find(i=>!i.interrupted&&i.tiles?.includes(u.at));
 if(risk&&ready('guard')){
  const hold=holdPosition(rules,s,items);
  if(hold?.guard&&hold.pass.loss>0&&hold.guard.hp>hold.pass.hp){
   return {text:parts(risk.label||risk.name,delta(hold.pass.loss)+' HP if all pass'),order:'guard',label:'Guard'};
  }
  if(hold?.pass.reaction)return {text:parts(risk.label||risk.name,hold.pass.reaction+' if all pass')};
 }
 const strike=ready('strike');
 if(!risk&&strike&&!s.fire?.[u.at]){
  const legal=rules.targets(s,'strike');
  if(legal.length===1){
   const enemy=s.units.find(a=>a.hp&&a.at===legal[0]&&a.side==='enemy');
   if(enemy)return {text:parts(enemy.name,enemy.hp+' HP'),order:'aim-strike',label:strike.label,at:enemy.at};
  }
 }
}

export function followUpButton(next){
 if(!next?.order)return '';
 return '<button type="button" class="v4-preview" data-do="'+next.order+'"'+
  (next.at?' data-key="'+esc(next.at)+'"':'')+'>Preview '+esc(next.label)+'</button>';
}

// Compare holding the square with guarding there. Neither choice issues an
// order. Last-AP moves use only the reply that will actually resolve.
export function movePreview(rules,s,order,to,describe,filter){
 if(!isV5())return;
 const p=planMove(rules,s,order,to);
 if(!p)return;
 const {pass,guard}=p;
 const compare=guard&&(pass.hp!==guard.hp||pass.reaction!==guard.reaction||outcome(pass)!==outcome(guard));
 const {ground,detail,hazard}=describe();
 const action=order==='jump'?'Jump':'Move';
 const price=p.ap==null||p.handoff&&pass.result?'':p.handoff?'Last AP':p.ap+' AP left';
 const follow=followUp(p);
 const title=parts(to,ground,!follow&&detail);
 const horizon=p.handoff?'After '+action:compare?'Round end if allies pass':'Round end if all pass';
 const harm=p.handoff?pass.others.filter(u=>u.hp).map(u=>first(u.name)+' −'+u.loss+' HP').join(' · '):'';
 const risk=outcome(pass),saved=compare&&outcome(guard);
 const note=parts(hazard,harm,pass.reaction,compare&&guard.reaction&&guard.reaction!==pass.reaction&&'Guard · '+guard.reaction,
  risk&&risk!==end(p.handoff&&pass.result)&&(compare&&risk!==saved?'Pass · '+risk:risk),
  saved&&saved!==risk&&'Guard · '+saved);
 const label=compare?'Pass':horizon;
 const stats=health(p,pass,label)+(compare?health(p,guard,'Guard'):'');
 const danger=pass.lethal?' lethal':pass.loss>0||hazard||harm?' warning':'';
 const legal=rules.targets(s,order);
 const targets=browseTargets(legal,to,filter);
 const nav=targetControls(targets,to,targets===legal?'':filter.label);
 const info=parts(follow,note);
 const html='<section class="aim v5-route'+danger+'">'+
  '<button type="button" data-do="cancel" aria-label="Cancel '+action+'" title="Cancel order (Esc)">'+icon('close')+'</button>'+
  '<div class="v5-plan"><div class="v5-destination"><b>'+esc(title)+'</b><span>'+price+'</span></div>'+
  (compare?'<div class="v5-horizon">'+horizon+'</div>':'')+
  '<div class="v5-comparison">'+stats+'</div>'+(info?'<div class="v5-follow">'+esc(info)+'</div>':'')+'</div>'+nav+
  '<button type="button" data-do="confirm" class="confirm resolve" title="Confirm '+action+' (Enter)">'+action+'</button></section>';
 const notice=parts(title,price,horizon,p.actor,compare&&'Pass',pass.hp+' HP',compare&&'Guard '+guard.hp+' HP',info);
 return {html,notice};
}

// Carry only the filter that led to a preview. There is no change to the
// legal moves, board taps, save, or Undo. A fresh aim starts with all tiles.
export function chosenFilter(button){
 const list=button.closest?.('.v5-tiles');
 const selected=list?.previousElementSibling?.querySelector('input[name=v5-tiles]:checked');
 if(!selected||selected.value==='all')return;
 const id=selected.value;
 const keys=[...list.children].filter(b=>Object.hasOwn(b.dataset,id)).map(b=>b.dataset.key);
 if(keys.includes(button.dataset.key))return {id,label:selected.dataset.label,keys};
}

export function browseTargets(legal,to,filter){
 return filter?.keys.includes(to)?legal.filter(key=>filter.keys.includes(key)):legal;
}

// The player replaces the battle state after any order, including Undo
// and hero selection. Keep only the costs for this immutable turn. Render
// the selection and suggested square afresh each time the list opens.
const destinations=new WeakMap();
export function movementChoices(rules,s,order,legal,selected,describe,docked=false,filter){
 if(!isV5()||!legal.length||(order!=='move'&&order!=='jump'))return '';
 let entry=destinations.get(s);
 if(entry?.rules!==rules||entry.order!==order){
  entry={rules,order,tiles:new Map()};
  destinations.set(s,entry);
 }
 const plans=legal.map(at=>{
  if(!entry.tiles.has(at))entry.tiles.set(at,planMove(rules,s,order,at,false));
  return entry.tiles.get(at);
 });
 if(plans.some(p=>!p))return '';
 const filters=[
  ['all','All',()=>true],
  ['clear','No loss',p=>p.pass.loss<=0&&!p.pass.lethal],
  ['strike',plans.find(p=>p.technique)?.technique||'Strike',p=>p.strike.length],
  ['dodge','Dodge',p=>p.dodge],
  ['action','Interact',p=>p.action]
 ];
 const active=filter?.keys.includes(selected)?filter.id:'all';
 const choices=filters.map(([key,text,accept])=>{
  const n=plans.filter(accept).length;
  if(!n||key!=='all'&&n===plans.length)return '';
  return '<label><input type="radio" name="v5-tiles" value="'+key+'" data-label="'+esc(text)+'"'+(key===active?' checked':'')+'>'+
   esc(text)+' <span>'+n+'</span></label>';
 }).filter(Boolean);
 const tabs=choices.length>1?'<div class="v5-filters" role="radiogroup" aria-label="Filter destinations">'+choices.join('')+'</div>':'';
 const legend=first(plans[0].actor)+'’s HP '+(plans.every(p=>p.handoff)?'after moving':'at round end if all pass');
 const list=plans.map(p=>{
  const {subject,objective,suggested,threats=[],extra}=describe(p.to);
  const danger=threatLine(threats);
  const loss=p.pass.loss;
  const change=outcome(p.pass)||(loss?delta(loss)+' HP':'No loss');
  const follow=parts(p.action,p.strike.length&&p.technique,p.dodge&&'Dodge',p.focus>0&&'+'+p.focus+' Focus');
  const summary=parts(change,follow,suggested&&'Suggested',objective&&'Objective');
  const name=parts('Preview '+p.to,subject,summary,danger,extra);
  const flags=filters.slice(1).filter(([,text,accept])=>accept(p)).map(([key])=>' data-'+key).join('');
  return '<button type="button" class="v3-square choice square" data-do="'+(docked?'tile':'preview')+'" data-key="'+esc(p.to)+'"'+flags+
   (danger||loss>0||p.pass.lethal?' data-threat':'')+(objective?' data-objective':'')+(suggested?' data-suggested':'')+
   ' aria-pressed="'+(p.to===selected)+'" aria-label="'+esc(name)+'" title="'+esc(name)+'"><b>'+esc(p.to)+'</b>'+
   '<span><strong>'+esc(subject)+'</strong><small>'+esc(summary)+'</small>'+
   (danger?'<span class="v5-risk">'+esc(danger)+'</span>':'')+'</span></button>';
 }).join('');
 return '<div class="v5-legend">'+esc(legend)+' · Choose to preview</div>'+tabs+
  '<div class="v3-squares v5-tiles '+(docked?'choices squares':'tile-list squares')+'">'+list+'</div>';
}
