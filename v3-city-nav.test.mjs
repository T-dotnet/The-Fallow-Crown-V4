import test from 'node:test';
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {readFileSync} from 'node:fs';
import {route} from './dist/v3/routes.mjs';
import {openCampaign,journal} from './dist/varda/save.mjs';
import {campaignBookmarks} from './dist/varda/bookmark.mjs';
import {townRoutes,battleAction} from './dist/varda/town-routes.mjs';
import {board} from './dist/varda/maps.mjs';
import {rules as capitalRules} from './dist/varda/combat.mjs';
import {autoOrder} from './dist/varda/auto.mjs';
import {exchange} from './dist/varda/gear.mjs';
import {markup as capitalAtlas} from './dist/varda/atlas.mjs';
import {markup as films} from './dist/varda/book.mjs';
import {mount as mountRecords} from './dist/varda/records.mjs';
import {serviceLink,page} from './dist/varda/hud-pages.mjs';
import {lanternRoute,laterShelf} from './dist/shrine/later-chapters.mjs';
import {route as volume,markup as wardAtlas} from './dist/lantern/atlas.mjs';
import {chapters,contracts} from './dist/lantern/story.mjs';
import {buy,offers} from './dist/lantern/economy.mjs';
import {survey} from './dist/lantern/survey.mjs';
import {formation,openBook,restore} from './dist/lantern/book.mjs';
import {rules as wardRules} from './dist/lantern/combat.mjs';
import {nextOrder} from './dist/lantern/auto.mjs';
import {fittingFor} from './dist/lantern/jobs.mjs';
import {ledgerMarkup} from './dist/lantern/ledger.mjs';

const origin='https://game.test';
const links=html=>[...html.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)].map(m=>m[1].replaceAll('&amp;','&'));
function destination(href){
 const u=new URL(href,origin);
 assert.equal(u.origin,origin);
 assert.ok(u.pathname.startsWith('/v3/'),href);
 if(['/v3/varda/','/v3/lantern/'].includes(u.pathname))assert.equal(u.searchParams.get('v'),'3',href);
 return u;
}
function stage(t){
 const data=new Map(),storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k)};
 const globals={localStorage:storage,addEventListener(){},location:null,history:null,document:null,cityMount:null};
 for(const [key,value] of Object.entries(globals)){
  const prev=Object.getOwnPropertyDescriptor(globalThis,key);
  Object.defineProperty(globalThis,key,{value,configurable:true,writable:true});
  t.after(()=>prev?Object.defineProperty(globalThis,key,prev):delete globalThis[key]);
 }
 function documentFor(zone){
  const html=readFileSync(new URL('./dist/v3/'+zone+'/index.html',import.meta.url),'utf8');
  assert.match(html,/data-edition="v3"/);
  assert.match(html,/data-campaign="true"/);
  return {documentElement:{dataset:{campaign:'true',edition:'v3',encounter:zone}},body:{dataset:{}},addEventListener(){},
   head:{append:link=>link.onload()},createElement:()=>({}),getElementById:()=>({setAttribute(){},removeAttribute(){}})};
 }
 globalThis.document=documentFor('varda');
 const city=href=>openCampaign(destination(href).search,storage);
 function start(screen='atlas',battle='feast',extra={}){
  return city(route('/varda/?'+new URLSearchParams({v:'2',screen,battle,...extra})));
 }
 return {data,storage,city,start,documentFor};
}

test('V3 · Varda keeps the correct chapter, previous map, watch links and Candle Arcade counters',t=>{
 const {start,city}=stage(t);
 const ctx=start('atlas','feast',{back:'chapters'});
 const hrefs=links(capitalAtlas(ctx));
 for(const href of hrefs)destination(href);
 assert.ok(hrefs.includes('/v3/acts/#feast'));
 assert.ok(hrefs.some(h=>h.startsWith('/v3/map/?battle=')));
 assert.ok(hrefs.includes(lanternRoute(2,'map','quarry')));
 const arcade=city(ctx.link('town')),roads=townRoutes(arcade,destination(ctx.link('town')).search);
 assert.equal(roads.returnHref,ctx.link('atlas'));
 for(const counter of ['workshop','jobs','market','tavern','contracts','diary']){
  const href=roads.link(counter),shop=city(href);
  assert.equal(shop.screen,counter);
  const back=townRoutes(shop,destination(href).search).returnHref;
  assert.equal(back,ctx.link('town'));
 }
 for(const back of ['chapters','atlas','battle']){
  const entry=start('opening','feast',{back});
  const returns=[...new Set(links(films(entry)))];
  assert.deepEqual(returns,[back==='chapters'?'/v3/acts/#feast':entry.link(back)]);
 }
});

