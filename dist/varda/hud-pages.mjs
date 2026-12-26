import {isV5} from '../v5/film/edition.mjs';
import {reactionHelp} from '../v5/reactions.mjs';
import {movementChoices,movementGuide} from '../v5/move-preview.mjs';
// Page renderers are pure. Looking at another combatant, their kit or a
// projected round never selects a hero, spends AP or replaces an undo.
import {resultSheet,winnings} from '../shrine/battle-result.mjs';
import {esc,frieze,glyph,life,portrait} from './hud-art.mjs';
import {allowance,choice,clock,cost,find,forecast,hasHide,hero,isSummon,parts,present,surface} from './hud-orders.mjs';
import {condition,skyReport} from '../v3/command/weather.mjs';
import {campaign3} from '../v3/routes.mjs';
import {blurRow} from '../v3/lens/controls.mjs';
import {squareChoice} from '../v3/command/field.mjs';
import {job,jobs,item,allGear,skill,candidates,rank,calls} from './gear.mjs';
import {labels} from './workshop.mjs';
import {fieldArt,spoils} from './plunder.mjs';
import {battleBrief} from './story.mjs';
import {lanternRoute} from '../shrine/later-chapters.mjs';

const row=(id,text,mark=id,detail='',key='')=>'<button class="row" data-do="'+id+'"'+(key?' data-key="'+esc(key)+'"':'')+'>'+
 glyph(mark)+'<span>'+esc(text)+'</span><b>'+esc(detail)+'</b></button>';
const link=(url,text,mark='right')=>'<a class="row" href="'+esc(url)+'">'+glyph(mark)+'<span>'+esc(text)+'</span>'+glyph('right')+'</a>';
const line=(label,value)=>value==null||value===''?'':'<div><dt>'+esc(label)+'</dt><dd>'+esc(value)+'</dd></div>';
const section=(title,rows)=>rows?'<section><h3>'+esc(title)+'</h3><dl>'+rows+'</dl></section>':'';
const points=(s,key)=>s.bag?.[key]||0;
const locate=u=>'<button class="resolve" data-do="locate" data-key="'+u.id+'">'+glyph('targets')+'Find '+esc(u.name)+'</button>';
const allied=u=>u.side!=='enemy';
const seats=(s,u)=>s.units.map(v=>'<button data-do="details" data-key="'+v.id+'" title="'+esc(v.name)+'" aria-label="Inspect '+
 esc(v.name)+'" aria-pressed="'+(v===u)+'">'+portrait(v)+life(v)+'</button>').join('');

// A declared aim stays fixed even when the carrier moves. A device is
// often well outside the threatened squares (mirrors, valves and winches).
export function tactic(s,i,board){
 if(s.tactics!==2||s.result||!i?.special||i.interrupted||i.order==='advance')return;
 const actor=find(s,i.actor);
 if(!present(actor)||actor.yielded)return;
 const chase=i.order==='chase',carrier=chase&&find(s,s.carrier);
 const at=carrier?.at||i.device;
 const relay=present(carrier)&&s.units.some(u=>u!==carrier&&hero(u)&&present(u));
 const turned=at&&s.bells.includes(at)&&(i.order==='westpike'||i.order==='eastbow');
 const name=chase?'Packet':i.order==='cinders'?'Nearest sheet':at&&board.cell(at)?.name;
 const device=at&&parts([name,at,turned&&'Turned']);
 const square=at||i.to;
 const counter={
  firewheel:'Freeze '+i.to,blackwrit:'Guard on '+square,vial:'Seal or freeze '+square,
  sluiceram:at?'Turn '+at+' or guard':'Guard',rush:'Leave the lane',sunshaft:at?'Turn '+at+' or take cover':'Take cover',
  cinders:'Raise any sheet',chase:relay?'Pass the packet':'Leave the trail',
  harpoon:'Guard or take cover',scatter:'Steal from '+actor.at+' or take cover'
 }[i.order]||(turned?'Guard or move':at?'Turn '+at:'Leave the marked tiles');
 const title=parts([i.label+' → '+i.to,i.power+' base damage']);
 return {i,at,title,device,counter,tip:parts([title,device,i.description])};
}

