import {reactionPreview} from '../v5/reactions.mjs';
import {movePreview,nextOrder,followUpButton} from '../v5/move-preview.mjs';
// All previews use the same transaction as play. Keep them outside the
// draw loop, especially when a full round of enemies is still to come.
import {esc,glyph,life,likeness,portrait} from './hud-art.mjs';
import {brocade,orderFrame} from '../shrine/battle-ornaments.mjs';
import {commandButton,endFrame,locket,purse,turnBanner} from '../v2/command-art.mjs';
import {currentAP} from '../v2/campaign-hud.mjs';
import {campaign3,isV4} from '../v3/routes.mjs';
import {targetControls} from '../v4/ui/orders.mjs';
import {commandRow} from '../v3/command/field.mjs';
import {hpForecast,impactBar} from '../v4/ui/impact.mjs';
import {matchup,matchupBar} from '../v4/ui/matchup.mjs';
import {artCopy,chanceLabel,targetState} from '../v3/command/weather.mjs';
import {supplies} from '../shrine/provisions.mjs';
import {fieldArt} from './plunder.mjs';
import {calls} from './gear.mjs';

export const find=(s,id)=>s.units.find(u=>u.id===id);
export const present=u=>u?.hp>0&&!u.safe;
export const hero=u=>u.side==='hero';
export const clock=s=>'Round '+s.round+(s.limit?' / '+s.limit:'');
export const endLabel=s=>s.timeline?'End turn':'End round';
export const parts=xs=>xs.filter(Boolean).join(' · ');
export const count=(n,key)=>n+' '+(n===1?key:key==='hero'?'heroes':key+'s');
export const isSummon=id=>calls.some(a=>a.id===id);
export const hasHide=u=>u?.id==='thorn'&&!u.hp&&!u.skinned&&!u.safe;
const change=(a,b)=>(b>a?'+':'−')+Math.abs(b-a)+' HP';

export function allowance(s,u){
 if(u.safe)return 'Safe';
 if(!u.hp)return 'Fallen';
 if(u.yielded)return 'Yielded';
 if(s.result)return 'Battle over';
 if(!hero(u))return s.intents.find(i=>i.actor===u.id)?.interrupted?'Interrupted':'';
 if(s.timeline)return u.ap+' / '+u.maxAP+' AP';
 return u.acted&&u.moved?'Done':u.acted?'Move left':u.moved?'Action left':'Ready';
}

export function cost(o,s,verbose=false){
 if(o.id==='hour')return parts([s.timeline?'0 AP':'Free',verbose?'0 Focus':'0 ◆',o.uses+' left']);
 if(fieldArt(o.id))return parts([s.timeline?o.ap+' AP':'Action',verbose?'0 Focus':'0 ◆']);
 if(o.group==='bag')return '×'+(s.bag[o.id]||0);
 const effort=o.ap!=null?o.ap+' AP':o.id==='jump'||o.id==='move'?'Move':
  o.id==='undo'||o.id==='end'||o.cost?'':'Action';
 return parts([effort,o.cost&&(o.cost+(verbose?' Focus':' ◆')),o.uses!=null&&o.uses+' left'])||'Free';
}

export function initiative(s){
 const lineup=s.timeline?s.timeline.map(id=>find(s,id)).filter(present):s.units.filter(hero);
 if(!lineup.length)return '';
 const turns=!!s.timeline;
 return '<ol class="ranks" aria-label="'+(turns?'Turn order this round':'Choose a hero')+'">'+lineup.map((u,i)=>{
  const active=u.id===s.active,select=!turns&&u.hp&&!(u.moved&&u.acted);
  const role=turns?(i<2?['Now','Next'][i]:i+1):u.name.split(' ')[0];
  const title=parts([turns&&role,u.name,u.at,u.hp+' HP',allowance(s,u)]);
  const pips='<span class="tokens" aria-hidden="true"><i '+(u.moved?'class="spent"':'')+'></i><i '+(u.acted?'class="spent"':'')+'></i></span>';
  return '<li><button data-do="'+(select?'select':'details')+'" data-key="'+esc(u.id)+'" title="'+esc(title)+'" aria-label="'+
   (select?'Choose ':'Inspect ')+esc(title)+'" class="'+u.side+(!turns&&!select?' spent':'')+'" '+
   (active?'aria-current="step"':'')+'>'+portrait(u)+life(u)+(turns?'':pips+(active?glyph('crown'):''))+'<small>'+esc(role)+'</small></button></li>';
 }).join('')+'</ol>';
}

export function surface(s,at,board,rules){
 const c=board.cell(at);
 if(!c)return '';
 if(s.ice?.[at])return 'Ice';
 if(s.steam?.[at])return 'Steam';
 if(s.fire?.[at])return 'Fire';
 if(s.broken?.includes(at))return 'Broken span';
 if(rules.wet(s,at))return 'Water';
 return c.name||c.kind;
}

