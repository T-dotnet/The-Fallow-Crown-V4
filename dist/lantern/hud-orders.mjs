import {guardTip,reactionPreview} from '../v5/reactions.mjs';
import {movePreview,movementChoices,nextOrder,followUpButton,roundPreview} from '../v5/move-preview.mjs';
import {isV5} from '../v5/film/edition.mjs';
import {brocade,divider,orderFrame,gildedSun,pennant} from '../shrine/battle-ornaments.mjs';
import {commandButton,endFrame,locket,purse,turnBanner} from '../v2/command-art.mjs';
import {currentAP} from '../v2/campaign-hud.mjs';
import {campaign3,isV4} from '../v3/routes.mjs';
import {previewAction,targetControls} from '../v4/ui/orders.mjs';
import {hpForecast,impactBar} from '../v4/ui/impact.mjs';
import {matchup,matchupBar} from '../v4/ui/matchup.mjs';
import {header,commandRow,squareChoice,threatLine} from '../v3/command/field.mjs';
import {artCopy,chanceLabel,condition,skyReport,targetState} from '../v3/command/weather.mjs';
import {opposite} from './gems-core.mjs';
import {colours,names,byId} from './story.mjs';
import {callFor} from './honours.mjs';
import {heroicSet} from '../v3/heroic/rewards.mjs';
import {unit,standing} from './roster.mjs';
import {glyph,portrait,likeness} from './hud-signs.mjs';

export const esc=value=>String(value??'').replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
export const parts=(...xs)=>xs.filter(Boolean).join(' · ');
const named=text=>' title="'+esc(text)+'" aria-label="'+esc(text)+'"';
export const life=u=>'<i class="life '+u.side+'" style="--hp:'+100*u.hp/u.max+'%"></i>';
export const price=(o,short=false)=>parts(o.cost!=null&&o.cost+' AP',o.focus&&o.focus+(short?' ◆':' Focus'));
const describe=u=>parts(u.name,u.at,u.hp+' / '+u.max+' HP',u.side==='hero'&&u.ap+' AP',u.guard&&'Guarded',u.ward&&'Warded',u.light&&'Lantern');
const who=u=>'<button class="actor cap" data-do="details" data-key="'+u.id+'" data-hero="'+u.id+'"'+named('Inspect '+parts(describe(u),u.focus+' Focus'))+'>';
const stock=u=>u.ap+' / '+u.maxAP+' AP';
const cancel=label=>'<button data-do="cancel" aria-label="'+label+'">'+glyph('close')+'</button>';