// Only attribute the hits from this strike. Fire, tide and later enemies
// are already included in the separate full-round forecast.
function projection(s,i,end){
 if(!end?.ok)return '';
 const index=end.events.findIndex(e=>e.actor===i.actor&&e.order===i.order&&e.kind===i.kind);
 if(index<0)return '';
 const hits=end.events[index].hits.map(h=>{
  const impact=h.reaction==='Parry'?'parries':h.dodged?'dodges':h.warded?'warded':h.damage?'−'+h.damage+' HP':h.guarded?'guards':'unhurt';
  let detail=impact+(h.focus?', '+(h.focus>0?'+':'−')+Math.abs(h.focus)+' Focus':'');
  for(let n=index+1;end.events[n]?.forced;n++){
   const e=end.events[n];
   if(e.actor===h.id&&e.kind==='move')detail+=' → '+e.to;
  }
  return find(s,h.id).name+' '+detail+(h.dead?' (falls)':'');
 });
 return '<p class="risk">If all pass · '+esc(parts(hits)||'No one hit')+'</p>';
}

function threat(i,s,order,end){
 if(i.interrupted)return '<p>Interrupted for this round.</p>';
 const inReach=s.units.filter(u=>present(u)&&allied(u)&&i.tiles.includes(u.at)).map(u=>u.name);
 const warning=order?'<p class="risk">'+glyph('enemy')+' <strong>'+esc(order.title)+'</strong></p>'+
  '<p class="held"><span>'+(order.device?'<b>'+esc(order.device)+'</b><br>':'')+esc(i.description)+'</span></p>':
  '<p><b>'+esc(parts([i.label,i.power&&i.power+' base damage']))+'</b><br>'+esc(i.description)+'</p>';
 return warning+((order&&projection(s,i,end))||(inReach.length?'<p class="risk">In reach · '+esc(inReach.join(', '))+'</p>':''))+
  '<div class="range">'+i.tiles.map(id=>'<span>'+esc(id)+'</span>').join('')+'</div>';
}

function plans(s,rules,board){
 const result=forecast(s,rules);
 const reports=result.map(({u,to,delta})=>'<button class="report '+(!to.safe&&u.hp>to.hp?'risk':'')+'" data-do="details" data-key="'+u.id+'">'+
  portrait(u)+'<span>'+esc(u.name)+' · '+u.at+'<small>'+u.hp+' → '+to.hp+' HP'+(to.at!==u.at?' · '+to.at:'')+'</small></span><b>'+esc(delta)+'</b></button>').join('');
 const hazards=[...new Set(Object.values(rules.danger(s)).flat().filter(i=>!i.actor))];
 const attacks=s.intents.map(i=>{
  const u=find(s,i.actor);
  if(!present(u)||u.yielded)return '';
  return '<section class="attack">'+row('details',u.name,'enemy',u.at+' · '+u.hp+' HP',u.id)+threat(i,s,tactic(s,i,board))+'</section>';
 }).join('');
 return '<h3>If all heroes pass · '+clock(s)+'</h3>'+reports+
  (s.limit&&s.round===s.limit?'<p class="risk">This is the final round.</p>':'')+
  '<h3>Enemy plans</h3>'+(attacks||'<p>No attacks pending.</p>')+
  (hazards.length?'<h3>Field hazards</h3>'+hazards.map(i=>threat(i,s)).join(''):'')+
  '<h3>Next tide</h3><p>'+['Low water','Rising tide','High water'][s.nextTide]+(s.nextTide===2?' · Water deals 4 damage.':'')+'</p>'+
  '<p>'+esc(rules.objective(s))+'</p>';
}

