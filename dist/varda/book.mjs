import {isV5} from '../v5/film/edition.mjs';
import {route as editionURL} from '../v3/routes.mjs';
// One field diary for both editions. The reader owns the current leaf and the
// current line of dialogue. Only the campaign controller can write a save.
import {metal,arch} from '../shrine/battle-ornaments.mjs';
import {signature} from '../shrine/diary-ink.mjs';
import {lanternRoute} from '../shrine/later-chapters.mjs';
import {esc,glyph,standard,hourglass} from './hud-art.mjs';
import {headshot} from './town-faces.mjs';
import {townRoutes} from './town-routes.mjs';
import {chapters,story,contracts} from './story.mjs';
import {offered} from '../trials/record.mjs';
import {engraving,roman,city,captain,scenery} from './book-art.mjs';

const byId=id=>chapters.find(c=>c.id===id);
const won=(ctx,c)=>ctx.wins.includes(c.id);
const pending=(ctx,c)=>ctx.pending.includes(c.id);
const nextChapter=ctx=>story.find(c=>!won(ctx,c))||story.at(-1);
// The diary follows the road. A practice link may open a later battlefield
// without making every intervening scene available for replay. Versions 4 and 5
// also list the contracts in Chapters, so their openings play from there.
function locked(ctx,c){
 if(won(ctx,c)||ctx.deployed.includes(c.id))return false;
 if(c.contract)return !ctx.wins.includes(c.requires)&&!(offered()&&ctx.screen==='opening'&&['','chapters'].includes(ctx.back||''));
 return (ctx.screen==='diary'||ctx.back==='diary')&&nextChapter(ctx)!==c;
}
const mapTarget=(ctx,c)=>locked(ctx,c)?nextChapter(ctx):c;
const route=c=>c.contract?contracts:story;
const ordinal=c=>roman[route(c).indexOf(c)];
const kind=c=>c.id==='lastkey'?'Captain Veyra':(c.contract?'Contract ':'Battle ')+ordinal(c);
const count=(ctx,list)=>list.filter(c=>won(ctx,c)).length+' / '+list.length;
const href=(ctx,page,id)=>esc(ctx.link(page,id));
const mark=(ctx,c)=>pending(ctx,c)?'play':won(ctx,c)?'confirm':locked(ctx,c)?'lock':'';
const status=(ctx,c)=>pending(ctx,c)?'In progress':won(ctx,c)?'Complete':locked(ctx,c)?'Locked':'Opening available';
const playLabel=(ctx,c)=>pending(ctx,c)?'Resume battle':won(ctx,c)?'Replay battle':'Enter battle';
const link=(ctx,screen,c,label,icon,style='')=>'<a class="vb-action '+style+'" data-page-link="'+screen+'" href="'+href(ctx,screen,c.id)+'">'+
 (icon?glyph(icon):'')+'<span>'+label+'</span></a>';
const statusMark=(ctx,c)=>mark(ctx,c)?'<i class="vb-mark vb-'+mark(ctx,c)+'">'+glyph(mark(ctx,c))+'</i>':'';
const play=(ctx,c)=>link(ctx,'battle',c,playLabel(ctx,c),pending(ctx,c)?'play':won(ctx,c)?'replay':'strike','vb-primary');
const selected=ctx=>byId(ctx.chapter?.id||ctx.id)||byId(ctx.active)||story.find(c=>!won(ctx,c))||story[0];

function services(ctx,c,routes){
 const destinations=[['town','Candle Arcade','Town','home'],['tavern','The Rain Barrel','Tavern','loaf'],
  ['contracts','Contracts','Contracts','quill'],isV5()?['jobs','Company','Company','jobs']:['jobs','Jobs & gear','Jobs','jobs']];
 return '<nav class="vb-services" aria-label="Company">'+destinations.map(([screen,name,short,art])=>
  '<a href="'+esc(routes.link(screen,c.id))+'" data-page-link="'+screen+'" aria-label="'+name+'">'+glyph(art)+
  '<span class="vb-wide">'+name+'</span><span class="vb-mini">'+short+'</span></a>').join('')+
  '<span class="vb-purse"><i aria-hidden="true">✦</i>'+esc(ctx.profile.silver)+' silver</span></nav>';
}