// Unmarked saves, including older V1 deployments, follow the original
// initiative queue. Reading a portrait never advances that queue.
export function heroAction(s,rules,u){
 if(!u||s.result)return '';
 if(u.swallowed)return 'details';
 return s.turnOrder==='party'&&u.side==='hero'&&u.id!==s.active&&u.hp&&
  rules.targets(s,'select').includes(u.at)?'select':'details';
}
function company(s,rules){
 const heroes=s.units.filter(u=>u.side==='hero').map((u,i)=>{
  const action=heroAction(s,rules,u),active=u.id===s.active,spent=!u.hp||!u.ap;
  const role=u.swallowed?'Swallowed until round '+u.swallowed.until:!u.hp?'Fallen':spent?'Turn finished':active?'In command':'Ready';
  const title=parts((action==='select'?'Choose ':'Inspect ')+describe(u),role,s.undo&&action==='select'&&'Closes Undo');
  const pips=Array.from({length:u.maxAP},(_,j)=>'<i'+(u.hp&&j<u.ap?'':' class="spent"')+'></i>').join('');
  return '<li><button data-do="'+action+'" data-key="'+u.id+'" class="hero'+(spent?' spent':'')+'"'+named(title)+
   ' aria-keyshortcuts="'+(i+1)+'"'+(active?' aria-current="step"':'')+'>'+portrait(u)+life(u)+
   '<span class="tokens" aria-hidden="true">'+pips+'</span>'+(active?glyph('crown'):'')+'</button></li>';
 }).join('');
 const enemies=s.timeline.map(id=>unit(s,id)).filter(u=>u?.side==='enemy'&&u.hp>0);
 const foes=enemies.map(u=>'<li><button data-do="details" data-key="'+u.id+'" class="enemy"'+
  named('Inspect '+parts(describe(u),s.intents.find(a=>a.actor===u.id)?.name))+'>'+portrait(u)+life(u)+'</button></li>').join('');
 return '<div class="classic-watch"><ol class="ranks" aria-label="Choose a ready hero">'+heroes+'</ol>'+
  (foes?divider+'<ol class="ranks foes'+(enemies.length>3?' extended':'')+'" aria-label="Enemy phase">'+foes+'</ol>':'')+'</div>';
}
function ranks(s,rules){
 if(s.turnOrder==='party')return company(s,rules);
 const queue=s.timeline.map(id=>unit(s,id)).filter(u=>u?.hp>0);
 const buttons=queue.map((u,i)=>{
  const label=i<2?['Now','Next'][i]:i+1;
  const tip=parts(label,describe(u),s.intents.find(a=>a.actor===u.id)?.name);
  return '<li><button data-do="details" data-key="'+u.id+'" class="'+u.side+'"'+named('Inspect '+tip)+
   (i?'':' aria-current="step"')+'>'+portrait(u)+life(u)+'<small>'+label+'</small></button></li>';
 }).join('');
 return '<ol class="ranks'+(queue.length>6?' extended':'')+'" aria-label="Turn order">'+buttons+'</ol>';
}
export function heading({s,ui,rules,modern,board,pane}){
 const chapter=board.chapter??byId(s.id),boss=s.heroic&&heroicSet(s.id);
 const weak=opposite[boss?.element||chapter.element];
 const title=boss?'Heroic · '+(boss.short||boss.title.split(',')[0]):chapter.title;
 if(campaign3())return header({s,board,standalone:!!board.dungeon,wet:rules.wet,forecastOpen:pane==='weather',target:!pane&&!ui.busy&&!ui.auto&&ui.target,
  act:chapter.act===4?'IV':'V',title,objective:rules.objective(s),
  level:'Weak to '+names[weak],weak:colours[weak],threats:!!ui.threats,picture:portrait,choose:u=>heroAction(s,rules,u)});
 const clock='Round '+s.round+(s.limit?' / '+s.limit:'');
 const links=modern?'<nav aria-label="Campaign">'+[['village','home','Village'],['jobs','jobs','Jobs'],['atlas','quill','Map']]
  .map(([id,mark,label])=>'<button data-do="'+id+'">'+glyph(mark)+label+'</button>').join('')+'</nav>':'';
 return '<div class="chapter"><button class="atlas-mark" data-do="atlas"'+named('Open Act '+(chapter.act===4?'IV':'V')+' map')+'>'+pennant+'</button>'+
  '<div><h1>'+esc(chapter.title)+'</h1><p>'+esc(rules.objective(s))+'</p>'+links+'</div></div>'+ranks(s,rules)+
  '<div class="round"><button data-do="forecast" aria-pressed="'+!!ui.threats+'"'+named(parts(clock,'Enemies weak to '+names[weak],'Toggle threats'))+'>'+
  (modern?'':gildedSun)+'<strong>'+clock+'</strong><small style="color:'+colours[weak]+'">Weak to '+names[weak]+'</small></button>'+
  '<button data-do="menu"'+named('Battle menu')+'>'+glyph('menu')+'</button></div>';
}

