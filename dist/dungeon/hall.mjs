// The landing between two battles: fifteen steps down, the company's
// wounds, a warning of what is next and a gift to choose.
import {icon} from '../shrine/icons.mjs';
import {paintedPortrait} from '../shrine/portraits.mjs';
import {bySeat} from '../lantern/companions.mjs';
import {bossFloors,bosses,boon,boons,lastFloor,themes,themeOf} from './bestiary.mjs';
import {offers,active,listed} from './run.mjs';
import {dungeonBoard} from './generator.mjs';
import {hired,campaignParty,lastTeam,keepTeam,pick,chosen} from './crew.mjs';

const esc=text=>String(text).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
const tasks={rout:'Battle',sigils:'Sigil puzzle',braziers:'Brazier puzzle',plates:'Plate puzzle',vault:'Locked vault',boss:'Boss'};
const people=['mara','ivo','sela'];
const picture=(id,size=192)=>'<img src="/dungeon/portraits/'+id+'.webp" alt="" width="'+size+'" height="'+size+'" draggable="false">';
const plural=(n,word)=>n+' '+word+(n===1?'':'s');

const button=(id,label,cls='')=>'<button type="button" data-do="'+id+'" class="'+cls+'">'+label+'</button>';
// Everyone who can come, with a tick on those who do. The bar below names them
// however far down the list the player is.
function crew(profile,picks,{lead,over='',enter}){
 const list=hired(profile),{party}=picks,names=[bySeat(profile,'mara').name,...chosen(picks).map(code=>list.find(c=>c.recruit===code).name)];
 return over+'<h1>Choose your company</h1><p class="dg-lead">'+lead+'</p>'+
  '<ul class="dg-roster" aria-label="Companions">'+list.map(c=>
   '<li><button type="button" data-pick="'+c.recruit+'" aria-pressed="'+party.includes(c.recruit)+'"><img src="'+esc(paintedPortrait(c.recruit)||c.portrait)+'" alt="" width="72" height="72" draggable="false">'+
    '<span><b>'+esc(c.name)+'</b><small>'+esc(c.role)+'</small><em>'+c.hp+' HP · Move '+c.move+' · Range '+c.range+' · Power '+c.power+'</em><span>'+esc(c.description)+'</span></span>'+
    '<i>'+(party.includes(c.recruit)?icon('confirm'):'')+'</i></button></li>').join('')+'</ul>'+
  '<div class="dg-actions dg-dock"><p role="status">'+esc(names.length>1?names.slice(0,-1).join(', ')+' and '+names.at(-1):names[0]+' alone')+'</p>'+
   button('back','Back')+button('begin',enter,'dg-primary')+'</div>';
}
// A floor from the chapter list stops here once on its way to the battle.
export function mountFloor(root,{floor,profile,back,enter,memory}){
 const {chapter,dungeon:{task}}=dungeonBoard(listed,floor),theme=themeOf(floor);
 let picks=lastTeam(profile,memory);
 const over='<p class="dg-over">Floor '+floor+' · '+esc(theme.name)+'<b>'+esc(chapter.title)+'</b><span>'+(floor===lastFloor?'Mega boss':tasks[task])+'</span></p>';
 function paint(focus){
  root.innerHTML='<div class="dg" data-region="'+theme.id+'"><header><a class="dg-back" href="'+esc(back)+'">'+icon('left')+'Chapters</a></header><div class="dg-leaf">'+
   crew(profile,picks,{over,enter:'Enter floor '+floor,lead:'Mara leads. Pick up to two companions for this floor. Everyone can join you here, hired or not.'})+'</div></div>';
  if(focus)root.querySelector(focus)?.focus({preventScroll:true});
 }
 root.addEventListener('click',e=>{
  const el=e.target.closest('button');
  if(!el)return;
  if(el.dataset.pick){picks=pick(picks,el.dataset.pick);return paint('[data-pick="'+el.dataset.pick+'"]')}
  if(el.dataset.do==='back')return location.assign(back);
  if(el.dataset.do==='begin'){keepTeam(chosen(picks),memory);enter(chosen(picks))}
 });
 document.title='Floor '+floor+' · '+chapter.title+' · The Fallow Crown';
 paint();
}

