import {pages,entry,mainRoad,afterFilm,firstOfAct,preparePath} from './journey.mjs';
import {byId,chapters} from './story.mjs';
import {makeLoading} from './loading.mjs';
import {progress,keyFor,inBattle} from './progress.mjs';

const url=new URL(location.href),q=url.searchParams;
const edition=q.get('v')==='1'?1:2,version=String(edition);
const chosen=q.get('battle'),capture=q.has('capture');
const replay=q.has('replay'),back=q.get('back'),resume=progress(edition);
const routeId=byId(chosen)?.id||resume.active||chapters.find(c=>!resume.cleared.includes(c.id))?.id||'daybreak';
const {page:screen,battle:id}=entry(q.get('screen'),routeId,{replay,capture,arrived:q.get('arrived')==='1'});
const chapter=byId(id),prelude=screen==='prelude';
const film=prelude||screen==='scene'||screen==='ending',battle=screen==='battle';
const root=document.getElementById('folio'),load=document.getElementById('load');
const loading=battle||film?makeLoading(load,{edition,id}):null;
if(chosen!==id||prelude){
 q.set('battle',id);if(prelude)q.set('screen','prelude');
 history.replaceState(history.state,'',url);
}
document.title=chapter.title+' · The Fallow Crown';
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
const moduleName=screen==='village'||screen==='jobs'||prelude?screen:battle?'battle':film?'cutscene':screen==='map'?'atlas':screen==='gems'?'gems':screen==='relics'?'reliquary':'ledger';
const [page,[{openBook,formation},{openCampaign},{summons},{battleSettings}]]=await Promise.all([
 import('./'+moduleName+'.mjs'),bookPromise,...styles.map(stylesheet)
]);
const training=openCampaign('?v='+version).profile;
const book=openBook(edition,{inherited:summons(training),training,readonly:capture}),prefs=battleSettings(version);
function link(screen,battle=id,extra={}){
 const params=new URLSearchParams({v:version,screen,battle});
 for(const [k,value] of Object.entries(extra))if(value)params.set(k,value);
 return '/lantern/?'+params;
}
const heldIds=()=>Object.keys(book.current.battles).filter(k=>inBattle(book.current.battles[k]));
const road=which=>mainRoad(which,book.profile,heldIds());
const shelf=key=>shelfUrl(road(key));
const shelfUrl=which=>edition===1?'/crown.html?screen=chapters&chapter='+which:'/v2/acts/#'+which;
const varda=page=>'/varda/?v='+version+'&screen='+page+'&battle=lastkey';
function preparation(to,which=id){
 return link(to,which,preparePath(screen,to,q));
}
function returnUrl(which=id){
 if(back==='chapters')return shelf(which);
 if(back==='battle'&&book.current.battles[which])return link('battle',which);
 if(back==='diary')return link('diary',which);
 if(back==='village')return link('village',road(which));
 if(back==='relics'||back==='jobs')return preparation(back,which);
 return link('map',road(which),back==='map'?preparePath(screen,'back',q):{});
}
function leave(href,replace=false){
 if(navigating)return;
 navigating=true;
 if(replace)location.replace(href);else location.assign(href);
}
function go(to,which=id,options={}){
 if(!byId(which))which=id;
 if(to==='back')return leave(screen==='map'&&back!=='battle'?shelf(which):returnUrl(which));
 if(to==='menu')return leave(edition===1?'/crown.html?screen=title':'/v2/menu/');
 if(to==='chapters')return leave(shelf(which));
 if(to==='earlier')return leave(varda('diary'));
 if(to==='nextAct')return leave(link('map','rampart'));
 if(to==='previousAct')return leave(chapter.act===4?varda('atlas'):link('map','firebird'));
 if(to==='finished'){
  if(replay)return leave(returnUrl(which),true);
  if(screen==='ending')book.finish(id);
  return leave(link(...afterFilm(screen,id,book.profile,heldIds())),true);
 }
 if(to==='atlas'||to==='map'){
  if(screen==='relics'&&back==='map')return leave(returnUrl(which));
  return leave(link('map',road(which),{back:battle?'battle':''}));
 }
 if(to==='battle'||(screen==='village'&&to==='scene')){
  return leave(link(inBattle(book.current.battles[which])?'battle':'scene',which));
 }
 if(to==='prelude')return leave(link('prelude',firstOfAct(which),{back:screen,replay:'1',...options}));
 if(to==='scene'||to==='ending')return leave(link(to,which,battle?{}:{back:screen,replay:'1',...options}));
 if(to==='village')return leave(link(to,road(which)));
 if(['jobs','gems','relics'].includes(to))return leave(preparation(to,which));
 if(pages.includes(to))leave(link(to,which,{back:screen}));
}
function ready(){
 if(loading)loading.finish();
 else load.hidden=true;
 root.removeAttribute('aria-busy');
 document.body.dataset.ready='true';
}
function resumeSlot(index){
 if(!book.load(index))return false;
 const which=book.active;
 const restore=book.current.ending?'ending':inBattle(book.current.battles[which])?'battle':byId(which).contract?'village':'map';
 leave(link(restore,which));return true;
}
if(loading)loading.step('hud');
const ctx={edition,id,profile:book.profile,suspended:inBattle(book.current.battles[id]),returnTo:back,book,go,prefs,step:loading?.step,ready,capture,back:()=>go('back')};
if(battle){
 root.id='play';
 root.setAttribute('aria-label',chapter.title);
 cleanup=await page.playBattle(root,ctx);
}else if(film){
 if(!replay)book.seen(id);
 const play=prelude?page.playPrelude:page.playScene;
 cleanup=await play(root,{...ctx,profile:formation(book.profile,id),reduce:prefs.reduce,sound:prefs.sound,ending:screen==='ending'});
}else{
 if(screen==='map'){
  const held=Object.fromEntries(Object.entries(book.current.battles).filter(([,b])=>inBattle(b)));
  const pending=[id,book.active,...Object.keys(held)].find(key=>held[key]&&byId(key)?.act===chapter.act);
  cleanup=await page.mountAtlas(root,{edition,go,capture,heldIds:Object.keys(held),chapter:id,act:chapter.act,back,from:q.get('from'),
   profile:{...book.profile,battle:pending?{id:pending}:null},selected(key){
    q.set('battle',key);history.replaceState(history.state,'',url);
    document.title=byId(key).title+' · The Fallow Crown';
   }});
 }else if(screen==='village'){
  const field=road(id);
  cleanup=await page.mountVillage(root,{...ctx,id:field,act:chapter.act,update:book.write,back:()=>go('map',field),
   suspended:heldIds().some(k=>byId(k).act===chapter.act)});
 }else if(screen==='jobs'){
  cleanup=await page.mountJobs(root,{...ctx,act:chapter.act,heldIds:heldIds(),returnHref:returnUrl(),preparation});
 }else if(screen==='gems'){
  const dialog=page.mountGems(root,{suspended:ctx.suspended,returnTo:ctx.returnTo,loadout:book.profile.gems,cleared:book.profile.cleared,
   onChange:gems=>book.write({...book.profile,gems}),onClose:ctx.back});
  cleanup=typeof dialog==='function'?dialog:dialog?.destroy;
 }else if(screen==='relics')cleanup=page.mountTreasury(root,{...ctx,save:book.write});
 else cleanup=page.mountLedger(root,{...ctx,screen,slots:book.slots,save:index=>book.save(index,id),load:resumeSlot});
 ready();
}
addEventListener('pagehide',()=>{if(typeof cleanup==='function')cleanup()},{once:true});
addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
addEventListener('storage',e=>{
 if(!battle&&!film&&(!e.key||e.key===keyFor(edition)))location.reload();
});
