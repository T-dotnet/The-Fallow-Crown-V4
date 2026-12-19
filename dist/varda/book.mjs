// One atlas for both editions. The reader owns the current leaf and the
// current line of dialogue. Only the campaign controller can write a save.
import {revealed,illuminate} from './fog.mjs';
import {metal,arch} from '../shrine/battle-ornaments.mjs';
import {signature} from '../shrine/diary-ink.mjs';
import {esc,glyph,standard,frieze,hourglass} from './hud-art.mjs';
import {headshot} from './town-faces.mjs';
import {chapters,story,contracts} from './story.mjs';
import {places,itinerary,engraving,roman,city,captain,scenery} from './book-art.mjs';

const byId=id=>chapters.find(c=>c.id===id);
const won=(ctx,c)=>ctx.wins.includes(c.id);
const pending=(ctx,c)=>ctx.pending.includes(c.id);
const locked=(ctx,c)=>c.requires&&!ctx.wins.includes(c.requires)&&!won(ctx,c)&&!pending(ctx,c);
const route=c=>c.contract?contracts:story;
const ordinal=c=>roman[route(c).indexOf(c)];
const kind=c=>c.id==='lastkey'?'Captain Veyra':(c.contract?'Contract ':'Battle ')+ordinal(c);
const count=(ctx,list)=>list.filter(c=>won(ctx,c)).length+' / '+list.length;
const href=(ctx,page,id)=>esc(ctx.link(page,id));
const mark=(ctx,c)=>pending(ctx,c)?'play':won(ctx,c)?'confirm':locked(ctx,c)?'lock':'';
const status=(ctx,c)=>pending(ctx,c)?'In progress':won(ctx,c)?'Complete':locked(ctx,c)?'Locked':'';
const playLabel=(ctx,c)=>pending(ctx,c)?'Resume battle':won(ctx,c)?'Replay battle':'Enter battle';
const link=(ctx,screen,c,label,icon,style='')=>'<a class="vb-action '+style+'" data-page-link="'+screen+'" href="'+href(ctx,screen,c.id)+'">'+
 (icon?glyph(icon):'')+'<span>'+label+'</span></a>';
const statusMark=(ctx,c)=>mark(ctx,c)?'<i class="vb-mark vb-'+mark(ctx,c)+'">'+glyph(mark(ctx,c))+'</i>':'';
const play=(ctx,c)=>link(ctx,'battle',c,playLabel(ctx,c),pending(ctx,c)?'play':won(ctx,c)?'replay':'strike','vb-primary');
const opening=(ctx,c,label='Opening')=>link(ctx,'opening',c,label,'quill');
const outcome=(ctx,c)=>won(ctx,c)?link(ctx,'closing',c,'Ending','crown'):'';
const origin=(ctx,c)=>ctx.screen==='atlas'?ctx.menu:ctx.link('atlas',c.id);
const selected=ctx=>byId(ctx.chapter?.id||ctx.id)||byId(ctx.active)||story.find(c=>!won(ctx,c))||story[0];

function services(ctx,c){
 const destinations=[['town','Candle Arcade','Town','home'],['tavern','The Rain Barrel','Tavern','loaf'],
  ['contracts','Contracts','Contracts','quill'],['jobs','Jobs & gear','Jobs','jobs']];
 return '<nav class="vb-services" aria-label="Company">'+destinations.map(([screen,name,short,art])=>
  '<a href="'+href(ctx,screen,c.id)+'" data-page-link="'+screen+'" aria-label="'+name+'">'+glyph(art)+
  '<span class="vb-wide">'+name+'</span><span class="vb-mini">'+short+'</span></a>').join('')+
  '<span class="vb-purse"><i aria-hidden="true">✦</i>'+esc(ctx.profile.silver)+' silver</span></nav>';
}

