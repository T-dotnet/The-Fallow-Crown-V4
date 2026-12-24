import {chapters,town as riverTown} from '../../shrine/chronicle.mjs';
import {winterTown} from '../../shrine/winter-index.mjs';
import {northernChapters,contracts} from '../../shrine/winter-story.mjs';
import {candidates,supplies,trade,tradeNote,purseVictory} from '../../shrine/provisions.mjs';
import {icon} from '../../shrine/icons.mjs';
import {readProfile,saveProfile,travel} from '../acts/profile.mjs';
import {companionInfo,supplyText} from '../acts/kit.mjs';
import {bulk,mount as mountExchange,provisions} from '../../shrine/exchange.mjs';
import {company,hiring,chooseSwap,positionControl,swapPlaces,navigateCompany,purse,openBag} from '../../shrine/village-party.mjs';
import {showVillage,zoom} from './scene.mjs';
import {companyLink} from '../../v4/company/routes.mjs';
import {campaign3,isV4} from '../../v3/routes.mjs';
import {paintedPortrait,recruitmentCard} from '../../shrine/portraits.mjs';

const accents=globalThis.document?.documentElement?.dataset?.edition==='v3'?
 import('../../v3/settlements/accent.mjs').catch(()=>null):null;

const $=q=>document.querySelector(q);
const root=$('#folio'),modal=$('#swap'),notice=$('#notice');
const art='/shrine/art/';
const ally=id=>candidates.find(c=>c.id===id);
const portrait=(id,source=paintedPortrait)=>'<img src="'+(source(id)||art+'ally-'+id+'.jpg')+'" alt="">';
const seal={archer:'arrow',guard:'guard',mage:'frost',healer:'health',smith:'mallet',scout:'hook'};
const coin=icon('coin');
const atlas=[...chapters,...northernChapters];
const pages=['town','market','tavern','contracts'];
let route,profile,town,page,selected,timer,review;
const byKey=()=>new URLSearchParams(location.search);
const third=campaign3();
const nextBattle=()=>atlas.find(c=>c.id===route.id);
const nameOf=k=>({town:town.name,tavern:town.tavern,market:town.market,contracts:'Tavern contracts'})[k];
const destination=k=>k==='contracts'?route.notices:route[k];
const villageLink=(k,content,cls='cut')=>'<a class="'+cls+'" data-screen="'+k+'" href="'+destination(k)+'">'+content+'</a>';
const pending='This battle is underway. Restart it to use a new party or loadout.';

function header(){
 const back=pages.includes(route.backRoom)?route.backRoom:'';
 const label=back?'Back to '+nameOf(back):route.back===route.menu?'Main menu':route.back===route.battle?'Back to battle':route.back===route.closing?'Watch closing scene':route.back===route.map?'Back to map':route.backRoom==='jobs'?'Back to Bag':'Back to chapters';
 const district=route.north?'Act II · Winter mills':'Act I · River district';
 return '<header class="world-head"><div class="side"><a class="seal" id="back" aria-label="'+label+'" title="'+label+'" '+
  (back?'data-screen="back" ':'')+'href="'+route.back+'">'+icon('left')+(third?'<span class="room-key">Back</span>':'')+'</a>'+
  '<div><span class="sup">'+(back?nameOf(back):district)+'</span><h1 tabindex="-1">'+nameOf(page)+'</h1></div></div>'+
  '<nav aria-label="Campaign">'+(page==='market'?'':purse(profile))+
  (isV4()?'<a class="cut compact" id="jobs" href="'+companyLink(route.jobs,location.pathname+location.search+location.hash)+'" aria-label="Company">'+icon('jobs')+'<span>Company</span><span class="room-key">Company</span></a>':
  '<a class="cut compact" id="jobs" href="'+route.jobs+'" aria-label="Jobs and gear" title="Jobs and gear">'+icon('jobs')+'<span>Jobs &amp; gear</span>'+(third?'<span class="room-key">Jobs</span>':'')+'</a>')+
  '<a class="cut compact" id="menu" href="'+route.menu+'" aria-label="Main menu" title="Main menu">'+icon('crown')+'<span>Menu</span>'+(third?'<span class="room-key">Menu</span>':'')+'</a></nav></header>';
}

