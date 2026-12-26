import {isV5} from '../v5/film/edition.mjs';
import {destination,localNav,linkSigns,services} from '../v5/village-nav.mjs';
// Mount with ../varda/basics.css and ./village.css. Each village is a stop
// on a chapter's route. Entering one never advances a chapter or a battle.
import {campaign3,isV4} from '../v3/routes.mjs';
import {icon} from '../shrine/icons.mjs';
import {nextPortrait} from '../shrine/village-party.mjs';
import {mount as mountExchange} from '../shrine/exchange.mjs';
import {emblem} from '../shrine/treasure.mjs';
import {acts,byId} from './story.mjs';
import {inBattle} from './progress.mjs';
import {offers,buy,sell,hire,party,purseFor} from './economy.mjs';
import {companions,companion,travellers,fielded,changeTraveller,likeness} from './companions.mjs';
import {seal,penny} from './village-gold.mjs';
import {panorama} from './village-view.mjs';

const accents=globalThis.document?.documentElement?.dataset?.edition==='v3'?
 import('../v3/settlements/accent.mjs').catch(()=>null):null;

const actsOfTown={
 4:{name:'Chalk Hollow',painting:'chalk-hollow',inn:'The Red Chisel',shop:'Masons’ Market',board:'Masons’ Guild',request:'kiln',
    patron:'Zlata · Master mason',plea:'Three apprentices went back for the moulds. The roof is coming down.',
    place:'Quarry stairs and a red awning below the masons’ guildhall',points:[[.154,.466],[.34,.539],[.498,.396],[.704,.452],[.854,.557]],
    doors:[[.025,.246,.39,.67],[.249,.42,.44,.67],[.436,.56,.30,.63],[.579,.791,.34,.67],[.813,.997,.311,.641]]},
 5:{name:'Ferry Steps',painting:'ferry-steps',inn:'The Copper Oar',shop:'Quayside Market',board:'Harbour Watch',request:'mooring',
    patron:'Katya · Ferrywoman',plea:'There are families on the landing. We need both carts and a hand on the last rope.',
    place:'Lamplit ferry landings and market stalls along the rising water',points:[[.148,.453],[.328,.508],[.487,.361],[.689,.442],[.843,.532]],
    doors:[[.019,.235,.377,.673],[.251,.409,.44,.675],[.426,.554,.29,.584],[.578,.796,.35,.663],[.812,.972,.316,.634]]}
};
const improved=isV5();
const siteIds=['inn','shop','requests','gems','relics'];
export function village(act){
 const volume=acts.find(v=>v.act===Number(act))||acts[0];
 const t=actsOfTown[volume.act];
 const signs=[
  ['Inn',t.inn,'Party &amp; camp'],['Shop',t.shop,'Buy &amp; sell'],['Requests',t.board,'Local request'],
  ['Jeweller','The Jeweller','Fit gems'],['Reliquary','The Reliquary','Equip relics']
 ];
 return {...t,volume,sites:signs.map(([short,title,task],i)=>({id:siteIds[i],short,title,task,x:t.points[i][0],y:t.points[i][1],door:t.doors[i]}))};
}
const coin=n=>'<span class="vh-silver" aria-label="'+n+' silver" title="'+n+' silver">'+penny+n+' <small>silver</small></span>';
const face=id=>'<span class="vh-face" aria-hidden="true" data-face="'+id+'"></span>';
const portrait=id=>'<img class="vh-portrait" src="'+likeness(id)+'" alt="">';
const button=(op,key,label,content=label,classes='',disabled=false)=>'<button type="button" class="'+classes+'" data-op="'+op+'" data-key="'+key+
 '" aria-label="'+label+'" title="'+label+'"'+(disabled?' disabled':'')+'>'+content+'</button>';
const place=(s,spot)=>improved&&!spot?
 '<button type="button" class="v-way" data-site="'+s.id+'" title="'+s.title+' · '+s.task+'">'+destination(s.id,seal(s.id))+'</button>':'<button type="button" data-site="'+s.id+'" title="'+s.title+' · '+s.task+'" aria-label="'+s.title+' · '+s.task+'"'+
 (spot?' class="vh-sign" style="--site-x:'+(100*s.x)+'%;top:'+(100*s.y)+'%"':'')+'>'+seal(s.id)+
 '<span>'+(spot?'<b>'+s.title+'</b><small>'+s.task+'</small><em>'+(improved?services[s.id][0]:s.short)+'</em>':s.short)+'</span></button>';
