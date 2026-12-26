import {isV5} from '../v5/film/edition.mjs';
import {nextPortrait} from '../shrine/village-party.mjs';
import {destination,localNav,linkSigns} from '../v5/village-nav.mjs';
import {companyLink,folioLink} from '../v4/company/routes.mjs';
import {campaign3,isV4} from '../v3/routes.mjs';
import {campaignArt} from '../shrine/campaign-art.mjs';
import {arch,metal} from '../shrine/battle-ornaments.mjs';
import {supplies} from '../shrine/provisions.mjs';
import {bulk,mount as mountExchange,provisions} from '../shrine/exchange.mjs';
import {companionInfo,supplyText} from '../v2/acts/kit.mjs';
import {candidates,exchange,headshot,newcomer,job,item,capitalGear,purseFor} from './gear.mjs';
import {esc,glyph,standard,frieze} from './hud-art.mjs';
import {engraving,places} from './book-art.mjs';
import {seal} from './town-plates.mjs';
import {vestry} from './town-vestry.mjs';
import {workshop} from './workshop-ui.mjs';
import {inlay} from './town-inlay.mjs';
import {plaza} from './town-arcade.mjs';
import {townRoutes,battleAction} from './town-routes.mjs';
import {viewSettings} from '../v2/preferences.mjs';

const accents=globalThis.document?.documentElement?.dataset?.edition==='v3'?
 import('../v3/settlements/accent.mjs').catch(()=>null):null;

const names={town:'Candle Arcade',market:'Gilt &amp; Glass',tavern:'The Rain Barrel',contracts:'Tavern contracts',jobs:'Royal Vestry',workshop:'The Gilt Hide'};
const lines={town:'Act III · Varda',market:'Buy &amp; sell',tavern:'Recruit companions',contracts:'Optional missions',jobs:'Jobs &amp; gear',workshop:'Craft equipment'};
const silver=n=>'<span class="silver" aria-label="'+n+' silver" title="'+n+' silver">'+glyph('coin')+n+' <span>silver</span></span>';
const ally=id=>candidates.find(c=>c.id===id);
const likeness=id=>headshot(id)||'/shrine/art/ally-'+id+'.jpg';
const face=id=>'<span class="cameo"><img draggable="false" src="'+likeness(id)+'" alt="">'+arch+'</span>';
const press=(act,id,label,style='cut',attrs='')=>'<button class="'+style+'" data-do="'+act+'" data-id="'+id+'" '+attrs+'>'+label+'</button>';
const go=(href,label,style='cut',attrs='')=>'<a href="'+esc(href)+'" class="'+style+'" '+attrs+'>'+label+'</a>';

// An open place should offer someone who can fill it immediately.
export function waitingCompanion(p){
 const free=candidates.filter(c=>!p.party.includes(c.id));
 return (free.find(c=>p.roster.includes(c.id))||free.find(c=>c.id==='torch')||free[0])?.id;
}