function header(ctx,c,routes){
 const diary=ctx.screen==='diary',scene=!diary,replay=scene&&returnLink(ctx,c);
 const backTo=mapTarget(ctx,c);
 const village=diary&&routes.back==='town';
 const map=ctx.nextBattle?ctx.link('atlas',ctx.nextBattle,{back:'closing',returnBattle:c.id}):ctx.link('atlas',backTo.id);
 const chronicle=diary&&ctx.chronicle;
 const previous=replay||(chronicle?{url:chronicle.href,label:'Adventure Diary · Chronicles'}:
  village?{url:routes.returnHref,label:'Candle Arcade'}:{url:map,label:'Campaign map'});
 const title=scene?c.title:'Field diary';
 const line=scene?(ctx.screen==='closing'?'Closing':'Opening')+' · '+c.location:
  'Mara Venn · '+count(ctx,chapters)+' notes';
 return '<header class="vb-head">'+
  '<a class="vb-back" href="'+esc(previous.url)+'" aria-label="'+previous.label+'"'+
  (chronicle?'':' data-page-link="'+(replay?ctx.back:village?'town':'atlas')+'"')+'>'+glyph('left')+'</a>'+standard+
  '<div class="vb-heading"><span class="vb-label">'+line+'</span><h1>'+title+'</h1></div>'+
  (replay?'':'<nav aria-label="Campaign">'+(scene?'<a data-page-link="diary" aria-label="Field diary" href="'+href(ctx,'diary',c.id)+'">'+glyph('quill')+'<span>Field diary</span></a>':
   [['save','Save','save'],['load','Load','load'],['atlas','Map','map']].map(([s,label,icon])=>
    '<a data-page-link="'+s+'" href="'+href(ctx,s,backTo.id)+'" aria-label="'+label+'" title="'+label+'">'+glyph(icon)+'<span>'+label+'</span></a>').join(''))+
  '</nav>')+'</header>';
}

function listOfLeaves(ctx,c,routes){
 return '<nav class="vb-leaves" aria-label="Field notes">'+[story,contracts].map((group,i)=>
  '<h2 class="vb-label">'+(i?'The Rain Barrel':'A Queen for an Hour')+'</h2>'+
  group.map(entry=>'<a href="'+esc(routes.link('diary',entry.id))+'" data-choose="'+entry.id+'" aria-label="'+esc(entry.title+', '+status(ctx,entry))+'" aria-current="'+(c===entry?'page':'false')+'">'+
   '<span>'+ordinal(entry)+'</span>'+engraving(entry.id)+'<strong>'+entry.title+'</strong>'+statusMark(ctx,entry)+'</a>').join('')
 ).join('')+'</nav>';
}

function filmLink(ctx,c,closing){
 const page=closing?'closing':'opening',name=closing?'Ending':'Opening';
 const unavailable=locked(ctx,c)||closing&&!won(ctx,c);
 const detail=unavailable?closing?'Win this battle':'Locked':'Watch film';
 const contents=glyph(unavailable?'lock':'play')+'<span><strong>'+name+'</strong><small>'+detail+'</small></span>';
 const label=esc(name+' · '+c.title+' · '+detail);
 if(unavailable)return '<button class="vb-action vb-film" type="button" disabled aria-label="'+label+'">'+contents+'</button>';
 return '<a class="vb-action vb-film" data-page-link="'+page+'" aria-label="'+label+'" href="'+
  esc(ctx.link(page,c.id,{back:'diary'}))+'">'+contents+'</a>';
}

function leaf(ctx,c){
 const done=won(ctx,c),hidden=locked(ctx,c);
 const hint=!hidden?'Mara will write here after the battle.':c.contract?
  'The Rain Barrel posts this contract after '+byId(c.requires).title+'.':
  'Follow the main road to unlock this opening. Your next battle is '+nextChapter(ctx).title+'.';
 return '<article class="vb-page" aria-labelledby="vb-title">'+
  '<div class="vb-paper" tabindex="0" role="region" aria-labelledby="vb-title"><div class="vb-print">'+engraving(c.id)+'</div>'+
  '<div class="vb-label">'+kind(c)+'<i></i>'+c.location+'</div><h2 id="vb-title">'+c.title+'</h2>'+
  (done?'<blockquote>'+c.note+'</blockquote><p class="vb-sign" role="img" aria-label="Mara Venn">'+signature+'</p>':
    '<p class="vb-unread">'+hint+'</p>')+
  (hidden?'':'<section class="vb-field"><h3>On the field</h3><p>'+c.tip+'</p></section>')+'</div>'+
  '<div class="vb-actions" role="group" aria-label="Chapter films">'+
  filmLink(ctx,c,false)+filmLink(ctx,c,true)+'</div></article>';
}