export function forecast(s,rules){
 const q=rules.preview(s,'round');
 if(!q.ok)return [];
 return s.units.filter(u=>u.side!=='enemy'&&present(u)).map(u=>{
  const n=find(q.state,u.id);
  return {u,to:n,delta:n.safe?'Safe':!n.hp?'Falls':n.hp===u.hp?'Unhurt':change(u.hp,n.hp)};
 });
}

export function after(vm,rules,board){
 const {state:s,mode:id,target}=vm;
 const q=rules.preview(s,id,target||undefined);
 if(!q.ok)return {title:'Unavailable',detail:q.reason,invalid:true};
 const actor=find(s,s.active),next=q.state;
 const finish=next.result||next.round!==s.round||next.active!==s.active;
 const move=id==='move'||id==='jump',end=id==='end',guard=id==='guard';
 const first=q.events.find(e=>find(s,e.actor)?.side==='enemy'&&!['interrupt','loss','win'].includes(e.kind));
 const names=finish&&s.timeline?[first&&find(s,first.actor)?.name,!next.result&&find(next,next.active)?.name].filter(Boolean):[];
 const line=names.length?'Next · '+names.join(' → '):'';
 const budget=s.timeline?actor.ap+' AP left':count(s.units.filter(u=>hero(u)&&u.hp&&(!u.moved||!u.acted)).length,'hero')+' ready';
 let [title,...rest]=q.summary.split(' · ');
 let detail=rest.join(' · '),lethal=next.result==='loss',warning=false,projected=next;
 if(id==='hour'&&!next.result){
  const fighter=find(s,q.target);
  return {title:parts(['Turn the Hour',fighter.name+' '+q.tile+' → '+q.echo]),
   detail:q.cancelled?'Cancel attack · HP unchanged':'HP and actions unchanged',
   line:parts([s.timeline?'0 AP':'Free','0 Focus','Once per battle'])};
 }
 if(move){
  title=parts([id==='jump'?'Jump':'Move',target,surface(s,target,board,rules)]);
 }else if(end)title=parts([s.timeline?'End '+actor.name+'’s turn':'End round '+s.round,budget]);
 else if(guard)title='Guard · '+actor.name;
 if(next.result){
  detail=next.outcome||q.summary;
  title=next.result==='win'?'Victory in reach':'Defeat';
 }else if(move||guard||end){
  // A free move is only a prediction of danger. A handoff, on the other
  // hand, can resolve an enemy before the player gets control back.
  const resolves=end||s.timeline&&finish;
  if(!resolves)projected=rules.preview(next,'round').state;
  const tracked=resolves?s.units.filter(u=>present(u)&&u.side!=='enemy'):[actor];
  const changes=tracked.flatMap(u=>{
   const n=find(projected,u.id);
   if(n.safe)return [u.name+' safe'];
   if(n.hp===u.hp)return [];
   if(n.hp<u.hp)warning=true;
   if(!n.hp)lethal=true;
   return [u.name+(!n.hp?' falls':' '+change(u.hp,n.hp))];
  });
  if(s.reactions){
   const reply=reactionPreview(q.events,actor.id);
   if(reply)changes.push(reply);
   else if(guard)changes.push('Parry or dodge ready');
   else if(id==='move'&&q.events.some(e=>e.actor===actor.id&&e.path?.length===2))changes.push('Dodge ready vs ranged');
  }
  detail=(changes.join(' · ')||'Safe')+(resolves?'':' if all pass');
  if(projected.result==='loss'){detail='Defeat if all pass';lethal=true}
 }else{
  if(!detail&&target&&target!==actor.at)detail=target;
  const lost=s.units.filter(u=>u.side!=='enemy'&&u.hp>find(next,u.id).hp&&!find(next,u.id).safe);
  warning=!!lost.length;
  lethal=lost.some(u=>!find(next,u.id).hp);
  const missing=lost.filter(u=>!q.summary.includes(u.name)).map(u=>{
   const hp=find(next,u.id).hp;
   return u.name+(hp?' '+change(u.hp,hp):' falls');
  });
  detail=parts([detail,...missing]);
 }
 const pair=matchup(s,id,target,q.events,projected);
 return {title,detail,line,lethal,warning,...hpForecast(s,projected,id,target),...(pair?{pair}:{})};
}

export function choice(o,s,board){
 const summon=isSummon(o.id);
 const hint=artCopy(s,board,o),label=o.id==='end'?endLabel(s):o.label;
 const text=parts([label,cost(o,s,true),hint]);
 return '<button class="choice'+(summon?' summon':o.id==='hour'?' hour':'')+'" data-do="'+esc(o.id)+'" title="'+esc(text)+'" aria-label="'+
  esc(text)+'" aria-disabled="'+!o.enabled+'">'+glyph(o.id)+'<span><strong>'+esc(label)+'</strong><small>'+
  esc(cost(o,s))+'</small><span class="explain">'+esc(hint)+'</span></span></button>';
}