test('V3 · a Varda order survives shopping, fitting, the atlas, Continue and returning to V2',t=>{
 const {start,city,storage,data}=stage(t);
 const ctx=start('battle'),b=board(ctx.id),game=capitalRules(b,ctx.edition),log=journal(ctx,game);
 const state=log.restore(),order=autoOrder(state,game,b),out=game.apply(state,order.id,order.tile);
 assert.ok(out.ok);
 assert.ok(log.record(order.id,order.tile,out.state,out.events));
 const menu=page('menu',{state:out.state},ctx,b,game);
 const actions=links(menu);
 for(const href of actions)destination(href);
 const town=serviceLink(ctx,out.state,'town');
 assert.ok(actions.includes(town));
 const walk=(href,view)=>townRoutes(city(href),destination(href).search,()=>view);
 const inn=walk(town).link('tavern',ctx.id,{companion:'torch'});
 const market=walk(inn,'torch').link('market'),shop=city(market);
 const purchase=exchange(shop.profile,'buy','tonic');
 assert.equal(purchase.next.silver,shop.profile.silver-10);
 assert.ok(shop.save(purchase.next));
 const gear=walk(market).link('jobs'),forge=walk(gear,'gear').link('workshop');
 assert.equal(walk(forge).returnHref,gear+'#gear');
 assert.equal(walk(gear).returnHref,market);
 assert.equal(walk(market).returnHref,inn);
 assert.equal(walk(inn).returnHref,town);
 const home=walk(town).returnHref;
 assert.equal(home,ctx.link('battle'));
 const saved=city(home),resumed=journal(saved,game).restore();
 assert.equal(resumed.active,out.state.active);
 assert.equal(saved.profile.bag.tonic,ctx.profile.bag.tonic+1);
 assert.deepEqual(resumed.units,out.state.units);
 const atlas=city(serviceLink(ctx,out.state,'atlas'));
 assert.ok(links(capitalAtlas(atlas)).includes(home));
 const next=campaignBookmarks('2',0,storage).latest;
 assert.equal(next.href,home);
 for(const href of [next.save,next.load,next.map])destination(href);
 const before=[...data];
 document.documentElement.dataset.campaign='false';
 const old=campaignBookmarks('2',0,storage).latest;
 assert.equal(old.href,'/varda/?v=2&screen=battle&battle=feast');
 assert.deepEqual([...data],before);
});

test('V3 · Last Key ending is retained through service detours and directs the player to Act IV',t=>{
 const {start,city,storage}=stage(t);
 const ctx=start('battle','lastkey'),won={result:'win'};
 assert.ok(ctx.writeBattle(null,{...ctx.profile,varda:['lastkey']},true));
 const market=city(serviceLink(ctx,won,'town'));
 const ending=battleAction(market,'lastkey');
 assert.ok(ending.ending);
 assert.equal(campaignBookmarks(2,0,storage).latest.href,ending.href);
 const close=city(ending.href);
 assert.equal(close.screen,'closing');
 assert.ok(links(films(close)).includes(lanternRoute(2,'map','quarry')));
 assert.ok(close.finishEnding());
 assert.ok(links(capitalAtlas(start('atlas','lastkey'))).includes(lanternRoute(2,'map','quarry')));
});