function roster(){
 return '<div class="roster" role="group" aria-label="Deployed companions">'+[0,1].map(i=>{
  const id=profile.party[i],label=id?'View '+ally(id).name+' · Slot '+(i+1):'Choose a companion for slot '+(i+1);
  return '<button data-act="slot" data-val="'+i+'" aria-label="'+label+'" title="'+label+'">'+(id?portrait(id):'<i>+</i>')+'</button>';
 }).join('')+'</div>';
}

function village(){
 const sign=route.north?'loaf':'boot';
 const pin=(k,mark,action)=>'<button class="site quay" data-anchor="'+k+'" data-act="visit" data-val="'+k+'">'+
  '<i>'+icon(mark)+'</i><span>'+nameOf(k)+'<small>'+action+'</small></span></button>';
 const controls=[['in','Zoom in'],['out','Zoom out'],['reset','Recenter']].map(([k,text])=>
  '<button class="seal" data-act="zoom" data-val="'+k+'" aria-label="'+text+'" title="'+text+'">'+icon(k)+'</button>').join('');
 const other=route.north?riverTown:winterTown;
 const [action,mark]=route.closing?['Watch ending','play']:route.pending?['Resume','play']:
  profile.cleared.includes(route.id)?['Replay','replay']:['Battle','strike'];
 return '<div class="across"><a class="cut" id="crossing" href="'+route.otherTown+'">'+icon('home')+'Visit '+other.name+'</a>'+
  (route.north?villageLink('contracts',icon('quill')+'Contracts'):'')+'</div>'+
  '<div class="lens" role="group" aria-label="Village view">'+controls+'</div>'+
  '<section class="ports" aria-label="'+town.name+' shops">'+pin('tavern',sign,'Recruit companions')+pin('market','store','Buy &amp; sell')+'</section>'+
  '<footer class="world-foot"><div class="side">'+roster()+
  '<div class="quest"><span class="sup">Travelling company</span><h3>'+profile.party.length+' of 2 deployed</h3></div></div>'+
  '<div class="actions">'+villageLink('tavern',icon('hire')+'Recruit')+villageLink('market',icon('trade')+'Trade')+
  '<a id="atlas" class="cut" href="'+route.atlas+'">'+icon('book')+'Chapters</a>'+
  '<a id="battle" class="cut primary" href="'+(route.closing||route.launch)+'">'+icon(mark)+'<span>'+action+'<small>'+nextBattle().title+'</small></span></a></div>'+
  (route.deployed?'<p class="pending">'+pending+'</p>':'')+'</footer>';
}

function recruit(c){
 const deployed=profile.party.includes(c.id),hired=profile.roster.includes(c.id);
 const state=deployed?'Deployed':hired?'Reserve':c.cost+' silver';
 const label=[c.name,c.title,companionInfo(c.id).hp+' HP',state].join(' · ');
 const ribbon=hired?'<span class="ribbon'+(deployed?'':' gold')+'">'+(deployed?icon('confirm'):'')+state+'</span>':
  '<span class="retainer'+(profile.silver<c.cost?' short':'')+'">'+coin+c.cost+'</span>';
 return '<button aria-pressed="'+(c.id===selected)+'" aria-label="'+label+'" class="recruit'+(c.id===selected?' picked':'')+'" data-act="candidate" data-val="'+c.id+'">'+
  '<span class="effigy">'+portrait(c.id,recruitmentCard)+ribbon+'</span><b>'+c.name+'</b><small>'+icon(seal[c.id])+c.title+'</small></button>';
}
function tavern(){
 const list=company(profile,route.north);
 const c=list.find(k=>k.id===selected)||list[0];
 selected=c.id;
 const kit=companionInfo(c.id);
 const {hired,active,short,action,label,hint}=hiring(profile,c);
 const arts=kit.arts.map(a=>'<span class="art-name" title="'+a.description+'">'+a.label+'</span>').join(' · ');
 const actions=third?'<details class="tavern-arts"><summary>'+icon(seal[c.id])+'<span>'+kit.arts.map(a=>a.label).join(' · ')+'</span></summary>'+
  kit.arts.map(a=>'<p><b>'+a.label+' · '+a.cost+' Focus</b><br>'+a.description+'</p>').join('')+'</details>':
  '<strong>'+icon(seal[c.id])+'<span>'+arts+'</span></strong>';
 return '<div class="tavern'+(list.length>4?' expanded':'')+'">'+
  (route.north?'<div class="inn-sign"><span class="sup">Companions</span>'+villageLink('contracts',icon('quill')+'Tavern contracts','cut call')+'</div>':'')+
  '<section class="recruits" aria-label="Companions">'+list.map(recruit).join('')+'</section>'+
  '<section class="contract" aria-label="Companion details" aria-live="polite">'+
  '<div class="deed"><div class="deed-title"><span class="sup">'+c.title+'</span><h2>'+c.name+'</h2></div>'+
  '<p>'+c.bio+'</p>'+(hired?'<blockquote>“'+c.oath+'”</blockquote>':'')+'</div>'+
  '<div class="skill">'+actions+'<p>'+kit.description+'</p>'+
  '<div class="stats"><span>'+kit.hp+' HP</span><span>Move '+kit.move+'</span><span>Range '+kit.range+'</span><span>Power '+kit.power+'</span></div></div>'+
  '<div class="hire"><div>'+roster()+positionControl(profile)+'</div>'+
  '<button class="cut primary" data-act="'+action+'" data-val="'+c.id+'"'+(short?' disabled':'')+'>'+icon(active?'undo':action==='swap'?'reset':'confirm')+label+'</button>'+
  '<small class="hint" role="status">'+hint+'</small></div></section>'+
  (route.deployed?'<p class="pending">'+pending+'</p>':'')+'</div>';
}

