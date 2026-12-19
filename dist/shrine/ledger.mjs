import {campaignArt} from './campaign-art.mjs';
import {explored} from './cartography.mjs';
import {paintedAtlas,mapControls,mapKey} from './painted-atlas.mjs';
import {createVault,freshBook,normalize,chapter,titleOf,playUrl,hubUrl,hubTrail,resumeUrl,prefKey,slots} from './vault.mjs';
import {chapters as south,acts,town as reedmarket} from './chronicle.mjs';
import {winterTown,isWinter,isContract,contractKey} from './winter-index.mjs';
import {northernChapters,winterRoute,contracts,openWinter,exploredWinter,nextWinter} from './winter-story.mjs';
import {recordDiscovery,discoveries,unlockedPages} from './diary-progress.mjs';
import {films,filmById} from './cinema-catalog.mjs';
import {candidates,trade,tradeNote} from './provisions.mjs';
import {bulk,mount as mountExchange,provisions} from './exchange.mjs';
import {company,hiring,chooseSwap,positionControl,swapPlaces,navigateCompany,purse,openBag} from './village-party.mjs';
import {preparing} from './battle-party.mjs';
import {job,rank,totalJP} from './jobs.mjs';
import {icon} from './icons.mjs';
import {chapterCorners} from './battle-ornaments.mjs';
import {campaignBookmarks} from '../varda/bookmark.mjs';
import {story as capitalRoad} from '../varda/story.mjs';
import {openCampaign} from '../varda/save.mjs';
import {laterBooks,laterChapter,laterShelf} from './later-chapters.mjs';
import {createAudio} from './audio.mjs';

const $=q=>document.querySelector(q);
const vault=createVault(),audio=createAudio(),root=$('#folio'),note=$('#notice'),modal=$('#question');
const roman=['I','II','III','IV','V','VI','VII','VIII'];
const art=id=>'./shrine/art/'+id;
const q=new URLSearchParams(location.search);
document.body.style.setProperty('--reedmarket-view','url("'+campaignArt('reedmarket')+'")');
document.body.style.setProperty('--loafbridge-view','url("'+campaignArt('loafbridge')+'")');
const pages=['diary','contracts','title','chapters','map','town','market','tavern','save','load','settings','story','intro','closing'];
const accessible=new Set([...south,...northernChapters].map(c=>c.id));
const volumes=[
 {name:'Act I',title:acts[0].title,icon:'sun',list:south},
 {name:'Act II',title:acts[1].title,icon:'frost',list:winterRoute},
 {name:'Contracts',title:winterTown.tavern,icon:'loaf',list:contracts},
 {name:'Act III',title:acts[2].title,icon:'crown',list:capitalRoad},
 ...laterBooks
];
const listOrder=[0,1,3,4,5,2];
const chapterEntry=id=>laterChapter(id)||capitalRoad.find(c=>c.id===id)||chapter(id);
const selectedId=(screen,id)=>(screen==='chapters'?chapterEntry:chapter)(id).id;
let cityBook,lanternBook;
const city=()=>cityBook??=openCampaign('?v=1');
const lantern=()=>lanternBook??=laterShelf(1);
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
 const label=ally?'View '+ally.name+' · Slot '+(n+1):'Choose a companion for slot '+(n+1);
 return '<button data-act="companion" data-val="'+n+'" title="'+label+'" aria-label="'+label+'">'+
  (ally?'<img alt="" src="'+art('ally-'+id+'.jpg')+'">':'<i aria-hidden="true">+</i>')+'</button>';
}).join('')+'</div>';
const painting=paintedAtlas(root,()=>({
 selected,preferred:trail.return||book.map,reveal,departed,chapters,space,roman,cleared:book.profile.cleared,prefs,capture:q.has('capture')
}));
let followRoad=false,departed='',reveal='';
let current=vault.get(),book=current||freshBook();
let page=pages.includes(q.get('screen'))?q.get('screen'):'title';
let selected=selectedId(page,q.get('chapter')||(q.get('act')==='2'?'scales':book.map));
let back=q.get('back')||'title';
let trail=hubTrail(q);
let relief=q.get('map')==='relief';
let candidate='archer',subject=0,edit='buy',marketItem,line=0,noticeTimer=0,sequence=0,world,worldReady;
function readPrefs(){
 try{const p=JSON.parse(localStorage.getItem(prefKey));return p&&typeof p==='object'&&!Array.isArray(p)?p:{}}catch{return {}}
}
import {qualityMode} from './resolution.mjs';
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
// The board saves as soon as it loads, even via a standalone practice link.
// Keep that pin visible, but only offer Resume once someone has taken an order.
const inProgress=id=>pending(id)&&!preparing(book.battles[id].s);
const chapterOpening=()=>back==='chapters'&&accessible.has(selected);
const opened=id=>isWinter(id)?openWinter(id,book.profile.cleared):
 id==='glassfen'||seen(south[south.findIndex(c=>c.id===id)-1]?.id);