for(const v of [1,2,3])test('V'+v+' · turning a diary leaf in the Arcade preserves the deployed district and its unplayed ending',t=>{
 const {storage,data}=stage(t);
 Object.assign(document.documentElement.dataset,{campaign:String(v===3),edition:'v'+v});
 const query=href=>(v===3?destination(href):new URL(href,origin)).search;
 const open=href=>openCampaign(query(href),storage);
 const walk=href=>townRoutes(open(href),query(href),()=>open(href).id);
 const ctx=open(route('/varda/?v='+(v===1?'1':'2')+'&screen=battle&battle=dye'));
 const b=board('dye'),game=capitalRules(b,ctx.edition),log=journal(ctx,game);
 const start=log.restore(),order=autoOrder(start,game,b),out=game.apply(start,order.id,order.tile);
 assert.ok(out.ok&&log.record(order.id,order.tile,out.state,out.events));
 for(const won of [false,true]){
  if(won)assert.ok(ctx.writeBattle(null,{...ctx.profile,varda:['feast','witness','dye']},true));
  const before=[...data],returnTo=ctx.link(won?'closing':'battle');
  const town=serviceLink(ctx,won?{result:'win'}:out.state,'town');
  const diary=walk(town).link('diary'),turn=walk(diary);
  assert.equal(turn.link('town','feast'),town,'Back link after choosing a different leaf');
  const changed=turn.link('diary','feast'),restored=walk(changed);
  assert.equal(open(changed).id,'feast');
  assert.equal(restored.returnHref,town,'reload preserves the field behind the diary');
  const buttons=links(films(open(changed),undefined,restored));
  assert.equal(buttons[0],town);
  assert.ok(buttons.includes(changed),'opening a leaf in another tab retains the Arcade');
  for(const screen of ['save','load','opening']){
   const page=open(buttons.find(h=>new URLSearchParams(query(h)).get('screen')===screen));
   const parent=screen==='opening'?open(links(films(page))[0]):page;
   assert.equal(links(capitalAtlas(open(parent.link('atlas'))))[0],returnTo,screen);
  }
  const job=restored.link('jobs','feast');
  assert.ok(buttons.includes(job));
  assert.equal(walk(job).returnHref,changed);
  assert.equal(walk(town).returnHref,returnTo);
  assert.equal(links(capitalAtlas(open(restored.link('atlas','feast'))))[0],returnTo);
  assert.deepEqual([...data],before);
  if(won){
   assert.ok(open(returnTo).finishEnding());
   assert.equal(open(changed).back,'atlas','an old address cannot revive a settled ending');
  }
 }
});

test('V3 · Varda record pages identify shared saves, link back to the title and load a pending ending',t=>{
 const {start,city,storage}=stage(t);
 const ctx=start('battle','witness');
 assert.ok(ctx.writeBattle(null,{...ctx.profile,varda:['feast','witness']},true));
 const point=campaignBookmarks(2,0,storage).latest;
 const open=href=>{
  globalThis.location=destination(href);
  const dialog={querySelector:()=>({}),showModal(){this.open=true}};
  const root={querySelector:sel=>sel==='dialog'?dialog:{},addEventListener(type,fn){this[type]=fn}};
  mountRecords(root,city(href));
  assert.ok(root.innerHTML.includes('Act III · Version 3 · Shares saves with V2'));
  const exits=links(root.innerHTML);
  for(const url of exits)destination(url);
  assert.ok(exits.includes('/v3/menu/'));
  return {root,dialog,exits};
 };
 open(point.save);
 assert.ok(city(point.save).copy('1'));
 assert.ok(city(point.href).finishEnding());
 const {root,dialog}=open(point.load);
 let loaded;
 location.replace=href=>{loaded=href};
 root.click({target:{closest:()=>({dataset:{slot:'1'}})}});
 assert.equal(dialog.open,true);
 dialog.returnValue='yes';dialog.onclose();
 assert.equal(loaded,point.href);
 assert.equal(city(loaded).ending,'witness');
});

// Keep the actual Acts IV–V page controller, history, formation, money,
// bookmark and slot writers. Only the GPU/DOM view mounts are replaced.
const mountNames={loading:'makeLoading',battle:'playBattle',prelude:'playPrelude',cutscene:'playScene',
 epilogue:'epilogue',atlas:'mountAtlas',village:'mountVillage',jobs:'mountJobs',ledger:'mountLedger',
 gems:'mountGems',reliquary:'mountTreasury'};
