import test from 'node:test';
import assert from 'node:assert/strict';
import {lanternBookmark,resumePoint} from './dist/lantern/bookmark.mjs';
import {campaignBookmarks,earlierActs} from './dist/varda/bookmark.mjs';
import {openBook} from './dist/lantern/book.mjs';
import {openCampaign} from './dist/varda/save.mjs';
import {createVault,freshBook} from './dist/shrine/vault.mjs';
import {keyFor} from './dist/lantern/progress.mjs';

function memory(t){
 let now=100;
 t.mock.method(Date,'now',()=>++now);
 const data=new Map();
 return {data,getItem:key=>data.get(key)??null,setItem:(key,value)=>data.set(key,String(value))};
}
function write(store,v,fields={}){
 const book={edition:v,version:1,profile:{cleared:[]},battles:{},active:'daybreak',updated:Date.now(),...fields};
 store.setItem(keyFor(v),JSON.stringify(book));
 return book;
}
for(const v of [1,2]){
 const base='/lantern/?v='+v+'&screen=';
 test('V'+v+' · slot-only and old film-only books never displace Continue',t=>{
  const store=memory(t);
  assert.equal(lanternBookmark(v,store),null);
  write(store,v,{filmOnly:true,active:'',profile:{reached:['quarry']}});
  assert.equal(lanternBookmark(v,store),null);
  assert.ok(openBook(v,{memory:store}).save(3,'quarry'));
  const before=new Map(store.data);
  const links=campaignBookmarks(v,0,store);
  assert.deepEqual(links.lantern,{load:base+'load&back=title'});
  assert.equal(links.latest,null);
  assert.equal(lanternBookmark(3-v,store),null);
  assert.deepEqual(store.data,before);
  assert.ok(openCampaign('?v='+v,store).copy('2'));
  const manual=campaignBookmarks(v,0,store);
  assert.equal(manual.varda.load,'/varda/?v='+v+'&screen=load&back=title');
  assert.equal(manual.varda.save,undefined);
  assert.equal(manual.latest,null);
 });
 test('V'+v+' · Continue follows the newest campaign, preserving all other saves',t=>{
  const store=memory(t),vault=createVault(store);
  const points=()=>campaignBookmarks(v,v===1?vault.get()?.updated:0,store);
  const city=openCampaign('?v='+v,store);
  assert.ok(city.save(city.profile));
  assert.equal(points().latest.href,'/varda/?v='+v);
  const book=openBook(v,{memory:store}),id='seedvault';
  assert.ok(book.checkpoint(id,book.profile,[['guard',null]],{id}));
  const active=points().latest;
  assert.equal(active.href,base+'battle&battle='+id);
  assert.equal(active.save,base+'save&battle='+id+'&back=title');
  assert.equal(active.load,base+'load&battle='+id+'&back=title');
  assert.equal(active.title,'Act V · The Seed Vault');
  const held=store.getItem(keyFor(v));
  assert.ok(city.save(city.profile));
  assert.equal(points().latest.href,'/varda/?v='+v);
  assert.ok(book.save(0,id));
  assert.equal(points().latest.href,'/varda/?v='+v,'a manual copy is not an autosave');
  if(v===1)vault.put({...freshBook(),where:'prologue'});else earlierActs(store);
  assert.equal(points().latest,null);
  assert.equal(points().lantern.load,active.load);
  assert.equal(store.getItem(keyFor(v)),held);
  assert.ok(book.load(0));
  assert.equal(points().latest.href,active.href);
 });
 test('V'+v+' · earlier play takes priority even when Act III has never been saved',t=>{
  const store=memory(t);
  write(store,v,{active:'rampart',screen:'village'});
  if(v===2)earlierActs(store);
  const time=v===1?Date.now():0;
  assert.equal(campaignBookmarks(v,time,store).latest,null);
  write(store,v,{active:'quarry',screen:'scene',filmOnly:true});
  assert.equal(campaignBookmarks(v,time,store).latest.href,base+'scene&battle=quarry&arrived=1');
 });
 test('V'+v+' · manual loads keep the village or fitting room and the held deployment',t=>{
  const store=memory(t),book=openBook(v,{memory:store}),id='seedvault';
  assert.ok(book.checkpoint(id,book.profile,[['guard',null]],{id}));
  const saved=structuredClone(book.current.battles[id]);
  for(const [i,page] of ['village','jobs','relics','gems'].entries()){
   assert.ok(book.visit(page,id));assert.ok(book.save(i,id));
   assert.ok(book.visit('map','quarry'));assert.ok(book.load(i));
   assert.equal(lanternBookmark(v,store).href,base+page+'&battle='+id);
   assert.deepEqual(book.current.battles[id],saved);
  }
 });
 test('V'+v+' · a damaged or mismatched late book supplies no title route',t=>{
  const store=memory(t);
  for(const fields of [{version:0},{profile:null},{edition:3-v},{battles:[]},{battles:{quarry:{orders:[]}}},
   {battles:{quarry:{formation:{},orders:[null]}}},{battles:{quarry:{formation:{},orders:Array(513).fill(['guard',null])}}},
   {updated:0},{updated:Number.MAX_SAFE_INTEGER},{updated:'today'},{active:'quarry&replay=1'},{active:'constructor'}]){
   write(store,v,fields);
   assert.equal(lanternBookmark(v,store),null);
  }
  store.setItem(keyFor(v),'{');
  assert.equal(lanternBookmark(v,store),null);
  assert.equal(lanternBookmark(v,{getItem(){throw Error('Storage disabled')}}),null);
 });
}

