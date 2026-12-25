import {companyLink,navigation} from '../v4/company/routes.mjs';
import {route as editionURL,campaign3,chronicleReturn,isV4} from '../v3/routes.mjs';
import {lord} from '../v3/heroic/legend.mjs';
import {heroicEntry,heroicReturn} from '../v3/heroic/route.mjs';
import {pages,entry,mainRoad,afterFilm,firstOfAct,preparePath,villagePanel,partyChoice} from './journey.mjs';
import {resumePoint} from './bookmark.mjs';
import {byId,chapters} from './story.mjs';
import {makeLoading} from './loading.mjs';
import {progress,keyFor,inBattle} from './progress.mjs';
import {listedAs} from '../shrine/later-chapters.mjs';
import {offered} from '../trials/record.mjs';

const url=new URL(location.href),q=url.searchParams;
const edition=q.get('v')==='1'?1:2,version=String(edition);
const chosen=q.get('battle'),capture=q.has('capture');
const replay=q.has('replay'),resume=progress(edition);
const routeId=byId(chosen)?.id||resume.active||chapters.find(c=>!resume.cleared.includes(c.id))?.id||'daybreak';
const third=edition===2&&campaign3();
const branch=heroicEntry(q,routeId,resume,third);
const {page:screen,battle:id,heroic=false}=branch||entry(q.get('screen'),routeId,{replay,capture,arrived:q.get('arrived')==='1',held:resume.pending.includes(routeId)});
if(heroic)document.documentElement.dataset.heroic='true';
else if(q.has('heroic'))q.delete('heroic');
const chapter=byId(id),prelude=screen==='prelude';
const coda=screen==='epilogue',film=prelude||screen==='scene'||screen==='ending'||coda,battle=screen==='battle';
const root=document.getElementById('folio'),load=document.getElementById('load');
const loading=battle||film?makeLoading(load,{edition,id,heroic}):null;
if(chosen!==id||q.get('screen')!==screen||location.href!==url.href){
 q.set('battle',id);q.set('screen',screen);
 history.replaceState(history.state,'',url);
}
document.title=(heroic?'Heroic · '+lord(id).name:coda?'One More Line':chapter.title)+' · The Fallow Crown';
Object.assign(document.body.dataset,{version,page:screen,chapter:id});
function stylesheet(file){
 return new Promise((resolve,reject)=>{
  const link=document.createElement('link');
  link.rel='stylesheet';link.href=file+'.css';link.onload=resolve;link.onerror=reject;
  document.head.append(link);
 });
}
const styles=screen==='map'?['../shrine/ledger',...(edition===2?['../v2/map/map']:[]),'../varda/atlas','atlas']:
 screen==='jobs'?['../varda/town','jobs']:screen==='village'?['village']:battle?['hud','overlay','battle']:film?['cutscene']:screen==='gems'?['gems']:screen==='relics'?['reliquary']:['ledger'];