const reachable=id=>opened(id)||pending(id);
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
function checkedSlot(slot,apply){
 const expected=JSON.stringify(vault.get(slot));
 return ()=>{
  const latest=vault.get();
  if(JSON.stringify(normalize(latest))!==JSON.stringify(normalize(current))||JSON.stringify(vault.get(slot))!==expected){
   current=latest;book=latest||freshBook();render(true);
   return tell('A save changed. Review the updated records and choose again.');
  }
  apply();
 };
}
function confirmChoice(prompt,body,ok,run){
 modal.innerHTML='<form method="dialog"><div class="crest">'+icon('crown')+'</div><h2>'+prompt+'</h2><p>'+body+'</p><footer><button value="no" autofocus>Cancel</button><button value="yes" class="primary">'+ok+'</button></footer></form>';
 modal.returnValue='';modal.onclose=()=>{if(modal.returnValue==='yes')run()};modal.showModal();
}
const linework=()=>'<div class="ornament"><i></i>'+icon('crown')+'<i></i></div>';
const bookmarks=()=>campaignBookmarks('1',current?.updated);
const arrived=point=>!point?.href&&current?.where==='map'&&current.map==='thresh'&&seen('thresh')&&seen('bell');
function front(){
 const {varda,latest}=bookmarks();
 const ready=current||latest;
 const resume=latest?latest.title:arrived(varda)?'Act III · A Queen for an Hour':current?(book.where==='prologue'?'Prologue':book.where==='battle'?titleOf(book.map)+' · '+battleStatus(book.battles[book.map]?.s):
  book.where==='contracts'?'Tavern contracts':['town','market','tavern'].includes(book.where)?personAt(book.map).name:volume(book.map)):'';
 const index=discoveries(book),unread=unlockedPages(index).size-index.read.length;
 const diaryName='Adventure Diary'+(unread>0?'<i class="unread" aria-label="'+unread+' unread">'+unread+'</i>':'');
 return '<div class="cover"><div class="cover-portrait"></div><div class="cover-panel">'+
  '<div class="logotype">'+linework()+'<h1><span>The</span>Fallow<br> Crown</h1><div class="rule"></div></div>'+
  '<nav aria-label="Main menu">'+
  (ready?button('resume','Continue<small>'+resume+'</small>','play','','menu primary'):'')+
  button('new','New game','crown','','menu'+(!ready?' primary':''))+
  (ready?'<div class="twins">'+jump('map','Map','targets','menu')+jump('chapters','Chapter select','','menu')+'</div>':
   jump('chapters','Chapter select','lantern','menu'))+
  '<div class="twins">'+button('go','Save game','equip','save','menu',!ready)+jump('load','Load game','replay','menu')+'</div>'+
  jump('diary',diaryName,'','menu diary-link')+
  jump('settings','Settings','options','menu')+
  '</nav></div>'+
  '<div class="music">'+iconButton('music',prefs.sound?'sound':'muted',prefs.sound?'Mute music':'Enable music')+'</div></div>';
}
const num=n=>Number.isSafeInteger(n)&&n>=0?n:1;
const battleStatus=s=>s?.result==='win'?'Victory':s?.result==='loss'?'Defeat':'Turn '+num(s?.turn);
const chapterVolume=()=>volumes.find(v=>v.list.includes(chapterEntry(selected)));
const chapterWon=c=>c.act>=4?lantern().won(c.id):c.act===3?city().wins.includes(c.id):seen(c.id);
const chapterPending=c=>c.act>=4?lantern().pending(c.id):c.act===3?city().pending.includes(c.id):inProgress(c.id);
const chosenRow=()=>root.querySelector('.chapter-list [aria-pressed="true"]');
function revealChapter(){
 if(page==='chapters')chosenRow()?.scrollIntoView({block:'nearest'});
}
function chapterArt(c){
 if(c.mapArt)return c.mapArt;
 if(c.act===3||winterRoute.includes(c))return campaignArt(c.id);
 const painting={glassfen:'first-light',ford:'flood',ferry:'rescue',archive:'ledger'}[c.id];
 if(painting)return art(painting+'.webp');
 if(['bell','kiln','gate'].includes(c.id))return filmById(c.id+'-in').poster;
 return art('diary/'+c.id+'.webp');
}
function listArrow(v,step){
 const position=listOrder.indexOf(volumes.indexOf(v));
 const index=listOrder[(position+listOrder.length+step)%listOrder.length];
 const name=(step<0?'Previous':'Next')+' chapter list · '+volumes[index].name;
 return '<button type="button" class="seal" data-act="chapter-group" data-val="'+index+'" data-step="'+step+'" aria-label="'+name+'" title="'+name+'">'+icon(step<0?'left':'right')+'</button>';
}
function chapterMap(act){
 const northern=act==='2',list=northern?winterRoute:south;
 const visible=(northern?exploredWinter:explored)(book.profile.cleared);
 // Selecting an entry for practice never lifts its campaign fog.
 const chosen=list.some(c=>c.id===selected)&&(visible.includes(selected)||pending(selected));
 const active=list.find(c=>c.id===book.map&&pending(c.id))||list.find(c=>pending(c.id));
 selected=chosen?selected:active?.id||firstOpen(northern);
 trail={via:'chapters'};
 relief=false;
 go('map');
}
function chapterSelect(){
 const v=chapterVolume(),c=chapterEntry(selected),n=v.list.indexOf(c);
 const count=v.list.filter(chapterWon).length;
 const boss=id=>id==='bell'||id==='thresh'||id==='lastkey'||laterChapter(id)?.boss;
 const state=book.battles[selected]?.s,active=chapterPending(c),won=chapterWon(c);
 const status=active?(state?battleStatus(state)+' · '+num(state.hp)+' HP':'In progress'):won?'Complete':state?.result==='loss'?'Defeat':'Unplayed';
 const label=active?'Resume':won?'Replay battle':state?.result==='loss'?'Retry battle':'Enter battle';
 const film=c.act>=3||filmById(selected+'-in');
 const kind=boss(selected)?'Boss battle':(c.contract?'Contract ':'Battle ')+roman[n];
 return '<section class="chapter-select">'+
  '<header class="chapter-head">'+iconButton('back','left','Title screen')+'<h1>Chapter select</h1>'+
  '<nav aria-label="Campaign maps"><span class="sup">Maps</span>'+
  volumes.slice(0,2).map((group,i)=>'<button type="button" data-act="chapter-map" data-val="'+(i+1)+'" aria-label="'+group.name+' map">'+icon(group.icon)+group.name+'</button>').join('')+
  '<button type="button" data-act="chapter-map" data-val="3" aria-label="Act III map">'+icon('crown')+'Act III</button>'+
  laterBooks.map(b=>'<button type="button" data-act="chapter-map" data-val="'+b.act+'" aria-label="'+b.name+' map">'+icon(b.icon)+b.name+'</button>').join('')+'</nav>'+
  iconButton('music',prefs.sound?'sound':'muted',prefs.sound?'Mute music':'Enable music')+'</header>'+
  '<section class="chapter-index" aria-labelledby="volume-name">'+
   '<header>'+listArrow(v,-1)+'<div class="chapter-group" aria-live="polite"><span class="sup">'+v.name+'</span><span>'+count+' / '+v.list.length+' complete</span>'+
   '<h2 id="volume-name">'+v.title+'</h2></div>'+listArrow(v,1)+'</header>'+
   '<div class="chapter-list'+(c.contract?' tavern-list':'')+'" role="group" aria-labelledby="volume-name">'+v.list.map((entry,i)=>{
    const id=entry.id,done=chapterWon(entry),busy=chapterPending(entry),s=book.battles[id]?.s;
    const src=entry.mapArt||(entry.act===3?campaignArt(id):art('diary/'+id+'.webp'));
    const thumb='<img alt="" src="'+src+'"'+(entry.crop?' style="'+entry.crop+'"':'')+' loading="lazy" fetchpriority="low">';
    const mark=busy?'play':done?'confirm':s?.result==='loss'?'replay':boss(id)?'crown':id===selected?'lantern':'';
    const description=entry.title+(boss(id)?', boss battle':'')+(busy?', '+(s?battleStatus(s):'in progress'):done?', complete':s?.result==='loss'?', defeat':'');
    return '<button type="button" data-act="chapter-pick" data-val="'+id+'" aria-pressed="'+(c===entry)+'" aria-label="'+description+'">'+
     '<span>'+roman[i]+'</span>'+thumb+'<strong>'+entry.title+
     (entry.contract?'<small>'+entry.location+'</small>':'')+'</strong>'+(mark?icon(mark):'')+'</button>';
   }).join('')+'</div></section>'+
  '<article class="chapter-plate" aria-labelledby="chapter-name">'+
   '<img class="chapter-art" src="'+chapterArt(c)+'"'+(c.crop?' style="'+c.crop+'"':'')+' fetchpriority="high" alt="">'+chapterCorners+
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
 if(selected===id||(!accessible.has(id)&&!capitalRoad.some(c=>c.id===id)&&!laterChapter(id)))return;
 selected=id;history.replaceState(null,'',url());render(true);
}
// Selection and preview must leave both the campaign and the diary untouched.
// Enter the same standalone route as a direct link. The battle owns its first
// save after the board loads, and restores any unfinished fight on that board.
function playChapter(){
 if(laterChapter(selected))return location.assign(lantern().launch(selected));
 if(chapterEntry(selected).act===3){
  const ctx=city();
  return location.assign(ctx.link(ctx.pending.includes(selected)?'battle':'opening',selected));
 }
 const state=vault.get()?.battles[selected]?.s;
 if(!state||state.result==='win'||preparing(state))return location.assign(hubUrl('intro',selected,'chapters'));
 location.assign(playUrl(selected,{fresh:!!state?.result}));
}
async function previewChapter(){
 if(laterChapter(selected))return location.assign(lantern().preview(selected));
 if(chapterEntry(selected).act===3)return location.assign(city().link('opening',selected,{back:'chapters'}));
 const c=chapter(selected),key=c.id+'-in';
 if(filmById(key)&&await watch(key,true)!=='unavailable')return;
 if(page!=='chapters'||c.id!==selected)return;
 modal.onclose=null;
 modal.innerHTML='<form method="dialog" class="chapter-dialogue">'+heading(c.title,'Opening scene')+
  '<dl>'+c.opening.map(({speaker,line})=>'<dt>'+speaker+'</dt><dd>'+line+'</dd>').join('')+'</dl>'+
  '<button autofocus>Close</button></form>';
 modal.showModal();modal.scrollTop=0;
}
const backLabel=dest=>trail.via===page&&trail.return?'Back to battle':
 page==='map'&&trail.via==='chapters'?'Chapter select':
 dest==='title'?'Title screen':dest==='town'?'Back to '+town.name:dest==='inn'?'Back to '+town.tavern:'Act map';