const faces={Mara:'mara',Sela:'mage',Tovin:'guard',Ivo:'archer',Ana:'healer',Marko:'marshal',Lida:'torch'};
const devices={Sera:'quill',Sima:'loaf',Councillor:'crown',Surveyor:'equip',Marko:'guard',Lida:'lantern'};
function portrait(speaker){
 const id=faces[speaker];
 const url=headshot(id||speaker)||(speaker==='Sera'?'/varda/portraits/sera.webp':id==='mara'?'/shrine/art/mara.webp':id?'/shrine/art/ally-'+id+'.jpg':'');
 const art=url?'<img src="'+esc(url)+'" alt="">':
  speaker==='Veyra'?'<i style="background-image:url('+captain+')"></i>':glyph(devices[speaker]||'quill');
 return '<div class="vb-speaker" aria-hidden="true">'+art+arch+'</div>';
}

// Replays are read-only. Derive every return URL from a known page and
// chapter so even a shared preview can only return to a campaign screen.
function returnLink(ctx,c){
 if(ctx.back==='chapters'&&(!c.contract||offered()))return {label:'Chapter select',icon:'quill',
  url:ctx.edition==='1'?'/crown.html?screen=chapters&chapter='+c.id:editionURL('/v2/acts/#'+c.id)};
 if(ctx.back==='diary')return {label:'Field diary',icon:'quill',url:ctx.link('diary',c.id)};
 if(ctx.back==='battle')return {label:'Return to battle',icon:'play',url:ctx.link('battle',c.id)};
 if(ctx.back)return {label:'Campaign map',icon:'home',url:ctx.link('atlas',c.id)};
}
function departure(ctx,c){
 const replay=returnLink(ctx,c);
 if(replay)return '<a class="vb-action vb-primary" data-page-link="'+ctx.back+'" href="'+esc(replay.url)+'">'+
  glyph(replay.icon)+'<span>'+replay.label+'</span></a>';
 if(ctx.screen==='opening')return play(ctx,c);
 const target=byId(ctx.nextBattle);
 if(target&&!locked(ctx,target)){
  const resume=pending(ctx,target);
  return link(ctx,resume?'battle':'opening',target,resume?'Resume battle':'Watch opening','play','vb-primary');
 }
 if(c.contract)return link(ctx,'contracts',c,'Contracts','quill','vb-primary');
 if(c.id==='lastkey')return '<a class="vb-action vb-primary" data-page-link="nextAct" href="'+
  esc(lanternRoute(ctx.edition,'map','quarry'))+'">'+glyph('right')+'<span>Act IV · Sunstone Quarry</span></a>';
 const next=story[story.indexOf(c)+1];
 return next?'<a class="vb-action vb-primary" data-page-link="atlas" href="'+esc(ctx.link('atlas',next.id,{from:c.id}))+'">'+
  glyph('home')+'<span>Next district</span></a>':link(ctx,'atlas',c,'Return to map','home','vb-primary');
}

function scene(ctx,c){
 const closing=ctx.screen==='closing',replay=!!ctx.back;
 if(locked(ctx,c)||closing&&!won(ctx,c))return '<section class="vb-missing">'+hourglass+
  '<h2>'+(closing?'Win '+c.title+' to unlock the ending.':c.contract?'Complete '+byId(c.requires).title+' to unlock the opening.':
   'Reach '+c.location+' to unlock the opening.')+'</h2>'+
  (replay?departure(ctx,c):link(ctx,'atlas',mapTarget(ctx,c),'Campaign map','home','vb-primary'))+'</section>';
 const lines=closing?c.closing:c.opening;
 return '<section class="vb-stage" data-place="'+c.id+'">'+
  '<div class="vb-scenery"></div>'+
  '<div class="vb-spoken"><div class="vb-lines" aria-live="polite" aria-atomic="true"></div>'+
  '<div class="vb-pagination">'+
   '<button type="button" data-step="-1" aria-label="Previous line">'+glyph('left')+'</button>'+
   '<span><b data-line>1</b> / '+lines.length+'</span>'+
   '<button type="button" data-step="1" class="vb-action vb-primary">Next '+glyph('play')+'</button>'+
   '<div class="vb-depart" hidden>'+departure(ctx,c)+'</div>'+
   '<button type="button" data-skip>Skip</button>'+
  '</div></div></section>';
}

