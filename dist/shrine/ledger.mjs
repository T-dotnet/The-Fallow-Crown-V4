import {illuminations,explored} from './cartography.mjs';
import {createPanels} from './atlas-plates.mjs';
import {createVault,freshBook,chapter,titleOf,playUrl,hubUrl,resumeUrl,prefKey,slots} from './vault.mjs';
import {chapters as south,acts,town as reedmarket} from './chronicle.mjs';
import {winterTown,isWinter,isContract,contractKey,winterFormation} from './winter-index.mjs';
import {northernChapters,winterRoute,contracts,openWinter,exploredWinter,nextWinter} from './winter-story.mjs';
import {northernAtlas,winterAnchors} from './winter-cartography.mjs';
import {recordDiscovery,discoveries,unlockedPages} from './diary-progress.mjs';
import {films,filmById} from './cinema-catalog.mjs';
import {supplies,candidates,trade,tradeNote} from './provisions.mjs';
import {job,rank,totalJP} from './jobs.mjs';
import {icon} from './icons.mjs';
import {chapterCorners} from './battle-ornaments.mjs';
import {createAudio} from './audio.mjs';

const $=q=>document.querySelector(q);
const vault=createVault(),audio=createAudio(),root=$('#folio'),note=$('#notice'),modal=$('#question');
const roman=['I','II','III','IV','V','VI','VII','VIII'];
const art=id=>'./shrine/art/'+id;
const q=new URLSearchParams(location.search);
const pages=['diary','contracts','title','chapters','map','town','market','tavern','save','load','settings','story','intro','closing'];
const accessible=new Set([...south,...northernChapters].map(c=>c.id));
const volumes=[
 {name:'Act I',title:acts[0].title,icon:'sun',list:south},
 {name:'Act II',title:acts[1].title,icon:'frost',list:winterRoute},
 {name:'Contracts',title:winterTown.tavern,icon:'loaf',list:contracts}
];
let north=false,chapters=south,town=reedmarket,filmController,unbindDiary;
const personAt=id=>isWinter(id)?winterTown:reedmarket;
const volume=id=>isWinter(id)?'Act II · '+acts[1].title:'Act I · '+acts[0].title;
const coin='<i class="piece-of-silver" aria-hidden="true">✦</i>';
const money=n=>'<span class="currency" title="'+n+' silver" aria-label="'+n+' silver">'+coin+n+' <small>silver</small></span>';
const sym={smith:'bash',scout:'lunge',archer:'arrow',guard:'guard',healer:'health',mage:'frost'};
const gem='<i class="lozenge"></i>';
const button=(k,label,sign='',value='',cls='',disabled=false)=>
 '<button type="button" class="cut '+cls+'" data-act="'+k+'" data-val="'+value+'"'+(disabled?' disabled':'')+'>'+(sign?icon(sign):'')+'<span>'+label+'</span></button>';
const jump=(id,label,mark='',cls='')=>button('go',label,mark,id,cls);
const choice=(id,label,mark,active)=>button('set',label,mark,id,active?'chosen':'');
const iconButton=(id,sign,title)=>'<button type="button" class="seal" data-act="'+id+'" title="'+title+'" aria-label="'+title+'">'+icon(sign)+'</button>';
const heading=(label,small)=>'<div class="heading"><span class="sup">'+small+'</span><h2>'+label+'</h2></div>';
const portraits=p=>'<div class="roster" role="group" aria-label="Deployed companions">'+[0,1].map(n=>{
 const id=p.party[n],ally=candidates.find(c=>c.id===id);
 const label=ally?'View '+ally.name:'Choose a companion for slot '+(n+1);
 return '<button data-act="companion" data-val="'+n+'" title="'+label+'" aria-label="'+label+'">'+
  (ally?'<img alt="" src="'+art('ally-'+id+'.jpg')+'">':'<i aria-hidden="true">+</i>')+'</button>';
}).join('')+'</div>';
const painting=paintedAtlas();
let followRoad=false,departed='',reveal='';
let current=vault.get(),book=current||freshBook();
let page=pages.includes(q.get('screen'))?q.get('screen'):'title';
let selected=chapter(q.get('chapter')||(q.get('act')==='2'?'scales':book.map)).id;
let back=q.get('back')||'title';
let relief=q.get('map')==='relief';
let candidate='archer',subject=0,edit='buy',line=0,noticeTimer=0,sequence=0,world,worldReady;
function readPrefs(){
 try{const p=JSON.parse(localStorage.getItem(prefKey));return p&&typeof p==='object'&&!Array.isArray(p)?p:{}}catch{return {}}
}
import {qualityMode,densityChanges} from './resolution.mjs';
const prefs=readPrefs();
prefs.quality=qualityMode(prefs.quality);
prefs.reduce??=matchMedia('(prefers-reduced-motion: reduce)').matches;
prefs.cinema=prefs.cinema!==false;prefs.fast=prefs.fast===true;prefs.sound=prefs.sound===true;
audio.setEnabled(prefs.sound);
document.body.classList.toggle('still',prefs.reduce);
// A battle in another tab can have changed its speed or camera since this page opened.
function savePrefs(option){
 try{localStorage.setItem(prefKey,JSON.stringify({...readPrefs(),[option]:prefs[option]}))}
 catch{tell('Settings will only apply until you leave this page.')}
}
const seen=id=>book.profile.cleared.includes(id);
const pending=id=>book.battles[id]?.s&&!book.battles[id].s.result;
const opened=id=>isWinter(id)?openWinter(id,book.profile.cleared):
 id==='glassfen'||seen(south[south.findIndex(c=>c.id===id)-1]?.id);