function market(){
 return '<div class="exchange"><div class="town-stock"></div>'+
  (route.deployed?'<p class="pending">Restart this battle to use newly bought supplies.</p>':'')+'</div>';
}
function provisionsCounter(){
 mountExchange(root.querySelector('.town-stock'),{
  ...review,read:()=>provisions(profile,supplies,supplyText),note:'Mara can use one supply per round.',
  trade(op,id,n){
   const result=bulk(profile,op,id,n);
   if(!result.ok)return result;
   const ok=saveProfile(result.next,profile);
   profile=readProfile();
   return ok?result:{ok:false,reason:'Could not save. Check device storage or changes in another tab, then try again.'};
  }
 });
 review=undefined;
}

function commissions(){
 const patrons=['Borin · Winter colonies','Zora · Flour convoy','Tovin · Night ferry'];
 return '<section class="notices" aria-label="Optional contracts">'+contracts.map((c,i)=>{
  const trip=travel(c.id,'atlas'),won=profile.cleared.includes(c.id);
  const reward=purseVictory(profile,c.id).silver-profile.silver;
  return '<article class="notice-card"><div class="miniature" style="background-image:url('+art+'diary/'+c.id+'.webp)">'+
   '<span>'+icon(won?'confirm':'coin')+(won?'Fulfilled · ':'')+reward+' silver</span></div>'+
   '<div class="notice-copy"><span class="sup">'+patrons[i]+'</span><h2>'+c.title+'</h2><p>'+c.brief+'</p></div>'+
   '<a class="cut primary" href="'+trip.launch+'">'+icon(trip.pending?'play':won?'replay':'strike')+
    (trip.pending?'Resume':won?'Replay':'Accept contract')+'</a></article>';
 }).join('')+'<p class="notice-foot">Optional battles · <a href="'+route.contracts+'">View in chapters</a></p></section>';
}

const templates={town:village,tavern,market,contracts:commissions};
function render(keep=false){
 const old=root.querySelector('.tavern,.exchange,.notices')?.scrollTop||0;
 const button=keep&&root.contains(document.activeElement)?document.activeElement:null;
 const previous=button?.dataset;
 const focused=button?.closest('.hire .cut')?'.hire .cut':button?.id?'#'+button.id:'';
 const oldNorth=route?.north;
 route=travel();profile=readProfile();town=route.north?winterTown:riverTown;
 const screen=byKey().get('screen');
 page=pages.includes(screen)&&!(screen==='contracts'&&!route.north)?screen:'town';
 if(oldNorth!==route.north)selected=route.north?'smith':'archer';
 if(third&&page==='tavern'){
  const list=company(profile,route.north);
  const linked=byKey().get('companion');
  selected=list.find(c=>c.id===(!keep&&linked||selected))?.id||list[0].id;
  if(selected!==linked){
   const url=new URL(location.href);
   url.searchParams.set('companion',selected);
   history.replaceState(history.state,'',url);
   route=travel();
  }
 }
 document.body.dataset.page=page;
 document.title=nameOf(page)+' · The Fallow Crown';
 clearTimeout(timer);notice.hidden=true;
 root.innerHTML=header()+templates[page]();
 if(page==='market')provisionsCounter();
 if(keep){
  const pane=root.querySelector('.tavern,.exchange,.notices');
  if(pane)pane.scrollTop=old;
  const next=focused?root.querySelector(focused):previous&&[...root.querySelectorAll('[data-act],[data-screen]')].find(node=>
   node.dataset.act===previous.act&&node.dataset.val===previous.val&&node.dataset.screen===previous.screen);
  if(next?.disabled)root.querySelector('.recruit.picked,.xc-row[aria-pressed=true]')?.focus({preventScroll:true});
  else next?.focus({preventScroll:true});
 }else if(oldNorth!==undefined)root.querySelector('h1').focus({preventScroll:true});
 if(!keep||page==='town')showVillage(page,route.north);
}