function reader(root,ctx,c,signal){
 if(signal.aborted)return;
 const closing=ctx.screen==='closing',lines=closing?c.closing:c.opening;
 const replay=!!ctx.back;
 const speech=root.querySelector('.vb-lines');
 if(!speech)return;
 const next=root.querySelector('[data-step="1"]'),prev=root.querySelector('[data-step="-1"]');
 const skip=root.querySelector('[data-skip]'),end=root.querySelector('.vb-depart');
 const backdrop=root.querySelector('.vb-scenery');
 let index=0;
 function turn(i){
  if(i<0)return;
  if(i>=lines.length){
   if(!replay){end.firstElementChild.click();return}
   i=0;
  }
  index=i;
  const {speaker,line}=lines[i];
  const [art,position]=scenery(c.id,closing&&i>=lines.length-2);
  backdrop.style.backgroundImage='url("'+art+'")';
  backdrop.style.backgroundPosition=position;
  backdrop.classList.toggle('vb-closeup',art===city);
  speech.innerHTML=portrait(speaker)+'<div><h2>'+speaker+'</h2><p>'+line+'</p></div>';
  root.querySelector('[data-line]').textContent=i+1;
  prev.disabled=i===0;
  const last=i===lines.length-1;
  if(replay){
   next.innerHTML=last?'Replay '+glyph('replay'):'Next '+glyph('play');
   skip.textContent=last?'Close':'Skip';
  }else{
   const changeFocus=last&&[next,skip].includes(document.activeElement)||!last&&end.contains(document.activeElement);
   next.hidden=skip.hidden=last;end.hidden=!last;
   if(changeFocus)(last?end.firstElementChild:next).focus({preventScroll:true});
  }
 }
 next.addEventListener('click',()=>turn(index+1),{signal});
 prev.addEventListener('click',()=>turn(index-1),{signal});
 skip.addEventListener('click',()=>end.firstElementChild.click(),{signal});
 backdrop.addEventListener('click',()=>turn(index+1),{signal});
 window.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||e.repeat)return;
  const key=e.key,button=e.target.closest?.('a,button');
  if(key==='ArrowRight'||key==='ArrowLeft'||(!button&&(key==='Enter'||key===' '))){
   e.preventDefault();turn(index+(key==='ArrowLeft'?-1:1));
  }
 },{signal});
 turn(0);
}

export function markup(ctx,c=selected(ctx),routes){
 const diary=ctx.screen==='diary';
 if(diary)routes??=townRoutes(ctx,'',()=>c.id);
 const contents=diary?listOfLeaves(ctx,c,routes)+leaf(ctx,c):scene(ctx,c);
 return '<div class="vb vb-'+ctx.screen+'">'+metal+header(ctx,c,routes)+
  '<div class="vb-body">'+contents+'</div>'+(diary?services(ctx,mapTarget(ctx,c),routes):'')+'</div>';
}