let cleanup,navigating=false;
const bookPromise=Promise.all([import('./book.mjs'),import('../varda/save.mjs'),import('../varda/gear.mjs'),import('../v2/preferences.mjs')]);
const moduleName=screen==='village'||screen==='jobs'||prelude||coda?screen:battle?'battle':film?'cutscene':screen==='map'?'atlas':screen==='gems'?'gems':screen==='relics'?'reliquary':'ledger';
const [page,[{openBook,formation},{openCampaign},{summons},{battleSettings,filmSound}]]=await Promise.all([
 heroic&&film?import('../v3/heroic/film.mjs'):import('./'+moduleName+'.mjs'),bookPromise,...styles.map(stylesheet)
]);
const training=openCampaign('?v='+version).profile;
const book=openBook(edition,{inherited:summons(training),training,heroic,readonly:capture||film&&replay}),prefs=battleSettings(version);
const title=edition===1?'/crown.html?screen=title':editionURL('/v2/menu/');
const origin=byId(q.get('returnBattle'))?.id;
const returningHeroic=third&&q.get('returnHeroic')==='1'&&lord(origin||id)&&book.profile.cleared.includes(origin||id);
const returnRecord=returningHeroic?book.raw.heroic||{battles:{}}:book.current;
// A battle can have ended in another tab while its map was open.
// Only advertise a return to a battle or film that still exists.
let back=q.get('back');
if(back==='battle'||back==='ending'){
 const target=origin||id;
 back=returnRecord.ending===target?'ending':returnRecord.battles[target]?'battle':screen==='map'?'chapters':'map';
 q.set('back',back);
}
const filmReplay=film&&replay;
const chronicle=screen==='diary'||filmReplay&&back==='diary'?chronicleReturn('lantern',q):null;
const showPanel=third&&screen==='relics'&&q.get('panel')==='heroic'?'heroic':villagePanel(q.get('panel'));
function setPanel(panel,companion){
 const open=q.has('panel');
 panel=screen==='relics'&&third&&panel==='heroic'?'heroic':villagePanel(panel);
 if(panel)q.set('panel',panel);else q.delete('panel');
 if(third&&screen==='village'){
  const pick=panel==='party'&&partyChoice(companion);
  if(pick)q.set('companion',pick);else q.delete('companion');
 }
 // A village counter gets its own history entry, as in the earlier towns,
 // so the browser's Back closes it instead of leaving the village.
 if(screen!=='village')history.replaceState(history.state,'',url);
 else if(panel&&!open)history.pushState({...history.state,counter:true},'',url);
 else if(!panel&&open&&history.state?.counter)history.back();
 else history.replaceState(history.state,'',url);
}
function link(screen,battle=id,extra={}){
 const params=new URLSearchParams({v:version,screen,battle});
 if(screen==='battle'&&(film||book.current.battles[battle]))params.set('arrived','1');
 if((heroic||returningHeroic)&&extra.returnBattle)params.set('returnHeroic','1');
 for(const [k,value] of Object.entries(extra))if(value)params.set(k,value);
 if(chronicle&&(screen==='diary'||extra.back==='diary'&&extra.replay))
  for(const [key,value] of Object.entries(chronicle.params))params.set(key,value);
 return editionURL('/lantern/?'+params);
}
const heroicLink=(screen,which,extra={})=>link(screen,which,{heroic:'1',back:back==='chapters'?'chapters':'map',...extra});
function challenge(which){
 if(!third||!lord(which)||!book.profile.cleared.includes(which))return link('map',which);
 const follow={challenge:which,back:back==='chapters'?'chapters':'map'};
 if(book.raw.ending)return link('ending',book.raw.ending,follow);
 if(which==='daybreak'&&book.raw.pendingCoda)return link('epilogue',which,follow);
 return heroicLink(...heroicReturn(progress(edition).heroic,which));
}
const heldIds=()=>Object.keys(book.current.battles).filter(k=>inBattle(book.current.battles[k]));
const road=which=>mainRoad(which,book.profile,heldIds());
const shelf=key=>shelfUrl(road(key));
const shelfUrl=which=>edition===1?'/crown.html?screen=chapters&chapter='+which:editionURL('/v2/acts/#'+which);
const varda=page=>editionURL('/varda/?v='+version+'&screen='+page+'&battle=lastkey');
function preparation(to,which=id){
 if(battle){
  // A request has no pin on the map. Carry its own ID even when the
  // village is displaying a different story district.
  const source=book.current.ending===id?'ending':book.current.battles[id]?'battle':'';
  return link(to,which,source?{back:source,returnBattle:id}:{});
 }
 return link(to,which,preparePath(screen,to,q));
}
function launch(which){
 const {ending,battles}=book.current;
 // Let the player choose another pin without overwriting an unplayed
 // ending with the next deployment's first checkpoint.
 if(ending)return link('ending',ending,ending===which?{}:{nextBattle:which});
 const record=battles[which],returning=record&&back==='battle'&&which===origin;
 return link(inBattle(record)||returning?'battle':'scene',which);
}
function returnUrl(which=id){
 if(screen==='diary'&&chronicle)return chronicle.href;
 if(back==='title')return title;
 if(back==='chapters')return film&&offered()&&byId(which)?.contract?shelfUrl(listedAs(which)):shelf(which);
 const prior=preparePath(screen,'back',q);
 const target=origin||which;
 if(back==='ending'&&returnRecord.ending===target)return (returningHeroic?heroicLink:link)('ending',target);
 if(back==='battle'&&returnRecord.battles[target])return (returningHeroic?heroicLink:link)('battle',target,{arrived:'1'});
 if(back==='diary')return link('diary',byId(q.get('returnLeaf'))?.id||which,prior);
 if(back==='village')return link('village',road(which),prior);
 if(back==='relics'||back==='jobs')return preparation(back,which);
 return link('map',road(which),back==='map'?prior:{});
}
function leave(href,replace=false){
 if(navigating)return;
 navigating=true;
 if(replace)location.replace(href);else location.assign(href);
}
function go(to,which=id,options={}){
 if(!byId(which))which=id;
 if(to==='challenge')return leave(challenge(which),true);
 if(to==='back')return leave(screen==='map'&&!['battle','ending','title'].includes(back)?shelf(which):returnUrl(which),true);
 if(to==='menu')return leave(title);
 if(to==='chapters')return leave(shelf(which));
 if(to==='earlier')return leave(varda('diary'));
 if(to==='nextAct')return leave(link('map','rampart'));
 if(to==='previousAct')return leave(chapter.act===4?varda('atlas'):link('map','firebird'));
 if(to==='finished'){
  if(filmReplay)return leave(returnUrl(which),true);
  if(screen==='ending')book.finish(id);
  if(coda)book.finishCoda();
  if(heroic){
   if(screen==='scene')return leave(heroicLink('battle',id,{arrived:'1'}),true);
   return leave(back==='chapters'?shelfUrl(id):link('map',id,{from:id}),true);
  }
  const after=q.get('challenge');
  if(third&&lord(after)&&book.profile.cleared.includes(after)&&(screen==='ending'||coda)){
   if(screen==='ending'&&id==='daybreak')return leave(link('epilogue',id,{challenge:after,back:back==='chapters'?'chapters':'map'}),true);
   return leave(challenge(after),true);
  }
  const next=byId(q.get('nextBattle'))?.id;
  if(next&&next!==id&&!book.current.ending&&(screen==='ending'||coda)){
   if(screen==='ending'&&id==='daybreak')return leave(link('epilogue',id,{nextBattle:next}),true);
   return leave(launch(next),true);
  }
  return leave(link(...afterFilm(screen,id,book.profile,heldIds())),true);
 }
 if(to==='atlas'||to==='map'){
  if(heroic&&battle)return leave(preparation('map',id));
  if(back==='map')return leave(returnUrl(which),true);
  return leave(battle?preparation('map',road(which)):link('map',road(which)));
 }
 if(to==='battle'||(screen==='village'&&to==='scene'))return leave(launch(which));
 if(to==='ending'&&screen==='map'&&book.current.ending===which)return leave(launch(which));
 if(to==='epilogue'&&screen==='map'&&which==='daybreak'&&book.raw.pendingCoda&&!book.raw.ending)
  return leave(link('epilogue',which));
 if(['prelude','scene','ending','epilogue'].includes(to)){
  if(heroic&&to==='ending')return leave(heroicLink('ending',id),true);
  const destination=to==='prelude'?firstOfAct(which):which;
  const replayOptions={...preparePath(screen,to,q),replay:'1',returnLeaf:options.returnLeaf||which};
  return leave(link(to,destination,battle?{}:replayOptions),battle);
 }
 if(to==='village')return leave(preparation(to,road(which)));
 if(to==='formation'&&isV4()&&screen==='map')return leave(companyLink(preparation('jobs',which),location.pathname+location.search+location.hash)+'&edit=1');
 if(to==='jobs'&&['map','village'].includes(screen))return leave(companyLink(preparation(to,which),location.pathname+location.search+location.hash));
 if(pages.includes(to))leave(preparation(to,which));
}
function ready(){
 if(loading)loading.finish();
 else load.hidden=true;
 root.removeAttribute('aria-busy');
 document.body.dataset.ready='true';
}
function resumeSlot(index){
 if(index!==undefined&&!book.load(index))return false;
 const {screen:restore,id:which,heroic:echo}=resumePoint(book.raw);
 if(echo)leave(heroicLink(restore,which,{arrived:'1'}),true);
 else leave(link(restore,which,restore==='scene'?{arrived:'1'}:{}),true);
 return true;
}
if(loading)loading.step('hud');
const ctx={edition,id,profile:book.profile,suspended:inBattle(book.current.battles[id]),returnTo:back,book,go,prefs,step:loading?.step,ready,capture,replay:filmReplay,back:()=>go('back')};
// Only remember genuine visits. A tab displaying this page can be reloaded
// by another tab's save event without writing a competing bookmark.
const synced=!!history.state?.synced;
const remember=key=>{
 if(!capture&&!filmReplay&&(!synced||key!==id))book.visit(screen,key);
};
if(synced)history.replaceState(history.state.counter?{counter:true}:null,'',url);
if(!capture&&!filmReplay&&heroic&&(book.raw.ending||id==='daybreak'&&book.raw.pendingCoda)){
 leave(challenge(id),true);
}else if(!capture&&!filmReplay&&book.current.ending&&(battle||prelude||screen==='scene')){
 // Refreshing a result screen or following a direct chapter link must
 // respect the same handoff as launching the encounter from a map pin.
 leave(heroic?heroicLink('ending',book.current.ending):launch(id),true);
}else if(battle){
 root.id='play';
 root.setAttribute('aria-label',heroic?lord(id).name:chapter.title);
 cleanup=await page.playBattle(root,ctx);
}else if(film){
 if(!filmReplay&&!capture){book.seen(id);remember(id)}
 const options={...ctx,profile:{...formation(book.profile,id),travellers:['archer','mage'],fielded:['archer','mage']},
  reduce:prefs.reduce,sound:filmSound(version),ending:screen==='ending'};
 cleanup=await (coda?page.epilogue({root,...options}):(prelude?page.playPrelude:page.playScene)(root,options));
}else{
 if(screen==='map'){
  const held=Object.fromEntries(Object.entries(book.current.battles).filter(([,b])=>inBattle(b)));
  const pending=[id,book.active,...Object.keys(held)].find(key=>held[key]&&byId(key)?.act===chapter.act);
  cleanup=await page.mountAtlas(root,{edition,go,capture,heldIds:Object.keys(held),chapter:id,act:chapter.act,back,heroic:resume.heroic,ending:book.current.ending,from:q.get('from'),
   profile:{...book.profile,battle:pending?{id:pending}:null},selected(key){
    q.set('battle',key);history.replaceState(history.state,'',url);
    document.title=byId(key).title+' · The Fallow Crown';
    remember(key);
   }});
 }else if(screen==='village'){
  const field=road(id);
  cleanup=await page.mountVillage(root,{...ctx,id:field,act:chapter.act,update:book.write,panel:showPanel,setPanel,
   suspended:heldIds().some(k=>byId(k).act===chapter.act)});
 }else if(screen==='jobs'){
  cleanup=await page.mountJobs(root,{...ctx,act:chapter.act,heldIds:heldIds(),returnHref:returnUrl(),preparation});
 }else if(screen==='gems'&&isV4()&&third&&!capture){
  const member=q.get('companion');
  const pick=book.profile.fielded?.includes(member)?({archer:'ivo',mage:'sela'})[member]||member:'mara';
  const nav=navigation(new URLSearchParams({room:preparation('jobs'),back:link('map')}));
  location.replace(nav.menu(pick,'gems'));
 }else if(screen==='gems'){
  const dialog=page.mountGems(root,{profile:book.profile,suspended:ctx.suspended,returnTo:ctx.returnTo,loadout:book.profile.gems,cleared:book.profile.cleared,
   onChange:gems=>book.write({...book.profile,gems}),onClose:ctx.back});
  cleanup=typeof dialog==='function'?dialog:dialog?.destroy;
 }else if(screen==='relics')cleanup=page.mountTreasury(root,{...ctx,save:book.write,panel:showPanel,setPanel});
 else cleanup=page.mountLedger(root,{...ctx,screen,slots:book.slots,save:index=>book.save(index,id),load:resumeSlot,
  autosave:book.current.updated&&book.current.active?book.current:null});
 if(!synced&&!returningHeroic&&['map','village','jobs','gems','relics'].includes(screen))remember(byId(q.get('battle'))?.id||id);
 ready();
}
addEventListener('pagehide',()=>{if(typeof cleanup==='function')cleanup()},{once:true});
addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
addEventListener('popstate',()=>{
 if(screen!=='village')return;
 const now=new URL(location.href).searchParams;
 for(const key of ['panel','companion'])
  if(now.has(key))q.set(key,now.get(key));else q.delete(key);
 cleanup?.show?.(villagePanel(now.get('panel')),partyChoice(now.get('companion')));
});
addEventListener('storage',e=>{
 if(!battle&&!film&&(!e.key||e.key===keyFor(edition))){
  history.replaceState({...history.state,synced:true},'',url);
  location.reload();
 }
});
