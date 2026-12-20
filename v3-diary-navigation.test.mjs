import test from 'node:test';
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {chronicles} from './dist/shrine/diary-render.mjs';
import {chronicleReturn} from './dist/v3/routes.mjs';
import {openCampaign} from './dist/varda/save.mjs';
import {markup} from './dist/varda/book.mjs';
import {ledgerMarkup} from './dist/lantern/ledger.mjs';

const url=href=>new URL(href.replaceAll('&amp;','&'),'https://game.test');
const reader=(act,full)=>'/v3/diary/'+(full?'?edition=complete':'')+'#act-'+act;
const field=(act,full)=>url(chronicles(act-1,full).match(/class="di-field" href="([^"]+)"/)[1]);
const links=html=>[...html.matchAll(/<a [^>]*href="([^"]+)"/g)].map(m=>url(m[1]));
const local=u=>u.pathname+u.search+u.hash;
function setup(t){
 const writes=[];
 const env={document:{documentElement:{dataset:{campaign:'true'}}},location:null,history:null,addEventListener(){},
  localStorage:{getItem:()=>null,setItem:(key,value)=>writes.push([key,value])},mounted:null};
 for(const [key,value] of Object.entries(env)){
  const previous=Object.getOwnPropertyDescriptor(globalThis,key);
  Object.defineProperty(globalThis,key,{value,writable:true,configurable:true});
  t.after(()=>previous?Object.defineProperty(globalThis,key,previous):delete globalThis[key]);
 }
 t.after(()=>assert.deepEqual(writes,[],'Viewing the field diary and replaying films must not write campaign progress'));
}

test('Chronicles only exposes campaign links in V3 and rejects mismatched return routes',t=>{
 setup(t);
 for(let i=0;i<2;i++)assert.match(chronicles(i),/data-d="act-films"/);
 for(const params of ['v=2&chronicle=4','v=3&chronicle=3','v=3&chronicle=6','v=3&chronicle=__proto__','v=3&chronicle=https://other.test'])
  assert.equal(chronicleReturn('lantern',new URLSearchParams(params)),null);
 document.documentElement.dataset.campaign='false';
 for(let i=0;i<5;i++)assert.doesNotMatch(chronicles(i),/di-field/);
 assert.equal(chronicleReturn('lantern',new URLSearchParams('v=3&chronicle=5')),null);
});

test('Act III diary keeps Chronicles through a film replay and district changes, but only on the diary path',t=>{
 setup(t);
 const open=href=>openCampaign(href.search,localStorage);
 for(const full of [false,true]){
  const ctx=open(field(3,full));
  assert.equal(ctx.id,'feast');
  const html=markup(ctx),back=reader(3,full);
  assert.ok(html.includes('class="vb-back" href="'+back+'" aria-label="Adventure Diary · Chronicles">'));
  const films=links(html).filter(u=>u.searchParams.get('back')==='diary'&&u.searchParams.get('screen')==='opening');
  assert.equal(films.length,1);
  const replay=open(films[0]);
  assert.equal(replay.chronicle.href,back);
  for(const link of links(markup(replay))){
   const next=open(link);
   assert.equal(next.screen,'diary');
   assert.equal(next.chronicle.href,back);
  }
  const second=url(ctx.link('diary','lastkey'));
  assert.ok(links(html).map(local).includes(local(second)));
  assert.equal(open(second).chronicle.href,back);
  assert.equal(open(second).id,'lastkey');
  for(const page of ['atlas','jobs','town','battle','save','load'])
   assert.equal(url(ctx.link(page)).searchParams.has('chronicle'),false,page);
 }
});

test('Acts IV and V replays return to the selected leaf, then to the referring act of the same diary',async t=>{
 setup(t);
 // Keep the actual router, book and fields. Substitute the graphical mount points.
 const modules={loading:'makeLoading',ledger:'mountLedger',cutscene:'playScene',prelude:'playPrelude',epilogue:'epilogue'};
 const hook=registerHooks({resolve(spec,ctx,next){
  const name=modules[spec.slice(2,-4)];
  if(!ctx.parentURL?.includes('/lantern/main.mjs?')||!name)return next(spec,ctx);
  const code='export function '+name+'(root,options){globalThis.mounted=options||root}';
  return {url:'data:text/javascript,'+encodeURIComponent(code),shortCircuit:true};
 }});
 t.after(()=>hook.deregister());
 let visit=0;
 async function open(path){
  let destination;
  const location=url(path),history={state:null,replaceState(_,title,href){location.href=href}};
  location.assign=location.replace=href=>destination=href;
  Object.assign(document,{body:{dataset:{}},head:{append:node=>node.onload()},createElement:()=>({}),
   getElementById:()=>({setAttribute(){},removeAttribute(){}})});
  Object.assign(globalThis,{location,history,mounted:null});
  await import('./dist/lantern/main.mjs?diary='+ ++visit);
  const ctx=globalThis.mounted;
  return {ctx,go(...args){ctx.go(...args);assert.ok(destination,args[0]);return destination}};
 }
 for(const full of [false,true])for(const [act,id,leaf] of [[4,'quarry','rimeway'],[5,'rampart','daybreak']]){
  const start=field(act,full).href;
  for(const kind of ['scene','prelude','ending',...(act===5?['epilogue']:[])]){
   const first=await open(start);
   assert.equal(first.ctx.id,id);
   assert.match(ledgerMarkup(first.ctx),/data-do="back"/);
   const film=await open(first.go(kind,kind==='prelude'?id:leaf,{returnLeaf:leaf}));
   assert.equal(film.ctx.replay,true);
   assert.equal(film.ctx.returnTo,'diary');
   const returned=await open(film.go('finished'));
   assert.equal(returned.ctx.screen,'diary');
   assert.equal(returned.ctx.id,leaf);
   assert.equal(returned.go('back'),reader(act,full));
  }
 }
});