function details(s,u,board,rules,short){
 const gear=u.loadout,ally=candidates.find(c=>c.id===u.recruit);
 const intent=s.intents.find(i=>i.actor===u.id);
 const special=tactic(s,intent,board);
 const role=job(gear?.job)?.name||ally?.title||(u.side==='neutral'?'Escort':hero(u)?'Companion':'Enemy');
 const nav='<nav class="seats" aria-label="Inspect units">'+seats(s,u)+'</nav>';
 const intro='<header class="portrait-row">'+portrait(u)+'<div><small>'+esc(role)+(special?' · Next order':'')+'</small><strong>'+esc(u.name)+'</strong>'+
  '<b>'+glyph('health')+u.hp+' / '+u.max+' HP · '+esc(u.at)+'</b>'+life(u)+'</div></header>';
 const live=!s.result&&present(u);
 const end=live&&rules.preview(s,'round');
 const after=end?.ok&&find(end.state,u.id);
 const soon=after&&(after.safe?'Safe':after.hp?parts([after.hp+' HP',after.at!==u.at&&after.at]):'Falls');
 const status=parts([allowance(s,u),condition(s,board,u,rules.wet),u.guard&&'Guarding',u.ward&&'Ward',u.light&&'Lantern',u.poison&&'Poisoned']);
 const threats=live&&allied(u)?rules.danger(s)[u.at]||[]:[];
 const danger=threats.map(z=>z.label).join(', ');
 const turn=s.timeline?.indexOf(u.id);
 const echo=live&&u.echo&&rules.targets(s,'hour').includes(u.at)?u.at+' → '+u.echo:'';
 const body=section('Condition',line('Orders',status)+line('Turn',turn>=0?turn===0?'In command':turn+1:'')+
  (hero(u)?line('Focus',u.focus+' / '+u.maxFocus):'')+
  line('Spoils',spoils(u))+
  line('Turn the Hour',echo)+
  line('Move',u.move||'')+line('Range',u.range||'')+line('Attack',u.power||'')+
  line('Ground',u.safe?'':surface(s,u.at,board,rules))+line('Threats',danger)+line('If all pass',soon||''));
 const equipment=gear?section('In the field',line('Weapon',item(gear.weapon)?.name)+line('Shield',item(gear.shield)?.name)+
  line('Trait',skill(gear.trait)?.name)+line('Secondary',skill(gear.active)?.name)):'';
 const commands=hero(u)&&live?rules.options(s,u.id).filter(o=>o.group==='art'||o.group==='bag'||o.id==='strike'):[];
 const spells=commands.map(o=>{
  const price=o.group==='bag'?points(s,o.id)+' in bag':cost(o,s,true);
  return line((isSummon(o.id)?'Summon · ':'')+o.label,parts([price!=='Free'&&price,o.range&&'Range '+o.range,o.description]));
 }).join('');
 const note=hasHide(u)&&!s.result?'<p>Stand on or beside <b>'+esc(u.at)+'</b> and tap the hide, or choose Take hide under Arts. Win the battle to keep it.</p>':
  u.side==='neutral'&&live?'<p>End the round with a hero within three squares to lead this patient to safety.</p>':'';
 const plan=intent&&live?(special?'':'<h3>Next order</h3>')+threat(intent,s,special,end):'';
 const incoming=threats.map(i=>{
  const order=tactic(s,i,board);
  return order?row('details',i.label,'enemy',order.counter,i.actor):'';
 }).join('');
 // Leave enough height for the counter on a landscape phone.
 const head=short&&special?intro+plan+nav:nav+intro+plan;
 return head+incoming+note+body+equipment+section('Abilities and supplies',spells)+
  (live?'<footer>'+locate(u)+row('close','Return','left')+'</footer>':'');
}