function mapped(){
 const sites=(north?exploredWinter:explored)(book.profile.cleared);
 // A direct battle link can lead past the fog. Its Resume pin belongs to
 // that fight alone and must not unlock the intervening chapters.
 for(const {id} of chapters)if(pending(id)&&!sites.includes(id))sites.push(id);
 return sites;
}
const firstOpen=(northern=north)=>northern?nextWinter(book.profile.cleared):south.find(c=>!seen(c.id))?.id||'bell';
function region(){
 const next=isWinter(selected);
 if(north!==next){
  candidate=next?'smith':'archer';relief=false;
  north=next;chapters=next?winterRoute:south;town=next?winterTown:reedmarket;
  departed='';reveal='';followRoad=false;
 }
 if(north)relief=false;
 if(page==='map'&&!mapped().includes(selected))selected=firstOpen();
}
const reached=()=>chapters.filter(c=>mapped().includes(c.id));
const space=id=>id==='town'?town.name:titleOf(id);
function tell(text){
 clearTimeout(noticeTimer);note.textContent=text;note.hidden=false;noticeTimer=setTimeout(()=>note.hidden=true,3200);
}
// Use the panel's own hint line for receipts. A floating notice sits directly
// over the first two companion portraits or the Buy and Sell tabs on phones.
function receipt(selector,text){
 const hint=root.querySelector(selector);
 if(!hint||hint.getBoundingClientRect().bottom>innerHeight)return tell(text);
 note.hidden=true;
 const original=hint.textContent;
 hint.style.minHeight=hint.offsetHeight+'px';
 hint.classList.add('receipt');hint.textContent=text;
 setTimeout(()=>{
  if(!hint.isConnected)return;
  hint.style.minHeight='';hint.classList.remove('receipt');hint.textContent=original;
 },3200);
}
function store(where,source=book){
 const next={...source,where:where||source.where};
 if(!vault.put(next)){tell('Device storage is unavailable. Progress may be lost if you leave.');return false}
 current=book=next;return true;
}
// A manual slot records the screen that opened Save without moving the autosave.
function manualRecord(){
 if(['map','town','market','tavern','contracts'].includes(back))return {...book,where:back,map:selected};
 return book;
}
function confirmChoice(prompt,body,ok,run){
 modal.innerHTML='<form method="dialog"><div class="crest">'+icon('crown')+'</div><h2>'+prompt+'</h2><p>'+body+'</p><footer><button value="no" autofocus>Cancel</button><button value="yes" class="primary">'+ok+'</button></footer></form>';
 modal.returnValue='';modal.onclose=()=>{if(modal.returnValue==='yes')run()};modal.showModal();
}
const linework=()=>'<div class="ornament"><i></i>'+icon('crown')+'<i></i></div>';
function front(){
 const resume=current?(book.where==='battle'?titleOf(book.map)+' · '+battleStatus(book.battles[book.map]?.s):
  book.where==='contracts'?'Tavern contracts':['town','market','tavern'].includes(book.where)?personAt(book.map).name:volume(book.map)):'';
 const index=discoveries(book),unread=unlockedPages(index).size-index.read.length;
 const diaryName='Adventure Diary'+(unread>0?'<i class="unread" aria-label="'+unread+' unread">'+unread+'</i>':'');
 return '<div class="cover"><div class="cover-portrait"></div><div class="cover-panel">'+
  '<div class="logotype">'+linework()+'<h1><span>The</span>Fallow<br> Crown</h1><div class="rule"></div></div>'+
  '<nav aria-label="Main menu">'+
  (current?button('resume','Continue<small>'+resume+'</small>','play','','menu primary'):'')+
  button('new','New game','crown','','menu'+(!current?' primary':''))+
  jump('chapters','Chapter select','lantern','menu')+
  '<div class="twins">'+button('go','Save game','equip','save','menu',!current)+jump('load','Load game','replay','menu')+'</div>'+
  jump('diary',diaryName,'','menu diary-link')+
  jump('settings','Settings','options','menu')+
  '</nav></div>'+
  '<div class="music">'+iconButton('music',prefs.sound?'sound':'muted',prefs.sound?'Mute music':'Enable music')+'</div></div>';
}
const num=n=>Number.isSafeInteger(n)&&n>=0?n:1;
const battleStatus=s=>s?.result==='win'?'Victory':s?.result==='loss'?'Defeat':'Turn '+num(s?.turn);
const chapterVolume=()=>volumes.find(v=>v.list.includes(chapter(selected)));
const chosenRow=()=>root.querySelector('.chapter-list [aria-pressed="true"]');
function revealChapter(){
 if(page==='chapters')chosenRow()?.scrollIntoView({block:'nearest'});
}
function chapterArt(c){
 const painting={glassfen:'first-light',ford:'flood',ferry:'rescue',archive:'ledger'}[c.id];
 if(painting)return art(painting+'.webp');
 if(['bell','thresh','kiln','gate','furrow','orchard','rope'].includes(c.id))return filmById(c.id+'-in').poster;
 return art('diary/'+c.id+'.webp');
}
function chapterSelect(){
 const v=chapterVolume(),c=chapter(selected),n=v.list.indexOf(c);
 const count=v.list.filter(a=>seen(a.id)).length;
 const boss=id=>id==='bell'||id==='thresh';
 const state=book.battles[selected]?.s,active=pending(selected),won=seen(selected);
 const status=active?battleStatus(state)+' · '+num(state.hp)+' HP':won?'Complete':state?.result==='loss'?'Defeat':'Unplayed';
 const label=active?'Resume':won?'Replay battle':state?.result==='loss'?'Retry battle':'Enter battle';
 const film=filmById(selected+'-in');
 const kind=boss(selected)?'Boss battle':(c.contract?'Contract ':'Battle ')+roman[n];
 return '<section class="chapter-select">'+
  '<header class="chapter-head">'+iconButton('back','left','Title screen')+'<h1>Chapter select</h1>'+
  '<nav aria-label="Chapter groups">'+volumes.map((group,i)=>
   '<button type="button" data-act="chapter-group" data-val="'+i+'" aria-pressed="'+(group===v)+'">'+icon(group.icon)+group.name+'</button>').join('')+'</nav>'+
  iconButton('music',prefs.sound?'sound':'muted',prefs.sound?'Mute music':'Enable music')+'</header>'+
  '<section class="chapter-index" aria-labelledby="volume-name">'+
   '<header><span class="sup">'+(c.contract?'Tavern contracts':v.name)+'</span><span>'+count+' / '+v.list.length+' complete</span>'+
   '<h2 id="volume-name">'+v.title+'</h2></header>'+
   '<div class="chapter-list'+(c.contract?' tavern-list':'')+'" role="group" aria-labelledby="volume-name">'+v.list.map((entry,i)=>{
    const id=entry.id,done=seen(id),busy=pending(id),s=book.battles[id]?.s;
    const mark=busy?'play':done?'confirm':s?.result==='loss'?'replay':boss(id)?'crown':id===selected?'lantern':'';
    const description=entry.title+(boss(id)?', boss battle':'')+(busy?', '+battleStatus(s):done?', complete':s?.result==='loss'?', defeat':'');
    return '<button type="button" data-act="chapter-pick" data-val="'+id+'" aria-pressed="'+(c===entry)+'" aria-label="'+description+'">'+
     '<span>'+roman[i]+'</span><img alt="" src="'+art('diary/'+id+'.webp')+'"><strong>'+entry.title+
     (entry.contract?'<small>'+entry.location+'</small>':'')+'</strong>'+(mark?icon(mark):'')+'</button>';
   }).join('')+'</div></section>'+
  '<article class="chapter-plate" aria-labelledby="chapter-name">'+
   '<img class="chapter-art" src="'+chapterArt(c)+'" alt="">'+chapterCorners+
   '<div class="chapter-copy" aria-live="polite" aria-atomic="true">'+
    '<div class="chapter-meta"><span class="sup">'+kind+'</span>'+gem+'<span>'+c.location+'</span></div>'+
    '<h2 id="chapter-name"'+(c.title.length>15?' class="long"':'')+'>'+c.title+'</h2>'+
    '<p>'+c.brief+'</p>'+
    '<span class="chapter-status">'+icon(active?'play':won?'confirm':state?.result==='loss'?'replay':'sword')+status+'</span>'+
   '</div><div class="chapter-actions">'+
    button('chapter-play',label,active?'play':won||state?.result?'replay':'strike',selected,'primary')+
    button('chapter-scene',film?'Watch opening':'Read opening',film?'video':'quill',selected)+
   '</div></article></section>';
}
function chooseChapter(id){
 if(!accessible.has(id)||selected===id)return;
 selected=id;history.replaceState(null,'',url());render(true);
}
// Selection and preview must leave both the campaign and the diary untouched.
// Enter the same standalone route as a direct link. The battle owns its first
// save after the board loads, and restores any unfinished fight on that board.
function playChapter(){
 const result=vault.get()?.battles[selected]?.s.result;
 location.assign(playUrl(selected,{fresh:!!result}));
}
async function previewChapter(){
 const c=chapter(selected),key=c.id+'-in';
 if(filmById(key)&&await watch(key,true)!=='unavailable')return;
 if(page!=='chapters'||c.id!==selected)return;
 modal.onclose=null;
 modal.innerHTML='<form method="dialog" class="chapter-dialogue">'+heading(c.title,'Opening scene')+
  '<dl>'+c.opening.map(({speaker,line})=>'<dt>'+speaker+'</dt><dd>'+line+'</dd>').join('')+'</dl>'+
  '<button autofocus>Close</button></form>';
 modal.showModal();modal.scrollTop=0;
}
const navHead=(label,small,dest='map')=>'<header class="world-head">'+
 '<div class="side">'+iconButton('back','left',dest==='title'?'Title screen':dest==='town'?'Back to '+town.name:dest==='inn'?'Back to '+town.tavern:'Act map')+heading(label,small)+'</div>'+
 '<nav>'+money(book.profile.silver)+button('jobs','Jobs','jobs','','compact').replace('<button','<button aria-label="Jobs and gear"')+iconButton('saves','equip','Save game')+iconButton('settings','options','Settings')+'</nav></header>';