function actor(u,modern){
 if(u.side!=='hero')return '<button class="actor cap" data-do="details" data-key="'+u.id+'"'+named('Inspect '+describe(u))+'>'+portrait(u)+
  '<span class="meter"><strong>Enemy</strong><b>'+u.hp+' HP</b>'+life(u)+'</span></button>';
 const classic=!modern;
 const name=esc(u.name.split(' ')[0])+(classic&&u.id==='mara'?'<span class="surname"> Venn</span>':'');
 return who(u)+locket(u.id,classic&&u.id==='mara'?'/shrine/art/combat-mara.webp':likeness(u.id))+
  '<span class="meter"><strong>'+name+' <em>'+u.at+'</em></strong><b>'+glyph('health')+u.hp+' / '+u.max+'</b>'+life(u)+
  (classic?'<small class="remaining">'+stock(u)+'</small>':currentAP(u))+
  '<span class="focus" aria-label="'+u.focus+' of '+u.maxFocus+' Focus">'+'◆'.repeat(u.focus)+'<i>'+
  '◇'.repeat(Math.max(0,u.maxFocus-u.focus))+'</i></span></span></button>';
}
export function rail({s,u,ui,modern,arts,items,current,pane}){
 const slots=modern?['move','strike','arts','bag','guard']:['move','strike','arts','guard','bag'];
 const fees=arts.map(o=>o.cost).filter(Number.isFinite),lo=Math.min(...fees),hi=Math.max(...fees);
 const list=slots.map(id=>{
  const book=id==='arts',bag=id==='bag';
  const selected=book&&current?.group==='art'||bag&&current?.id==='tonic';
  const o=selected?current:items.find(o=>o.id===(bag?'tonic':id));
  const cost=book&&!selected?(fees.length?lo===hi?lo:lo+'–'+hi:null):o?.cost;
  const ap=cost!=null?cost+' AP':'';
  const pressed=pane&&pane!=='list'?pane===id:id===ui.mode||!!selected;
  const enabled=book||bag||!!o?.enabled;
  const label=book?'Arts':bag?'Bag':o?.label||id;
  const title=parts(label,(book||bag)&&o?.label,ap,o?.focus&&o.focus+' Focus',o?.reason||o?.description);
  const seal=selected?glyph(o.id):book||bag?'':glyph(id);
  if(modern)return commandButton(id,esc(label),esc(title),pressed,enabled,seal,ap,selected&&{label:o.label,focus:o.focus});
  return '<button data-do="'+id+'" aria-pressed="'+pressed+'" aria-disabled="'+!enabled+'"'+named(title)+'>'+
   (pressed?orderFrame:'')+(seal||(bag?purse:glyph('arts')))+'<span>'+esc(label)+'</span></button>';
 }).join('');
 const end=items.find(o=>o.id==='end');
 if(campaign3())return commandRow({u,picture:portrait(u),commands:list,round:s.turnOrder==='party',canEnd:!!end?.enabled});
 return '<div class="stack '+(modern?'gilded':'classic')+'">'+brocade+actor(u,modern)+'<div class="tray">'+list+'</div>'+
  '<button class="end" data-do="end" aria-disabled="'+!end?.enabled+'" aria-keyshortcuts="End">'+
  (modern?endFrame+turnBanner:glyph('end'))+'<span>'+(s.turnOrder==='party'?'End round':'End turn')+'</span></button></div>';
}