function targets(vm,board,rules){
 const {state:s,mode}=vm;
 const items=rules.options(s),action=items.find(o=>o.id===mode);
 const legal=action?.enabled?rules.targets(s,mode):[];
 if(!legal.length){
  return ['Orders · '+find(s,s.active).name,'<p>Choose an available order to see its targets.</p><div class="list-orders">'+
   items.filter(o=>o.enabled).map(o=>choice(o,s,board)).join('')+'</div>'];
 }
 if(mode==='hour'||fieldArt(mode)){
  return [action.label,'<p>'+esc(action.description)+'</p><div class="squares echoes">'+legal.map(id=>{
   const q=rules.preview(s,mode,id),u=find(s,q.target);
   const effect=mode==='hour'?(q.cancelled?'Cancel attack':'HP and actions unchanged'):q.summary.split(' · ').slice(2).join(' · ');
   return '<button data-do="tile" data-key="'+esc(id)+'">'+glyph(mode)+'<strong>'+esc(u.name)+' · '+
    esc(id)+(q.echo?' → '+esc(q.echo):'')+'</strong><span>'+esc(effect)+'</span></button>';
  }).join('')+'</div>'];
 }
 const risks=rules.danger(s),objective=rules.objectiveTiles(s);
 const choices=movementChoices(rules,s,mode,legal,vm.target,id=>({
  subject:surface(s,id,board,rules),objective:objective.includes(id),threats:risks[id]?.map(i=>i.label),
  extra:risks[id]?.map(i=>tactic(s,i,board)?.tip).filter(Boolean).join(', ')
 }),false,vm.moveFilter);
 if(choices)return [action.label+' · '+find(s,s.active).name,choices];
 const third=campaign3();
 const intro=third?' Choose a square to preview.</p><div class="squares v3-squares">':
  ' Red marks warn of danger.</p><div class="squares">';
 return [action.label+' · '+find(s,s.active).name,'<p>'+esc(action.description)+intro+
  legal.map(id=>{
   const occupant=s.units.find(u=>present(u)&&u.at===id);
   if(third)return squareChoice({at:id,subject:occupant?.name||surface(s,id,board,rules),
    hp:occupant?.hp,condition:condition(s,board,occupant,rules.wet),objective:objective.includes(id),
    threats:risks[id]?.map(i=>i.label)||[],extra:risks[id]?.map(i=>tactic(s,i,board)?.tip).filter(Boolean).join(', '),
    selected:vm.target===id});
   const what=occupant?parts([occupant.name,condition(s,board,occupant,rules.wet)]):surface(s,id,board,rules);
   const risk=risks[id]?.map(i=>tactic(s,i,board)?.tip||i.label).join(', ');
   const label=parts([id,what,objective.includes(id)&&'Objective',risk]);
   return '<button class="'+(risk?'risk':'')+'" data-do="tile" data-key="'+id+'" title="'+esc(label)+'" aria-label="'+esc(label)+'">'+
    (risk?glyph('enemy'):objective.includes(id)?glyph('beacon'):'')+'<strong>'+id+'</strong><span>'+esc(what)+'</span></button>';
  }).join('')+'</div>'];
}

