import test from 'node:test';
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {chapters,contracts} from './dist/lantern/story.mjs';
import {route,markup} from './dist/lantern/atlas.mjs';
import {keyFor} from './dist/lantern/progress.mjs';
import {formation} from './dist/lantern/book.mjs';
import {lanternBookmark} from './dist/lantern/bookmark.mjs';
import {shouldApproach} from './dist/lantern/approach.mjs';
import {survey} from './dist/lantern/survey.mjs';
import {rules} from './dist/lantern/combat.mjs';

// Keep the real page router, slot data, launch callbacks and URL parsing.
// Substitute only page mounts so we can follow links without a GPU or DOM.
const mounts={loading:'makeLoading',battle:'playBattle',prelude:'playPrelude',cutscene:'playScene',
 epilogue:'epilogue',atlas:'mountAtlas',village:'mountVillage',jobs:'mountJobs',ledger:'mountLedger',
 gems:'mountGems',reliquary:'mountTreasury'};
let visit=0;
function campaign(t,v,third=false){
 const store=new Map(),storage={getItem:k=>store.get(k)??null,setItem:(k,value)=>store.set(k,value)};
 const env={document:null,location:null,history:null,localStorage:storage,addEventListener(){},mounted:null};
 for(const [key,value] of Object.entries(env)){
  const prev=Object.getOwnPropertyDescriptor(globalThis,key);
  Object.defineProperty(globalThis,key,{value,writable:true,configurable:true});
  t.after(()=>prev?Object.defineProperty(globalThis,key,prev):delete globalThis[key]);
 }
 const hook=registerHooks({resolve(spec,ctx,next){
  const name=spec==='../v3/heroic/film.mjs'?'playScene':mounts[spec.slice(2,-4)];
  if(!ctx.parentURL?.includes('/lantern/main.mjs?')||!name)return next(spec,ctx);
  const source='export function '+name+'(root,options){globalThis.mounted=options||root}';
  return {url:'data:text/javascript,'+encodeURIComponent(source),shortCircuit:true};
 }});
 t.after(()=>hook.deregister());
 const url=(screen,id,extra={})=>(third?'/v3':'')+'/lantern/?'+new URLSearchParams({v,screen,battle:id,...extra});
 async function open(path){
  let destination='';
  const location=new URL(path,'https://game.test');
  location.assign=location.replace=href=>destination=href;
  const document={documentElement:{dataset:{campaign:String(third)}},body:{dataset:{}},head:{append:link=>link.onload()},createElement:()=>({}),
   getElementById:()=>({setAttribute(){},removeAttribute(){}})};
  const history={state:null,replaceState(_,title,href){location.href=href}};
  Object.assign(globalThis,{document,location,history,mounted:null});
  await import('./dist/lantern/main.mjs?handoff='+ ++visit);
  const ctx=globalThis.mounted,{page,chapter:id}=document.body.dataset;
  return {ctx,page,id,get next(){return destination},get html(){return markup(route(ctx))},
   go(to,which=id){ctx.go(to,which);assert.ok(destination,to);return open(destination)}};
 }
 // Supply the outcome here. Combat tests separately play each encounter
 // to completion. The first and final save use real formation checkpoints.
 function checkpoint(ctx,outcome='empty'){
  const {book,id}=ctx,start=formation(book.profile,id,v),s=rules(survey(id,document.documentElement.dataset.heroic==='true')).start(start);
  assert.ok(book.checkpoint(id,start,[],s),'Deployment for '+id+(s.heroic?' · Heroic':' · Standard'));
  if(outcome!=='empty')assert.ok(book.checkpoint(id,start,[['guard',null]],{...s,result:outcome==='held'?null:outcome}));
 }
 async function result(id,outcome='win'){
  const p=await open(url('battle',id,{arrived:'1'}));
  checkpoint(p.ctx,outcome);
  return p;
 }
 return {open,url,result,checkpoint,reset:()=>store.clear(),
  point:()=>lanternBookmark(v,storage).href,book:()=>JSON.parse(storage.getItem(keyFor(v)))};
}