const navHead=(label,small,dest='map',lane='')=>'<header class="world-head">'+
 '<div class="side">'+iconButton('back','left',backLabel(dest))+heading(label,small)+'</div>'+
 '<nav>'+(page==='market'?'':['town','tavern','contracts'].includes(page)?purse(book.profile):money(book.profile.silver))+button('jobs','Jobs','jobs','','compact').replace('<button','<button aria-label="Jobs and gear"')+iconButton('saves','equip','Save game')+iconButton('settings','options','Settings')+'</nav>'+lane+'</header>';
const mapButton=(id,cls,name,chip,status='')=>'<button type="button" data-anchor="'+id+'" data-act="site" data-val="'+id+'" class="site '+cls+
 '"'+(cls.includes('picked')?' aria-current="location"':'')+' aria-label="'+name.replace(/<[^>]*>/g,' ')+(status?', '+status:'')+'">'+
 '<i>'+chip+'</i><span>'+name+'</span></button>';
const zoom=()=>relief?'<div class="map-zoom">'+iconButton('relief','jobs','Painted map')+iconButton('north','reset','Recenter')+'</div>':mapControls(space(selected));
function atlas(){
 const c=chapter(selected),id=c.id,i=chapters.indexOf(c),won=seen(id),active=inProgress(id);
 const preview=north&&!seen('bell');
 const description=active?'Turn '+num(book.battles[id].s.turn)+' · '+num(book.battles[id].s.hp)+' HP · '+c.brief:c.brief;
 const hint=reachable(id)?description:preview?'Defeat the Drowned Bell to unlock Act II.':
  'Complete '+(chapters[i-1]?.title||'The Drowned Bell')+' to reach this battle.';
 const primary=active?button('battle','Resume','play',id,'primary'):
  reachable(id)?button('begin',won?'Replay':'Enter battle','strike',id,'primary'):
  preview?button('volume','Act I map','left','1','primary'):
  id==='bell'?button('challenge','Practice','enemy','bell','primary'):button('cycle','Return','left');
 const visible=mapped(),wins=chapters.filter(a=>visible.includes(a.id)&&seen(a.id)).length,p=book.profile;
 const company=p.party.length?'<button type="button" class="travellers" data-act="go" data-val="tavern" title="Manage companions" aria-label="Manage companions in '+town.tavern+'"><img src="'+art('mara.webp')+'" alt="Mara">'+p.party.map(id=>'<img alt="'+candidates.find(c=>c.id===id).name+'" src="'+art('ally-'+id+'.jpg')+'">').join('')+'</button>':'';
 const way=visible.length>2?'<div class="turn-page">'+iconButton('prev-site','left','Previous location')+iconButton('cycle','right','Next location')+'</div>':'';
 const number=north?'II':'I';
 const swap=seen('bell')||(preview&&pending(id))?'<button type="button" class="cut volume-change" data-act="volume" data-val="'+(north?'1':'2')+'">'+
  icon(north?'left':'right')+'<span>Act '+(north?'I':'II')+'</span></button>':'';
 return navHead(acts[north?1:0].title,'Act '+number+' · '+wins+' of '+chapters.length+' victories','title')+
 '<div class="map-links">'+company+jump('chapters','Chapter select','lantern','volume-change chapter-access')+swap+'</div>'+
 '<section class="atlas" aria-label="Act '+number+' locations">'+chapters.map((a,n)=>!visible.includes(a.id)?'':
   mapButton(a.id,(a.id===reveal&&!prefs.reduce&&!q.has('capture')?'arriving ':'')+(a.id===id?'picked ':'')+(inProgress(a.id)?'resumable':seen(a.id)?'cleared':reachable(a.id)?'open':'locked'),a.title,
    inProgress(a.id)?icon('play'):seen(a.id)?icon('confirm'):reachable(a.id)?roman[n]:icon('lock'),
    inProgress(a.id)?'in progress':seen(a.id)?'complete':reachable(a.id)?'available':'locked')).join('')+
 mapButton('town','quay',town.name,icon('home'))+'</section>'+zoom()+
 '<footer class="world-foot"><div class="quest" aria-live="polite" aria-atomic="true"><span class="sup">Battle '+roman[i]+' · '+c.location+'</span><h3>'+c.title+'</h3><p>'+hint+'</p></div>'+
 '<div class="actions">'+way+jump('town',town.name,'home','town')+primary+'</div></footer>';
}
function port(){
 const sign=north?'loaf':'boot';
 const across=north||seen('bell')?button('visit-town','Visit '+(north?reedmarket:winterTown).name,'home'):'';
 const controls='<div class="village-lane">'+across+(north?jump('contracts','Contracts','quill'):'')+
  '<div class="village-lens" role="group" aria-label="Village view">'+iconButton('closer','in','Zoom in')+
  iconButton('farther','out','Zoom out')+iconButton('north','reset','Reset view')+'</div></div>';
 return navHead(town.name,north?'Act II · Winter mills':'Act I · River district','map',controls)+
 '<section class="ports" aria-label="'+town.name+' shops">'+
 mapButton('tavern','quay',town.tavern+'<small>Recruit companions</small>',icon(sign))+
 mapButton('market','quay',town.market+'<small>Buy &amp; sell</small>',icon('trade'))+'</section>'+
 '<footer class="world-foot"><div class="side">'+portraits(book.profile)+'<div class="quest"><span class="sup">Travelling company</span><h3>'+book.profile.party.length+' of 2 deployed</h3></div></div>'+
 '<div class="actions">'+jump('tavern','Recruit',sign)+jump('market','Trade','trade')+jump('map','Act map','right','primary')+'</div></footer>';
}
// The paint engine projects both signs again on every pan. Keep them in
// separate halves of the quay and below the portable zoom controls.
let villageSigns;
function placeSigns(){
 if(page!=='town')return;
 const ports=root.querySelector('.ports'),lane=root.querySelector('.village-lane');
 if(!ports||!lane)return;
 const top=lane.getBoundingClientRect().bottom+5;
 const bottom=root.querySelector('.world-foot').getBoundingClientRect().top-4;
 const corrections=[...ports.children].map(el=>{
  const x=parseFloat(el.style.left),y=parseFloat(el.style.top);
  if(!Number.isFinite(x)||!Number.isFinite(y))return null;
  const west=el.dataset.anchor==='tavern';
  const dx=(west?Math.min(0,innerWidth/2-x-el.offsetWidth/2-3):Math.max(0,innerWidth/2-x+el.offsetWidth/2+3));
  return [el.dataset.anchor,dx,Math.min(bottom-el.offsetHeight,Math.max(top,y))-y];
 });
 for(const [id,x,y] of corrections.filter(Boolean))ports.style.setProperty('--'+id,x+'px '+y+'px');
}
function inn(){
 const p=book.profile,present=company(p,north);
 const c=present.find(o=>o.id===candidate)||present[0];
 const {hired,active,short,action,label,hint}=hiring(p,c);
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
  '<p>'+(hired?'“'+c.oath+'”':c.bio)+'</p></div><div class="skill"><strong>'+icon(sym[c.id])+c.ability+'</strong><p>'+c.description+'</p>'+
  '<div class="stats"><span>Move '+(c.stride??3)+'</span><span>Range '+c.range+'</span><span>'+(c.uses===null?'Unlimited':c.uses+' uses')+'</span></div></div>'+
  '<div class="hire"><div>'+portraits(p)+positionControl(p)+'</div>'+button(action,label,active?'undo':action==='swap'?'reset':'confirm',c.id,'primary',short)+
  '<small class="hint" role="status">'+hint+'</small></div></section>'+
  (inProgress(selected)?'<p class="pending">Restart this battle to use a new party.</p>':'')+'</div>';
}
function notices(){
 const patrons=['Borin · winter colonies','Zora · flour convoy','Tovin · night ferry'];
 return navHead('Tavern contracts',town.tavern,'inn')+
 '<section class="notices" aria-label="Optional contracts">'+contracts.map((c,i)=>{
  const busy=inProgress(c.id),done=seen(c.id),open=reachable(c.id);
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
 return navHead(town.market,town.name+' · supplies','town')+'<div class="exchange"></div>';
}
// A village action must not overwrite progress made in another tab between
// reading the price or choosing a companion and committing the change.
function saveVillage(profile){
 const latest=vault.get();
 if(!latest&&vault.blocked&&current)return 'Could not read the autosave. Check device storage and try again.';
 if(JSON.stringify(normalize(latest))!==JSON.stringify(normalize(current))){
  current=latest;book=latest||freshBook();
  return 'The autosave changed. Review the updated party and purse, then try again.';
 }
 if(!store('town',{...book,map:selected,profile}))return 'Could not save. Your party and purse are unchanged.';
}
function saveCompany(next,message){
 const error=saveVillage(next);
 render(true);
 if(error)return tell(error);
 audio.play('confirm');
 receipt('.hire .hint',message);
}
function provisionsCounter(){
 mountExchange(root.querySelector('.exchange'),{
  mode:edit,selected:marketItem,onMode:mode=>{edit=mode},read:()=>provisions(book.profile),
  note:'One supply per turn. No action needed.',
  trade(mode,id,n){
   const result=bulk(book.profile,mode,id,n);
   if(!result.ok)return result;
   const reason=saveVillage(result.next);
   if(reason)return {ok:false,reason};
   audio.play('confirm');
   return result;
  }
 });
 marketItem=undefined;
}
const box=(title,eyebrow,inside)=>'<section class="book-panel"><header>'+iconButton('back','left','Back')+heading(title,eyebrow)+'</header><div class="leaves">'+inside+'</div></section>';
function saves(writing){
 const {varda,lantern}=bookmarks();
 const link=(varda?.[writing?'save':'load']?button(writing?'save-capital':'load-capital','Act III · A Queen for an Hour','crown','','setting'):'')+
  (lantern?.[writing?'save':'load']?button(writing?'save-lantern':'load-lantern','Acts IV &amp; V · The Fallow Crown','lantern','','setting'):'');
 return box(writing?'Save game':'Load game','Device storage',link+slots.map((key,i)=>{
  const v=vault.get(key),auto=key==='auto';
  const date=v?.updated?new Date(v.updated).toLocaleString(undefined,{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}):'';
  const battle=v?.battles[v?.map]?.s;
  const village=personAt(v?.map);
  const place=v?({prologue:'Prologue',town:village.name,tavern:village.tavern,market:village.market,contracts:'Tavern contracts'}[v.where]||titleOf(v.map)):'Empty slot';
  const label=(auto?'Autosave':'Slot '+i)+(v?.where==='map'?' · Map':['prologue','intro','closing'].includes(v?.where)?' · Story':'');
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
 const next=line<lines.length-1?'Next':out?isContract(selected)?'Back to contracts':selected==='bell'?'Travel north':selected==='thresh'&&seen('bell')?'Travel to Varda':'Return to map':'Begin battle';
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
let villageView='',lostContext=false;
$('#realm')?.addEventListener('webglcontextlost',()=>{
 lostContext=true;villageView='';
 world?.screen('');
 if(page==='map'&&relief){relief=false;render()}
 else if(['town','tavern','market'].includes(page))document.body.classList.toggle('no-map',true);
});
async function showVillage(id){
 const key=page+'/'+north;
 if(villageView===key)return world.update();
 villageView='';
 document.body.classList.toggle('no-map',true);
 if(lostContext||q.get('view')==='paint')return;
 // A slow GPU or a blocked WebGL context must never hide the shop doors.
 if(!world&&!q.has('capture')&&globalThis.requestAnimationFrame)
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
 if(id!==sequence||lostContext)return;
 try{
  world=await artLoad();
  if(id!==sequence||lostContext)return;
  const ready=await world.screen(page,north);
  if(id!==sequence||lostContext||!ready)return;
  document.body.classList.remove('no-map');
  villageView=key;world.update();placeSigns();
 }catch(err){
  if(id!==sequence)return;
  villageView='';document.body.classList.toggle('no-map',true);
  console.warn('Using the village painting.',err);
 }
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
 const edition=page==='chapters'&&chapterEntry(selected).act>=3?roman[chapterEntry(selected).act-1]:north?'II':'I';
 document.body.dataset.act=edition;
 const id=++sequence,live=['town','tavern','market','map'].includes(page);
 const paper=page==='map'&&!relief;
 const village=live&&page!=='map';
 if(!village)villageView='';
 if(paper)painting.edition(north);
 document.body.dataset.page=page;document.body.dataset.chapter=selected;document.body.dataset.ready='false';
 document.body.classList.toggle('illuminated',paper);
 if(!paper)painting.hide();
 document.title=(page==='title'?'':({chapters:'Chapter select',diary:'Adventure Diary',contracts:'Contracts',map:acts[north?1:0].title,town:town.name,market:town.market,tavern:town.tavern,save:'Save',load:'Load',settings:'Settings',story:'Chronicle'}[page]||titleOf(selected))+' · ')+'The Fallow Crown';
 const scrollPane='.tavern,.exchange,.leaves,.notices,.chapter-list';
 const oldScroll=keep&&root.querySelector(scrollPane)?.scrollTop;
 const previous=keep?document.activeElement?.dataset:null;
 villageSigns?.disconnect();
 root.innerHTML=views[page]();
 if(page==='market')provisionsCounter();
 if(page==='town'&&globalThis.MutationObserver){
  villageSigns??=new MutationObserver(placeSigns);
  for(const node of root.querySelectorAll('.ports .site'))villageSigns.observe(node,{attributes:true,attributeFilter:['style']});
 }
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
  const match=Array.from(root.querySelectorAll('button[data-act]')).find(el=>el.dataset.act===previous.act&&
   (previous.act==='chapter-group'?el.dataset.step===previous.step:el.dataset.val===previous.val));
  (match||(['bench','deploy','hire','swap'].includes(previous.act)&&root.querySelector('.hire .cut'))||null)?.focus({preventScroll:true});
 }
 if(paper){
  world?.screen('');document.body.classList.remove('no-map');
  if(keep)painting.update();
  else {
   painting.magnify(0);
   painting.focus(departed||selected,true);
  }
 }else if(village){
  const ready=showVillage(id);
  if(q.has('capture'))await ready;
  else document.body.dataset.ready='true';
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
 // Start a campaign film before custom fonts finish downloading. Showing
 // the fallback script first used to let a tap bypass its entire opening.
 if(q.has('capture')||!paper&&!['intro','closing'].includes(page))await document.fonts.ready;
 if(paper){
  if(q.has('capture'))await painting.ready;
  if(id!==sequence)return;
  painting.update();
  if(followRoad||!keep)painting.focus(selected,!followRoad);
  followRoad=false;departed='';reveal='';
 }else if(live&&id===sequence&&(!village||villageView))world?.update();
 if(id!==sequence)return;
 document.body.dataset.ready='true';
 if(line===0&&(page==='intro'||page==='closing')){
  const victory=page==='closing',film=selected+(victory?'-out':'-in');
  if(victory||!chapterOpening())recordDiscovery(selected,{victory});
  if(filmById(film)){
   const result=await watch(film);
   if(id===sequence&&['ended','skipped'].includes(result))finish();
  }
 }
}
function url(){
 const url=new URL(location.href);
 for(const key of ['via','return'])url.searchParams.delete(key);
 for(const [key,value] of Object.entries(trail))url.searchParams.set(key,value);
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
 if(to==='title'||to==='chapters')trail={};
 if(to==='map'&&trail.via==='town')trail.via='map';
 if(page==='chapters'&&to==='title'&&chapterEntry(selected).act>=3)selected=book.map;
 if(to==='contracts'&&!isWinter(selected))to='tavern';
 if(to==='closing'&&!seen(selected)||to==='intro'&&!reachable(selected)&&!chapterOpening())to='map';
 clearTimeout(noticeTimer);note.hidden=true;
 if(remember&&['settings','save','load','story','diary'].includes(to))back=page;
 if(to==='map'&&!current&&page!=='chapters'&&remember){selected=firstOpen(isWinter(selected));store('map',{...book,map:selected})}
 if(to==='map'&&isContract(selected))selected=nextWinter(book.profile.cleared);
 page=to;line=0;
 if(remember)history.pushState(null,'',url());
 render();
}
function leave(){
 if(page==='title')return;
 if(page===trail.via&&trail.return)return location.assign(playUrl(trail.return));
 if(page==='map'&&trail.via==='chapters')return go('chapters');
 if(page==='diary')return go('title');
 if(page==='contracts')return go('tavern');
 if(page==='intro'&&chapterOpening())return go('chapters');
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
 const latest=vault.get();
 if(page==='intro'){
  // Repeat the read after the film in case another tab played a turn.
  // Hand the board its intact save, including heading, gear and Undo.
  const saved=latest?.battles[selected]?.s;
  if(chapterOpening()||saved&&!saved.result)
   return location.replace(playUrl(selected,{fresh:!!saved?.result}));
 }
 // Opening a new battle or revealing the next map writes the autosave.
 // A slot restored while either film played owns the campaign now.
 if(JSON.stringify(normalize(latest))!==JSON.stringify(normalize(current)))
  return location.replace(hubUrl('title'));
 if(page==='intro')return begin(selected,true);
 if(page==='closing'){
  if(isContract(selected)&&seen('bell')){
   if(!store('contracts',{...book,map:selected})&&current)return;
   return go('contracts');
  }
  if(selected==='thresh'&&seen('bell')){
   if(!store('map',{...book,map:selected})&&current)return;
   return location.assign('/varda/?v=1');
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
 if(filmController){
  // The dialogue is already readable while the player module downloads.
  // A deliberate Skip or Next owns the transition, even if it arrives late.
  if(!['intro','closing'].includes(page)||!['skip','next'].includes(key)||document.querySelector('.cinema[open]'))return;
  endFilm();
 }
 if(key==='music'||key==='pref'){
  const option=key==='music'?'sound':v;
  prefs[option]=option==='quality'?{auto:'high',high:'low',low:'auto'}[prefs.quality]:!prefs[option];
  savePrefs(option);audio.setEnabled(prefs.sound);if(prefs.sound)audio.unlock();
  document.body.classList.toggle('still',prefs.reduce);world?.settings(prefs);
  return render(true);
 }
 audio.play(key==='back'?'cancel':'select');
 if(key==='go'&&page==='title'&&['map','chapters','save'].includes(v)){
  const saved=vault.get();
  if(saved)current=book=saved;
  const {varda,latest}=bookmarks();
  if(v==='save'&&latest)return location.assign(latest.save);
  if(v==='map'){
   if(latest)return location.assign(latest.map);
   if(arrived(varda))return location.assign('/varda/?v=1');
   selected=book.map;
  }
  if(v==='chapters')selected=latest?.chapter||(arrived(varda)?'feast':book.map);
 }
 if(key==='go')return go(v);
 if(page==='chapters'){
  if(key==='chapter-map'&&(v==='1'||v==='2'))return chapterMap(v);
  if(key==='chapter-map'&&v==='3')return location.assign(city().link('atlas',chapterEntry(selected).act===3?selected:city().id,{back:'chapters'}));
  if(key==='chapter-map'&&(v==='4'||v==='5'))return location.assign(lantern().map(Number(v),selected));
  if(key==='chapter-group'){
   const group=volumes[Number(v)];
   if(!group||group===chapterVolume())return;
   const list=group.list;
   return chooseChapter((list.find(chapterPending)||list.find(c=>!chapterWon(c))||list[0]).id);
  }
  if(key==='chapter-pick')return chooseChapter(v);
  if(key==='chapter-play')return playChapter();
  if(key==='chapter-scene')return previewChapter();
 }
 if(key==='visit-town'&&page==='town'&&(north||seen('bell'))){
  selected=firstOpen(!north);
  return go('town');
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
  if(page==='map'&&!relief&&selected===v)return painting.focus(selected);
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
  const available=company(p,north).filter(k=>!p.party.includes(k.id));
  candidate=p.party[Number(v)]||available.find(k=>p.roster.includes(k.id))?.id||available[0]?.id||candidate;
  if(page==='town')return go('tavern');
  const waiting=render(true);
  root.querySelector('.recruit.picked')?.scrollIntoView({block:'nearest'});
  return waiting;
 }
 if(key==='set'){if(page==='story')subject=Number(v);else edit=v;return render(true)}
 if(key==='bag'&&['town','tavern','contracts'].includes(page)){
  return openBag(modal,provisions(p),town.market,(mode,id)=>{edit=mode;marketItem=id;go('market')});
 }
 if(page==='tavern'&&key==='swap')return chooseSwap(modal,p,v,c=>c.hp,saveCompany);
 if(page==='tavern'&&key==='reorder'&&p.party.length===2)return saveCompany(swapPlaces(p),'Companions switched places.');
 if(['hire','deploy','bench'].includes(key)){
  const next=trade(p,key,v);
  if(p!==next)return saveCompany(next,tradeNote(p,key,v));
  return tell(tradeNote(p,key,v));
 }
 if(key==='new'){
  const previous=vault.get();
  const restart=()=>{
   if(JSON.stringify(vault.get())!==JSON.stringify(previous))return tell('The autosave changed. Please choose New game again.');
   const fresh={...freshBook(),where:'prologue'};
   if(!store('prologue',fresh)&&(current||previous))return;
   location.assign(resumeUrl(fresh));
  };
  if(current||previous)return confirmChoice('Start a new game?','This replaces your Acts I and II autosave. Acts III–V and all manual saves stay intact.','New game',restart);
  return restart();
 }
 if(key==='varda')return location.assign(page==='chapters'&&chapterEntry(selected).act===3?city().link('atlas',selected):'/varda/?v=1');
 if(key==='save-capital'||key==='load-capital')return location.assign('/varda/?v=1&screen='+(key==='save-capital'?'save':'load')+(back==='title'?'&back=title':''));
 if(key==='save-lantern'||key==='load-lantern'){
  const href=bookmarks().lantern?.[key==='save-lantern'?'save':'load'];
  return href?location.assign(href):render(true);
 }
 if(key==='resume'){
  // The prologue and the opening may have finished in a different tab.
  const latest=vault.get();
  if(latest)current=book=latest;
  const points=bookmarks();
  if(points.latest)return location.assign(points.latest.href);
  if(arrived(points.varda))return location.assign('/varda/?v=1');
  return resumeRecord(current);
 }
 if(key==='challenge'&&v==='bell')return location.assign(hubUrl('intro',v,'chapters'));
 if(key==='begin'||key==='battle'){
  // A slot load or a first order in another tab can change the meaning
  // of a map pin or contract after its button has been drawn.
  const latest=vault.get();
  if(current&&!latest&&vault.blocked)return tell('Could not read the autosave. Check device storage and try again.');
  if(current||latest){current=latest;book=latest||freshBook()}
  if(!accessible.has(v)||!reachable(v))return render(true);
  if(inProgress(v))return begin(v);
  back=page;selected=v;return go('intro');
 }
 if(key==='next'){if(line>=chapter(selected)[page==='closing'?'closing':'opening'].length-1)return finish();line++;return render()}
 if(key==='skip')return finish();
 if(key==='saves'){if(!current&&!store('map'))return;return go('save')}
 if(key==='settings')return go('settings');
 if(key==='jobs'){
  if(!current)store('map');
  // A live battle owns its loadout and Undo. Otherwise use the chapter
  // the player is visiting, without moving the saved Continue destination.
  const stage=pending(book.map)?book.map:selected;
  return location.assign(playUrl(stage,{panel:'jobs',back:page})+'&'+new URLSearchParams({from:selected,...trail}));
 }
 if(key==='save'&&v!=='auto'&&current){
  const record=manualRecord();
  const save=checkedSlot(v,()=>{
   if(!vault.put(record,v))return tell('This device could not save the game.');
   render(true);receipt('.fine','Saved in slot '+v+'.');
  });
  if(vault.get(v))return confirmChoice('Replace slot '+v+'?','The previous progress in this slot will be replaced.','Save',save);
  return save();
 }
 if(key==='load'&&vault.get(v)){
  if(v==='auto')return resumeRecord(vault.get());
  const read=checkedSlot(v,()=>{const loaded=vault.load(v);if(loaded)resumeRecord(loaded);else tell('This device could not restore the save.')});
  if(current)return confirmChoice('Load slot '+v+'?','This replaces your Acts I and II autosave. Your other acts and all manual saves stay intact.','Load',read);
  return read();
 }
}
root.addEventListener('click',e=>{
 const item=e.target.closest('button[data-act]');if(item&&!item.disabled)command(item.dataset.act,item.dataset.val);
});
window.addEventListener('pointerdown',()=>{if(prefs.sound)audio.unlock()},{passive:true});
window.addEventListener('keydown',e=>{
 if(modal.open||page==='diary'||filmController&&!['intro','closing'].includes(page)||document.querySelector('.cinema[open]'))return;
 if(page==='tavern')navigateCompany(e,root,id=>command('candidate',id));
 if(page==='map'&&!relief&&mapKey(e,painting,selected,step=>command(step>0?'cycle':'prev-site')))return;
 if(page==='chapters'&&e.target.dataset?.act==='chapter-pick'){
  const list=chapterVolume().list,i=list.indexOf(chapterEntry(e.target.dataset.val));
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
 if(modal.open&&modal.querySelector('.village-sheet'))modal.close();
 const url=new URL(location.href);
 const screen=url.searchParams.get('screen')||'title';
 selected=selectedId(screen,url.searchParams.get('chapter')||book.map);
 back=url.searchParams.get('back')||'title';
 trail=hubTrail(url.searchParams);
 go(pages.includes(screen)?screen:'title',false);
});
window.addEventListener('resize',revealChapter);
window.addEventListener('storage',e=>{
 if(e.key&&!e.key.startsWith('fallow-crown:ledger:')&&e.key!=='fallow.varda.1'&&e.key!=='fallow.lantern.1')return;
 cityBook=lanternBook=undefined;
 if(!['title','chapters'].includes(page)||modal.open||filmController)return;
 const latest=vault.get();
 if(latest||!vault.blocked){current=latest;book=latest||freshBook()}
 render(true);
});
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
region();
if(page==='contracts'&&!north)page='tavern';
if(page==='closing'&&!seen(selected))page='map';
if(page==='intro'&&!reachable(selected)&&!chapterOpening())page='map';
// The separate prologue hands off to the regular opening. Remember that
// handoff before the first frame so an interruption resumes Glassfen.
if(page==='intro'&&selected==='glassfen'&&!chapterOpening()&&current?.where==='prologue')store('intro');
if(['market','tavern','town','map','contracts'].includes(page)&&!current)
 store(page==='map'?'map':'town',{...book,map:selected});
if(q.has('capture'))window.ledger={get book(){return book},get world(){return world},go,render,command};
render();
