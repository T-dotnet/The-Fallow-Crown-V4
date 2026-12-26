// Village page. Prices, hiring and supplies follow the campaign's own rules;
// the layout, the movement between rooms and the model are this page's.
import {town as riverTown} from '../../../shrine/chronicle.mjs';
import {winterTown} from '../../../shrine/winter-index.mjs';
import {contracts} from '../../../shrine/winter-story.mjs';
import {candidates,supplies,trade,tradeNote,purseVictory} from '../../../shrine/provisions.mjs';
import {icon} from '../../../shrine/icons.mjs';
import {readProfile,saveProfile,travel} from '../../../v2/acts/profile.mjs';
import {chapters} from '../../../shrine/chronicle.mjs';
import {northernChapters} from '../../../shrine/winter-story.mjs';
import {companionInfo,supplyText} from '../../../v2/acts/kit.mjs';
import {bulk,mount as mountExchange,provisions} from '../../../shrine/exchange.mjs';
import {company,hiring,chooseSwap,swapPlaces,navigateCompany,openBag} from '../../../shrine/village-party.mjs';
import {campaignArt} from '../../../shrine/campaign-art.mjs';
import {paintedPortrait,recruitmentCard} from '../../../shrine/portraits.mjs';
import {viewSettings} from '../../../v2/preferences.mjs';

import {isV5} from '../../../v5/film/edition.mjs';
import {modelTools,modelKey} from '../../../v5/village-tools.mjs';
import {destination,localNav,returnLabel,linkSigns} from '../../../v5/village-nav.mjs';

const $=q=>document.querySelector(q),root=$('#folio'),modal=$('#swap'),notice=$('#notice'),canvas=$('#realm'),body=document.body;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const ally=id=>candidates.find(c=>c.id===id);
const first=c=>c.name.split(' ')[0];
const portrait=(id,card=false)=>'<img src="'+((card?recruitmentCard:paintedPortrait)(id)||'/shrine/art/ally-'+id+'.jpg')+'" alt="">';
const seal={archer:'arrow',guard:'guard',mage:'frost',healer:'health',smith:'mallet',scout:'hook'};
const rooms=['town','tavern','market','contracts'];
// In the packaged campaign this is the village of Acts I and II, on the
// player's own save and road. Everywhere else it is a study.
const live=!!globalThis.__place&&!globalThis.__place.study;
let profile,town,north,page,selected,timer,review,road,counter;
const esc=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;');

const query=()=>new URLSearchParams(location.search);
function address(screen,region=north){
 if(live){
  const q=query();for(const k of ['screen','path','companion'])q.delete(k);
  q.set('region',region?'2':'1');if(screen!=='town')q.set('screen',screen);
  if(screen==='tavern'&&selected)q.set('companion',selected);
  return location.pathname+'?'+q;
 }
 const q=new URLSearchParams();
 if(region)q.set('region','2');if(screen!=='town')q.set('screen',screen);
 for(const k of ['capture','view'])if(query().has(k))q.set(k,query().get(k));
 const s=q.toString();return location.pathname+(s?'?'+s:'');
}
const nameOf=k=>({town:town.name,tavern:town.tavern,market:town.market,contracts:'Contracts'})[k];
const goto=(k,content,cls='',extra='')=>'<a class="'+cls+'" data-screen="'+k+'" href="'+esc(address(k))+'"'+extra+'>'+content+'</a>';