for(const v of [1,2]){
 test('V'+v+' · all nine new encounters play their opening before the first order',async t=>{
  const a=campaign(t,v);
  for(const {id,contract,next} of [...chapters,...contracts]){
   a.reset();
   let p=await a.open(a.url(contract?'village':'map',id));
   p=await p.go(contract?'scene':'battle',id);
   if(['quarry','rampart'].includes(id)){
    assert.equal(p.page,'prelude');p=await p.go('finished');
   }
   assert.equal(p.page,'scene',id);
   assert.equal(p.ctx.replay,false);
   p=await p.go('finished');
   assert.equal(p.page,'battle');assert.equal(p.id,id);
   assert.ok(shouldApproach({held:p.ctx.book.current.battles[id]}));
   a.checkpoint(p.ctx,'win');
   p=await p.go('ending');assert.equal(p.page,'ending');assert.equal(p.ctx.replay,false);
   p=await p.go('finished');
   if(id==='daybreak'){assert.equal(p.page,'epilogue');p=await p.go('finished')}
   assert.equal(p.page,contract?'village':'map');
   if(!contract)assert.equal(p.id,next||id);
   assert.equal(a.book().ending,'');
  }
 });

 test('V'+v+' · battle and request detours return straight to the deployed field',async t=>{
  const a=campaign(t,v);
  for(const id of ['quarry','kiln','rampart','mooring'])for(const state of ['empty','held']){
   a.reset();
   const battle=await a.result(id,state),village=await battle.go('village');
   const jobs=await village.go('jobs'),home=await jobs.go('back'),p=await home.go('back');
   assert.equal(p.page,'battle');assert.equal(p.id,id);
   assert.equal(shouldApproach({held:p.ctx.book.current.battles[id]}),false);
   const visit=await a.open(a.url('village',id));
   const start=await visit.go(state==='empty'?'scene':'battle',id);
   assert.equal(start.page,state==='held'?'battle':['quarry','rampart'].includes(id)?'prelude':'scene');
  }
 });

 test('V'+v+' · a result detour keeps its ending through new pins, village, gear and saves',async t=>{
  const a=campaign(t,v);
  const won=await a.result('quarry'),map=await won.go('atlas');
  assert.match(map.html,/data-page-link="battle" aria-label="Play ending"/);
  assert.match(map.html,/data-page-link="back" aria-label="Play ending"/);
  map.ctx.selected('rimeway');
  const village=await map.go('village','rimeway'),jobs=await village.go('jobs');
  const gems=await a.open(jobs.ctx.preparation('gems'));
  gems.ctx.onClose();
  const fitted=await a.open(gems.next);
  assert.equal(fitted.page,'jobs');
  const inn=await a.open(fitted.ctx.returnHref);
  assert.equal(inn.page,'village');
  const save=await inn.go('save');
  assert.ok(save.ctx.save(0));
  assert.equal(save.ctx.slots()[0].ending,'quarry');
  assert.equal(a.point(),a.url('ending','quarry'));
  const town=await save.go('back'),atlas=await town.go('back'),ending=await atlas.go('back');
  assert.equal(atlas.page,'map');assert.equal(atlas.id,'rimeway');
  assert.equal(ending.page,'ending');assert.equal(ending.id,'quarry');
  const next=await ending.go('finished');
  assert.equal(next.page,'map');assert.equal(next.id,'rimeway');
  const load=await next.go('load');assert.ok(load.ctx.load(0));
  assert.equal(load.next,a.url('ending','quarry'));
 });

 test('V'+v+' · choosing another battle honours the outstanding film and the chosen pin',async t=>{
  const a=campaign(t,v);
  for(const [id,target] of [['quarry','rimeway'],['kiln','quarry'],['daybreak','seedvault'],['mooring','rampart']]){
   a.reset();
   const request=['kiln','mooring'].includes(id);
   const p=await a.result(id),view=await p.go(request?'village':'atlas');
   assert.equal(request?view.ctx.returnTo:view.ctx.back,'ending');
   const ending=await view.go(request?'scene':'battle',target);
   assert.equal(ending.page,'ending');assert.equal(ending.id,id);
   let next=await ending.go('finished');
   if(id==='daybreak'){assert.equal(next.page,'epilogue');next=await next.go('finished')}
   assert.equal(next.id,target);assert.equal(next.page,['quarry','rampart'].includes(target)?'prelude':'scene');
  }
 });

 test('V'+v+' · refreshing a victory or following a direct chapter link cannot clear the ending',async t=>{
  const a=campaign(t,v);
  await a.result('seedvault','held');await a.result('rampart');
  const refresh=await a.open(a.url('battle','rampart',{arrived:'1'}));
  assert.equal(refresh.next,a.url('ending','rampart'));
  const direct=await a.open(a.url('battle','seedvault'));
  const ending=await a.open(direct.next);
  assert.equal(ending.page,'ending');assert.equal(ending.id,'rampart');
  const held=await ending.go('finished');
  assert.equal(held.id,'seedvault');assert.equal(held.page,'battle');
  assert.deepEqual(a.book().battles.seedvault.orders,[['guard',null]]);
 });
}