export function mountHall(root,{dungeon,open,title,hard,profile,begin,enter}){
 let notice='',wild=hard,asking=false,shown=false,picks=profile&&campaignParty(profile);
 function track(run){
  const at=run?run.stage==='boon'?run.floor+1:run.floor:0,done=run?run.stage==='won'||run.stage==='boon'?run.floor:run.floor-1:0;
  return '<ol class="dg-track" aria-label="Fifteen floors">'+Array.from({length:lastFloor},(_,i)=>{
   const n=i+1,boss=bossFloors.includes(n),state=n<=done?'cleared':n===at&&run.stage!=='won'?'next':'';
   return '<li data-region="'+themeOf(n).id+'"'+(boss?' data-boss="'+(n===lastFloor?'mega':'yes')+'"':'')+(state?' data-state="'+state+'"':'')+
    (state==='next'?' aria-current="step"':'')+' aria-label="Floor '+n+(boss?n===lastFloor?', mega boss':', boss':'')+(state==='cleared'?', cleared':state==='next'?', next':'')+'">'+
    (boss?icon('crown'):'')+'<b>'+n+'</b></li>';
  }).join('')+'</ol>';
 }
 function party(run){
  const first=!Object.keys(run.hp).length;
  return '<ul class="dg-party" aria-label="Your company">'+people.filter(id=>bySeat(run.company,id)).map(id=>{
   const hp=run.hp[id],max=run.vigour[id],hero=bySeat(run.company,id),label=hero?.name||'Mara',face=paintedPortrait(hero?.id||'mara')||hero?.portrait;
   return '<li>'+(face?'<img src="'+esc(face)+'" alt="" width="64" height="64" draggable="false">':'')+'<span><strong>'+esc(label)+'</strong><small>'+(first||!max?'Full health':hp+' / '+max+' HP')+'</small></span>'+
    '<i style="--life:'+(first||!max?1:Math.max(0,Math.min(1,hp/max)))+'"></i></li>';
  }).join('')+'</ul>';
 }
 function stock(run){
  const held=boons.filter(b=>run.boons.includes(b.id)&&!['rest','flask','echo','lamp'].includes(b.id));
  return '<ul class="dg-stock"><li>'+icon('lantern')+plural(run.lamps,'spare lamp')+'</li><li>'+icon('tonic')+plural(run.supplies,'Tonic')+'</li>'+
   (run.hard?'<li class="dg-hard">'+icon('strike')+'Hard</li>':'')+
   held.map(b=>{const n=run.boons.filter(x=>x===b.id).length;return '<li title="'+esc(b.text)+'">'+icon(b.mark)+esc(b.name)+(n>1?' × '+n:'')+'</li>'}).join('')+'</ul>';
 }
 function ahead(run){
  const b=dungeon.board(),{task,foes,trial,floor}=b.dungeon;
  const list=trial?[[trial.forms?.[0].body||trial.body,trial.name]]:foes.map(f=>[f.body,f.name+(f.keeper?' · Keybearer':'')]);
  return '<section class="dg-next"><small>Floor '+floor+' · '+esc(themeOf(floor).name)+'</small><h2>'+esc(b.chapter.title)+'</h2>'+
   '<p class="dg-kind">'+(floor===lastFloor?'Mega boss':tasks[task])+'</p><p>'+esc(b.chapter.goal)+'</p>'+
   '<ul class="dg-foes"'+(trial?' data-boss':'')+'>'+list.map(([body,name])=>'<li>'+picture(body)+(trial?'':'<span>'+esc(name)+'</span>')+'</li>').join('')+'</ul></section>';
 }
 const home='<a class="dg-back" href="'+esc(title)+'">'+icon('left')+'Title</a>';
 // Three plates of what waits at the foot of each stair.
 const gallery=()=>'<ul class="dg-gallery">'+bossFloors.map(n=>{
  const lord=bosses[n];
  return '<li data-region="'+themeOf(n).id+'"'+(n===lastFloor?' data-boss="mega"':'')+'>'+picture('floor-'+n,480)+'<span><small>Floor '+n+(n===lastFloor?' · Mega boss':' · Boss')+'</small><b>'+esc(lord.name)+'</b></span></li>';
 }).join('')+'</ul>';
 const record=()=>{
  const d=dungeon.best();
  return d.runs?'<p class="dg-record">Best floor '+d.best+' · '+plural(d.runs,'run')+' · '+plural(d.clears,'clear')+'</p>':'';
 };
 function view(){
  const {run}=dungeon;
  if(!open)return '<h1>Dungeon Mode</h1>'+track(null)+'<section class="dg-next dg-locked">'+icon('lock')+'<h2>Locked</h2><p>Finish the story to open the stairs under the dam. Win the final battle, The Crown Dam, in Act V.</p></section>'+gallery();
  if(asking==='crew')return crew(profile,picks,{enter:'Enter the dungeon',lead:'Mara leads. Pick up to two companions for the whole run. Your campaign party doesn’t change.'});
  if(!run||asking==='new')return '<h1>Dungeon Mode</h1><p class="dg-lead">Fifteen battles, one after another, in halls that change every run.</p>'+track(null)+record()+gallery()+
   '<ul class="dg-rules"><li>'+icon('heart')+'<span><b>Wounds carry over.</b> The company recovers 20% HP after each floor and all of it after a boss.</span></li>'+
   '<li>'+icon('book')+'<span><b>Choose a gift</b> after every floor you clear.</span></li>'+
   '<li>'+icon('targets')+'<span><b>Solve the halls.</b> Sigils, braziers, plates and locked vaults change every run.</span></li>'+
   '<li>'+icon('lantern')+'<span><b>One spare lamp</b> lets you retry a lost floor. Each boss gives you another.</span></li></ul>'+
   '<button type="button" class="dg-switch" data-do="hard" aria-pressed="'+wild+'"><span><b>Hard</b><small>Enemies have 75% more HP and hit 50% harder.</small></span><i></i></button>'+
   '<div class="dg-actions dg-dock">'+(asking?button('keep','Back'):'')+button(picks?'crew':'begin','Begin the descent','dg-primary')+'</div>';
  if(run.stage==='boon')return '<h1>Floor '+run.floor+' cleared</h1>'+track(run)+party(run)+stock(run)+
   '<h2 class="dg-choose">Choose a gift</h2><div class="dg-gifts">'+offers(run).map(b=>'<button type="button" data-gift="'+b.id+'">'+icon(b.mark)+'<b>'+esc(b.name)+'</b><span>'+esc(b.text)+'</span></button>').join('')+'</div>';
  if(!active(run)){
   const won=run.stage==='won',reached=won?lastFloor:run.floor-1;
   return '<h1>'+(won?'The Hollow King is gone':'The run is over')+'</h1><p class="dg-lead">'+(won?'All fifteen floors are clear.':run.floor===1?'The company turned back on the first floor.':'The company cleared '+plural(reached,'floor')+'.')+'</p>'+
    track(run)+(won?'<img class="dg-trophy" src="/dungeon/portraits/floor-15.webp" alt="The Hollow King" width="240" height="240" draggable="false">':'')+'<dl class="dg-sum"><div><dt>Floors cleared</dt><dd>'+reached+' / 15</dd></div><div><dt>Enemies defeated</dt><dd>'+run.felled+'</dd></div><div><dt>Rounds fought</dt><dd>'+run.rounds+'</dd></div><div><dt>Gifts taken</dt><dd>'+run.boons.length+'</dd></div><div><dt>Difficulty</dt><dd>'+(run.hard?'Hard':'Standard')+'</dd></div></dl>'+
    record()+'<div class="dg-actions">'+button('new','New run','dg-primary')+'</div>';
  }
  return '<h1>Dungeon Mode</h1>'+track(run)+ahead(run)+party(run)+stock(run)+
   (asking==='quit'?'<section class="dg-ask" role="alertdialog" aria-label="End this run?"><p>End this run on floor '+run.floor+'? Your best floor is kept. The gifts are lost.</p><div class="dg-actions">'+button('keep','Keep going','dg-primary')+button('quit','End run')+'</div></section>':
    '<div class="dg-actions dg-dock">'+button('ask','End run')+button('enter',run.record?'Resume battle':'Enter floor '+run.floor,'dg-primary')+'</div>');
 }
 function paint(focus){
  const {run}=dungeon,theme=run&&active(run)?themeOf(Math.min(lastFloor,run.floor+Number(run.stage==='boon'))):themes[0];
  root.innerHTML='<div class="dg" data-region="'+theme.id+'"><header>'+home+'</header><div class="dg-leaf">'+view()+
   '<p class="dg-notice" role="alert">'+esc(notice)+'</p></div></div>';
  document.title='Dungeon Mode · The Fallow Crown';
  if(focus)root.querySelector(focus)?.focus({preventScroll:true});
  // Another page starts at its top. A tap on this one leaves the scroll alone.
  if(shown!==asking)globalThis.scrollTo?.(0,0);
  shown=asking;
 }
 let busy=false;
 root.addEventListener('click',async e=>{
  const el=e.target.closest('button');
  if(!el||busy)return;
  notice='';
  const failed='Could not save the run. Check available browser storage.';
  if(el.dataset.gift){
   if(!dungeon.choose(el.dataset.gift))notice=failed;
   return paint('.dg-primary');
  }
  if(el.dataset.pick){
   picks=pick(picks,el.dataset.pick);
   return paint('[data-pick="'+el.dataset.pick+'"]');
  }
  switch(el.dataset.do){
   case 'hard':wild=!wild;return paint('.dg-switch');
   case 'crew':asking='crew';return paint('.dg-roster button');
   case 'back':asking=dungeon.run?'new':false;return paint('.dg-primary');
   case 'begin':
    busy=true;
    try{if(await begin({hard:wild,...(picks?{party:chosen(picks)}:{})}))asking=false;else notice=failed}catch(err){console.error(err);notice='The company could not be read. Reload and try again.'}
    busy=false;return paint('.dg-primary');
   case 'enter':return enter();
   case 'new':asking='new';return paint('.dg-primary');
   case 'ask':asking='quit';return paint('.dg-primary');
   case 'keep':asking=false;return paint('.dg-primary');
   case 'quit':asking=false;if(!dungeon.abandon())notice=failed;return paint('.dg-primary');
  }
 });
 paint();
}