const haul=loot=>Object.keys(labels).filter(id=>loot?.[id]>0).map(id=>labels[id]+' × '+loot[id]);
// A committed victory has no journal to return to. Keep the pending film
// through detours, even when the player opens a reward from the results.
export function serviceLink(ctx,state,screen,selected=ctx.id,extra={}){
 const ending=state?.result==='win'&&ctx.ending===ctx.id;
 if(screen==='atlas'||screen==='diary'){
  const back=ending?'closing':state?.result?'':'battle';
  if(!back)return ctx.link(screen,selected,extra);
  const destination=screen==='diary'?{back:'atlas',from:back}:{back};
  return ctx.link(screen,selected,{...extra,...destination,returnBattle:ctx.id});
 }
 return ctx.link(screen,ctx.id,ending?{back:'closing'}:{});
}
function fieldLoot(s){
 const found=parts([...haul(s.loot),s.loot?.silver&&s.loot.silver+' silver']);
 return found&&!s.result?'<p class="held">'+glyph('steal')+'<span><b>Win to keep</b> · '+esc(found)+'</span></p>':'';
}
function company(vm,ctx){
 const p=vm.profile||ctx.profile;
 const id=find(vm.state,'mara')?.loadout?.job||p.job;
 const title=job(id)?.name||'Mara';
 const bank=p.jp?.[id]||0;
 return '<div class="ledger">'+glyph('job-'+id)+'<strong>'+esc(title)+' · Rank '+rank(p,id)+'</strong><b>'+bank+' JP</b></div>'+
  (vm.earned&&!vm.state.result?'<p>+'+vm.earned+' JP this battle. Finish to keep them.</p>':'')+
  fieldLoot(vm.state)+'<nav class="services"><a href="'+esc(serviceLink(ctx,vm.state,'town'))+'">'+glyph('home')+'<span>Candle Arcade<small>Town · '+p.silver+' silver</small></span></a>'+
  '<a href="'+esc(serviceLink(ctx,vm.state,'jobs'))+'">'+glyph('jobs')+'<span>'+(isV5()?'Company':'Jobs &amp; gear')+'<small>Train and equip</small></span></a></nav>';
}

function menu(vm,ctx){
 const toggle=(id,label,pic)=>row(id,label,pic,vm[id]?'On':'Off');
 const here=ctx.link;
 const auto=vm.state.result?'':toggle('auto','Auto battle',vm.auto?'pause':'play')+
  '<p>Auto never spends supplies. Stop at any time, even during an animation.</p>';
 const visit=screen=>serviceLink(ctx,vm.state,screen);
 return company(vm,ctx)+auto+link(visit('workshop'),'The Gilt Hide · Workshop','skin')+
  row('details','Unit details')+row('guide','How to play')+row('controls','Controls','move')+
  toggle('sound','Sound',vm.sound?'sound':'muted')+toggle('cinema','Action camera','video')+
  blurRow(vm,glyph('inspect'))+
  toggle('fast','Quick actions','charge')+toggle('reduce','Reduce motion','leaf')+
  row('quality','Detail','sun',vm.quality==='auto'?'Adaptive':vm.high?'High':'Performance')+
  row('restart-check','Restart battle','replay')+
  '<p>Restart to bring your current party, gear and supplies into the field.</p>'+
  (!vm.state.result&&!vm.saveWarning?link(here('opening',ctx.id,{back:'battle'}),'Watch opening','video'):'')+
  link(visit('atlas'),'Act III atlas','quill')+link(visit('diary'),'Adventure Diary','inspect')+
  link(visit('save'),'Save campaign','save')+link(visit('load'),'Load campaign','load')+
  link(ctx.menu,'Main menu','left');
}