function palette(vm,items,u,board){
 const s=vm.state,bag=vm.mode==='bag';
 const list=items.filter(o=>o.group===(bag?'bag':'art')&&!fieldArt(o.id));
 // Keep the two clocks together in the first row on narrow screens.
 // Only the display order changes, never Auto's order of consideration.
 const crown=list.findIndex(o=>o.id==='veyrahour');
 if(crown>1)list.splice(1,0,...list.splice(crown,1));
 const tools=bag?[]:items.filter(o=>fieldArt(o.id));
 const title=bag?'Bag':'Arts';
 const help=bag?(s.bagUsed?'Used this round':u.id!=='mara'?'Use on Mara’s turn':'Once per round · '+(s.timeline?'0 AP':'Free')):
  parts([s.timeline&&u.ap+' AP','◆ '+u.focus+' / '+u.maxFocus+' Focus']);
 const empty=bag?supplies.map(o=>'<div>'+glyph(o.id)+esc(o.name)+' ×'+(s.bag[o.id]||0)+'</div>').join(''):'No Arts available.';
 return '<section class="palette" aria-label="'+title+'"><header><b>'+title+'</b><span>'+help+'</span>'+
  '<button data-do="cancel" aria-label="Close '+title+'">'+glyph('close')+'</button></header>'+
  (list.length?'<div class="choices" data-count="'+list.length+'">'+list.map(o=>choice(o,s,board)).join('')+'</div>':
   '<div class="stock">'+empty+'</div>')+
  (tools.length?'<div class="field-arts" role="group" aria-label="Spoils of battle">'+tools.map(o=>choice(o,s,board)).join('')+'</div>':'')+
  '</section>';
}

function toolbar(vm,items,u){
 const {state:s,mode}=vm;
 const third=campaign3();
 const arts=items.filter(o=>o.group==='art');
 const hour=arts.find(o=>o.id==='hour');
 const pick=items.find(o=>o.id===mode);
 const prices=arts.filter(o=>o.id!=='hour'||o.enabled).map(o=>o.ap);
 const lo=Math.min(...prices),hi=Math.max(...prices);
 const slots=s.timeline||third?['move','strike','arts','bag','guard']:['move','strike','arts','guard','bag'];
 const list=slots.map(id=>{
  const o=items.find(o=>o.id===id);
  const art=id==='arts',bag=id==='bag';
  const selected=art&&pick?.group==='art'||bag&&pick?.group==='bag';
  const price=bag?0:art?(selected?pick.ap:!prices.length?null:lo===hi?lo:lo+'–'+hi):o?.ap;
  const label=art?'Arts':bag?'Bag':o?.label||id;
  const ap=s.timeline&&price!=null?price+' AP':'';
  const ready=art&&hour?.enabled&&!selected;
  const hint=parts([label,s.timeline&&selected&&pick.label,ap,o?.reason||o?.description,ready&&'Turn the Hour ready']);
  const pressed=id===mode||!!selected,enabled=art||bag||o?.enabled;
  const mark=selected?pick.id:ready?'hour':id;
  if(s.timeline||third)return commandButton(id,esc(label),esc(hint),pressed,!!enabled,mark==='arts'||mark==='bag'?'':glyph(mark),ap,
   selected&&{label:pick.label,focus:pick.cost});
  return '<button data-do="'+id+'" aria-pressed="'+pressed+'" aria-disabled="'+!enabled+'" title="'+esc(hint)+'">'+
   (pressed?orderFrame:'')+(mark==='bag'?purse:glyph(mark))+'<span>'+esc(label)+'</span></button>';
 }).join('');
 if(third)return commandRow({u,picture:portrait(u),commands:list,round:!s.timeline});
 const subject=parts([u.name,u.at,u.hp+' HP',allowance(s,u),u.focus+' Focus']);
 const classic=!s.timeline;
 const name=classic&&u.id==='mara'?'Mara<span class="surname"> Venn</span>':esc(u.name);
 const heroInfo='<button class="actor cap" data-hero="'+u.id+'" data-do="details" data-key="'+u.id+'" title="'+esc(subject)+'" aria-label="Inspect '+esc(subject)+'">'+
  locket(u.id,classic&&u.id==='mara'?'/shrine/art/combat-mara.webp':esc(likeness(u)))+'<span class="meter"><strong>'+name+' <em>'+u.at+'</em></strong><b>'+glyph('health')+u.hp+' / '+u.max+'</b>'+life(u)+
  (classic?'<small class="remaining">'+allowance(s,u)+'</small>':currentAP(u))+'<span class="focus" aria-label="'+u.focus+' of '+u.maxFocus+' Focus">'+
  '◆'.repeat(u.focus)+'<i>'+'◇'.repeat(Math.max(0,u.maxFocus-u.focus))+'</i></span></span></button>';
 const end=classic?'<button class="end" data-do="end">'+glyph('end')+'<span>'+endLabel(s)+'</span></button>':'<button class="end" data-do="end" aria-keyshortcuts="End">'+endFrame+turnBanner+'<span>'+endLabel(s)+'</span></button>';
 return '<div class="stack '+(classic?'classic':'gilded')+'">'+brocade+heroInfo+'<div class="tray">'+list+'</div>'+end+'</div>';
}