const link=(key,label,symbol)=>button('route',key,label,icon(symbol)+'<span>'+label+'</span>','vh-cut');
const camera=(key,label,mark=key)=>'<button type="button" data-lens="'+key+'" title="'+label+'" aria-label="'+label+'">'+icon(mark)+'</button>';

function facade(t,from){
 const back=from==='chapters'?'Chapters':from==='title'?'Title':from==='battle'?'Battle':from==='ending'?'Ending':'Map';
 const src=new URL('./art/'+t.painting+'.webp',import.meta.url).href;
 return '<div class="vh-view" aria-label="'+t.place+'" role="group" tabindex="0" aria-describedby="vh-gestures">'+
  '<div class="vh-paint"><img src="'+src+'" alt="" draggable="false" fetchpriority="high">'+
  t.sites.map(s=>place(s,true)).join('')+'</div></div><span class="vh-rim" aria-hidden="true"></span>'+
  '<p class="sr" id="vh-gestures">Drag to pan. Pinch or scroll to zoom. Use left and right arrows to move, plus or minus to zoom and Home to reset.</p>'+
  '<header class="vh-head">'+button('back','',back==='Map'?'Back to Act '+t.volume.numeral+' map':back==='Ending'?'Play ending':'Back to '+back,icon('left')+'<span>'+back+'</span>','vh-cut vh-back')+
  '<div class="vh-title"><small>Act '+t.volume.numeral+'<span> · '+t.volume.name+'</span></small><h1>'+t.name+'</h1></div>'+
  '<nav aria-label="Campaign"><span class="vh-purse"></span>'+link('jobs',isV4()||improved?'Company':'Jobs','jobs')+link('save','Save','save')+link('diary','Diary','quill')+'</nav></header>'+
  '<footer class="vh-foot"><span class="vh-company"></span>'+
  '<nav class="vh-viewtools" aria-label="Village view">'+camera('left','Look left')+camera('out','Zoom out')+
  camera('reset','Reset view')+camera('in','Zoom in')+camera('right','Look right')+'</nav>'+
  '<span class="vh-journey"></span><nav class="'+(improved?'v-ways':'vh-strip')+'" aria-label="Village services">'+t.sites.map(s=>place(s,false)).join('')+'</nav></footer>'+
  '<dialog class="vh-desk" aria-labelledby="vh-desk-title"><header></header><div class="vh-leaf"></div>'+
  '<p class="vh-status" role="status"></p></dialog>';
}

function camp(stock,selection){
 const first=stock.crew.find(c=>c.id===selection)||stock.crew[0];
 const spots=stock.party.length;
 const line=stock.crew.map(c=>'<button type="button" data-op="select" data-key="'+c.id+'" aria-pressed="'+(c===first)+'">'+
  face(c.id)+'<span>'+c.name.split(' ')[0]+'<small>'+(c.active?'On duty':c.hired?'At rest':c.price+' silver')+'</small></span></button>').join('');
 const replace=stock.party.map(id=>button('swap',id,'Relieve '+stock.crew.find(c=>c.id===id).name,
  face(id)+'<span>Relieve '+stock.crew.find(c=>c.id===id).name.split(' ')[0]+'</span>')).join('');
 const hireLabel='Hire '+first.name+' for '+first.price+' silver';
 const op=first.active?button('bench',first.id,'Stand down '+first.name,'Stand down'):
  !first.hired?button('hire',first.id,hireLabel,'Hire · '+first.price+' silver','vh-main',first.price>stock.silver):
  spots<2?button('deploy',first.id,'Assign '+first.name,'Assign to camp','vh-main'):'<strong>Choose someone to relieve</strong>'+replace;
 return '<div class="vh-strength"><span>Camp specialists</span><strong>'+spots+' / 2 on duty</strong></div>'+
  '<p class="vh-advice">Specialists help from camp. Both companion places stay available.</p>'+
  '<nav class="vh-candidates" aria-label="Camp specialists">'+line+'</nav>'+
  '<div class="vh-profile">'+face(first.id)+'<div><small>'+first.role+' · '+actsOfTown[first.act].name+'</small>'+
  '<h3>'+first.name+'</h3><p>'+first.bio+'</p><p class="vh-effect">'+first.description+'</p></div></div>'+
  '<div class="vh-hire">'+op+'</div>'+
  (!first.hired&&first.price>stock.silver?'<p class="vh-suspended">You need '+(first.price-stock.silver)+' more silver. Win a battle or complete a local request.</p>':'');
}