let serial=0;
function ward(t){
 const {data,storage,documentFor}=stage(t);
 const hooks=registerHooks({resolve(spec,ctx,next){
  if(!ctx.parentURL?.includes('/lantern/main.mjs?citynav='))return next(spec,ctx);
  const name=mountNames[spec.slice(2,-4)];
  if(!name)return next(spec,ctx);
  const source='export function '+name+'(root,details){globalThis.cityMount=details||root}';
  return {url:'data:text/javascript,'+encodeURIComponent(source),shortCircuit:true};
 }});
 t.after(()=>hooks.deregister());
 const url=(screen,id,extra={})=>route('/lantern/?'+new URLSearchParams({v:2,screen,battle:id,...extra}));
 async function open(href){
  const location=destination(href),document=documentFor('lantern');
  assert.equal(location.pathname,'/v3/lantern/');
  let next;
  location.assign=location.replace=to=>{destination(to);next=to};
  const history={state:null,replaceState(_,title,href){location.href=href},pushState(_,title,href){location.href=href}};
  Object.assign(globalThis,{document,location,history,cityMount:null});
  await import('./dist/lantern/main.mjs?citynav='+ ++serial);
  const ctx=globalThis.cityMount,{page,chapter:id}=document.body.dataset;
  return {ctx,page,id,get next(){return next},get href(){return location.pathname+location.search},
   async go(to,which=id,extra){ctx.go(to,which,extra);assert.ok(next,to);return open(next)}};
 }
 function checkpoint(ctx,won=false){
  const {book,id}=ctx,initial=formation(book.profile,id,ctx.edition),game=wardRules(survey(id));
  const orders=[];
  let state=game.start(initial);
  assert.ok(book.checkpoint(id,initial,orders,state));
  do{
   const {order,to}=won?nextOrder(state,game):{order:'guard'};
   const out=game.apply(state,order,to);
   assert.ok(out.ok,order);
   state=out.state;
   orders.push([order,to??null]);
   assert.ok(book.checkpoint(id,initial,orders,state));
  }while(won&&!state.result&&orders.length<128);
  if(won)assert.equal(state.result,'win',id);
  return state;
 }
 return {data,storage,url,open,checkpoint,point:()=>campaignBookmarks(2,0,storage).latest};
}
test('V3 · the city maps and diaries lead to the neighbouring acts, the correct shelf and title',async t=>{
 const w=ward(t);
 const from=await w.open(lanternRoute(2,'map','quarry'));
 from.ctx.go('previousAct');
 assert.equal(from.next,'/v3/varda/?v=3&screen=atlas&battle=lastkey');
 const next=await (await w.open(from.href)).go('nextAct');
 assert.equal(next.href,w.url('map','rampart'));
 const previous=await next.go('previousAct');
 assert.equal(previous.href,w.url('map','firebird'));
 const diary=await previous.go('diary');
 assert.ok(ledgerMarkup(diary.ctx).includes('data-do="earlier"'));
 diary.ctx.go('earlier');
 assert.equal(diary.next,'/v3/varda/?v=3&screen=diary&battle=lastkey');
 const shelf=await w.open(lanternRoute(2,'map','rampart'));
 shelf.ctx.go('back');
 assert.equal(shelf.next,'/v3/acts/#rampart');
 const map=await w.open(w.point().map);
 map.ctx.go('back');
 assert.equal(map.next,'/v3/menu/');
});
test('V3 · previews and diary films return to their source without moving Continue or the battle',async t=>{
 const w=ward(t);
 const fight=await (await w.open(w.url('scene','firebird'))).go('finished');
 w.checkpoint(fight.ctx);
 const before=[...w.data],point=w.point().href;
 const preview=await w.open(laterShelf(2,w.storage).preview('rampart'));
 assert.equal(preview.ctx.replay,true);
 preview.ctx.go('finished');
 assert.equal(preview.next,'/v3/acts/#rampart');
 const diary=await (await w.open(point)).go('diary');
 const film=await diary.go('prelude','firebird',{returnLeaf:'firebird'});
 assert.equal(film.ctx.replay,true);
 assert.deepEqual([film.page,film.id],['prelude','quarry']);
 const leaf=await film.go('finished');
 assert.deepEqual([leaf.page,leaf.id],['diary','firebird']);
 const returned=await leaf.go('back');
 assert.deepEqual([returned.page,returned.id],['battle','firebird']);
 assert.equal(w.point().href,point);
 assert.deepEqual([...w.data],before);
});
test('V3 · the chapter shelf, act introductions and nine opening films stay in the campaign',async t=>{
 const w=ward(t);
 for(const {id,contract} of [...chapters,...contracts]){
  w.data.clear();
  const href=contract?w.url('village',id):laterShelf(2,w.storage).launch(id);
  let page=await w.open(href);
  if(contract)page=await page.go('scene',id);
  if(['quarry','rampart'].includes(id)){
   assert.equal(page.page,'prelude');
   page=await page.go('finished');
  }
  assert.equal(page.page,'scene',id);
  assert.equal(page.ctx.replay,false);
  page=await page.go('finished');
  assert.deepEqual([page.page,page.id],['battle',id]);
  w.checkpoint(page.ctx,true);
  const ending=await page.go('ending');
  assert.equal(ending.page,'ending');
  assert.equal(ending.href,w.point().href);
  let next=await ending.go('finished');
  if(id==='daybreak'){assert.equal(next.page,'epilogue');next=await next.go('finished')}
  assert.equal(next.page,contract?'village':'map');
 }
});
test('V3 · Ferry Steps and the Reliquary preserve the ending, epilogue and queued destination',async t=>{
 const w=ward(t);
 const fight=await (await w.open(laterShelf(2,w.storage).launch('daybreak'))).go('finished');
 w.checkpoint(fight.ctx,true);
 const endingHref=w.point().href;
 const town=await fight.go('village');
 assert.equal(town.ctx.returnTo,'ending');
 const treasury=await town.go('relics');
 const gems=await treasury.go('gems');
 gems.ctx.onClose();
 const back=await (await w.open(gems.next)).go('back');
 assert.deepEqual([back.page,back.ctx.returnTo],['village','ending']);
 const save=await back.go('save');
 assert.ok(save.ctx.save(1));
 assert.equal(w.point().href,endingHref);
 const loaded=await w.open(w.point().load);
 assert.ok(loaded.ctx.load(1));
 assert.equal(loaded.next,endingHref);
 const map=await w.open(w.point().map);
 const ending=await map.go('battle','seedvault');
 assert.deepEqual([ending.page,ending.id],['ending','daybreak']);
 const last=await ending.go('finished');
 assert.equal(last.page,'epilogue');
 assert.equal(w.point().href,w.url('epilogue','daybreak'));
 const opening=await last.go('finished');
 assert.deepEqual([opening.page,opening.id],['scene','seedvault']);
});
test('V3 · loading a Heroic slot reports success to the ledger and resumes the saved opening',async t=>{
 const w=ward(t),id='quarry';
 const standard=openBook(2,{memory:w.storage});
 assert.ok(standard.write({...standard.profile,cleared:[id]}));
 assert.ok(standard.visit('map',id));
 const heroic=openBook(2,{memory:w.storage,heroic:true});
 assert.ok(heroic.visit('scene',id));
 const save=await w.open(w.point().save);
 assert.ok(save.ctx.save(0));
 await w.open(w.url('map','rimeway'));
 const load=await w.open(w.point().load);
 assert.equal(load.ctx.load(0),true);
 assert.equal(load.next,w.url('scene',id,{heroic:1,back:'map',arrived:1}));
});
for(const [id,act,request] of [['quarry',4,'kiln'],['rampart',5,'mooring']]){
 test('V3 · Act '+act+' shops and Jeweller keep the selected panel, deployed request and manual save',async t=>{
  const w=ward(t);
  const map=await w.open(lanternRoute(2,'map',id));
  const html=wardAtlas(volume(map.ctx));
  for(const key of ['village','jobs','diary','save','load'])assert.ok(html.includes('data-page-link="'+key+'"'),key);
  const town=await map.go('village');
  assert.equal(town.ctx.act,act);
  const battle=await town.go('scene',request),field=await battle.go('finished');
  const held=w.checkpoint(field.ctx);
  assert.equal(w.point().href,w.url('battle',request));
  const village=await field.go('village');
  assert.equal(village.ctx.returnTo,'battle');
  village.ctx.setPanel('shop');
  const stock=offers(village.ctx.profile,act),item=stock.goods.find(g=>g.local&&g.owned<g.limit&&g.price<=stock.silver);
  const purchase=buy(village.ctx.profile,item.id,act);
  assert.ok(purchase.ok);
  assert.ok(village.ctx.update(purchase.next));
  const jobs=await village.go('jobs'),kit=fittingFor(jobs.ctx);
  const gems=await w.open(kit.link('gems'));
  gems.ctx.onClose();
  const fitted=await w.open(gems.next);
  assert.equal(fitted.page,'jobs');
  const home=await w.open(fitted.ctx.returnHref);
  assert.equal(home.page,'village');
  assert.equal(home.ctx.panel,'shop');
  assert.equal(home.ctx.profile.silver,stock.silver-item.price);
  const resumed=await home.go('back');
  assert.equal(resumed.id,request);
  assert.equal(resumed.page,'battle');
  assert.deepEqual(restore(resumed.ctx.book.current.battles[request],wardRules(survey(request))).units,held.units);
  const save=await resumed.go('save');
  assert.ok(ledgerMarkup(save.ctx).includes('Acts IV &amp; V · Version 3 · Shares saves with V2'));
  assert.ok(save.ctx.save(0));
  const load=await w.open(w.point().load);
  assert.ok(ledgerMarkup(load.ctx).includes('Acts IV &amp; V · Version 3 · Shares saves with V2'));
  assert.ok(ledgerMarkup(load.ctx).includes('In battle'));
  assert.ok(load.ctx.load(0));
  const reloaded=await w.open(load.next);
  assert.deepEqual([reloaded.page,reloaded.id],['battle',request]);
  assert.equal(reloaded.ctx.profile.goods[item.id],purchase.next.goods[item.id]);
 });
}