export const help={
 vesna:'Hit all foes. Heal allies and ward Mara.',harvest:'7 to foes or 5 per exposed part.',
 deluge:'Heal and protect the company.',veyrahour:'Stop pending enemy attacks.',
 ember:'Ignite a cross of tiles.',pin:'Interrupt a soldier’s attack.',frost:'Cool burning ground.',
 mend:'Heal nearby allies.',tonic:'Restore health.',summon:'11 fire to all foes. Revive one.',
 bastion:'Shield each hero for one hit.',harbour:'Heal all 15 HP. Douse fire.',river:'16 to all foes. Silence troops.',
 kamen:'12 earth · Ward allies',iney:'10 ice · Heal allies 10 HP',volnya:'15 storm · Allies +2 Focus',
 hunger:'18 fire · Heal up to 24 HP · +1 AP'
};
// The full description remains on the accessible label and the fighter's
// sheet. Short trays keep range or effect, price and remaining uses together.
const brief={
 rally:'Heal a cross · 8 HP',sunburst:'Burst · 6 / 4 nearby',lunge:'Step and hit for 10',
 tempest:'All foes · 6 or 10 wet',sanctuary:'12 HP and ward',writ:'All allies · +6 HP',
 reedshot:'8 or 12 if wounded',pyre:'Burn · 7 / 4 nearby',whiteout:'Freeze a cross',
 poultice:'12 HP and light',sunpike:'14 at exactly 3 tiles',ransom:'Hit for 7 · Heal 5',
 masonward:'Ward and light',nightreel:'2-tile ring and ward',polestar:'12 / 6 nearby',
 bash:'Interrupt a soldier',ember:'Ignite a cross',frost:'Freeze a cross',
 storm:'Chains through water',lantern:'+1 spell range',jump:'Leap 2 tiles'
};
function palette(title,summary,body,extra=''){
 return '<section class="palette" aria-label="'+esc(title)+'"><header><b>'+esc(title)+'</b><span>'+esc(summary)+'</span>'+extra+
  cancel('Close '+esc(title))+'</header>'+body+'</section>';
}
function book({s,u,arts,items,pane,board}){
 const bag=pane==='bag',list=bag?items.filter(o=>o.id==='tonic'):arts;
 const summary=parts(u.ap+' AP',bag?s.supplies+' left':u.focus+' / '+u.maxFocus+' Focus',list.length>4&&list.length+' orders');
 const choices=list.map(o=>{
  const call=callFor(o.id);
  const hint=artCopy(s,board,o,o.reason||o.description||call?.effect||help[o.id]);
  const short=call?help[o.id]:u.loadout&&brief[o.id];
  const detail=short&&!o.reason?'<span class="short">'+esc(artCopy(s,board,o,short))+'</span><span class="full">'+esc(hint)+'</span>':esc(hint);
  const left=o.uses!=null?'<b class="uses"> · '+o.uses+' left</b>':'';
  return '<button data-do="'+o.id+'" class="choice'+(call?' summon':'')+'" aria-disabled="'+!o.enabled+'"'+
   named(parts(o.label,price(o),hint))+'>'+glyph(o.id)+'<span><strong>'+esc(o.label)+'</strong><small>'+esc(price(o,true))+left+'</small>'+
   '<span class="explain">'+detail+'</span></span></button>';
 }).join('');
 return palette(bag?'Bag':'Arts',summary,'<div class="choices" data-count="'+list.length+'">'+(choices||'<p>No orders available.</p>')+'</div>');
}
// Movement forecasts already account for sealed sluices, rain, armour
// and whether a spirit would switch targets after this particular move.
const moving=id=>id==='move'||id==='jump';
const groundAt=(s,board,tile)=>s.ice?.[tile]?'Ice':s.fire?.[tile]?'Fire':s.steam?.[tile]?'Steam':board.cell(tile)?.name;
const hazards=lines=>lines.filter(line=>line==='Burn'||line==='Thaws next round'||/\bspirit −\d+ HP/.test(line));
// Once a hero has moved, Tiles still needs to offer a way to act. As in
// the early chapters, reuse the available orders and their usual handlers.
// Put the objective first, so a gate or rescue is easy to find after a move.
function availableOrders({s,u,items,current},grid){
 const list=items.filter(o=>o.enabled).sort((a,b)=>Number(b.id==='use')-Number(a.id==='use'));
 const choices=list.map(o=>{
  const cost=o.id==='undo'?'Back to '+s.undo.at:o.id==='end'?
   (s.turnOrder==='party'?'All unused AP':'Pass'):price(o,true);
  const title=parts(o.label,o.id==='undo'||o.id==='end'?cost:price(o),o.description);
  return '<button type="button" data-do="'+o.id+'" class="choice" aria-disabled="false"'+named(title)+'>'+
   glyph(o.id)+'<span><strong>'+esc(o.label)+'</strong><small>'+esc(cost)+'</small></span></button>';
 }).join('');
 const summary=parts(current?.reason,u.ap+' AP');
 return palette('Orders',summary,'<div class="choices v5-orders" data-count="'+list.length+'">'+choices+'</div>',grid);
}
function squares(ctx){
 const {s,ui,board,current,targets,rules}=ctx;
 const grid='<button data-do="grid" aria-pressed="'+!!ui.grid+'">Grid</button>';
 if(isV5()&&!targets.length)return availableOrders(ctx,grid);
 const third=campaign3(),sites=third?rules.stations(s):[];
 const threatsAt=tile=>{
  const threats=s.intents.filter(i=>!i.interrupted&&i.tiles?.includes(tile)).map(i=>i.name);
  if(third&&moving(current?.id)&&(s.fire?.[tile]||s.frozen?.includes(tile)||s.spirits?.length)){
   threats.push(...hazards(rules.preview(s,current.id,tile).text.split(' · ')));
  }
  return threats;
 };
 const summary=parts(current?.label,targets.length+' available');
 const choices=movementChoices(rules,s,current?.id,targets,ui.target,tile=>({
  subject:groundAt(s,board,tile),objective:sites.includes(tile),threats:threatsAt(tile)
 }),true,ui.moveFilter);
 if(choices)return palette('Tiles',summary,choices,grid);
 const list=targets.map(tile=>{
  const fighter=current?.id==='skin'?s.units.find(u=>u.at===tile&&u.skinned===false&&!u.hp):standing(s,tile);
  const threats=threatsAt(tile);
  if(third){
   const ground=groundAt(s,board,tile);
   return squareChoice({at:tile,subject:fighter?.name||ground,hp:fighter?.hp,
    condition:condition(s,board,fighter,rules.wet),objective:sites.includes(tile),threats,selected:ui.target===tile});
  }
  const danger=threats.join(', ');
  const detail=fighter?parts(fighter.name,fighter.hp+' HP',condition(s,board,fighter,rules.wet)):board.cell(tile)?.name;
  return '<button class="choice square" data-do="tile" data-key="'+tile+'" aria-pressed="'+(ui.target===tile)+'"><b>'+tile+'</b>'+
   '<span><strong>'+esc(detail)+'</strong>'+(danger?'<small>'+esc(danger)+'</small>':'')+'</span></button>';
 }).join('');
 return palette('Tiles',summary,'<div class="choices squares'+(third?' v3-squares':'')+'">'+
  (list||'<p>No available tiles.</p>')+'</div>',grid);
}