function receipt(text,error=false){
 const line=root.querySelector('.hint');
 const visible=line&&line.getBoundingClientRect().bottom<=innerHeight;
 const node=visible?line:notice,original=node.textContent;
 node.hidden=false;
 node.classList.add(error?'fault':'receipt');
 node.textContent=text;
 clearTimeout(timer);
 timer=setTimeout(()=>{
  if(node===notice)notice.hidden=true;
  else node.textContent=original;
  node.classList.remove('fault','receipt');
 },3600);
}
function commit(next,message){
 const before=profile;
 const changed=next!==profile,ok=!changed||saveProfile(next,profile);
 render(true);
 receipt(ok?message:'Could not save. Check device storage or changes in another tab, then try again.',!ok||!changed);
 if(changed&&ok)accents?.then(m=>m?.afterSave(root,before,next));
}

function visit(k){
 const u=new URL(destination(k),location.origin);
 if(third&&k==='tavern'&&ally(selected))u.searchParams.set('companion',selected);
 for(const t of ['capture','view'])if(byKey().has(t))u.searchParams.set(t,byKey().get(t));
 if(third&&k==='back'){
  if(history.state?.village===u.href){history.back();return}
  history.replaceState(null,'',u);
 }else history.pushState(third?{village:location.href}:null,'',u);
 render();
}

root.addEventListener('click',e=>{
 const el=e.target.closest('button,a');
 if(!el||el.disabled||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return;
 const {screen,act,val}=el.dataset;
 if(screen){e.preventDefault();return visit(screen)}
 if(act==='visit')return visit(val);
 if(act==='zoom')return zoom({in:1.25,out:.8,reset:0}[val]);
 if(act==='candidate'){selected=val;return render(true)}
 if(act==='slot'){
  const waiting=company(profile,route.north).filter(c=>!profile.party.includes(c.id));
  selected=profile.party[Number(val)]||waiting.find(c=>profile.roster.includes(c.id))?.id||waiting[0]?.id;
  return page==='tavern'?render(true):visit('tavern');
 }
 if(act==='bag')return openBag(modal,provisions(profile,supplies,supplyText),town.market,(mode,id)=>{
  review={mode,selected:id};visit('market');
 });
 if(act==='swap')return chooseSwap(modal,profile,val,c=>companionInfo(c.id).hp,commit);
 if(act==='reorder')return commit(swapPlaces(profile),'Companions switched places.');
 if(['hire','deploy','bench'].includes(act)){
  commit(trade(profile,act,val),tradeNote(profile,act,val));
 }
});
addEventListener('keydown',e=>{
 if(modal.open||e.metaKey||e.ctrlKey||e.altKey)return;
 if(page==='tavern')navigateCompany(e,root,id=>{selected=id;render(true)});
 if(e.key==='Escape'){
  if(third&&(e.repeat||e.defaultPrevented||e.target?.matches?.('input[type=search]')&&e.target.value))return;
  e.preventDefault();
  const open=third&&root.querySelector('.tavern-arts[open]');
  if(open){open.open=false;open.querySelector('summary').focus();return}
  $('#back').click();
 }
 if(page!=='town')return;
 const step={'+':1.25,'=':1.25,'-':.8,'0':0}[e.key];
 if(step!==undefined)zoom(step);
});
addEventListener('popstate',()=>{modal.close();render()});
addEventListener('pageshow',e=>{if(e.persisted){modal.close();render()}});
addEventListener('storage',e=>{
 const noticeChanged=page==='contracts'&&contracts.some(c=>e.key==='fallow.v2.orders.'+c.id);
 if(!e.key||noticeChanged||route.closing&&e.key==='fallow.v2.ending'||
    ['fallow.v2.profile','fallow.v2.victories','fallow.v2.orders.'+route.id].includes(e.key)){
  modal.close();render(true);
 }
});
render();