export function rewards(r,ctx,s){
 if(!r)return '';
 const prize=(label,value)=>'<div><span>'+label+'</span><b>'+esc(value)+'</b></div>';
 const extra=r.loot?.silver||0;
 const papers=s?.id==='salvage'&&s.contracts===2&&s.bells.includes('E2')?Math.min(extra,12):0;
 const wages=[papers&&papers+' for papers',extra>papers&&(extra-papers)+' stolen'].filter(Boolean).join(' + ');
 const silver='+'+r.silver+(wages?' (includes '+wages+')':'');
 // Keep the two royal gifts together even on a first win that earns a
 // rank or an item. Each seal leads straight to its page in the Vestry.
 const lance=item('keylance').name,hour=calls.find(a=>a.id==='veyrahour').label;
 const royal=ctx?.id==='lastkey'&&(ctx.wins?.includes('lastkey')||r.summons.includes(hour));
 const gift=(tab,id,name,note)=>'<a class="row" href="'+esc(serviceLink(ctx,s,'jobs')+'#'+tab)+'">'+glyph(id)+
  '<span><b>'+name+'</b><br><small>'+note+'</small></span>'+glyph('right')+'</a>';
 const honours=royal?gift('summons','veyrahour','Summon · '+hour,'Ready in Arts. Stop enemy orders for the rest of a round.')+
  gift('gear-keylance','keylance',(r.items.includes(lance)?'New gear':'Gear')+' · '+lance,
   'Equip in the Vestry for +2 damage and 2-tile reach.'):'';
 return honours+'<div class="spoils">'+prize(esc(r.job),'+'+r.jp+' JP')+(r.silver?prize('Silver',silver):'')+
  haul(r.loot).map(name=>prize('Loot',name)).join('')+
  r.jobs.map(name=>prize('New job',name)).join('')+
  r.items.map(name=>royal&&name===lance?'':prize('New gear',name)).join('')+
  r.summons.map(name=>royal&&name===hour?'':prize('Summon',name)).join('')+'</div>';
}

// Varda's reward log stores display names. Read the existing catalogue
// without changing the save format or guessing an icon from the wording.
function firstGift(r){
 const summon=r?.summons?.[0],role=r?.jobs?.[0],gear=r?.items?.[0];
 if(summon)return {highlight:'Summon · '+summon,awardIcon:calls.find(c=>c.label===summon)?.id||'magic'};
 if(role){
  const found=jobs.find(j=>j.name===role);
  return {highlight:'New job · '+role,awardIcon:found?'job-'+found.id:'jobs'};
 }
 if(gear)return {highlight:'New gear · '+gear,awardIcon:allGear.find(g=>g.name===gear)?.id||'equip'};
 return {};
}

function conclusion(vm,ctx){
 const s=vm.state,won=s.result==='win',party=s.units.filter(hero);
 const next=won&&!ctx.chapter.contract?ctx.chapters?.find(c=>!c.contract&&c.id!==ctx.chapter.id&&!ctx.wins.includes(c.id))?.id:undefined;
 const r=vm.saveWarning?null:vm.rewards;
 const again=vm.saveWarning?row('restart','Play again','replay'):link(ctx.link('opening'),'Play again','replay');
 return resultSheet({won,id:'page-title',chapter:ctx.chapter.title,error:vm.saveWarning,
  close:'<button data-do="close" aria-label="Close">'+glyph('close')+'</button>',
  caption:clock(s)+' · '+party.filter(present).length+' of '+party.length+' standing',
  copy:won?'':battleBrief(ctx.chapter,s).brief,gains:winnings(r||{}),...firstGift(r),
  primary:won?'<a data-primary data-ending href="'+esc(ctx.link('closing'))+'" aria-label="Continue · '+(ctx.id==='lastkey'?'Watch finale':'Watch ending')+'">'+
   glyph('play')+'Continue</a>':'<button type="button" data-primary data-do="restart">'+glyph('replay')+'Retry</button>',
  secondary:link(serviceLink(ctx,s,'atlas',next,won?{from:ctx.id}:{}),'Map','map'),
  label:r?'Rewards & options':'More options',
  extra:rewards(r,won?ctx:null,s)+
   (won&&ctx.id==='lastkey'?link(lanternRoute(ctx.edition,'map','quarry'),'Act IV · The Uncounted Ward','home'):'')+
   (won?link(serviceLink(ctx,s,'workshop'),'The Gilt Hide · Workshop','skin')+again:'')+company(vm,ctx)});
}