function header(){
 const home=page==='town',label=home?(live?returnLabel(road):'Gallery'):'Village';
 const backText='Back to '+(home?label:town.name);
 const back='<a class="v-round" id="back" href="'+esc(home?(live?road.back:'/v4/diorama/'):address('town'))+'"'+
  (home?'':' data-screen="town"')+' aria-label="'+backText+'" title="'+backText+'">'+icon('left')+'<span>'+label+'</span></a>';
 const places=north?['tavern','market','contracts']:['tavern','market'];
 return '<header class="v-head"><div class="v-title">'+back+'<div><p>'+
  (home?(north?'Act II · Winter mills':'Act I · River district'):town.name)+'</p><h1 tabindex="-1">'+nameOf(page)+'</h1></div></div>'+
  '<nav aria-label="Company"><button type="button" class="v-chip v-silver" data-act="bag" aria-haspopup="dialog" aria-label="Open bag, '+profile.silver+' silver">'+icon('coin')+'<b>'+profile.silver+'</b><span>Bag</span></button>'+
  '<a class="v-chip v-company-link" href="'+(live?esc(road.jobs):'/v4/diorama/company/')+'" aria-label="Company &amp; Jobs" title="Company &amp; Jobs">'+icon('jobs')+'<span>Company &amp; Jobs</span></a>'+
  (live?'<a class="v-chip v-menu" href="'+esc(road.menu)+'" title="Main menu">'+icon('crown')+'<span>Menu</span></a>':'')+'</nav>'+
  (home?'':localNav(page,places,goto))+'</header>';
}
function party(){
 const seat=i=>{
  const id=profile.party[i],c=id&&ally(id);
  return '<button type="button" class="v-seat" data-act="slot" data-val="'+i+'" aria-label="'+(c?c.name+', '+c.title+', '+companionInfo(id).hp+' HP':'Empty place, choose a companion')+'">'+
   (c?portrait(id):'<i>'+icon('hire')+'</i>')+'<span>'+(c?first(c):'Empty')+'<small>'+(c?companionInfo(id).hp+' HP':'Choose')+'</small></span></button>';
 };
 return '<div class="v-party" role="group" aria-label="Travelling party"><div class="v-seat lead"><img src="'+paintedPortrait('mara')+'" alt=""><span>Mara<small>Leads</small></span></div>'+seat(0)+seat(1)+'</div>';
}
function onward(){
 if(!live)return north?['/v4/diorama/phoenix/','Lantern Gate','/v4/art/firebird.webp','Next battle']:['/v4/diorama/play/','Glassfen','/v4/art/glassfen.webp','Next battle'];
 const {title}=[...chapters,...northernChapters].find(c=>c.id===road.id);
 return [road.closing||road.launch,title,'/v4/art/thumbs/'+road.id+'.webp',road.closing?'Watch ending':road.pending?'Resume':profile.cleared.includes(road.id)?'Replay':'Next battle'];
}
function village(){
 const sign=(k,mark,line)=>'<button type="button" class="v-sign" data-anchor="'+k+'" data-act="visit" data-val="'+k+'"><i>'+icon(mark)+'</i><span>'+nameOf(k)+'<small>'+line+'</small></span></button>';
 const place=(k,mark,hint)=>goto(k,destination(k,icon(mark),hint),'v-place');
 const available=company(profile,north).filter(c=>!profile.roster.includes(c.id)).length;
 const other=north?riverTown:winterTown,battle=onward(),inn=north?'loaf':'boot';
 const stock=supplies.reduce((n,i)=>n+profile.bag[i.id],0),open=contracts.filter(c=>!profile.cleared.includes(c.id)).length;
 return '<section class="v-signs" aria-label="'+town.name+' shops">'+sign('tavern',inn,'Tavern · '+(available?available+' to hire':'All hired'))+sign('market','store','Market · '+stock+' in bag')+'</section>'+
  '<div class="v-lens" role="group" aria-label="View">'+[['in','Zoom in'],['out','Zoom out'],['reset','Reset view']].map(([k,t])=>'<button type="button" class="v-round" data-act="zoom" data-val="'+k+'" aria-label="'+t+'" title="'+t+'">'+icon(k)+'</button>').join('')+'</div>'+
  '<footer class="v-dock">'+party()+'<nav class="v-places" aria-label="Village services">'+
  place('tavern',inn)+place('market','store')+
  (north?place('contracts','quill',open?open+' open':'Replay'):'')+
  '<a class="v-place v-travel" data-region="'+(north?1:2)+'" href="'+esc(address('town',!north))+'">'+icon('home')+'<span><strong>'+other.name+'</strong><small>Visit Act '+(north?'I':'II')+'</small></span></a></nav>'+
  '<a class="v-battle" href="'+esc(battle[0])+'"><img src="'+battle[2]+'" alt=""><span><small>'+battle[3]+'</small>'+battle[1]+'</span>'+icon('strike')+'</a></footer>';
}
function pick(c){
 const active=profile.party.includes(c.id),hired=profile.roster.includes(c.id),state=active?'In party':hired?'Reserve':c.cost+' silver';
 return '<button type="button" class="recruit'+(c.id===selected?' picked':'')+'" aria-pressed="'+(c.id===selected)+'" data-act="candidate" data-val="'+c.id+'" tabindex="'+(c.id===selected?0:-1)+'" aria-label="'+[c.name,c.title,state].join(', ')+'">'+
  portrait(c.id)+'<span>'+first(c)+'<small class="'+(active?'on':hired?'':profile.silver<c.cost?'short':'cost')+'">'+state+'</small></span></button>';
}
function tavern(){
 const list=company(profile,north),c=list.find(k=>k.id===selected)||list[0];selected=c.id;
 const kit=companionInfo(c.id),{active,short,action,label,hint}=hiring(profile,c);
 const stat=(k,v)=>'<div><dt>'+k+'</dt><dd>'+v+'</dd></div>';
 return '<div class="v-sheet v-tavern">'+
  '<div class="v-roster"><b>Companions</b><span>'+profile.party.length+' / 2 in party</span></div>'+
  '<div class="v-picks" role="group" aria-label="Companions" style="--n:'+list.length+'">'+list.map(pick).join('')+'</div>'+
  '<article tabindex="0" aria-label="Companion details" class="v-person" aria-live="polite"><div class="v-painting">'+portrait(c.id,true)+'<div><h2>'+c.name+'</h2><p>'+icon(seal[c.id])+c.title+'</p></div></div>'+
  '<dl class="v-stats">'+stat('HP',kit.hp)+stat('Move',kit.move)+stat('Range',kit.range)+stat('Power',kit.power)+'</dl>'+
  '<p class="v-bio">'+c.bio+'</p>'+
  '<ul class="v-arts">'+kit.arts.map(a=>'<li><b>'+a.label+'</b><em>'+a.cost+' Focus</em><p>'+a.description+'</p></li>').join('')+'</ul></article>'+
  '<div class="v-commit"><p class="hint" role="status">'+(live&&road.deployed?'Changes apply next battle. ':'')+hint+'</p><div>'+
  (profile.party.length===2&&active?'<button type="button" class="v-quiet" data-act="reorder">'+icon('reset')+'Switch places</button>':'')+
  '<button type="button" class="v-primary" data-act="'+action+'" data-val="'+c.id+'"'+(short?' disabled':'')+'>'+label+'</button></div></div></div>';
}
const market=()=>'<div class="v-sheet v-market"><div class="town-stock"></div></div>';
function board(){
 const patrons=['Borin · Winter colonies','Zora · Flour convoy','Tovin · Night ferry'];
 return '<div class="v-sheet v-board"><p class="v-intro">Optional battles · Win to earn silver</p><div class="v-list" tabindex="0" aria-label="Contracts">'+contracts.map((c,i)=>{
  const won=profile.cleared.includes(c.id),pay=purseVictory(profile,c.id).silver-profile.silver;
  return '<article><img src="/shrine/art/diary/'+c.id+'.webp" alt=""><div><h2>'+c.title+'</h2><small>'+patrons[i]+'</small><p>'+c.brief+'</p><b>'+icon(won?'confirm':'coin')+(won?'Fulfilled · ':'')+pay+' silver'+'</b>'+
   (live?(trip=>'<a class="v-primary" href="'+esc(trip.launch)+'">'+(trip.pending?'Resume':won?'Replay':'Start battle')+'</a>')(travel(c.id,'atlas')):'')+'</div></article>';
 }).join('')+(live?'':'<p class="v-foot">Contracts are fought in the campaign. This study only shows them.</p>')+'</div></div>';
}
function mountCounter(){
 counter=mountExchange(root.querySelector('.town-stock'),{...review,read:()=>provisions(profile,supplies,supplyText),note:'Mara can use one supply per round.',
  trade(op,id,n){
   const result=bulk(profile,op,id,n);if(!result.ok)return result;
   const ok=saveProfile(result.next,profile);profile=readProfile();
   const purse=root.querySelector('.v-silver b');if(purse){
    purse.textContent=profile.silver;
    purse.closest('button').setAttribute('aria-label','Open bag, '+profile.silver+' silver');
   }
   return ok?result:{ok:false,reason:'Could not save. Check device storage, then try again.'};
  }});
 review=undefined;
}
function render(keep=false){
 const old=keep&&root.contains(document.activeElement)?document.activeElement.dataset:null,scroll=root.querySelector('.v-sheet')?.scrollTop||0,strip=root.querySelector('.v-picks')?.scrollLeft||0;
 const q=query(),before=north;
 if(live)road=travel();north=live?road.north:q.get('region')==='2';profile=readProfile();town=north?winterTown:riverTown;
 page=rooms.includes(q.get('screen'))&&(north||q.get('screen')!=='contracts')?q.get('screen'):'town';
 const roster=company(profile,north);
 if(page==='tavern'&&roster.some(c=>c.id===q.get('companion')))selected=q.get('companion');
 if(!roster.some(c=>c.id===selected)||before!==north&&page==='town')selected=roster[0].id;
 if(live&&page==='tavern'&&q.get('companion')!==selected){
  history.replaceState(history.state,'',address(page));road=travel();
 }
 body.dataset.page=page;body.dataset.village=north?'loafbridge':'reedmarket';
 document.title=nameOf(page)+' · The Fallow Crown'+(live?'':' dioramas');
 clearTimeout(timer);notice.hidden=true;
 counter?.destroy();counter=null;
 root.innerHTML=header()+{town:village,tavern,market,contracts:board}[page]();
 if(page==='market')mountCounter();
 if(keep){
  const sheet=root.querySelector('.v-sheet');if(sheet)sheet.scrollTop=scroll;
  const picks=root.querySelector('.v-picks');if(picks)picks.scrollLeft=strip;
  const next=old&&[...root.querySelectorAll('[data-act],[data-screen]')].find(n=>n.dataset.act===old.act&&n.dataset.val===old.val&&n.dataset.screen===old.screen);
  (next&&!next.disabled?next:old&&root.querySelector('.recruit.picked,.v-commit button:not(:disabled)'))?.focus({preventScroll:true});
 }else if(before!==undefined)root.querySelector('h1').focus({preventScroll:true});
 if(!keep)show();else camera();
}
let engine,world,turn=0,failed=false,tools;
function camera(){
 tools?.remove();tools=null;
 if(page!=='town'||!isV5()||!world||body.dataset.view!=='relief')return;
 tools=modelTools(root,north?2:1,key=>{
  if(key==='left'||key==='right')world.turn(key==='left'?-.155:.155);
  else world.magnify({in:1.26,out:1/1.26,reset:0}[key]);
 },world.illuminate,world.drag);
 world.signs();
}
const painted=()=>{body.dataset.view='paint';body.dataset.ready='true';camera()};
async function show(){
 const mine=++turn;
 const plate=campaignArt(body.dataset.village);if($('#quay img').getAttribute('src')!==plate)$('#quay img').src=plate;
 if(failed||query().get('view')==='paint')return painted();
 body.dataset.ready='false';
 try{
  engine??=Promise.all([import('./world.mjs'),import('../../../v3/settlements/river.mjs'),document.fonts.load('600 92px Cinzel')]).then(([m,r])=>m.makeWorld(canvas,reduced.matches||viewSettings('2','high').reduce,viewSettings('2','high').quality,r.people));
  world=await engine;if(mine!==turn)return;
  if(await world.screen(page==='contracts'?'tavern':page,north)&&mine===turn){body.dataset.view='relief';body.dataset.ready='true';camera()}
 }catch(error){if(mine!==turn)return;console.warn('Showing the painted village instead.',error);failed=true;painted()}
}
canvas.addEventListener('webglcontextlost',()=>{failed=true;painted()});
reduced.addEventListener('change',()=>world?.settings({reduce:reduced.matches}));