function header(ctx,c){
 const atlas=ctx.screen==='atlas',diary=ctx.screen==='diary',scene=!diary&&!atlas;
 const title=scene?c.title:diary?'Field diary':'A Queen for an Hour';
 const line=scene?(ctx.screen==='closing'?'Closing':'Opening')+' · '+c.location:
  diary?'Mara Venn · '+count(ctx,chapters)+' notes':'Act III · '+count(ctx,story)+' complete';
 return '<header class="vb-head">'+
  '<a class="vb-back" href="'+esc(origin(ctx,c))+'" aria-label="'+(atlas?'Main menu':'Chapter atlas')+'"'+
  (atlas?'':' data-page-link="atlas"')+'>'+glyph('left')+'</a>'+standard+
  '<div class="vb-heading"><span class="vb-label">'+line+'</span><h1>'+title+'</h1></div>'+
  '<nav aria-label="Campaign">'+(scene?'<a data-page-link="diary" aria-label="Field diary" href="'+href(ctx,'diary',c.id)+'">'+glyph('quill')+'<span>Field diary</span></a>':
   [['save','Save','equip'],['load','Load','replay'],diary?['atlas','Atlas','home']:['diary','Field diary','quill']].map(([s,label,icon])=>
    '<a data-page-link="'+s+'" href="'+href(ctx,s,c.id)+'" aria-label="'+label+'" title="'+label+'">'+glyph(icon)+'<span>'+label+'</span></a>').join(''))+
  '</nav></header>';
}

function map(ctx,c){
 const list=route(c),ids=revealed(ctx,c.id);
 const fog=ids.length<story.length;
 const frame=c.contract?'city':ids.at(-1);
 return '<section class="vb-map" data-frame="'+frame+'" aria-label="'+(c.contract?'Tavern contracts':'Varda · Chapter atlas')+'">'+
  '<div class="vb-plane" id="vb-places"><img class="vb-city" draggable="false" src="'+city+'" alt="">'+itinerary(list)+
  (fog?'<canvas class="vb-clouds" aria-hidden="true"></canvas>':'')+
  list.map(entry=>{
   const {point:[x,y],label}=places[entry.id];
   const state=status(ctx,entry);
   const hide=!c.contract&&!ids.includes(entry.id);
   return '<a class="vb-pin"'+(hide?' hidden':'')+' data-choose="'+entry.id+'" href="'+href(ctx,'atlas',entry.id)+'" style="--x:'+x+'%;--y:'+y+'%" '+
    'aria-current="'+(entry===c?'step':'false')+'" aria-label="'+entry.title+', '+entry.location+(state?', '+state:'')+'">'+
    '<span class="vb-impression">'+engraving(entry.id)+statusMark(ctx,entry)+'</span>'+
    '<span class="vb-pin-label"><b>'+ordinal(entry)+'</b><span>'+label+'</span></span></a>';
  }).join('')+'</div>'+
  (fog&&!c.contract?'<button class="vb-action vb-overview" type="button" data-overview aria-expanded="false" aria-controls="vb-places">'+
   glyph('inspect')+'<span>Show all</span></button>':'')+
  (c.contract?'<a class="vb-main-road" href="'+href(ctx,'atlas',story.find(q=>!won(ctx,q))?.id||'lastkey')+'">'+glyph('left')+' Main road</a>':'')+'</section>';
}

function detail(ctx,c){
 const label=status(ctx,c),boss=c.id==='lastkey';
 const actions=locked(ctx,c)?link(ctx,'atlas',byId(c.requires),'Complete '+byId(c.requires).title,'lock'):
  play(ctx,c)+opening(ctx,c)+outcome(ctx,c);
 return '<article class="vb-detail" data-place="'+c.id+'" aria-labelledby="vb-title">'+
  '<div class="vb-plate'+(boss?' vb-captain':'')+'" style="background-position:'+places[c.id].detail+'">'+
  (label?'<span class="vb-status">'+glyph(mark(ctx,c))+label+'</span>':'')+'</div>'+
  '<div class="vb-copy">'+frieze+'<div class="vb-label">'+kind(c)+'<i></i>'+c.location+'</div>'+
  '<h2 id="vb-title">'+c.title+'</h2><p>'+c.brief+'</p>'+
  '<p class="vb-tip">'+c.tip+'</p></div>'+
  '<div class="vb-actions">'+actions+'</div></article>';
}