export function mount(root,ctx){
 const third=campaign3();
 const improved=isV5()&&ctx.screen!=='jobs';
 const services=['tavern','market','contracts','workshop'];
 if(isV4()&&ctx.screen==='jobs'&&['#gems','#bag','#summons'].includes(location.hash)){
  const seat=new URLSearchParams(location.search).get('seat');
  const code=location.hash==='#gems'?ctx.profile.party?.[['ivo','sela'].indexOf(seat)]:undefined;
  location.replace(folioLink(location.hash.slice(1),'job-'+ctx.profile.job,'',code));
  return;
 }
 if(isV4()&&ctx.screen==='jobs'&&/^#skills(?:-|$)/.test(location.hash)){
  const school=job(location.hash.slice(8))?.id||ctx.profile.job;
  location.replace(folioLink(location.hash==='#skills'?'setup':'skills','job-'+school,school));
  return;
 }
 const {screen,chapters,wins,deployed}=ctx;
 const outside=screen==='town'||screen==='market';
 const fitting=screen==='jobs'?ctx.fitting:null;
 const title=fitting?.title||names[screen],portrait=['tavern','jobs','workshop'].includes(screen);
 const contractList=chapters.filter(c=>c.contract);
 const available=contractList.filter(c=>wins.includes(c.requires)&&!wins.includes(c.id));
 const chapter=id=>chapters.find(c=>c.id===id);
 const show=id=>chapter(id)?.title;
 let p=ctx.profile,selected=ally(new URLSearchParams(location.search).get('companion'))?.id||'torch',draw,timer;
 const view=()=>screen==='tavern'?selected:book?.fragment()||'';
 const routeQuery=new URLSearchParams(location.search);
 // A standalone notice has no earlier tavern visit to return to.
 if(improved&&screen==='contracts'&&!ctx.back&&!routeQuery.has('via'))routeQuery.set('via','town');
 const {back,link,returnHref}=fitting?{link:ctx.link,returnHref:ctx.link('town')}:townRoutes(ctx,routeQuery,view);
 const $=q=>root.querySelector(q);
 const notice=(text,error=false)=>{
  const bar=$('.mn-note');
  clearTimeout(timer);
  bar.dataset.error=error;
  bar.textContent=text;
  if(!error)timer=setTimeout(()=>bar.textContent='',3300);
 };
 function commit(next,note,focus,operation){
  if(next===p)return notice(note);
  const before=p;
  const saved=fitting?fitting.save(...operation):ctx.save(next);
  if(!saved)return notice('Could not save. Reload this page to check the campaign before trying again.',true);
  p=ctx.profile;
  refresh({focus,keep:true});
  notice(note);
  accents?.then(m=>m?.afterSave(root,before,next));
 }
 const exits={town:['jobs','menu'],tavern:['jobs','market'],jobs:['market','tavern'],
  workshop:['bag','gear'],contracts:['town','jobs','tavern'],market:['jobs','tavern']};
 // Keep a direct route to the square on deep links, without duplicating Back.
 const shortcuts=improved?(screen==='workshop'?['bag','gear']:['jobs','menu']):isV4()&&!fitting&&screen==='jobs'?['workshop','town'].filter(page=>page!==back):fitting?Object.keys(fitting.links):screen==='town'?exits.town:
  [...new Set(['town',...exits[screen]])].filter(id=>id!==back).slice(0,2);
 const hasCompany=isV4()||isV5();
 const companyHref=()=>companyLink(link('jobs'),location.pathname+location.search+location.hash);
 const quick=id=>{
  if(id==='jobs'&&hasCompany)return go(companyHref(),glyph('jobs')+'<span>Company</span><span class="mn-mini">Company</span>','cut quick','aria-label="Company" data-service="jobs"');
  const [mark,text]=fitting?.links[id]||{diary:['quill','Field diary'],menu:['crown','Menu'],town:['home','Town'],market:['store','Market'],workshop:['hammer','Workshop'],
   tavern:['hire','Tavern'],jobs:['jobs','Jobs &amp; gear'],
   gear:['armor','Gear'],bag:['bag','Bag']}[id];
  const href=id==='menu'?ctx.menu:['gear','bag'].includes(id)?link('jobs')+'#'+id:fitting&&third?link(id,view()):link(id);
  const short=id==='jobs'?'Jobs':id==='diary'?'Diary':text;
  return go(href,glyph(mark)+'<span>'+text+'</span><span class="mn-mini">'+short+'</span>','cut quick','aria-label="'+text+'" title="'+text+'"');
 };
 const target=improved&&back==='town'?'Village':fitting?.target||{atlas:'Act III map',chapters:'Chapter select',battle:'Battle',closing:'Ending',diary:'Field diary'}[back]||names[back];
 const shortTarget=improved&&back==='town'?'Village':{atlas:'Map',chapters:'Chapters',battle:'Battle',closing:'Ending',diary:'Diary',town:'Town',jobs:'Jobs',market:'Market',
  workshop:'Forge',contracts:'Contracts',tavern:'Tavern'}[back]||fitting?.target||'Back';
 // Tabs are siblings. Preserve the road into town without turning each
 // switch into another stop on the way out.
 const square=improved&&screen!=='town'?townRoutes({...ctx,screen:'town'},location.search):null;
 const rooms=square?localNav(screen,services,(id,text)=>go(square.link(id),text,'v-link')):'';
 const top='<header class="mn-head">'+go(returnHref,glyph('left')+'<span>'+target+'</span><span class="mn-mini">'+shortTarget+'</span>',
  'cut mn-back','aria-label="Back to '+target+'" title="Back to '+target+'"')+
  (screen==='town'?'':standard)+'<div><small>'+(fitting?.subtitle||lines[screen])+'</small><h1>'+title+'</h1></div>'+
  '<nav aria-label="Campaign"></nav></header>'+rooms;
 const tools=[['left','Turn left'],['right','Turn right'],['out','Zoom out'],['in','Zoom in'],['reset','Reset view']].map(([op,text])=>
  '<button data-turn="'+op+'" aria-label="'+text+'" title="'+text+'">'+glyph(op==='left'||op==='right'?'replay':op)+'</button>').join('');
 const stage='<figure data-scene="loading"><img class="portrait-art" alt="">'+
  '<canvas tabindex="0" role="img" aria-describedby="mn-controls"></canvas>'+
  '<p class="reader" id="mn-controls">Drag to turn. Pinch or scroll to zoom. Use the arrows to turn or adjust height, plus and minus to zoom, and Home to reset.</p>'+
  '<div class="view-tools">'+tools+'</div>'+press('expand','',glyph('focus'),'expand cut','aria-label="Enlarge preview" aria-pressed="false"')+
  '<div class="mn-inset"></div><figcaption></figcaption>'+
  (screen==='jobs'&&ctx.edition!=='1'&&isV4()?'<a class="cut cp-characters">Characters</a>':'')+'</figure>';
 const island='<canvas class="mn-island" '+(screen==='town'?'role="img" aria-label="Candle Arcade, the merchants’ quays in Varda" aria-describedby="town-controls"':'aria-hidden="true"')+'></canvas>';
 root.innerHTML='<div class="arcade '+screen+(improved?' v-improved':'')+'">'+metal+(outside?plaza(campaignArt('feast'))+island:'')+top+
  '<div class="mn-main">'+(portrait?stage:'')+'<div class="mn-sheet"></div></div>'+
  '<p role="status" class="mn-note"></p><dialog aria-labelledby="mn-prompt"></dialog></div>';
 if(improved)linkSigns(root);
 if(outside){
  const field=$('.mn-field'),image=field.querySelector('img');
  const fallback=()=>field.parentElement.classList.add('unavailable');
  if(image.complete&&!image.naturalWidth)fallback();
  else image.addEventListener('error',fallback,{once:true});
  if(!ctx.capture&&!viewSettings(ctx.edition).reduce)field.classList.add('lit');
 }
 document.title=$('.mn-head h1').textContent+' · The Fallow Crown';
 const sheet=$('.mn-sheet'),dialog=$('dialog'),figure=$('figure');
 const setup={press,go,link,commit,open,dialog,fitting,returnHref,start:location.hash.slice(1)||(fitting&&third?new URLSearchParams(location.search).get('fitting')||'':'')};
 const book=screen==='jobs'?vestry(setup):screen==='workshop'?workshop(setup):null;
 function company(){
  return '<div class="company" role="group" aria-label="Deployed companions">'+[0,1].map(i=>{
   const c=ally(p.party[i]),ar='aria-label="'+(c?'View '+c.name:'Choose a companion')+'"';
   const contents=c?face(c.id):'<span aria-hidden="true">+</span>';
   const pick=c?.id||(third?waitingCompanion(p):undefined);
   return screen==='tavern'?press('ally',pick||'torch',contents,'holder',ar):go(link('tavern',ctx.id,{companion:pick}),contents,'holder',ar);
  }).join('')+'</div>';
 }
 function town(){
  const signs=['workshop','jobs','tavern','market'].map(id=>go(id==='jobs'&&hasCompany?companyHref():link(id),seal(id)+
   (improved&&id!=='jobs'?'<span>'+names[id]+'<small>'+({workshop:'Workshop · Craft',tavern:'Tavern · Hire',market:'Market · Trade'}[id])+'</small></span>':
   '<span>'+(hasCompany&&id==='jobs'?'Company':isV4()&&id==='workshop'?'Workshop':names[id])+'<small>'+(hasCompany&&id==='jobs'?'Formation &amp; gear':lines[id])+'</small></span>'),'cut port','data-shop="'+id+'"')).join('');
  const lens=[['in','Zoom in'],['out','Zoom out'],['reset','Reset view']].map(([op,title])=>
   '<button class="cut" data-lens="'+op+'" aria-label="'+title+'" title="'+title+'">'+glyph(op)+'</button>').join('');
  const next=ctx.chapter;
  const {pending:resume,ending,href}=battleAction(ctx,next.id);
  const [action,mark]=ending?['Watch ending','play']:resume?['Resume','play']:
   wins.includes(next.id)?['Replay','replay']:[improved?'Next battle':'To battle','strike'];
  const departure=next.contract&&!resume&&!wins.includes(next.id)&&!wins.includes(next.requires)?
   go(link('contracts'),glyph('lock')+'View contract','cut primary'):
   go(href,glyph(mark)+'<span>'+action+'<small>'+next.title+'</small></span>','cut primary');
  const noticeHint=available.length?available.length+' open':contractList.some(c=>wins.includes(c.id))?'Replay':'0 open';
  const directory=improved?'<nav class="v-ways" aria-label="Village services">'+services.map(id=>
   go(link(id),destination(id,iconFor(id),id==='contracts'?noticeHint:undefined),'v-way','data-service="'+id+'"')
  ).join('')+'</nav>':'';
  function iconFor(id){return id==='contracts'?glyph('quill'):seal(id)}
  return '<p class="reader" id="town-controls">Drag or use arrow keys to pan. Pinch, scroll or use plus and minus to zoom. Home resets the view.</p>'+
   '<div class="mn-crossing">'+quick('diary')+
   (improved?(back==='atlas'?'':go(link('atlas'),glyph('map')+'Map','cut')):go(link('contracts'),glyph('quill')+'Contracts'+(available.length?' <b>'+available.length+'</b>':''),'cut to-notices','aria-label="Tavern contracts"'))+
   '<div class="mn-lens" role="group" aria-label="Village view">'+lens+'</div></div>'+
   '<nav class="shops" aria-label="Candle Arcade">'+signs+'</nav>'+
   '<footer class="landing">'+company()+'<div class="march"><small>Travelling company</small><b>'+p.party.length+' of 2 deployed</b></div>'+
   (improved?directory+departure:'<nav aria-label="Village actions">'+go(link('tavern'),glyph('hire')+'Recruit')+go(link('market'),glyph('trade')+'Trade')+
   go(link('atlas'),glyph('map')+'Act III map')+departure+'</nav>')+'</footer>';
 }
 function bagCount(){
  const total=supplies.reduce((count,i)=>count+p.bag[i.id],0);
  return total+(total===1?' item':' items')+' in bag';
 }
 function market(){
  return '<aside class="trader">'+seal('market')+'<blockquote>“Bring back the bottle. My daughter painted that little gold cross by hand.”</blockquote>'+frieze+'</aside>'+
   '<section class="stock"><div class="roll"><div class="provisions"></div></div>'+
   '<footer><span data-count>'+bagCount()+'</span>'+go(link('atlas'),glyph('map')+'Act III map','cut primary')+'</footer></section>';
 }
 function provisionsCounter(){
  mountExchange($('.stock .provisions'),{
   read:()=>provisions(p,supplies,supplyText),
   note:deployed.length?'Supplies are available when you resume.':'Mara can use one item per round.',
   trade(mode,id,n){
    const result=bulk(p,mode,id,n,exchange);
    if(!result.ok)return result;
    if(!ctx.save(result.next))return {ok:false,reason:'Could not save. Reload this page to check the campaign before trying again.'};
    p=ctx.profile;
    $('.stock [data-count]').textContent=bagCount();
    return result;
   }
  });
 }
 function contracts(){
  const patrons={courier:'Lida Wick',salvage:'Marko Quay',toll:'Sera'};
  // These are the same three districts the atlas reveals for the notices.
  const plates={courier:'witness',salvage:'feast',toll:'lastkey'};
  return '<section class="notices" aria-label="Optional missions">'+contractList.map(c=>{
   const {pending:hold,ending,href}=battleAction(ctx,c.id);
   const won=wins.includes(c.id),ready=wins.includes(c.requires)||won||deployed.includes(c.id);
   const loot=capitalGear.find(g=>g.drop===c.id);
   const reward=silver(purseFor(c.id,won))+(loot?'<span>'+glyph(loot.id)+loot.name+(won?' · owned':'')+'</span>':'');
   const action=ready?go(href,
    glyph(hold||ending?'play':won?'replay':'strike')+(ending?'Watch ending':hold?'Resume':won?'Replay':'Accept contract'),'cut primary','aria-label="'+(ending?'Watch ending before ':hold?'Resume ':won?'Replay ':'Accept ')+c.title+'"'):
    go(link('atlas',c.requires),glyph('lock')+'Clear '+show(c.requires),'cut');
   return '<article data-contract="'+c.id+'" aria-labelledby="mn-'+c.id+'"><div class="view" style="--crop:'+places[c.id].detail+'">'+
    '<img loading="lazy" decoding="async" alt="" src="'+esc(campaignArt(plates[c.id]))+'">'+
    '<i>'+engraving(c.id)+'</i><span>'+c.location+'</span></div>'+
    '<div class="terms"><small>'+patrons[c.id]+(won?' · Completed':hold?' · Underway':'')+'</small><h2 id="mn-'+c.id+'">'+c.title+'</h2><p>'+c.brief+'</p></div>'+
    '<div class="bounty">'+reward+'</div>'+action+'</article>';
  }).join('')+'</section>';
 }
 function tavern(){
  const c=ally(selected),kit=newcomer(c.id)||companionInfo(c.id);
  const active=p.party.includes(c.id),hired=p.roster.includes(c.id),full=p.party.length===2,short=!hired&&c.cost>p.silver;
  const act=!hired?'hire':active?'bench':full?'swap':'deploy';
  const label={hire:'Hire · '+c.cost+' silver',deploy:'Deploy '+kit.name,bench:'Move to reserve',swap:'Swap in '+kit.name}[act];
  const note=short?'Need '+(c.cost-p.silver)+' more silver.':
   third&&!hired?(full?'Joins reserve':'Joins the party')+' · '+(p.silver-c.cost)+' silver left.':!hired&&full?'New hires wait in reserve.':
   active?'You can redeploy for free.':full?'Choose who moves to reserve.':'Changes apply at battle start.';
  const rail=candidates.map(r=>{
   const selected=c.id===r.id,deployed=p.party.includes(r.id),owned=p.roster.includes(r.id);
   const price=deployed?'In party':owned?'Reserve':r.cost+' silver';
   const title=r.name+' · '+price;
   return press('ally',r.id,face(r.id)+'<b>'+r.name.split(' ')[0]+'</b><small>'+(deployed?glyph('confirm'):'')+
    (owned?price:glyph('coin')+r.cost)+'</small>','candidate'+(deployed?' deployed':''),
    'aria-label="'+title+'" title="'+title+'" aria-pressed="'+selected+'"');
  }).join('');
  const arts=kit.arts.map(a=>'<div class="talent">'+glyph(a.id)+'<div><h3>'+a.label+' <small>· '+a.cost+' Focus</small></h3>'+
   '<p>'+a.description+'</p></div></div>').join('');
  const browse=improved?
   '<div class="v-roster"><b>Companions</b><span>'+p.party.length+' / 2 in party</span></div>':
   '<div class="mn-browse" role="group" aria-label="Browse companions">'+
   press('browse','previous',glyph('left'),'mn-cycle','aria-label="Previous companion" title="Previous companion"')+
   '<b>Companions<small>'+(candidates.indexOf(c)+1)+' / '+candidates.length+'</small></b>'+
   press('browse','next',glyph('right'),'mn-cycle','aria-label="Next companion" title="Next companion"')+'</div>';
  return (improved?browse:'<div class="inn-tabs">'+browse+go(link('contracts'),glyph('quill')+'Contracts'+(available.length?' · '+available.length:''),'cut')+'</div>')+
   '<div class="gallery" role="group" aria-label="Companions">'+rail+'</div>'+
   '<section aria-label="Companion details" class="roll" tabindex="0"><div class="bio"><small>'+c.title+'</small><h2>'+c.name+'</h2>'+
   '<p>'+c.bio+'</p>'+(hired?'<blockquote>“'+c.oath+'”</blockquote>':'')+'</div>'+
   '<div class="stats"><span>'+kit.hp+' HP</span><span>Move '+kit.move+'</span><span>Range '+kit.range+'</span><span>Power '+kit.power+'</span></div>'+arts+'</section>'+
   '<footer><div class="party">'+company()+(third&&full?press('reorder','','Switch<br>places','mn-order','aria-label="Switch companion places"'):'<span>'+p.party.length+' / 2</span>')+'</div>'+
   press(act,c.id,glyph(active?'undo':act==='swap'?'reset':'confirm')+label,'cut primary',short?'disabled':'')+'<small>'+note+'</small></footer>';
 }
 function open(title,contents){
  dialog.innerHTML='<div class="heading"><h2 id="mn-prompt">'+title+'</h2>'+
   press('close','',glyph('close'),'cut','aria-label="Close" autofocus')+'</div>'+contents;
  dialog.showModal();
  dialog.scrollTop=0;
 }
 function showcase(){
  if(!figure)return;
  const fit=book?book.outfit(p):{recruit:selected};
  const c=ally(fit.recruit);
  const id=c?c.id:'mara';
  const art=$('.portrait-art'),canvas=$('canvas');
  const label=c?c.name:['Mara Venn',job(fit.job).name,item(fit.weapon).name,item(fit.shield).name].join(' · ');
  canvas.setAttribute('aria-label',label);
  if(art.dataset.actor!==id){
   art.dataset.actor=id;
   art.src=c?likeness(c.id):headshot('mara')||'/shrine/art/mara.webp';
  }
  const characters=isV4()&&$('.cp-characters');
  if(characters){
   const current=location.pathname+location.search+'#'+book.fragment();
   const pick=({archer:'ivo',mage:'sela'})[id]||id;
   characters.href=companyLink(current)+'&pick='+encodeURIComponent(pick);
  }
  $('figcaption').textContent=c?c.name:book.caption(p);
  const inset=$('.mn-inset'),piece=book?.illustration(p);
  if(inset.dataset.piece!==(piece||'')){
   inset.dataset.piece=piece||'';
   inset.innerHTML=piece?inlay(piece):'';
  }
  draw?.(fit);
 }
 function refresh({focus,keep=false,reveal=false,initial=false}={}){
  const el=document.activeElement;
  const key=el?.dataset.do?el.dataset.do+':'+el.dataset.id:null;
  const old=$('.roll'),top=keep?old?.scrollTop||0:0,left=$('.gallery')?.scrollLeft||0;
  const panelTop=keep?sheet.scrollTop:0;
  const warning=deployed.length&&portrait?
   '<p class="waiting">Restart ongoing battles to change party, gear or skills.</p>':'';
  sheet.innerHTML=(book?book.render(p):({town,market,contracts,tavern})[screen]())+warning;
  $('.mn-head nav').innerHTML=(screen==='market'?'':'<div class="wallet">'+silver(p.silver)+'</div>')+shortcuts.map(quick).join('');
  if(portrait&&(!fitting||third)&&!initial){
   // The browser's own Back and refresh should reopen the same preview.
   const url=new URL(location.href);
   if(screen==='tavern')url.searchParams.set('companion',selected);
   else {
    url.hash=view();
    if(book?.socketView){
     const state=book.socketView();
     if(state){url.searchParams.set('seat',state.seat);url.searchParams.set('socket',state.socket)}
     else{url.searchParams.delete('seat');url.searchParams.delete('socket')}
    }
   }
   if(url.href!==location.href)history.replaceState(history.state,'',url);
  }
  if(screen==='market')provisionsCounter();
  const roll=$('.roll');
  if(roll)roll.scrollTop=top;
  sheet.scrollTop=panelTop;
  const rail=$('.gallery');
  if(rail)rail.scrollLeft=left;
  const next=focus?sheet.querySelector(focus):[...sheet.querySelectorAll('button:enabled')].find(b=>b.dataset.do+':'+b.dataset.id===key);
  next?.focus({preventScroll:true});
  if(reveal||focus){
   const item=sheet.querySelector('.gear-option[aria-pressed=true]');
   (third&&reveal&&item?item:next||item)?.scrollIntoView({block:'nearest',inline:'nearest'});
  }
  if(rail){
   const chosen=rail.querySelector('[aria-pressed=true]');
   if(chosen){
    const tile=chosen.getBoundingClientRect(),area=rail.getBoundingClientRect();
    if(tile.left<area.left)rail.scrollLeft-=area.left-tile.left;
    else if(tile.right>area.right)rail.scrollLeft+=tile.right-area.right;
   }
  }
  showcase();
 }
 function expand(on){
  const b=$('.expand');
  $('.arcade').classList.toggle('large',on);
  sheet.inert=on;
  $('.mn-head').inert=on;
  if(rooms)$('.v-local').inert=on;
  b.innerHTML=glyph(on?'close':'focus');
  b.setAttribute('aria-pressed',on);
  b.setAttribute('aria-label',on?'Close preview':'Enlarge preview');
 }
 function choose(b){
  const {do:act,id}=b.dataset;
  if(act==='expand')return expand(!sheet.inert);
  if(act==='close')return dialog.close();
  if(book&&isV4()&&screen==='jobs'&&id==='skills'&&act==='view'){
   const at=book.fragment(),school=at.startsWith('job-')?at.slice(4):p.job;
   location.assign(folioLink(school!==p.job?'skills':'setup',at,school));
   return;
  }
  if(book)return book.choose(act,id,p,refresh);
  if(third&&act==='reorder'&&screen==='tavern'&&p.party.length===2)
   return commit({...p,party:[p.party[1],p.party[0]]},'Companions switched places.','.mn-order');
  if(act==='browse'){
   const index=candidates.indexOf(ally(selected)),count=candidates.length;
   selected=candidates[(index+count+(id==='next'?1:-1))%count].id;
   return refresh();
  }
  if(act==='ally'){selected=id;return refresh()}
  if(act==='swap')return open('Deploy '+ally(id).name,'<p>Who will move to reserve?</p>'+p.party.map(out=>
   press('replace',out,face(out)+ally(out).name+' '+glyph('right'),'swap-row')).join(''));
  if(act==='replace')dialog.close();
  const quote=act==='replace'?exchange(p,'swap',selected,id):exchange(p,act,id);
  commit(quote.next,quote.note,screen==='tavern'?'.candidate[aria-pressed=true]':undefined);
 }
 root.addEventListener('click',e=>{
  const tab=rooms&&e.target.closest('a.v-link');
  if(tab&&!e.defaultPrevented&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey){
   e.preventDefault();location.replace(tab.getAttribute('href'));return;
  }
  const b=e.target.closest('button[data-do]:enabled');
  if(b)choose(b);
 });
 document.addEventListener('keydown',e=>{
  if(dialog.open||e.target.closest?.('dialog[open]')||e.defaultPrevented||e.metaKey||e.altKey||e.ctrlKey)return;
  if(e.key==='Escape'){
   if(e.repeat||e.target.matches?.('input[type=search]')&&e.target.value)return;
   e.preventDefault();
   if(sheet.inert){expand(false);$('.expand').focus()}
   else $('.mn-back').click();
   return;
  }
  if(improved&&screen==='tavern'&&e.target.closest?.('.candidate')){
   const next=nextPortrait(e,'.candidate');
   if(next){next.focus({preventScroll:true});choose(next)}
   return;
  }
  const el=e.target.closest?.('button[data-do][aria-pressed]');
  if(!el||!sheet.contains(el))return;
  const list=[...sheet.querySelectorAll('button[data-do="'+el.dataset.do+'"][aria-pressed]')];
  const n=list.indexOf(el),vertical=el.dataset.do==='piece';
  const pos=({[vertical?'ArrowUp':'ArrowLeft']:(n+list.length-1)%list.length,
   [vertical?'ArrowDown':'ArrowRight']:(n+1)%list.length,Home:0,End:list.length-1})[e.key];
  if(!list[pos])return;
  e.preventDefault();
  list[pos].focus({preventScroll:true});
  choose(list[pos]);
 });
 refresh({initial:true,reveal:screen==='jobs'&&setup.start.startsWith('gear')});
 // Open the painted village immediately. A slow or unavailable 3D context
 // should never hold the controls behind the campaign loading screen.
 if(outside&&globalThis.WebGL2RenderingContext){
  import('./town-relief.mjs').then(mod=>{
   if($('.mn-island').getContext('webgl2',{antialias:false,powerPreference:'high-performance'}))
    return mod.relief($('.arcade'),ctx);
  }).catch(error=>{
   console.warn('Using the painted arcade',error);
  });
 }
 if(portrait&&!globalThis.WebGL2RenderingContext){
  figure.dataset.scene='unavailable';
  $('canvas').removeAttribute('tabindex');
 }else if(portrait)import('./town-model.mjs').then(mod=>mod.fitting(figure)).then(callback=>{
  draw=callback;
  showcase();
 }).catch(error=>{
  figure.dataset.scene='unavailable';
  $('canvas').removeAttribute('tabindex');
  console.warn('Portrait preview unavailable',error);
 });
}