function guide(s,ctx,rules){
 const {brief,tip}=battleBrief(ctx.chapter,s);
 const text=s.timeline?'Read the portraits from left to right. Each hero starts with 3 action points (AP). Move once for 1 AP. Spend the rest on orders or choose End turn. The next enemy acts automatically. Tap a portrait to inspect.':
  'Choose heroes in any order. Tap a portrait to switch. Each hero has one move and one action. The jade mark shows a move left, gold an action. End round lets the enemies act.';
 return '<h3>'+esc(ctx.chapter.title)+'</h3><p>'+esc(brief)+' '+esc(tip)+'</p><p><b>'+esc(rules.objective(s))+'</b></p>'+
  (s.units.some(u=>u.side==='neutral')?'<p>Keep a hero within three squares of each patient at round’s end to guide them.</p>':'')+
  '<h3>Turn order</h3><p>'+text+'</p><p>Choose an order, then tap a lit square for a preview. Confirm to commit. The quill lists targets and the round number reveals enemy attacks.</p>'+
  '<h3>Turn the Hour</h3><p>The crown remembers the last step of every fighter. Once per battle, any hero can turn the hourglass in Arts for free. Choose a marked friend or foe, check the return square, then confirm.</p>'+
  '<p>The old square must be clear and intact. Returning a foe cancels their pending attack. HP and spent actions stay as they are.</p>'+
  '<h3>Spoils of battle</h3><p>Every hero has three field orders under Arts. They cost no Focus. Win the battle to keep what you take and bring it to The Gilt Hide.</p>'+
  '<p><b>Break shield</b> interrupts a guard and adds 3 damage to later hits. It destroys the shield.</p>'+
  '<p><b>Steal</b> takes silver from an archer or a shield from a wounded or interrupted guard. With the shield gone, steal the sword to lower the guard’s power by 3.</p>'+
  '<p><b>Take hide</b> works on or beside a fallen beast. Look for a gold hide on its square. Rams also yield a horn.</p>'+
  movementGuide(s)+'<h3>Focus and supplies</h3><p>Most Arts spend Focus (◆). Strike or Guard to recover it. Guard ends that hero’s turn. '+(s.reactions?reactionHelp:'Guard halves damage.')+' Find unlocked summons under Arts.</p>'+
  '<p>Mara can use one item per round for free. Confirming spends it immediately. Restock in Candle Arcade.</p>'+row('controls','Controls','move');
}

const keys=[['M · X','Move or strike'],['C · V','Arts or Bag'],['G · B','Guard or use objective'],['Z','Undo move'],
 ['L · T','Square list or forecast'],['Q · E','Turn camera'],['Shift + A','Toggle Auto battle'],['Enter','Confirm order'],['Esc','Cancel, stop Auto or skip']];
const controls=()=>'<p>Drag to pan. Pinch or scroll to zoom. The reticle finds your hero or target and the circular arrow shows the full field.</p>'+
 section('Keyboard',keys.map(([key,text])=>line(key,text)).join(''))+row('guide','How to play');

export function page(key,vm,ctx,board,rules,who,short=false){
 const s=vm.state,u=find(s,who)||find(s,s.active)||s.units[0];
 if(key==='conclusion')return conclusion(vm,ctx);
 const views={
  menu:()=>[ctx.chapter.title,menu(vm,ctx)],list:()=>targets(vm,board,rules),
  forecast:()=>{
   const sky=skyReport(s,board,rules),field=plans(s,rules,board);
   return who==='weather'?['Weather forecast',sky+field]:['Round forecast',field+sky];
  },
  details:()=>['Unit details',details(s,u,board,rules,short)],
  guide:()=>['How to play',guide(s,ctx,rules)],controls:()=>['Controls',controls()],
  'restart-check':()=>['Restart battle?','<p>Start again with your current party and equipment. This clears your orders, unbanked JP and battle loot. Spent items stay spent.</p>'+row('restart','Restart','replay')+row('close','Keep playing','left')]
 };
 const [title,body]=(views[key]||views.menu)();
 return '<header class="page-heading"><h2 id="page-title">'+esc(title)+'</h2>'+frieze+
  '<button data-do="close" aria-label="Close">'+glyph('close')+'</button></header><div class="page-body">'+body+'</div>';
}