test('Shared return locations preserve endings, films, deployed fights, preparation and requests',()=>{
 const resume=(active,screen,extra={})=>resumePoint({active,screen,battles:{},...extra});
 const won={profile:{cleared:['daybreak']}};
 assert.deepEqual(resume('daybreak','epilogue',{...won,ending:'daybreak'}),{screen:'ending',id:'daybreak'});
 assert.deepEqual(resume('daybreak','epilogue',won),{screen:'epilogue',id:'daybreak'});
 for(const page of ['ending','epilogue','prelude','load','constructor']){
  assert.deepEqual(resume('daybreak',page,{ending:'daybreak'}),{screen:'map',id:'daybreak'});
 }
 for(const id of ['quarry','rampart']){
  for(const screen of ['prelude','scene','village','jobs','relics','gems']){
   assert.deepEqual(resume(id,screen),{screen,id});
  }
 }
 for(const id of ['quarry','rimeway','kiln','mooring']){
  const battles={[id]:{orders:[['guard',null]]}};
  assert.deepEqual(resume(id,'scene',{battles}),{screen:'scene',id});
  for(const screen of ['jobs','village','gems','relics'])assert.deepEqual(resume(id,screen,{battles}),{screen,id});
  assert.deepEqual(resume(id,'map',{battles}),{screen:'battle',id});
  for(const orders of [[],[['move','D4'],['undo',null]]]){
   assert.deepEqual(resume(id,'battle',{battles:{[id]:{orders}}}),{screen:['kiln','mooring'].includes(id)?'village':'map',id});
  }
 }
 assert.deepEqual(resume('','',{profile:{cleared:['quarry']}}),{screen:'map',id:'rimeway'});
});

for(const v of [1,2]){
 test('V'+v+' · a manual save on a different map pin still resumes the unplayed victory film',t=>{
  for(const id of ['quarry','rimeway','stormlift','firebird','kiln','rampart','seedvault','mooring','daybreak']){
   const values=new Map();
   const memory={getItem:k=>values.get(k)??null,setItem:(k,x)=>values.set(k,x)};
   const open=()=>openBook(v,{memory});
   const book=open();
   const other=id==='daybreak'?'rampart':'daybreak';
   assert.ok(book.checkpoint(id,book.profile,[],{id}));
   assert.ok(book.checkpoint(id,book.profile,[['guard',null]],{id,result:'win',units:[]}));
   assert.equal(book.current.ending,id);
   const wallet=book.profile.silver;
   assert.ok(book.visit('map',other));
   assert.ok(book.save(2,other));
   assert.ok(book.finish(id));
   const replay=open();
   assert.ok(replay.load(2));
   assert.deepEqual(resumePoint(replay.current),{screen:'ending',id});
   assert.equal(lanternBookmark(v,memory).href,'/lantern/?v='+v+'&screen=ending&battle='+id);
   assert.ok(replay.finish(id));
   assert.equal(replay.profile.silver,wallet);
   assert.equal(replay.current.ending,'');
   if(id==='daybreak')assert.equal(resumePoint(replay.current).screen,'epilogue');
  }
 });
}