const noTile=id=>['guard','end','undo'].includes(id);

// End and Guard have no target. At confirmation, show the same intervening
// attacks and next hero that combat will resolve. apply works on a copy.
// Never run this on hover or in an idle frame.
function passCard({s,u,rules},id){
 if(id==='end'&&s.turnOrder==='party')return roundPreview(rules,s);
 const result=(rules.project||rules.apply)(s,id);
 if(!result.ok)return '';
 const {state:after,events}=result,guard=id==='guard';
 const title=guard?parts('Guard',u.ap+' AP'):parts('End '+u.name.split(' ')[0]+'’s turn',u.ap+' AP left');
 const changes=[],attackers=new Set();
 let lethal=after.result==='loss',warning=false;
 for(const a of s.units){
  if(!a.hp||a.side!=='hero')continue;
  const left=unit(after,a.id)?.hp??0,n=left-a.hp;
  if(!n)continue;
  if(!left)lethal=true;
  if(n<0)warning=true;
  changes.push(a.name.split(' ')[0]+(!left?' falls':n<0?' −'+(-n)+' HP':' +'+n+' HP'));
 }
 for(const e of events){
  if(['win','loss','interrupt','mend'].includes(e.kind))continue;
  if(unit(s,e.actor)?.side==='enemy')attackers.add(e.actor);
 }
 const [first]=attackers;
 const foes=attackers.size>1?attackers.size+' enemies':first&&unit(s,first).name;
 const next=after.result?'':unit(after,after.active)?.name.split(' ')[0];
 const handoff=next&&'Next · '+[foes,next].filter(Boolean).join(' → ');
 const delta=unit(after,u.id)?.focus-u.focus;
 const gain=guard&&delta>0?'+'+delta+' Focus':'';
 const spirit=events.filter(e=>e.kind==='spiritStrike').map(e=>e.text).join(' · ');
 const reaction=s.reactions&&(reactionPreview(events,u.id)||(guard?'Parry or dodge ready':''));
 const detail=parts(after.result==='loss'?'Defeat':after.result==='win'?'Victory':'',gain,
  changes.join(' · ')||(!after.result&&!reaction&&'HP unchanged'),reaction,spirit);
 const action=guard?'Guard':'End turn';
 const explanation=guard&&s.reactions?guardTip:guard?'Brace against wind and reduce damage'+(u.loadout?' · Counter adjacent melee attacks':''):'Unspent AP expire';
 return '<section class="aim'+(lethal?' lethal':warning?' warning':'')+'">'+cancel('Cancel '+action)+
  '<span><strong>'+esc(title)+'</strong>'+esc(detail)+impactBar({...hpForecast(s,after,id),detail})+
  (handoff?'<small>'+esc(handoff)+'</small>':'')+'</span>'+
  '<button data-do="confirm" class="resolve"'+named(parts('Confirm '+title,explanation,detail))+'>'+action+(lethal?' anyway':'')+'</button></section>';
}
export function pending({current,targets,ui,u,message}){
 if(message||!current?.enabled)return;
 const id=current.id;
 if(noTile(id))return {id};
 if(ui.target&&!targets.includes(ui.target))return;
 if(id==='tonic'&&!ui.target&&targets.includes(u.at))return {id,target:u.at};
 if(!ui.target)return;
 return {id,target:ui.target};
}
export function panel(ctx){
 const {s,u,ui,rules,current,targets,items,pane,message}=ctx;
 if(pane==='weather')return palette('Weather','Round '+s.round,skyReport(s,ctx.board,rules,true));
 if(pane==='list')return squares(ctx);
 if(pane)return book(ctx);
 if(message)return '<div class="advice"><span>'+esc(message)+'</span><button data-do="cancel">Back</button></div>';
 const ready=pending(ctx);
 if(ready){
  const {id,target}=ready;
  const third=campaign3();
  const plan=movePreview(rules,s,id,target,()=>({ground:groundAt(s,ctx.board,target),
   hazard:hazards(rules.preview(s,id,target).text.split(' · ')).join(' · ')}),ui.moveFilter);
  if(plan)return plan.html;
  if(third&&(s.turnOrder!=='party'||isV5())&&(id==='guard'||id==='end')){
   const card=passCard(ctx,id);
   if(card)return card;
  }
  const preview=rules.preview(s,id,target);
  const name=parts(current.label,target,targetState(s,ctx.board,target,rules.wet,preview?.text||''),price(current));
  // Prices and tile names are already in the heading on aimed orders.
  const lines=(preview?.text||current.description||'').split(' · ').filter(x=>x!==target&&x!==current.label&&x!==current.cost+' AP');
  const risk=target&&s.intents.find(i=>!i.interrupted&&i.tiles?.includes(target));
  const warning=third?moving(id)&&(risk||hazards(lines).length):id==='move'&&risk;
  const detail=third&&warning?parts('Threat',threatLine(lines)):lines.join(' · ');
  const type=preview?.damage&&preview.element,foe=type&&standing(s,target);
  const note=type&&names[type]&&(foe?.affinity===type?'Resists ':foe?.affinity===opposite[type]?'Weak to ':'')+names[type];
  // Only resolve a cast on a copy if the forecast omits hit records. Never
  // advance the turn to infer who was hit by a spell.
  let pair;
  if(isV4()&&target&&!moving(id)&&(id==='strike'||current.group==='art'||id==='tonic')){
   const event=preview?.hits?{actor:s.active,order:id,hits:preview.hits}:rules.forecastCast(s,current,target);
   pair=matchup(s,id,target,[event]);
  }
  const outcome=pair?matchupBar(pair,{choice:current,picture:portrait,glyph,format:chanceLabel,ap:current.cost,focus:current.focus,
    detail:parts(detail,note,targetState(s,ctx.board,target,rules.wet,preview?.text||''))}):
   '<span><strong>'+esc(name)+'</strong>'+chanceLabel(esc(detail))+
   (note?' <b style="color:'+colours[type]+'">· '+note+'</b>':'')+'</span>';
  const severity=pair?.actorHP===0?' lethal':warning||pair&&pair.actorHP<u.hp?' warning':'';
  return '<section class="aim'+severity+'">'+cancel('Cancel '+esc(current.label))+outcome+
   (isV4()?targetControls(targets,target):'')+
   '<button data-do="confirm" class="resolve"'+named('Confirm '+name)+'>Confirm</button></section>';
 }
 const free=items.filter(o=>o.enabled&&(o.id==='undo'||o.id==='use')).map(o=>
  '<button data-do="'+o.id+'"'+named(parts(o.label,price(o)))+'>'+glyph(o.id)+esc(o.label)+(o.cost?' · '+o.cost+' AP':'')+'</button>').join('');
 if(current&&current.id!=='move'){
  const line=parts(current.label,price(current,true));
  const quick=isV4()&&targets.length===1&&previewAction({state:s,mode:current.id},'',()=>targets,current);
  return '<div class="aim">'+cancel('Cancel targeting')+'<span><strong>'+esc(line)+'</strong>'+
   esc(current.reason||ui.hint||'Choose a highlighted tile.')+'</span>'+
   (quick||'<button class="resolve" data-do="list">Tiles · '+targets.length+'</button>')+'</div>';
 }
 const next=!ui.hint&&nextOrder(rules,s,items);
 const hint=ui.hint||next?.text||rules.hint(s);
 const preview=followUpButton(next);
 return '<div class="advice'+(preview?' v5-next':'')+'">'+free+'<span>'+esc(hint)+'</span>'+preview+'</div>';
}