function listOfLeaves(ctx,c){
 return '<nav class="vb-leaves" aria-label="Field notes">'+[story,contracts].map((group,i)=>
  '<h2 class="vb-label">'+(i?'The Rain Barrel':'A Queen for an Hour')+'</h2>'+
  group.map(entry=>'<a href="'+href(ctx,'diary',entry.id)+'" data-choose="'+entry.id+'" aria-current="'+(c===entry?'page':'false')+'">'+
   '<span>'+ordinal(entry)+'</span>'+engraving(entry.id)+'<strong>'+entry.title+'</strong>'+statusMark(ctx,entry)+'</a>').join('')
 ).join('')+'</nav>';
}

function leaf(ctx,c){
 const done=won(ctx,c);
 return '<article class="vb-page" aria-labelledby="vb-title">'+
  '<div class="vb-paper"><div class="vb-print">'+engraving(c.id)+'</div>'+
  '<div class="vb-label">'+kind(c)+'<i></i>'+c.location+'</div><h2 id="vb-title">'+c.title+'</h2>'+
  (done?'<blockquote>'+c.note+'</blockquote><p class="vb-sign" role="img" aria-label="Mara Venn">'+signature+'</p>':
    '<p class="vb-unread">'+(locked(ctx,c)?'The Rain Barrel posts this contract after '+byId(c.requires).title+'.':'Mara will write here after the battle.')+'</p>')+
  '<section class="vb-field"><h3>On the field</h3><p>'+c.tip+'</p></section></div>'+
  '<div class="vb-actions">'+(locked(ctx,c)?link(ctx,'atlas',byId(c.requires),'Go to '+byId(c.requires).title,'lock'):
    link(ctx,'atlas',c,'Atlas','home')+opening(ctx,c)+outcome(ctx,c))+'</div></article>';
}

const faces={Mara:'mara',Sela:'mage',Tovin:'guard',Ivo:'archer',Ana:'healer',Marko:'marshal',Lida:'torch'};
const devices={Sera:'quill',Sima:'loaf',Councillor:'crown',Surveyor:'equip',Marko:'guard',Lida:'lantern'};
function portrait(speaker){
 const id=faces[speaker];
 const url=id==='mara'?'/shrine/art/mara-face.webp':id==='torch'||id==='marshal'?headshot(id):id?'/shrine/art/ally-'+id+'.jpg':'';
 const art=speaker==='Veyra'?'<i style="background-image:url('+captain+')"></i>':
  url?'<img src="'+esc(url)+'" alt="">':glyph(devices[speaker]||'quill');
 return '<div class="vb-speaker" aria-hidden="true">'+art+arch+'</div>';
}

function departure(ctx,c){
 if(ctx.screen==='opening')return play(ctx,c);
 if(c.contract)return link(ctx,'contracts',c,'Contracts','quill','vb-primary');
 const next=story[story.indexOf(c)+1];
 return next?link(ctx,'opening',next,'Next chapter','play','vb-primary'):link(ctx,'atlas',c,'Return to atlas','home','vb-primary');
}