test('The Heroic victory invitation preserves the ending and the separate Standard journal',async t=>{
 const a=campaign(t,2,true);
 for(const id of ['quarry','rimeway','stormlift','daybreak']){
  a.reset();
  const result=await a.result(id);
  let p=await result.go('challenge');
  assert.equal(p.page,'ending');
  assert.equal(p.ctx.ending,true);
  assert.equal(document.documentElement.dataset.heroic,undefined);
  p=await p.go('finished');
  if(id==='daybreak'){
   assert.equal(p.page,'epilogue');
   assert.equal(a.book().pendingCoda,true);
   p=await p.go('finished');
   assert.ok(!a.book().pendingCoda);
  }
  assert.equal(p.page,'scene');
  assert.equal(p.id,id);
  assert.equal(document.documentElement.dataset.heroic,'true');
  p=await p.go('finished');
  assert.equal(p.page,'battle');
  assert.equal(document.documentElement.dataset.heroic,'true');
  a.checkpoint(p.ctx,'win');
  assert.ok(a.book().profile.heroic.cleared.includes(id));
  assert.equal(a.book().heroic.ending,id);
  assert.equal(a.book().ending,'');
  p=await p.go('ending');
  assert.equal(p.page,'ending');
  assert.equal(document.documentElement.dataset.heroic,'true');
  p=await p.go('finished');
  assert.equal(p.page,'map');
  assert.equal(p.id,id);
  assert.equal(a.book().heroic.ending,'');
  assert.ok(!a.book().pendingCoda);
 }
});
test('Leaving during the Standard epilogue keeps it ahead of a Heroic link from the chapter shelf',async t=>{
 const a=campaign(t,2,true),id='daybreak';
 const result=await a.result(id);
 let p=await result.go('ending');
 p=await p.go('finished');
 assert.equal(p.page,'epilogue');
 await a.open(a.url('map',id));
 assert.equal(a.book().pendingCoda,true);
 const request=a.url('scene',id,{heroic:'1',back:'chapters'});
 const attempt=await a.open(request);
 assert.match(attempt.next,/screen=epilogue/);
 p=await a.open(attempt.next);
 assert.equal(p.page,'epilogue');
 p=await p.go('finished');
 assert.equal(p.page,'scene');
 assert.equal(p.ctx.returnTo,'chapters');
 assert.equal(document.documentElement.dataset.heroic,'true');
 assert.ok(!a.book().pendingCoda);
 assert.equal((await a.open(request)).next,'');
});
test('Watching an interrupted Daybreak epilogue from the map clears the pending film only once',async t=>{
 const a=campaign(t,2,true),id='daybreak';
 const victory=await a.result(id),ending=await victory.go('ending');
 assert.equal((await ending.go('finished')).page,'epilogue');
 const map=await a.open(a.url('map',id));
 const film=await map.go('epilogue');
 assert.equal(film.page,'epilogue');
 assert.ok(!film.ctx.replay);
 assert.ok(a.book().pendingCoda);
 const after=await film.go('finished');
 assert.equal(after.page,'map');
 assert.ok(!a.book().pendingCoda);
 const replay=await after.go('epilogue');
 assert.ok(replay.ctx.replay);
 assert.equal((await replay.go('finished')).page,'map');
 const jump=await a.open(a.url('scene',id,{heroic:'1',back:'chapters'}));
 assert.equal(jump.next,'');
 assert.equal(jump.page,'scene');
});