// Show the two durable equipment places even when Mara sets out on her
// own. The same order is used by the Jeweller and the Reliquary.
export function fieldParty(profile,selection){
 const current=fielded(profile),known=travellers(profile);
 const first=companion(selection)||companion(current[0]||known[0])||companions[0];
 const {recruit:key,name,fullName,cost}=first;
 const hired=known.includes(key),active=current.includes(key);
 const seats=[0,1].map(i=>{
  const member=companion(current[i]);
  return '<span><b>'+(i+1)+'</b> '+(member?.name||'Open')+'</span>';
 }).join('');
 const switcher=current.length===2?button('switch','','Switch companion places','Switch places'):'';
 const line=companions.map(ally=>{
  const seat=current.indexOf(ally.recruit);
  const state=seat>=0?'Place '+(seat+1):known.includes(ally.recruit)?'Reserve':ally.cost+' silver';
  return '<button type="button" data-op="inspect" data-key="'+ally.recruit+'" aria-label="'+ally.fullName+' · '+state+
   '" aria-pressed="'+(first===ally)+'"'+(seat>=0?' class="vh-active"':'')+'>'+portrait(ally.id)+
   '<span>'+ally.name+'<small>'+state+'</small></span></button>';
 }).join('');
 const choice=!hired?button('recruit',key,'Hire '+fullName+' for '+cost+' silver','Hire · '+cost+' silver','vh-main',profile.silver<cost):
  active?button('reserve',key,'Move '+fullName+' to reserve','Move to reserve'):
  current.length<2?button('field',key,'Deploy '+fullName,'Deploy '+name,'vh-main'):
  current.map(id=>button('replace',id,'Replace '+companion(id).name+' with '+name,'Replace '+companion(id).name)).join('');
 const arts=first.arts.map(o=>'<p><b>'+o.label+'</b> · '+o.cost+' AP · '+o.focus+' Focus<br>'+o.description+'</p>').join('');
 return '<div class="vh-strength"><span>Fight beside Mara</span><strong>'+current.length+' / 2 companions</strong></div>'+
  '<div class="vh-seats">'+seats+switcher+'</div>'+
  '<nav class="vh-candidates vh-travellers" aria-label="Travelling companions">'+line+'</nav>'+
  '<article class="vh-member"><div class="vh-profile">'+portrait(key)+'<div><small>'+first.role+'</small>'+
  '<h3>'+fullName+'</h3><p class="vh-stats">'+first.hp+' HP · Move '+first.move+' · Range '+first.range+' · Power '+first.power+'</p>'+
  '<p class="vh-effect">'+first.description+'</p></div></div>'+
  '<div class="vh-hire">'+choice+'</div>'+
  (!hired&&cost>profile.silver?'<p class="vh-suspended">You need '+(cost-profile.silver)+' more silver. Win a battle or complete a local request.</p>':'')+
  (active&&campaign3()?'<nav class="vh-fittings" aria-label="Equipment for '+name+'">'+
   button('route','gems','Fit gems for '+name,icon('magic')+'Fit gems')+
   button('route','relics','Fit relics for '+name,icon('crown')+'Relics')+'</nav>':'')+
  '<p class="vh-advice">Gems and relics stay with each numbered place.</p>'+
  '<details><summary>'+first.arts.map(o=>o.label).join(' · ')+'</summary>'+arts+'<p>'+first.bio+'</p></details></article>';
}