function scene(ctx,c){
 const closing=ctx.screen==='closing';
 if(locked(ctx,c)||closing&&!won(ctx,c))return '<section class="vb-missing">'+hourglass+
  '<h2>Complete '+(locked(ctx,c)?byId(c.requires).title:c.title)+' to read this scene.</h2>'+
  link(ctx,'atlas',locked(ctx,c)?byId(c.requires):c,'Chapter atlas','home','vb-primary')+'</section>';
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
 const closing=ctx.screen==='closing',lines=closing?c.closing:c.opening;
 const speech=root.querySelector('.vb-lines');
 if(!speech)return;
 const next=root.querySelector('[data-step="1"]'),prev=root.querySelector('[data-step="-1"]');
 const skip=root.querySelector('[data-skip]'),end=root.querySelector('.vb-depart');
 const backdrop=root.querySelector('.vb-scenery');
 let index=0;
 function turn(i){
  if(i<0)return;
  if(i>=lines.length){end.firstElementChild.click();return}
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
  const changeFocus=last&&[next,skip].includes(document.activeElement)||!last&&end.contains(document.activeElement);
  next.hidden=skip.hidden=last;end.hidden=!last;
  if(changeFocus)(last?end.firstElementChild:next).focus({preventScroll:true});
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

export function markup(ctx,c=selected(ctx)){
 const diary=ctx.screen==='diary',atlas=ctx.screen==='atlas';
 const contents=diary?listOfLeaves(ctx,c)+leaf(ctx,c):atlas?map(ctx,c)+detail(ctx,c):scene(ctx,c);
 return '<div class="vb vb-'+ctx.screen+'">'+metal+header(ctx,c)+
  '<div class="vb-body">'+contents+'</div>'+(diary||atlas?services(ctx,c):'')+'</div>';
}

export function mount(root,ctx){
 let c=selected(ctx);
 const diary=ctx.screen==='diary',atlas=ctx.screen==='atlas';
 const controller=new AbortController(),{signal}=controller;
 root.innerHTML=markup(ctx,c);
 function setTitle(){
  document.title=(diary?'Field diary':atlas?'A Queen for an Hour':c.title)+' · The Fallow Crown';
 }
 setTitle();
 window.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!e.defaultPrevented)root.querySelector('.vb-back').click();
 },{signal});
 if(diary||atlas){
  const buttons=[...root.querySelectorAll('[data-choose]')];
  const map=root.querySelector('.vb-map'),overview=root.querySelector('[data-overview]');
  const journey=buttons.filter(b=>!b.hidden);
  if(map)illuminate(map,ctx,signal);
  function expand(open){
   if(!overview)return;
   map.classList.toggle('vb-open',open);
   overview.setAttribute('aria-expanded',String(open));
   overview.querySelector('span').textContent=open?'My route':'Show all';
   for(const b of buttons)b.hidden=!open&&!journey.includes(b);
   if(!open&&!journey.some(b=>b.dataset.choose===c.id))pick(journey.at(-1));
  }
  overview?.addEventListener('click',()=>expand(!map.classList.contains('vb-open')),{signal});
  const reveal=()=>{if(diary)buttons.find(b=>b.dataset.choose===c.id)?.scrollIntoView({block:'nearest',inline:'nearest'})};
  function pick(button){
   const next=byId(button.dataset.choose);
   if(!next||next===c)return;
   if(button.hidden)expand(true);
   c=next;
   for(const b of buttons)b.setAttribute('aria-current',b===button?(diary?'page':'step'):'false');
   root.querySelector(diary?'.vb-page':'.vb-detail').outerHTML=diary?leaf(ctx,c):detail(ctx,c);
   for(const a of root.querySelectorAll('.vb-head [data-page-link],.vb-services [data-page-link]')){
    a.href=ctx.link(a.dataset.pageLink,c.id);
   }
   history.replaceState(history.state,'',ctx.link(ctx.screen,c.id));
   reveal();
  }
  for(const button of buttons)button.addEventListener('click',e=>{
   if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
   e.preventDefault();pick(button);
  },{signal});
  window.addEventListener('keydown',e=>{
   if(e.ctrlKey||e.metaKey||e.altKey)return;
   const i=buttons.findIndex(b=>b.dataset.choose===c.id);
   const dest={ArrowRight:i+1,ArrowDown:i+1,ArrowLeft:i-1,ArrowUp:i-1,Home:0,End:buttons.length-1}[e.key];
   if(!Number.isInteger(dest))return;
   e.preventDefault();
   const b=buttons[Math.max(0,Math.min(dest,buttons.length-1))];
   pick(b);b.focus({preventScroll:true});
  },{signal});
  window.addEventListener('resize',reveal,{signal});
  reveal();
 }else reader(root,ctx,c,signal);
 return ()=>controller.abort();
}