export async function mount(root,ctx){
 let c=selected(ctx);
 const diary=ctx.screen==='diary',replay=!diary&&!!ctx.back;
 const controller=new AbortController(),{signal}=controller;
 const routes=diary?townRoutes(ctx,location.search,()=>c.id):null;
 root.innerHTML=markup(ctx,c,routes);
 function setTitle(){
  document.title=c.title+(diary?' · Field diary':'')+' · The Fallow Crown';
 }
 setTitle();
 window.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!e.defaultPrevented&&!document.querySelector('dialog.cinema[open]'))root.querySelector('.vb-back').click();
 },{signal});
 if(diary){
  const buttons=[...root.querySelectorAll('[data-choose]')];
  const reveal=()=>{buttons.find(b=>b.dataset.choose===c.id)?.scrollIntoView({block:'nearest',inline:'nearest'})};
  // Title and running time are a progressive enhancement. The spoken
  // script and its locks still work if the reel catalogue fails to load.
  let describe;
  function labelFilms(){
   if(!describe||signal.aborted)return;
   for(const a of root.querySelectorAll('a.vb-film')){
    const closing=a.dataset.pageLink==='closing',cut=describe(c,closing?'out':'in');
    const seconds=Math.floor(cut.duration),time=document.createElement('time');
    time.dateTime='PT'+seconds+'S';
    time.textContent=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
    a.querySelector('strong').append(time);
    a.querySelector('small').textContent=cut.title;
    a.title=cut.title;
    a.setAttribute('aria-label','Watch '+(closing?'ending':'opening')+' · '+cut.title+' · '+seconds+' seconds');
   }
  }
  import('./films.mjs').then(({reel})=>{describe=reel;labelFilms()}).catch(()=>{});
  function pick(button){
   const next=byId(button.dataset.choose);
   if(!next||next===c)return;
   c=next;
   for(const b of buttons)b.setAttribute('aria-current',b===button?'page':'false');
   root.querySelector('.vb-page').outerHTML=leaf(ctx,c);
   const district=mapTarget(ctx,c).id;
   for(const a of root.querySelectorAll('.vb-head [data-page-link],.vb-services [data-page-link]')){
    a.href=routes.link(a.dataset.pageLink,district);
   }
   history.replaceState(history.state,'',routes.link(ctx.screen,c.id));
   setTitle();labelFilms();reveal();
  }
  for(const button of buttons)button.addEventListener('click',e=>{
   if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
   e.preventDefault();pick(button);
  },{signal});
  window.addEventListener('keydown',e=>{
   if(e.ctrlKey||e.metaKey||e.altKey)return;
   if(e.target.closest?.('.vb-paper')&&!['ArrowRight','ArrowLeft'].includes(e.key))return;
   const i=buttons.findIndex(b=>b.dataset.choose===c.id);
   const dest={ArrowRight:i+1,ArrowDown:i+1,ArrowLeft:i-1,ArrowUp:i-1,Home:0,End:buttons.length-1}[e.key];
   if(!Number.isInteger(dest))return;
   e.preventDefault();
   const b=buttons[Math.max(0,Math.min(dest,buttons.length-1))];
   pick(b);b.focus({preventScroll:true});
  },{signal});
  window.addEventListener('resize',reveal,{signal});
  reveal();
 }else{
  // Only pop a history entry if we came from the exact replay source.
  function leave(a){
   if(!replay&&ctx.screen==='closing')ctx.finishEnding();
   if(replay&&history.length>1&&document.referrer===a.href)history.back();
   else location.replace(a.href);
  }
  for(const a of root.querySelectorAll(replay?'.vb-back,.vb-depart a':'.vb-depart a'))a.addEventListener('click',e=>{
   if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
   e.preventDefault();leave(a);
  },{signal});
  if(!root.querySelector('.vb-spoken'))return ()=>controller.abort();
  const depart=root.querySelector('.vb-depart a');
  try{
   const [{playReel},{reel},{viewSettings}]=await Promise.all([
    import('../shrine/cinema.mjs'),import('./films.mjs'),import('../v2/preferences.mjs')
   ]);
   const cut=reel(c,ctx.screen==='closing'?'out':'in');
   const prefs={...viewSettings(ctx.edition),sound:true};
   const voiceKey='fallow.varda.'+ctx.edition+'.ambience';
   try{prefs.sound=localStorage.getItem(voiceKey)!=='off'}catch{}
   document.title=cut.title+' · The Fallow Crown';
   const onSound=on=>{try{localStorage.setItem(voiceKey,on?'on':'off')}catch{}};
   // Navigate once. Going Back from the battle should return to the map.
   playReel(cut,{signal,profile:ctx.profile,prefs,onSound,replay}).then(result=>{
    if(result==='aborted'||signal.aborted)return;
    if(result==='unavailable')return reader(root,ctx,c,signal);
    leave(depart);
   }).catch(()=>reader(root,ctx,c,signal));
  }catch{
   // Even when a film module cannot be fetched, keep the spoken script
   // and valid campaign destination available to the player.
   reader(root,ctx,c,signal);
  }
 }
 return ()=>controller.abort();
}