export function mountVillage(root,ctx){
 const act=Number(ctx.act||byId(ctx.id)?.act),t=village(act),held=id=>ctx.book?inBattle(ctx.book.current?.battles?.[id]):id===ctx.id&&ctx.suspended;
 let profile=ctx.profile,stock,selected,section,review,returnFocus,counter,counterState;
 const third=campaign3(),picked=third&&ctx.panel==='party'&&companion(new URLSearchParams(globalThis.location?.search).get('companion'))?.recruit;
 let group='party',inspected=picked||fielded(profile)[0]||travellers(profile)[0];
 const frame=document.createElement('div');
 frame.className=improved?'vh-town v-improved':'vh-town';frame.dataset.act=String(act);frame.dataset.edition=String(ctx.edition);
 frame.innerHTML=facade(t,ctx.returnTo);root.replaceChildren(frame);
 if(improved)linkSigns(frame);
 const $=q=>frame.querySelector(q),dialog=$('dialog'),leaf=$('.vh-leaf'),status=$('.vh-status');
 const pan=panorama(frame,t.sites,t.sites[2].x,visit);
 document.title=t.name+' · The Fallow Crown';
 const crew=id=>stock.crew.find(c=>c.id===id);
 const start=id=>ctx.go(held(id)?'battle':'scene',id);
 function refresh(){
  stock=offers(profile,act);
  $('.vh-purse').innerHTML=coin(stock.silver);
  const allies=fielded(profile),portraits=['mara',...allies].map(portrait).join('');
  $('.vh-company').innerHTML=button('open','party','Manage party · '+allies.length+' companions · '+stock.party.length+' camp specialists',
   '<span class="vh-heroes">'+portraits+'</span><span>Party<small>Camp · '+stock.party.length+' / 2</small></span>','vh-cut');
  const chapter=byId(ctx.id);
  const [label,mark]=ctx.book?.current?.ending===ctx.id?['Play ending','play']:
   held(ctx.id)?['Resume','play']:profile.cleared.includes(ctx.id)?['Replay','replay']:[improved?'Next battle':'To battle','strike'];
  $('.vh-journey').innerHTML=button('start',ctx.id,label+' · '+chapter.title,
   icon(mark)+'<span>'+label+'<small>'+chapter.title+'</small></span>','vh-cut vh-main');
 }
 function requests(){
  const id=t.request,c=byId(id),done=profile.cleared.includes(id),resume=held(id);
  const [label,mark]=ctx.book?.current?.ending===id?['Finish request','play']:resume?['Resume request','play']:
   done?['Replay request','replay']:['Take request','strike'];
  return '<article class="vh-request"><div><small>'+t.patron+'</small><h3>'+c.title+'</h3><blockquote>“'+t.plea+'”</blockquote></div>'+
   '<div class="vh-writ"><small>Optional · 6 rounds'+(done?' · Completed':'')+'</small><strong>'+c.goal+'</strong><p>'+c.tip+'</p></div>'+
   '<p class="vh-reward">Victory reward '+coin(purseFor(id,done))+'</p>'+button('start',id,label,icon(mark)+label,'vh-main')+'</article>';
 }
 function reviewGoods(op,key,quantity){
  // The local rules include nonlocal resale and the two-flask limit.
  // Derive the full order before showing the receipt or saving anything.
  let tx={ok:true,next:profile};
  for(let i=0;i<quantity;i++){
   tx=(op==='buy'?buy:sell)(tx.next,key,act);
   if(!tx.ok)return tx;
  }
  counterState={mode:op,selected:key,quantity,view:third?counter?.view():undefined};
  review={op,key,tx,quantity};returnFocus='[data-x=confirm]';
  show('','[data-op=cancel]');leaf.scrollTop=0;
 }
 function show(text='',focus=''){
  counter?.destroy();counter=null;
  const shopping=section==='shop'&&!review,inn=section==='inn'&&!review;
  dialog.classList.toggle('vh-exchange',shopping);
  dialog.classList.toggle('vh-inn',inn);
  dialog.classList.toggle('vh-field',inn&&group==='party');
  const site=t.sites.find(s=>s.id===section);
  const head=dialog.querySelector('header');
  const tabs=inn?'<nav class="vh-groups" aria-label="Inn">'+[['party','Party',fielded(profile).length],['camp','Camp',stock.party.length]]
   .map(([id,title,count])=>'<button type="button" data-op="group" data-key="'+id+'" aria-pressed="'+(group===id)+'">'+title+' · '+count+'/2</button>').join('')+'</nav>':'';
  const rooms=improved&&!review?localNav(section,siteIds,(id,text)=>'<button type="button" data-site="'+id+'">'+text+'</button>'):'';
  head.innerHTML=button(review?'cancel':'close','',review?'Back to '+site.title:'Back to '+t.name,icon('left')+'<span>'+(improved&&!review?'Village':'Back')+'</span>','vh-return')+
   seal(site.id)+'<div><small>'+site.task+'</small><h2 id="vh-desk-title">'+site.title+'</h2></div>'+
   (section==='requests'||shopping?'':coin(stock.silver))+tabs+rooms;
  const note=section!=='requests'&&ctx.suspended?'<p class="vh-suspended">Changes apply to new battles. Your current formation stays in play.</p>':'';
  leaf.innerHTML=review?confirmation():note+(inn?(group==='party'?fieldParty(profile,inspected):camp(stock,selected)):
   shopping?'<div class="vh-counter"></div>':requests());
  if(shopping)counter=mountExchange($('.vh-counter'),{
   ...counterState,
   read:()=>({...stock,goods:stock.goods.map(g=>g.local?g:{...g,buyReason:'Buy this item in '+actsOfTown[g.act].name+'.'})}),
   trade:reviewGoods
  });
  status.textContent=text;
  if(!dialog.open)dialog.showModal();
  if(focus){
   const target=leaf.querySelector(focus)||leaf.querySelector('.xc-row[aria-pressed=true]')||
    (third&&shopping?leaf.querySelector('[data-x=all]'):null);
   if(target&&!target.disabled){target.focus({preventScroll:true});target.scrollIntoView({block:'nearest'})}
  }
 }
 function visit(id,restore=false){
  if(id==='gems'||id==='relics'){ctx.go(id,ctx.id);return}
  if(id==='party'||id==='camp'){group=id;id='inn'}
  if(!['inn','shop','requests'].includes(id))return;
  const switching=dialog.open;
  // A visit occupies one history entry, regardless of tab switches.
  // Leave direct links and browser history restores in their own entry.
  if(improved&&!switching&&!restore)history.pushState({villageRoom:true},'',location.href);
  section=id;review=null;returnFocus='';counterState={};
  if(!selected)selected=stock.crew.find(c=>c.local)?.id||stock.crew[0]?.id;
  const panel=section==='inn'?group:section;
  if(third&&panel==='party')ctx.setPanel?.(panel,inspected);
  else ctx.setPanel?.(panel);
  show();leaf.scrollTop=0;
  if(improved&&switching){
   const heading=$('#vh-desk-title');
   heading.tabIndex=-1;heading.focus({preventScroll:true});
  }
 }
 function confirmation(){
  const {op,key,tx,quantity=1}=review;
  const ally=op==='recruit',person=op==='hire'||ally,entry=ally?companion(key):person?crew(key):stock.goods.find(g=>g.id===key);
  const label=person?'Hire':op==='sell'?'Sell':'Buy';
  const delta=tx.next.silver-stock.silver;
  const line=ally?(tx.next.fielded.includes(key)?'Joins Mara in battle.':'Joins the reserve. Choose who to replace at the inn.'):
   person?(tx.next.party.includes(key)?'Joins your camp on duty.':'Your camp is full. Assign this specialist at the inn.'):
   'Owned '+entry.owned+' → '+tx.next.goods[key];
  return '<section class="vh-confirm">'+(ally?portrait(key):person?face(key):'<span class="vh-piece">'+emblem(key)+'</span>')+
   '<h3>'+label+' '+(quantity>1?quantity+' × ':'')+(entry.fullName||entry.name)+'?</h3>'+
   '<p>'+entry.description+'</p><strong>'+line+'</strong><p>Silver '+stock.silver+' → '+(stock.silver+delta)+'</p>'+
   '<div>'+button('cancel','','Cancel')+button('commit','',label+' now',label+' · '+Math.abs(delta)+' silver','vh-main')+'</div></section>';
 }
 function returnPanel(text=''){
  review=null;
  show(text,returnFocus);
 }
 function commit(tx,message,focus){
  if(!tx.ok){status.textContent=tx.reason;return}
  if(!ctx.update(tx.next)){
   status.textContent='Could not save. No changes were made. Reload the village to check your balance.';return;
  }
  profile=ctx.book?.profile||tx.next;
  const action=review?.op;
  if(section==='shop')counterState.quantity=1;
  review=null;refresh();show(message,focus);
  if(action)accents?.then(m=>m?.play(dialog,action==='recruit'?'hire':action));
 }
 function actOn(op,key){
  if(op==='back')return ctx.back();
  if(op==='route')return ctx.go(key,ctx.id);
  if(op==='start')return start(key);
  if(op==='open')return visit(key);
  if(op==='close')return dialog.close();
  if(op==='cancel')return returnPanel();
  if(op==='group'){
   visit(key);
   dialog.querySelector(selector(op,key))?.focus({preventScroll:true});return;
  }
  if(op==='inspect'){
   inspected=key;
   if(third)ctx.setPanel?.('party',key);
   return show('',selector(op,key));
  }
  if(op==='select'){
   selected=key;return show('',selector(op,key));
  }
  if(op==='hire'||op==='recruit'){
   const tx=op==='hire'?hire(profile,key,act):changeTraveller(profile,'hire',key);
   if(!tx.ok){status.textContent=tx.reason;return}
   review={op,key,tx};returnFocus=selector(op,key);
   show('','[data-op=cancel]');leaf.scrollTop=0;return;
  }
  if(op==='commit'&&review){
   const {op,key,tx}=review,ally=op==='recruit',person=op==='hire';
   const name=ally?companion(key).fullName:person?crew(key).name:stock.goods.find(g=>g.id===key).name;
   const verb=person||ally?'Hired':op==='buy'?'Bought':'Sold';
   const result=third&&ally?(tx.next.fielded.includes(key)?' Joined the party.':' In reserve. Choose who to replace.'):'';
   const message=verb+' '+(review.quantity>1?review.quantity+' × ':'')+name+'.'+result;
   commit(tx,message,ally?selector('inspect',key):person?selector('select',key):'[data-x-item="'+key+'"]');return;
  }
  if(['switch','replace','field','reserve'].includes(op)){
   const action={switch:'switch',replace:'swap',field:'deploy',reserve:'bench'}[op];
   const target=op==='replace'||op==='switch'?inspected:key;
   const tx=changeTraveller(profile,action,target,key);
   const name=companion(target)?.name;
   const line=op==='switch'?'Companions switched places.':op==='reserve'?name+' moved to reserve.':
    op==='replace'?name+' replaces '+companion(key).name+'.':name+' joined the party.';
   return commit(tx,line,op==='switch'?'[data-op=switch]':selector('inspect',target));
  }
  if(['deploy','bench','swap'].includes(op)){
   const target=op==='swap'?selected:key;
   const ids=op==='bench'?stock.party.filter(id=>id!==key):op==='swap'?stock.party.map(id=>id===key?target:id):[...stock.party,target];
   return commit(party(profile,ids),crew(target).name+(op==='bench'?' is at rest.':' is on duty.'),selector('select',target));
  }
 }
 function selector(op,key){return '[data-op="'+op+'"][data-key="'+key+'"]'}
 const events=new AbortController();
 frame.addEventListener('click',event=>{
  const button=event.target.closest('button');
  if(!button||button.disabled)return;
  const {site,op,key,lens}=button.dataset;
  if(site)visit(site);
  else if(lens)pan.view(lens);
  else if(op)actOn(op,key);
 },{signal:events.signal});
 // Keep the inn's two rosters consistent with the earlier taverns. Use
 // the actual row width so keyboard selection also works after rotation.
 if(third)dialog.addEventListener('keydown',event=>{
  if(event.defaultPrevented||event.ctrlKey||event.metaKey||event.altKey)return;
  if(event.key==='Escape'){
   const open=leaf.querySelector('details[open]');
   if(open||event.repeat)event.preventDefault();
   if(open){open.open=false;open.querySelector('summary').focus()}
   return;
  }
  const next=nextPortrait(event,'.vh-candidates button');
  if(next)actOn(next.dataset.op,next.dataset.key);
 },{signal:events.signal});
 dialog.addEventListener('cancel',event=>{
  if(review){event.preventDefault();returnPanel()}
 },{signal:events.signal});
 dialog.addEventListener('close',()=>{
  if(dialog.open)return;
  if(improved&&history.state?.villageRoom)history.back();
  else ctx.setPanel?.('');
 },{signal:events.signal});
 if(improved)addEventListener('popstate',()=>{
  const params=new URLSearchParams(location.search),panel=params.get('panel');
  if(!['party','camp','shop','requests'].includes(panel)){
   if(dialog.open)dialog.close();
   ctx.setPanel?.('');return;
  }
  if(panel==='party')inspected=companion(params.get('companion'))?.recruit||inspected;
  visit(panel,true);
 },{signal:events.signal});
 refresh();
 if(['party','camp','shop','requests'].includes(ctx.panel))visit(ctx.panel,true);
 return ()=>{events.abort();counter?.destroy();pan.destroy();if(dialog.open)dialog.close()};
}