function say(text,error=false){
 const line=root.querySelector('.hint'),node=line||notice,was=node.textContent;
 node.hidden=false;node.classList.toggle('fault',error);node.classList.toggle('receipt',!error);node.textContent=text;
 clearTimeout(timer);timer=setTimeout(()=>{if(node===notice)notice.hidden=true;else node.textContent=was;node.classList.remove('fault','receipt')},3600);
}
function commit(next,message){
 const changed=next!==profile,ok=!changed||saveProfile(next,profile);
 render(true);say(ok?message:'Could not save. Check device storage, then try again.',!ok||!changed);
}
function visit(k,region=north){
 // A room is one stop off the square. Switching counters never stacks
 // detours, and a direct link still has a route to the village.
 if(page!=='town'&&k==='town'&&history.state?.villageRoom)return history.back();
 const inside=k!=='town'&&(page==='town'||!!history.state?.villageRoom);
 const method=page==='town'?'pushState':'replaceState';
 history[method]({villageRoom:inside},'',address(k,region));render();
}
function choose(id){
 selected=id;
 if(live)history.replaceState(history.state,'',address('tavern'));
 render(true);
}
root.addEventListener('click',e=>{
 const el=e.target.closest('button,a');
 if(!el||el.disabled||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return;
 const {screen,region,act,val}=el.dataset;
 if(region){e.preventDefault();return visit('town',region==='2')}
 if(screen){e.preventDefault();return visit(screen)}
 if(act==='visit')return visit(val);
 if(act==='zoom')return world?.magnify({in:1.3,out:1/1.3,reset:0}[val]);
 if(act==='candidate')return choose(val);
 if(act==='slot'){
  const waiting=company(profile,north).filter(c=>!profile.party.includes(c.id));
  selected=profile.party[+val]||waiting.find(c=>profile.roster.includes(c.id))?.id||waiting[0]?.id;return visit('tavern');
 }
 if(act==='bag')return openBag(modal,provisions(profile,supplies,supplyText),town.market,(mode,id)=>{review={mode,selected:id};page==='market'?render():visit('market')});
 if(act==='swap')return chooseSwap(modal,profile,val,c=>companionInfo(c.id).hp,commit);
 if(act==='reorder')return commit(swapPlaces(profile),'Companions switched places.');
 if(['hire','deploy','bench'].includes(act))commit(trade(profile,act,val),tradeNote(profile,act,val));
});
addEventListener('keydown',e=>{
 if(modal.open||e.metaKey||e.ctrlKey||e.altKey)return;
 if(page==='tavern')navigateCompany(e,root,choose);
 if(e.key==='Escape'&&!e.defaultPrevented&&!e.repeat&&page!=='town'&&!(e.target.matches?.('input[type=search]')&&e.target.value)){e.preventDefault();return $('#back').click()}
 if(page!=='town'||!world||e.defaultPrevented)return;
 const key=tools&&modelKey(e);
 if(key){e.preventDefault();return tools.run(key)}
 const step={'+':1.3,'=':1.3,'-':1/1.3,'0':0}[e.key];
 if(step!==undefined)world.magnify(step);
 if(e.target===body||e.target===canvas||e.target.tagName==='H1'){const d={ArrowLeft:-.16,ArrowRight:.16}[e.key];if(d){e.preventDefault();world.turn(d)}}
});
addEventListener('popstate',()=>{
 if(modal.open)modal.close();
 const previous=page;render();
 if(page==='town'&&previous!=='town')root.querySelector('[data-screen="'+previous+'"]')?.focus({preventScroll:true});
});
addEventListener('pageshow',e=>{if(e.persisted)render()});
addEventListener('storage',e=>{if(!e.key||e.key.startsWith((live?'':'diorama:')+'fallow.v2.')){if(modal.open)modal.close();render(true)}});
linkSigns(root);
render();
if(query().has('capture'))window.study={get world(){return world},engine:()=>engine};