const mapButton=(id,cls,name,chip)=>'<button type="button" data-anchor="'+id+'" data-act="site" data-val="'+id+'" class="site '+cls+'" aria-label="'+name.replace(/<[^>]*>/g,' ')+'">'+
 '<i>'+chip+'</i><span>'+name+'</span></button>';
const zoom=()=>'<div class="map-zoom">'+(relief?iconButton('relief','jobs','Painted map'):'')+iconButton('north','reset',relief?'Recenter':'Map overview')+(!relief?iconButton('focus','targets','Center on '+space(selected)):'')+'</div>';
function atlas(){
 const c=chapter(selected),id=c.id,i=chapters.indexOf(c),won=seen(id),active=pending(id);
 const preview=north&&!seen('bell');
 const reachable=key=>opened(key)||pending(key);
 const description=active?'Turn '+num(book.battles[id].s.turn)+' · '+num(book.battles[id].s.hp)+' HP · '+c.brief:c.brief;
 const hint=reachable(id)?description:preview?'Defeat the Drowned Bell to unlock Act II.':
  'Complete '+(chapters[i-1]?.title||'The Drowned Bell')+' to reach this battle.';
 const primary=active?button('battle','Resume','play',id,'primary'):
  preview?button('volume','Act I map','left','1','primary'):
  opened(id)?button('begin',won?'Replay':'Enter battle','strike',id,'primary'):
  id==='bell'?button('challenge','Practice','enemy','bell','primary'):button('cycle','Return','left');
 const visible=mapped(),wins=chapters.filter(a=>visible.includes(a.id)&&seen(a.id)).length,p=book.profile;
 const company=p.party.length?'<button type="button" class="travellers" data-act="go" data-val="tavern" title="Manage companions" aria-label="Manage companions in '+town.tavern+'"><img src="'+art('mara.webp')+'" alt="Mara">'+p.party.map(id=>'<img alt="'+candidates.find(c=>c.id===id).name+'" src="'+art('ally-'+id+'.jpg')+'">').join('')+'</button>':'';
 const way=visible.length>2?'<div class="turn-page">'+iconButton('prev-site','left','Previous location')+iconButton('cycle','right','Next location')+'</div>':'';
 const number=north?'II':'I';
 const swap=seen('bell')||(preview&&active)?'<button type="button" class="cut volume-change" data-act="volume" data-val="'+(north?'1':'2')+'">'+
  icon(north?'left':'right')+'<span>Act '+(north?'I':'II')+'</span></button>':'';
 return navHead(acts[north?1:0].title,'Act '+number+' · '+wins+' of '+chapters.length+' victories','title')+
 '<div class="map-links">'+company+swap+'</div>'+
 '<section class="atlas" aria-label="Act '+number+' locations">'+chapters.map((a,n)=>!visible.includes(a.id)?'':
   mapButton(a.id,(a.id===reveal&&!prefs.reduce&&!q.has('capture')?'arriving ':'')+(a.id===id?'picked ':'')+(seen(a.id)?'cleared':reachable(a.id)?'open':'locked'),a.title,
    seen(a.id)?icon('confirm'):reachable(a.id)?roman[n]:icon('lock'))).join('')+
 mapButton('town','quay',town.name,icon('home'))+'</section>'+zoom()+
 '<footer class="world-foot"><div class="quest"><span class="sup">Battle '+roman[i]+' · '+c.location+'</span><h3>'+c.title+'</h3><p>'+hint+'</p></div>'+
 '<div class="actions">'+way+jump('town',town.name,'home','town')+primary+'</div></footer>';
}
function port(){
 const sign=north?'loaf':'boot';
 return navHead(town.name,north?'The winter mills':'The river district')+
 '<section class="ports" aria-label="'+town.name+' shops">'+
 mapButton('tavern','quay',town.tavern+'<small>Recruit allies</small>',icon(sign))+
 mapButton('market','quay',town.market+'<small>Buy &amp; sell</small>',icon('trade'))+'</section>'+
 '<footer class="world-foot"><div class="side">'+portraits(book.profile)+'<div class="quest"><span class="sup">Travelling company</span><h3>'+book.profile.party.length+' of 2 deployed</h3></div></div>'+
 '<div class="actions">'+jump('tavern','Recruit',sign)+jump('market','Trade','trade')+jump('map','Act map','right','primary')+'</div></footer>';
}
function prospective(p){
 const available=candidates.filter(k=>!winterFormation.includes(k.id)||north||p.roster.includes(k.id));
 if(north)available.sort((a,b)=>Number(winterFormation.includes(b.id))-Number(winterFormation.includes(a.id)));
 return available;
}
function inn(){
 const p=book.profile,present=prospective(p);
 const c=present.find(o=>o.id===candidate)||present[0],owned=p.roster.includes(c.id),active=p.party.includes(c.id),full=p.party.length>=2;
 const order=active?'bench':owned?'deploy':'hire';
 const label=active?'Move to reserve':owned?full?'Party full':'Deploy':'Hire · '+c.cost+' silver';
 return navHead(town.tavern,town.name+' · companions','town')+
 '<div class="tavern'+(present.length>4?' expanded':'')+'">'+
 (north?'<div class="inn-sign"><span class="sup">Companions</span>'+jump('contracts','Tavern contracts','jp','call')+'</div>':'')+
 '<section class="recruits" aria-label="Recruit companions">'+present.map(k=>{
  const fielded=p.party.includes(k.id),hired=p.roster.includes(k.id);
  const state=fielded?'Deployed':hired?'Reserve':k.cost+' silver';
  return '<button class="recruit '+(k.id===c.id?'picked':'')+'" data-act="candidate" data-val="'+k.id+'" aria-pressed="'+(k.id===c.id)+
   '" aria-label="'+k.name+' · '+k.title+' · '+k.hp+' HP · '+state+'">'+
   '<div class="effigy"><img src="'+art('ally-'+k.id+'.jpg')+'" alt="">'+
   (hired?'<span class="ribbon'+(fielded?'':' gold')+'">'+(fielded?icon('confirm'):'')+state+'</span>':
    '<span class="retainer'+(p.silver<k.cost?' short':'')+'">'+coin+k.cost+'</span>')+'</div>'+
   '<b>'+k.name+'</b><small>'+icon(sym[k.id])+k.title+'</small></button>';
 }).join('')+'</section>'+
  '<section class="contract" aria-live="polite"><div class="deed"><div class="deed-title"><span class="sup">'+c.title+' · '+c.hp+' HP</span><h2>'+c.name+'</h2></div>'+
  '<p>'+(owned?'“'+c.oath+'”':c.bio)+'</p></div><div class="skill"><strong>'+icon(sym[c.id])+c.ability+'</strong><p>'+c.description+'</p></div>'+
  '<div class="hire"><div>'+portraits(p)+'<span>'+p.party.length+' / 2</span></div>'+button(order,label,active?'undo':'confirm',c.id,'primary',owned&&!active&&full||!owned&&p.silver<c.cost)+
  '<small>'+(owned&&!active&&full?'Choose a portrait to free a slot.':!owned&&p.silver<c.cost?'Need '+(c.cost-p.silver)+' more silver.':full&&!owned?'New hires wait in reserve.':'Party changes apply at battle start.')+'</small></div></section></div>';
}
function notices(){
 const patrons=['Borin · winter colonies','Zora · flour convoy','Tovin · night ferry'];
 return navHead('Tavern contracts',town.tavern,'inn')+
 '<section class="notices" aria-label="Optional contracts">'+contracts.map((c,i)=>{
  const busy=pending(c.id),done=seen(c.id),open=opened(c.id)||busy;
  const label=busy?'Resume':done?'Replay':'Accept contract';
  const task=open?c.brief:'Complete '+titleOf(contractKey[c.id])+' to hear this rumour.';
  const caption=busy?'Turn '+num(book.battles[c.id].s.turn):done?'Fulfilled · 24 silver':'36 silver';
  const seal=busy?'play':done?'replay':open?'strike':'lock';
  return '<article class="notice-card'+(open?'':' sealed')+'">'+
   '<div class="miniature" style="background-image:url('+art(open?'diary/'+c.id+'.webp':'winter-peaks.webp')+')">'+
   '<span>'+icon(done?'confirm':open?'jp':'lock')+(open?caption:'Sealed')+'</span></div>'+
   '<div class="notice-copy"><span class="sup">'+patrons[i]+'</span><h2>'+c.title+'</h2><p>'+task+'</p></div>'+
   button(busy?'battle':'begin',open?label:'Locked',seal,c.id,'primary',!open)+'</article>';
 }).join('')+'<p class="notice-foot">Optional battles · Your place on the main road stays open.</p></section>';
}
function exchange(){
 const p=book.profile,buy=edit==='buy';
 return navHead(town.market,town.name+' · supplies','town')+
 '<div class="exchange"><div class="store-tabs" role="group" aria-label="Trade direction">'+
 ['buy','sell'].map(k=>choice(k,k==='buy'?'Buy':'Sell',k==='buy'?'trade':'jp',edit===k).replace('<button','<button aria-pressed="'+(edit===k)+'"')).join('')+'</div>'+
 '<section class="wares" aria-label="Trade provisions">'+supplies.map(k=>{
  const price=buy?k.cost:k.sell,order=buy?'Buy':'Sell',count=p.bag[k.id];
  const reason=buy&&p.silver<price?'Need '+(price-p.silver)+' silver':!buy&&!count?'None to sell':'';
  const label=order+' '+k.name+' for '+price+' silver'+(reason?' · '+reason:'');
  return '<div class="ware"><span class="stock-seal">'+icon(k.id)+'</span><div><span class="sup">'+
   (reason?'<em>'+reason+'</em> · ':'')+count+' in bag</span><h3>'+k.name+'</h3><p>'+k.description+'</p></div>'+
   '<button class="cut primary" type="button" aria-label="'+label+'" title="'+label+'" data-act="'+edit+'" data-val="'+k.id+'"'+(reason?' disabled':'')+'>'+
    order+'<span>'+coin+price+'</span></button></div>';
 }).join('')+'</section><div class="store-hint" role="status">Use one supply per turn without spending an action.</div></div>';
}
const box=(title,eyebrow,inside)=>'<section class="book-panel"><header>'+iconButton('back','left','Back')+heading(title,eyebrow)+'</header><div class="leaves">'+inside+'</div></section>';
function saves(writing){
 return box(writing?'Save game':'Load game','Device storage',slots.map((key,i)=>{
  const v=vault.get(key),auto=key==='auto';
  const date=v?.updated?new Date(v.updated).toLocaleString(undefined,{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}):'';
  const battle=v?.battles[v?.map]?.s;
  const village=personAt(v?.map);
  const place=v?({town:village.name,tavern:village.tavern,market:village.market,contracts:'Tavern contracts'}[v.where]||titleOf(v.map)):'Empty slot';
  const label=(auto?'Autosave':'Slot '+i)+(v?.where==='map'?' · Map':['intro','closing'].includes(v?.where)?' · Story':'');
  const info=v?job(v.profile.job).name+' · '+v.profile.silver+' silver'+(battle&&v.where==='battle'?' · '+battleStatus(battle)+' · '+num(battle.hp)+' HP':''):'';
  return '<button class="slot" data-act="'+(writing?'save':'load')+'" data-val="'+key+'"'+
  ((writing&&(auto||!current)||!writing&&!v)?' disabled':'')+'><i>'+(auto?icon('replay'):roman[i-1])+'</i>'+
  '<div class="entry"><span class="sup">'+label+'</span><h3>'+place+'</h3><span>'+info+'</span></div>'+
  '<div class="date">'+date+'<b>'+(writing?(auto?'Automatic':v?'Overwrite':'Save'):v?'Load':'')+'</b></div></button>';
 }).join('')+'<p class="fine" role="status">Slots stay in this browser on this device. Autosave never overwrites them.</p>');
}
function options(){
 const rows=[['sound','Music and effects','sound'],['cinema','Action camera','inspect'],['reduce','Reduced motion','pause'],['fast','Double battle speed','play'],['quality','Resolution','sun']];
 return box('Settings','The Fallow Crown',rows.map(([key,label,mark])=>'<button class="setting" data-act="pref" data-val="'+key+'"'+(key==='quality'?'':' aria-pressed="'+!!prefs[key]+'"')+'>'+icon(mark)+
  '<span>'+label+'</span><b>'+(key==='quality'?{auto:'Adaptive',low:'Performance',high:'High'}[prefs[key]]:prefs[key]?'On':'Off')+'</b></button>').join('')+
  '<p class="fine">Drag to rotate a battle. Pinch to zoom. Pick a tile twice to confirm, or use the target list. Reduced motion also disables camera cuts.</p>');
}
function chronicle(){
 const a=acts[subject];
 return box('Chronicle','Five acts', '<div class="acts">'+acts.map((v,i)=>choice(String(i),roman[i],null,i===subject)).join('')+
 '</div><div class="story-leaf"><span class="sup">Act '+roman[subject]+'</span><h2>'+a.title+'</h2><blockquote>“'+a.epigraph+'”</blockquote><p>'+a.summary+'</p>'+
 (subject===0?button('volume','Act I map','home','1','primary'):subject===1?seen('bell')?button('volume','Act II map','home','2','primary'):'<p class="fine">Defeat the Drowned Bell to travel north.</p>':'<p class="fine">Story preview</p>')+'</div>');
}
function scene(){
 const c=chapter(selected),out=page==='closing',lines=out?c.closing:c.opening;
 const speaker=lines[line].speaker,actor=candidates.find(v=>v.name.startsWith(speaker));
 const portrait=actor?art('ally-'+actor.id+'.jpg'):speaker==='Mara'?art('mara.webp'):speaker==='Vesna'?art('queen.webp'):null;
 const face=portrait?'<img class="speaker" src="'+portrait+'" alt="">':speaker==='Fen Warden'?'<i class="warden" aria-hidden="true"></i>':'<i>'+icon('crown')+'</i>';
 const next=line<lines.length-1?'Next':out?isContract(selected)?'Back to contracts':selected==='bell'?'Travel north':'Return to map':'Begin battle';
 return '<div class="scene"><header>'+heading(c.title,volume(selected))+button('skip','Skip','right')+'</header>'+
 '<section class="speech" aria-live="polite">'+face+
 '<div><h3>'+speaker+'</h3><blockquote>“'+lines[line].line+'”</blockquote></div>'+
 button('next',next,'right','','primary')+'</section></div>';
}
const views={chapters:chapterSelect,contracts:notices,diary:()=>'',title:front,map:atlas,town:port,tavern:inn,market:exchange,settings:options,save:()=>saves(true),load:()=>saves(false),story:chronicle,intro:scene,closing:scene};
function artLoad(){
 if(!worldReady)worldReady=import('./world.mjs').then(mod=>mod.makeWorld($('#realm'),prefs.reduce,prefs.quality));
 return worldReady;
}
// A film can always fall back to the illustrated dialogue, including on a
// device without WebGL. The diary reuses the same player without entering a
// chapter or taking ownership of the current save.
async function watch(id,replay=false){
 if(filmController||!filmById(id))return 'unavailable';
 const ticket=filmController=new AbortController();
 try{
  const {playFilm}=await import('./cinema.mjs');
  if(ticket.signal.aborted)return 'aborted';
  return await playFilm(id,{prefs,profile:book.profile,replay,audio,signal:ticket.signal,
   onSound:enabled=>{prefs.sound=enabled;savePrefs('sound');audio.setEnabled(enabled)}});
 }catch(err){
  if(ticket.signal.aborted)return 'aborted';
  console.warn('Film unavailable',err);
  if(replay&&page!=='chapters')tell('This film could not be opened. You can try it again from the diary.');
  return 'unavailable';
 }finally{if(filmController===ticket)filmController=null}
}
function endFilm(){
 const ticket=filmController;
 filmController=null;ticket?.abort();
}
async function render(keep=false){
 region();
 if(unbindDiary){unbindDiary();unbindDiary=null}
 const edition=north?'II':'I';
 document.body.dataset.act=edition;
 const id=++sequence,live=['town','tavern','market','map'].includes(page);
 const paper=page==='map'&&!relief;
 if(paper)painting.edition(north);
 document.body.dataset.page=page;document.body.dataset.chapter=selected;document.body.dataset.ready='false';
 document.body.classList.toggle('illuminated',paper);
 if(!paper)painting.hide();
 document.title=(page==='title'?'':({chapters:'Chapter select',diary:'Adventure Diary',contracts:'Contracts',map:acts[north?1:0].title,town:town.name,market:town.market,tavern:town.tavern,save:'Save',load:'Load',settings:'Settings',story:'Chronicle'}[page]||titleOf(selected))+' · ')+'The Fallow Crown';
 const scrollPane='.tavern,.exchange,.leaves,.notices,.chapter-list';
 const oldScroll=keep&&root.querySelector(scrollPane)?.scrollTop;
 const previous=keep?document.activeElement?.dataset:null;
 root.innerHTML=views[page]();
 if(page==='diary'){
  world?.screen('');
  try{
   const {mountDiary}=await import('./diary.mjs');
   if(id!==sequence)return;
   unbindDiary=mountDiary(root,{book,films,onExit:leave,onReplay:key=>watch(key,true),onTurn:cue=>audio.play(cue)});
  }catch(err){
   console.warn('Diary could not open',err);
   root.innerHTML=box('Adventure Diary','Unavailable','<p>Could not open the diary. Please try again in a moment.</p>');
  }
 }
 if(oldScroll&&root.querySelector(scrollPane))root.querySelector(scrollPane).scrollTop=oldScroll;
 revealChapter();
 if(previous?.act){
  const match=Array.from(root.querySelectorAll('button[data-act]')).find(el=>el.dataset.act===previous.act&&el.dataset.val===previous.val);
  (match||(['bench','deploy','hire'].includes(previous.act)&&root.querySelector('.hire button'))||null)?.focus({preventScroll:true});
 }
 if(paper){
  world?.screen('');document.body.classList.remove('no-map');
  if(keep)painting.update();
  else {
   painting.magnify(0);
   painting.focus(departed||selected,true);
  }
 }else if(live){
  if(!keep)document.body.classList.add('loading');
  try{
   world=await artLoad();
   if(id!==sequence)return;
   if(!keep)await world.screen(page,north);
   if(id!==sequence)return;
   document.body.classList.remove('no-map');
  }catch(err){
   if(id!==sequence)return;
   if(!document.body.classList.contains('no-map'))console.warn('3D view unavailable',err);
   document.body.classList.add('no-map');
   if(page==='map'&&!keep)tell('3D map unavailable. Choose a location below.');
  }
 }else world?.screen('');
 if(id!==sequence)return;
 document.body.classList.remove('loading');
 await document.fonts.ready;
 if(paper){
  await painting.ready;
  if(id!==sequence)return;
  painting.update();
  if(followRoad||!keep)painting.focus(selected,!followRoad);
  followRoad=false;departed='';reveal='';
 }else if(live)world?.update();
 if(id!==sequence)return;
 document.body.dataset.ready='true';
 if(line===0&&(page==='intro'||page==='closing')){
  const victory=page==='closing',film=selected+(victory?'-out':'-in');
  recordDiscovery(selected,{victory});
  if(filmById(film)){
   const result=await watch(film);
   if(id===sequence&&['ended','skipped'].includes(result))finish();
  }
 }
}
function url(){
 const url=new URL(location.href);
 url.searchParams.set('screen',page);url.searchParams.set('chapter',selected);
 if(page!=='diary')url.searchParams.delete('edition');
 if(['settings','save','load','story','diary'].includes(page))url.searchParams.set('back',back);
 else url.searchParams.delete('back');
 return url;
}
function go(to,remember=true){
 if(!pages.includes(to))return;
 endFilm();
 if(page==='chapters'&&modal.open)modal.close();
 if(to==='contracts'&&!isWinter(selected))to='tavern';
 if(to==='closing'&&!seen(selected)||to==='intro'&&!opened(selected))to='map';
 clearTimeout(noticeTimer);note.hidden=true;
 if(remember&&['settings','save','load','story','diary'].includes(to))back=page;
 if(to==='map'&&!current){selected=firstOpen(isWinter(selected));store('map',{...book,map:selected})}
 if(to==='map'&&isContract(selected))selected=nextWinter(book.profile.cleared);
 page=to;line=0;
 if(remember)history.pushState(null,'',url());
 render();
}
function leave(){
 if(page==='title')return;
 if(page==='diary')return go('title');
 if(page==='contracts')return go('tavern');
 if(['intro','closing'].includes(page)&&isContract(selected))return go('contracts');
 if(['market','tavern'].includes(page))return go('town');
 if(page==='town'||page==='intro'||page==='closing')return go('map');
 if(['settings','save','load','story','diary'].includes(page)){
  if(back==='battle')return location.assign(playUrl(book.map));
  return go(['title','map','town','market','tavern','contracts'].includes(back)?back:'title');
 }
 return go('title');
}
function begin(id,newFight=false){
 if(!accessible.has(id)||newFight&&!opened(id))return;
 recordDiscovery(id);
 const battles={...book.battles};
 if(newFight)delete battles[id];
 if(!store('battle',{...book,map:id,battles})&&current)return;
 location.assign(playUrl(id,{fresh:newFight}));
}
function resumeRecord(entry){
 if(!entry)return;
 location.assign(resumeUrl(entry));
}
function finish(){
 if(page==='intro')return begin(selected,true);
 if(page==='closing'){
  if(isContract(selected)&&seen('bell')){
   if(!store('contracts',{...book,map:selected})&&current)return;
   return go('contracts');
  }
  // Finishing a standalone northern fight before the Bell returns to the
  // current Act I objective, keeping the victory and any earned equipment.
  const dest=firstOpen(seen('bell')&&(north||selected==='bell'));
  if(!store('map',{...book,map:dest})&&current)return;
  if(chapters.indexOf(chapter(dest))===chapters.indexOf(chapter(selected))+1){
   followRoad=true;departed=selected;reveal=dest;
  }
  selected=dest;return go('map');
 }
}
function command(key,v){
 const p=book.profile;
 if(filmController)return;
 if(key==='music'||key==='pref'){
  const option=key==='music'?'sound':v;
  prefs[option]=option==='quality'?{auto:'high',high:'low',low:'auto'}[prefs.quality]:!prefs[option];
  savePrefs(option);audio.setEnabled(prefs.sound);if(prefs.sound)audio.unlock();
  document.body.classList.toggle('still',prefs.reduce);world?.settings(prefs);
  return render(true);
 }
 audio.play(key==='back'?'cancel':'select');
 if(key==='go')return go(v);
 if(page==='chapters'){
  if(key==='chapter-group'){
   const group=volumes[Number(v)];
   if(!group||group===chapterVolume())return;
   const list=group.list;
   return chooseChapter((list.find(c=>pending(c.id))||list.find(c=>!seen(c.id))||list[0]).id);
  }
  if(key==='chapter-pick')return chooseChapter(v);
  if(key==='chapter-play')return playChapter();
  if(key==='chapter-scene')return previewChapter();
 }
 if(key==='volume'){
  if(v==='2'&&!seen('bell'))return;
  selected=firstOpen(v==='2');
  if(north&&!seen('bell')&&isWinter(book.map)&&!pending(book.map))store('map',{...book,map:selected});
  return go('map');
 }
 if(key==='back')return leave();
 if(key==='site'){
  if(['town','market','tavern'].includes(v))return go(v);
  selected=v;history.replaceState(null,'',url());followRoad=!relief;return render(true);
 }
 if(key==='relief'&&!north){relief=!relief;return render()}
 if(key==='focus'&&page==='map'&&!relief)return painting.focus(selected);
 if(key==='north'&&page==='map'&&!relief)return painting.focus();
 if(['closer','farther','north'].includes(key))return (page==='map'&&!relief?painting:world)?.magnify({closer:1.28,farther:1/1.28,north:0}[key]);
 if(key==='cycle'||key==='prev-site'){
  const sites=reached(),step=key==='cycle'?1:-1;
  return command('site',sites[(sites.indexOf(chapter(selected))+step+sites.length)%sites.length].id);
 }
 if(key==='candidate'){candidate=v;return render(true)}
 if(key==='companion'&&['town','tavern'].includes(page)){
  const available=prospective(p).filter(k=>!p.party.includes(k.id));
  candidate=p.party[Number(v)]||available.find(k=>p.roster.includes(k.id))?.id||available[0]?.id||candidate;
  if(page==='town')return go('tavern');
  const waiting=render(true);
  root.querySelector('.recruit.picked')?.scrollIntoView({block:'nearest'});
  return waiting;
 }
 if(key==='set'){if(page==='story')subject=Number(v);else edit=v;return render(true)}
 if(['buy','sell','hire','deploy','bench'].includes(key)){
  const next=trade(p,key,v);
  if(p!==next){
   if(!store('town',{...book,map:selected,profile:next}))return;
   audio.play('confirm');
   render(true);
   return receipt('.hire small,.store-hint',tradeNote(p,key,v));
  }
  return tell(tradeNote(p,key,v));
 }
 if(key==='new'){
  const restart=()=>{
   if(!store('map',freshBook())&&current)return;
   selected='glassfen';go('intro');
   if(!current)tell('Device storage unavailable. This game cannot be saved.');
  };
  if(current)return confirmChoice('Start a new game?','This replaces your autosave. Your four manual slots will stay intact.','New game',restart);
  return restart();
 }
 if(key==='resume')return resumeRecord(current);
 if(key==='challenge')return begin(v);
 if(key==='begin'){selected=v;return go('intro')}
 if(key==='battle')return begin(v);
 if(key==='next'){if(line>=chapter(selected)[page==='closing'?'closing':'opening'].length-1)return finish();line++;return render()}
 if(key==='skip')return finish();
 if(key==='saves'){if(!current&&!store('map'))return;return go('save')}
 if(key==='settings')return go('settings');
 if(key==='jobs'){
  if(!current)store('map');
  return location.assign(playUrl(accessible.has(book.map)?book.map:'glassfen',{panel:'jobs',back:page})+'&from='+selected);
 }
 if(key==='save'&&v!=='auto'&&current){
  const record=manualRecord();
  const save=()=>{
   if(!vault.put(record,v))return tell('This device could not save the game.');
   render(true);receipt('.fine','Saved in slot '+v+'.');
  };
  if(vault.get(v))return confirmChoice('Replace slot '+v+'?','The previous progress in this slot will be replaced.','Save',save);
  return save();
 }
 if(key==='load'&&vault.get(v)){
  if(v==='auto')return resumeRecord(vault.get());
  const read=()=>{const loaded=vault.load(v);if(loaded)resumeRecord(loaded);else tell('This device could not restore the save.')};
  if(current)return confirmChoice('Load slot '+v+'?','This replaces the current autosave with your progress in this slot.','Load',read);
  return read();
 }
}
root.addEventListener('click',e=>{
 const item=e.target.closest('button[data-act]');if(item&&!item.disabled)command(item.dataset.act,item.dataset.val);
});
window.addEventListener('pointerdown',()=>{if(prefs.sound)audio.unlock()},{passive:true});
window.addEventListener('keydown',e=>{
 if(modal.open||page==='diary'||filmController||document.querySelector('.cinema[open]'))return;
 if(page==='chapters'&&e.target.dataset?.act==='chapter-pick'){
  const list=chapterVolume().list,i=list.indexOf(chapter(e.target.dataset.val));
  const target={ArrowDown:i+1,ArrowUp:i-1,Home:0,End:list.length-1}[e.key];
  if(Number.isInteger(target)){
   e.preventDefault();
   const entry=list[Math.max(0,Math.min(target,list.length-1))];
   command('chapter-pick',entry.id);
   chosenRow()?.focus({preventScroll:true});
   return;
  }
 }
 if(e.key==='Escape')leave();
 if((e.key===' '||e.key==='Enter')&&['intro','closing'].includes(page)&&document.activeElement.tagName!=='BUTTON'){
  e.preventDefault();command('next');
 }
});
window.addEventListener('popstate',()=>{
 const url=new URL(location.href);
 const screen=url.searchParams.get('screen')||'title';
 selected=chapter(url.searchParams.get('chapter')||book.map).id;
 back=url.searchParams.get('back')||'title';
 go(pages.includes(screen)?screen:'title',false);
});
window.addEventListener('resize',revealChapter);
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
region();
if(page==='contracts'&&!north)page='tavern';
if(page==='closing'&&!seen(selected))page='map';
if(page==='intro'&&!opened(selected))page='map';
if(['market','tavern','town','map','contracts'].includes(page)&&!current)
 store(page==='map'?'map':'town',{...book,map:selected});
