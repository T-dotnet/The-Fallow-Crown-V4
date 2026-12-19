import {byId,chapters} from './story.mjs';
import {makeLoading} from './loading.mjs';
import {progress,keyFor,inBattle} from './progress.mjs';

const url=new URL(location.href),q=url.searchParams;
const edition=q.get('v')==='1'?1:2,version=String(edition);
const chosen=q.get('battle'),capture=q.has('capture');
const pages=['map','atlas','battle','scene','ending','diary','save','load','gems','relics'];
const screen=pages.includes(q.get('screen'))&&q.get('screen')!=='atlas'?q.get('screen'):'map';
const resume=progress(edition);
const id=byId(chosen)?.id||resume.active||chapters.find(c=>!resume.cleared.includes(c.id))?.id||'daybreak';
const chapter=byId(id),film=screen==='scene'||screen==='ending',battle=screen==='battle';
const root=document.getElementById('folio'),load=document.getElementById('load');
const loading=battle||film?makeLoading(load,{edition,id}):null;
const back=q.get('back'),replay=q.has('replay');
if(chosen!==id){q.set('battle',id);history.replaceState(history.state,'',url)}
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
 battle?['hud','overlay','battle']:film?['cutscene']:screen==='gems'?['gems']:screen==='relics'?['reliquary']:['ledger'];
let cleanup,navigating=false;
const bookPromise=Promise.all([import('./book.mjs'),import('../varda/save.mjs'),import('../varda/gear.mjs'),import('../v2/preferences.mjs')]);
const moduleName=battle?'battle':film?'cutscene':screen==='map'?'atlas':screen==='gems'?'gems':screen==='relics'?'reliquary':'ledger';
const [page,[{openBook,formation},{openCampaign},{summons},{battleSettings}]]=await Promise.all([
 import('./'+moduleName+'.mjs'),bookPromise,...styles.map(stylesheet)
]);
const inherited=summons(openCampaign('?v='+version).profile);
const book=openBook(edition,{inherited,readonly:capture}),prefs=battleSettings(version);
function link(screen,battle=id,extra={}){
 const params=new URLSearchParams({v:version,screen,battle});
 for(const [k,value] of Object.entries(extra))if(value)params.set(k,value);
 return '/lantern/?'+params;
}
const shelf=which=>edition===1?'/crown.html?screen=chapters&chapter='+which:'/v2/acts/#'+which;
const varda=page=>'/varda/?v='+version+'&screen='+page+'&battle=lastkey';
function returnUrl(which=id){
 if(back==='chapters')return shelf(which);
 if(back==='battle'&&book.current.battles[which])return link('battle',which);
 if(back==='diary')return link('diary',which);
 if(back==='relics')return link('relics',which);
 return link('map',which);
}
function leave(href){
 if(navigating)return;
 navigating=true;
 location.assign(href);
}
function go(to,which=id){
 if(!byId(which))which=id;
 if(to==='back')return leave(screen==='map'&&back!=='battle'?shelf(which):returnUrl(which));
 if(to==='menu')return leave(edition===1?'/crown.html?screen=title':'/v2/menu/');
 if(to==='chapters')return leave(shelf(which));
 if(to==='earlier')return leave(varda('diary'));
 if(to==='nextAct')return leave(link('map','rampart'));
 if(to==='previousAct')return leave(chapter.act===4?varda('atlas'):link('map','firebird'));
 if(to==='finished'){
  if(replay)return leave(returnUrl(which));
  if(screen==='scene')return leave(link('battle',which));
  book.finish(id);
  const next=chapters[chapters.indexOf(chapter)+1];
  return leave(link('map',next?.id||id,{from:id}));
 }
 if(to==='atlas'||to==='map')return leave(link('map',which,{back:battle?'battle':''}));
 if(to==='battle')return leave(link(inBattle(book.current.battles[which])?'battle':'scene',which));
 if(to==='scene'||to==='ending')return leave(link(to,which,battle?{}:{back:screen,replay:'1'}));
 if(to==='jobs'){
  if(screen==='relics')return leave(varda('jobs'));
  to='relics';
 }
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
 leave(link(book.current.ending?'ending':book.current.battles[which]?'battle':'map',which));return true;
}
if(loading)loading.step('hud');
const ctx={edition,id,profile:book.profile,suspended:inBattle(book.current.battles[id]),returnTo:back,book,go,prefs,step:loading?.step,ready,capture,back:()=>go('back')};
if(battle){
 root.id='play';
 root.setAttribute('aria-label',chapter.title);
 cleanup=await page.playBattle(root,ctx);
}else if(film){
 if(!replay)book.seen(id);
 cleanup=await page.playScene(root,{...ctx,profile:formation(book.profile,id),reduce:prefs.reduce,sound:prefs.sound,ending:screen==='ending'});
}else{
 if(screen==='map'){
  const held=Object.fromEntries(Object.entries(book.current.battles).filter(([,b])=>inBattle(b)));
  const pending=[id,book.active,...Object.keys(held)].find(key=>held[key]&&byId(key)?.act===chapter.act);
  cleanup=await page.mountAtlas(root,{edition,go,capture,heldIds:Object.keys(held),chapter:id,act:chapter.act,back,from:q.get('from'),
   profile:{...book.profile,battle:pending?{id:pending}:null},selected(key){
    q.set('battle',key);history.replaceState(history.state,'',url);
    document.title=byId(key).title+' · The Fallow Crown';
   }});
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