export function orders(vm,board,rules){
 const {state:s,mode}=vm;
 if(s.result)return {html:'<div class="stack result"><button class="resolve" data-do="conclusion">View result</button></div>',notice:s.result==='win'?'Victory':'Defeat'};
 const u=find(s,s.active),items=rules.options(s),selected=items.find(o=>o.id===mode);
 let panel,notice;
 const plan=vm.pending&&movePreview(rules,s,mode,vm.target,()=>({ground:surface(s,vm.target,board,rules)}),vm.moveFilter);
 if(plan){
  panel=plan.html;notice=plan.notice;
 }else if(vm.pending){
  const q=after(vm,rules,board);
  const state=targetState(s,board,vm.target,rules.wet,q.title+' '+q.detail);
  if(state)q.title+=' · '+state;
  const action=q.lethal?'Proceed':mode==='end'?endLabel(s):'Confirm';
  notice=parts([q.title,q.detail,q.line]);
  const duel=q.pair&&selected&&matchupBar(q.pair,{choice:selected,picture:portrait,glyph,
   detail:parts([q.title,q.detail]),line:q.line,format:chanceLabel});
  panel='<div class="aim'+(q.lethal?' fatal':q.warning?' warning':'')+'">'+
   '<button data-do="cancel" aria-label="Cancel order">'+glyph('close')+'</button>'+
   (duel||'<div><strong>'+esc(q.title)+'</strong> '+chanceLabel(esc(q.detail))+impactBar(q)+(q.line?'<small>'+esc(q.line)+'</small>':'')+'</div>')+
   (isV4()&&vm.target?targetControls(rules.targets(s,mode),vm.target):'')+
   '<button class="resolve" data-do="confirm" '+(q.invalid?'disabled':'')+'>'+action+'</button></div>';
 }else if(mode==='hour'){
  notice='Turn the Hour · Choose a marked fighter';
  panel='<div class="advice winding"><button data-do="list" title="List fighters and return squares">'+glyph('hour')+
   'Targets</button><span>'+notice+'</span><button data-do="cancel" aria-label="Cancel order">'+glyph('close')+'</button></div>';
 }else if(fieldArt(mode)){
  const message=mode==='skin'?'Choose the hide at '+find(s,'thorn').at:
    mode==='steal'?'Choose a marked foe to see what you can take':'Choose the marked shield to break it';
  notice=parts([selected.label,message]);
  panel='<div class="advice"><button data-do="list">'+glyph(mode)+'Targets</button><span>'+esc(notice)+
   '</span><button data-do="cancel" aria-label="Cancel order">'+glyph('close')+'</button></div>';
 }else if(mode==='arts'||mode==='bag'){
  panel=palette(vm,items,u,board);
  notice=mode==='arts'?'Choose an Art':'Choose a supply';
 }else{
  const label=selected?.group==='art'||selected?.group==='bag'?selected.label:'';
  const reply=!vm.message&&(!mode||mode==='strike')&&nextOrder(rules,s,items);
  const message=vm.message||reply?.text||rules.hint(s);
  notice=parts([label,message]);
  const actions=items.filter(o=>o.group==='context'&&o.enabled);
  const hour=items.find(o=>o.id==='hour'&&o.enabled);
  if(hour&&!label&&actions.every(o=>o.id==='undo'))actions.push(hour);
  const extra=actions.map(o=>'<button data-do="'+o.id+'" title="'+esc(o.description)+'">'+glyph(o.id)+
    esc(o.id==='undo'?'Undo':o.label)+(o.ap?' · '+o.ap+' AP':'')+'</button>').join('');
  const shortcut=followUpButton(reply);
  panel='<div class="advice'+(shortcut?' v5-next':'')+'">'+extra+'<span>'+esc(notice)+'</span>'+shortcut+
    (label?'<button data-do="cancel" aria-label="Cancel order">'+glyph('close')+'</button>':'')+'</div>';
 }
 return {html:panel+toolbar(vm,items,u),notice:parts([u.name,allowance(s,u),notice])};
}