if(q.has('capture'))window.ledger={get book(){return book},get world(){return world},go,render,command};
render();

// The painted road and the relief share the same eight destinations. A
// location remains a real button at all zoom levels and has a keyboard name.
function paintedAtlas(){
 const image=document.createElement('img');image.alt='';image.id='painted';image.draggable=false;
 $('#world').append(image);
 const plates=createPanels(image);
 let fx,coords,ready,active,detail,loading;
 const scenes=new Map();
 function edition(winter){
  if(active===winter)return;
  fx?.hide();stop();fingers.clear();lastWidth=0;
  active=winter;
  if(!loading)loading=import('./atlas-detail.mjs').then(({engraving})=>{
   detail=engraving(image);update();
  }).catch(()=>{});
  detail?.hide();
  image.src=art(winter?'winter-atlas.webp':'atlas.webp');
  ready=image.decode().catch(()=>{});
  if(!scenes.has(winter))scenes.set(winter,illuminations($('#world'),winter?northernAtlas:undefined));
  fx=scenes.get(winter);coords=winter?winterAnchors:river;
 }
 const river={glassfen:[.157,.792],town:[.407,.853],ford:[.693,.776],ferry:[.823,.568],
  archive:[.525,.57],kiln:[.2,.537],gate:[.357,.410],bell:[.636,.374]};
 let zoom=1,left=0,top=0,frame=0,framed=null,lastWidth=0;
 const fingers=new Map();
 function update(resized=false){
  if(!document.body.classList.contains('illuminated'))return;
  const w=innerWidth,h=innerHeight;
  const a=$('.world-head')?.getBoundingClientRect()?.bottom||0,b=$('.world-foot')?.getBoundingClientRect()?.top||h;
  const room=b-a;
  if(room<=0)return;
  const width=Math.min(w,room*1672/941)*zoom,height=width*941/1672;
  if(resized&&lastWidth){left*=width/lastWidth;top*=width/lastWidth}
  lastWidth=width;
  const limitX=Math.max(0,(width-w)/2),limitY=Math.max(0,(height-room)/2);
  left=Math.max(-limitX,Math.min(limitX,left));top=Math.max(-limitY,Math.min(limitY,top));
  const x=(w-width)/2+left,y=a+(room-height)/2+top;
  Object.assign(image.style,{width:width+'px',height:height+'px',left:x+'px',top:y+'px'});
  detail?.place({x,y,w:width,h:height,top:a,bottom:b,mode:prefs.quality});
  plates.place({x,y,w:width,h:height,top:a,bottom:b,winter:active});
  fx.place(x,y,width,height,{selected,reveal,cleared:book.profile.cleared,reduce:prefs.reduce,capture:q.has('capture'),quality:prefs.quality});
  const rail=$('.map-zoom')?.getBoundingClientRect();
  const crew=$('.map-links')?.getBoundingClientRect();
  const nodes=[...root.querySelectorAll('.atlas .site')];
  // Edge clamping can bring two long names together on a short phone.
  // Measure first, then switch to the numbered seals only if necessary.
  function place(compact){
   document.body.classList.toggle('indices',compact);
   const sizes=nodes.map(node=>[node.offsetWidth*.5+3,node.offsetHeight]);
   const boxes=[];
   for(const [i,node] of nodes.entries()){
    const id=node.dataset.anchor,coord=coords[id],px=x+coord[0]*width,py=y+coord[1]*height;
    const [half,high]=sizes[i],pad=high*(compact?.30:.12);
    if(px<0||px>w||py<a||py>b){node.style.visibility='hidden';continue}
    let t=Math.max(a+2,Math.min(b-high-4,py-pad));
    const hits=r=>r&&t+high>r.top-3&&t<r.bottom+3;
    if(hits(rail)&&rail.width>=w*.46)t=rail.bottom+5;
    const min=hits(crew)?crew.right+4:0,max=hits(rail)?rail.left-5:w;
    const mid=Math.max(min+half,Math.min(max-half,px));
    if(!compact&&boxes.some(p=>Math.abs(p.mid-mid)<p.half+half&&t<p.end&&p.t<t+high+3))return false;
    boxes.push({mid,half,t,end:t+high+3});
    node.style.left=mid+'px';node.style.top=t+pad+'px';node.style.visibility='';
    const n=chapters.findIndex(c=>c.id===id);
    if(n>=0)node.dataset.n=roman[n];
    node.title=space(id);
   }
   return true;
  }
  if(!place(width<665))place(true);
 }
 const stop=()=>{cancelAnimationFrame(frame);frame=0};
 function focus(id,instant=false){
  stop();
  if((id&&!coords[id])||!image.width)return;
  framed=id||'';
  const [u,v]=coords[id]||[.5,.67];
  const aspect=innerWidth/innerHeight;
  const room=($('.world-foot')?.getBoundingClientRect().top||innerHeight)-($('.world-head')?.getBoundingClientRect().bottom||0);
  const target=!id?1:aspect<.84?Math.min(3.2,Math.max(2.33,1.53*room/innerWidth)):
   Math.min(3.18,Math.max((id==='glassfen'||id==='scales')?2.08:1.9,innerWidth/room*((id==='glassfen'||id==='scales')?1.01:.88)));
  const w=Math.min(innerWidth,room*1672/941)*target;
  const h=w*941/1672;
  // Keep the selected seal above the quest panel even at maximum zoom.
  const offset=Math.min(((id==='glassfen'||id==='scales')?.075:.17)*h,Math.max(0,room*.5-36));
  const z=zoom,ox=left,oy=top,endX=(.5-u)*w,endY=(.5-v)*h+offset;
  const start=performance.now(),duration=departed?1590:910;
  function slide(now){
   const t=instant||prefs.reduce||q.has('capture')?1:Math.min(1,Math.max(0,(now-start)/duration));
   const k=t*t*t*(t*(t*6-15)+10);
   zoom=z+(target-z)*k;
   left=ox+(endX-ox)*k;top=oy+(endY-oy)*k;
   update();
   if(t<1)frame=requestAnimationFrame(slide);
  }
  slide(start);
 }
 function magnify(step=0,anchor){
  stop();
  framed=step?null:'';
  if(!step){zoom=1;left=0;top=0}
  else {
   const before=zoom;zoom=Math.max(1,Math.min(3.2,zoom*step));
   const ratio=zoom/before;
   if(anchor){
    const box=image.getBoundingClientRect();
    left+=(anchor.x-box.left-box.width*.5)*(1-ratio);
    top+=(anchor.y-box.top-box.height*.5)*(1-ratio);
   }else {left*=ratio;top*=ratio}
  }
  update();
 }
 const distance=()=>{const [a,b]=[...fingers.values()];return b?Math.hypot(a.x-b.x,a.y-b.y):0};
 image.addEventListener('pointerdown',e=>{stop();image.setPointerCapture(e.pointerId);fingers.set(e.pointerId,{x:e.clientX,y:e.clientY})});
 image.addEventListener('pointermove',e=>{
  const p=fingers.get(e.pointerId);if(!p)return;
  framed=null;
  const before=distance(),[a,b]=fingers.values(),anchor=b&&{x:(a.x+b.x)/2,y:(a.y+b.y)/2};
  left+=(e.clientX-p.x)/fingers.size;top+=(e.clientY-p.y)/fingers.size;
  p.x=e.clientX;p.y=e.clientY;
  if(before)magnify(distance()/before,anchor);else update();
 });
 image.addEventListener('lostpointercapture',e=>fingers.delete(e.pointerId));
 image.addEventListener('wheel',e=>{e.preventDefault();magnify(Math.exp(-Math.max(-180,Math.min(180,e.deltaY))*.002),e)},{passive:false});
 window.addEventListener('resize',()=>{
  if(!document.body.classList.contains('illuminated'))return;
  if(framed===null)update(true);else focus(framed,true);
 });
 densityChanges(()=>update(true));
 return {edition,update,magnify,focus,hide(){stop();fx?.hide();plates.hide();detail?.hide()},get ready(){return ready}};
}
