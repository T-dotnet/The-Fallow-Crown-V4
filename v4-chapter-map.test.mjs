import test from 'node:test';
import assert from 'node:assert/strict';
import {mapRoad} from './dist/v2/map/road.mjs';
import {travel,battleIds} from './dist/v2/acts/profile.mjs';

function session(t){
 const values=new Map(),dataset={edition:'v3',campaign:'true',illumination:'v4'};
 const env={document:{documentElement:{dataset}},location:new URL('https://crown.invalid/v4/acts/'),
  localStorage:{getItem:key=>values.get(key)??null,setItem:assert.fail,removeItem:assert.fail}};
 function install(entries){
  for(const [key,value] of Object.entries(entries)){
   const prior=Object.getOwnPropertyDescriptor(globalThis,key);
   Object.defineProperty(globalThis,key,{value,configurable:true});
   t.after(()=>prior?Object.defineProperty(globalThis,key,prior):delete globalThis[key]);
  }
 }
 install(env);
 return {values,dataset,install};
}

test('V4 keeps the requested chapter on a hidden road without lifting fog or advancing the story',t=>{
 const {values,dataset}=session(t);
 for(const id of battleIds){
  location.href=new URL(travel(id,'atlas').map+'&back=chapters',location);
  const {initial,back,backTo}=mapRoad(location.search);
  const origin=initial.chapterId||initial.id;
  assert.equal(origin,id);
  assert.equal(back,'/v4/acts/#'+id);
  assert.equal(backTo(origin),back);
  assert.deepEqual(initial.road.map(c=>c.id),[initial.north?'scales':'glassfen']);
  assert.deepEqual(initial.cuts,[]);
  if(id!=='glassfen')assert.match(initial.caption,/play ahead from Chapters/i);
  if(initial.north)assert.equal(initial.primary.label,'Act I map');
  location.href=new URL(travel(origin,'map').jobs,location);
  location.href=new URL(travel().back,location);
  assert.equal(mapRoad(location.search).back,back);
 }
 const query='?battle=ford&back=chapters';
 const road=mapRoad(query);
 assert.match(road.initial.caption,/Alder Ford/);
 assert.equal(road.select('glassfen').chapterId,undefined);
 assert.equal(mapRoad('?battle=ford&back=battle').back,'/v4/acts/battle.html?battle=ford');
 assert.equal(mapRoad('?battle=ford').back,'/v4/menu/');
 assert.equal(mapRoad('?battle=<x>&back=chapters').back,'/v4/acts/#glassfen');
 delete dataset.illumination;
 assert.equal(mapRoad(query).back,'/v3/acts/#glassfen');
 dataset.illumination='v4';
 values.set('fallow.v2.victories','["glassfen"]');
 assert.equal(mapRoad(query).initial.id,'ford');
 assert.equal(mapRoad(query).initial.chapterId,undefined);
 assert.doesNotMatch(mapRoad(query).initial.caption,/hidden/);
});

test('V4 distinguishes playing ahead from a normal launch, resume and replay in both chapter actions',async t=>{
 const {values,install}=session(t);
 const nodes=new Map(),callbacks={};
 const node=()=>({dataset:{},style:{},children:[],classList:{toggle(){},remove(){}},attrs:{},
  setAttribute(k,v){this.attrs[k]=v},removeAttribute(k){delete this.attrs[k]},
  replaceChildren(...rows){this.children=rows},addEventListener(){},contains(){return false},close(){},
  querySelector(){return this.label??=node()},before(n){this.note=n},closest(){return null}});
 const get=key=>{if(!nodes.has(key))nodes.set(key,node());return nodes.get(key)};
 const play=node(),story=node(),actions=get('.actions');
 play.closest=()=>actions;
 Object.assign(document,{querySelector:get,querySelectorAll:q=>q==='.enter'?[play,story]:[],createElement:node});
 install({Image:class{dataset={};style={}},addEventListener:(key,fn)=>callbacks[key]=fn});
 await import('./dist/v2/acts/atlas.mjs?chapter-map');
 function check(id,label,ahead=false){
  location.hash='#'+id;callbacks.hashchange();
  for(const [button,note] of [[play,actions.note],[story,story.note]]){
   assert.equal(button.label.textContent,label);
   assert.equal(note.hidden,!ahead);
   assert.equal(button.attrs['aria-describedby'],ahead?note.id:undefined);
   assert.match(note.textContent,/first order.*Continue/);
   assert.equal(new URL(button.href,location).searchParams.get('battle'),id);
  }
  const road=mapRoad(new URL(get('#map').href,location).search);
  assert.equal(road.back,'/v4/acts/#'+id);
 }
 check('glassfen','Enter battle');
 check('ford','Play ahead',true);
 check('scales','Play ahead',true);
 check('saltroad','Play ahead',true);
 values.set('fallow.v2.victories','["glassfen","bell"]');
 check('ford','Enter battle');
 check('bell','Replay battle');
 check('scales','Enter battle');
 check('saltroad','Play ahead',true);
 values.set('fallow.v2.orders.rope','[["guard",null]]');
 check('rope','Resume');
 values.set('fallow.v2.orders.rope','[["move","B6"],["undo",null]]');
 check('rope','Enter battle');
 // The dungeon follows Act V. Each floor opens alone at any time, and the
 // full run joins it once the story is done.
 const visit=id=>{location.hash='#'+id;callbacks.hashchange()};
 // Every contract is listed too. The Broken Kiln keeps apart from Kiln Steps.
 for(const [id,title,link] of [['courier','The Last Delivery',/screen=opening&battle=courier/],
  ['broken-kiln','The Broken Kiln',/screen=scene&battle=kiln/],['mooring','The Last Ferry',/screen=scene&battle=mooring/]]){
  visit(id);assert.equal(get('#title').textContent,title);assert.match(play.href,link);
  assert.equal(play.label.textContent,'Enter battle');assert.equal(actions.note.hidden,true);
 }
 values.set('fallow.lantern.2',JSON.stringify({version:1,edition:'2',profile:{cleared:['kiln']},battles:{}}));
 visit('broken-kiln');assert.equal(play.label.textContent,'Replay battle');
 visit('kiln');assert.equal(get('#title').textContent,'The Kiln Steps');assert.equal(play.label.textContent,'Play ahead');
 values.delete('fallow.lantern.2');
 visit('floor-5');
 assert.equal(get('#title').textContent,'Othrak, the Tomb Warden');
 assert.equal(get('#number').textContent,'Floor 5 · Boss');
 assert.equal(get('.entries').children.length,15);
 assert.equal(play.label.textContent,'Enter floor');assert.equal(play.href,'/v4/dungeon/?floor=5');
 assert.doesNotMatch(get('#objective').textContent,/Locked/);assert.ok(get('#read').hidden);
 values.set('fallow.trials','{"completed":true,"floors":[5]}');
 visit('floor-5');
 assert.ok(!get('#read').hidden);assert.ok(get('#map').hidden&&get('.company').hidden);
 assert.equal(play.label.textContent,'Replay floor');assert.equal(play.href,'/v4/dungeon/?floor=5');
 assert.match(get('#read').innerHTML,/Full run$/);
 visit('floor-6');assert.equal(play.label.textContent,'Enter floor');
 values.delete('fallow.trials');visit('floor-6');assert.ok(get('#read').hidden);
 check('ford','Enter battle');assert.ok(!get('#read').hidden);
 assert.ok(!get('#map').hidden&&!get('.company').hidden);assert.match(get('#read').innerHTML,/Story$/);
});

test('V4 plays a contract opening from Chapters while the older editions keep it locked',async t=>{
 const {dataset}=session(t);
 const {openCampaign}=await import('./dist/varda/save.mjs'),{markup}=await import('./dist/varda/book.mjs');
 const page=(back='')=>markup(openCampaign('?v=2&screen=opening&battle=toll'+(back&&'&back='+back)));
 for(const back of ['','chapters'])assert.doesNotMatch(page(back),/vb-missing/);
 assert.match(page('chapters'),/acts\/#toll/);
 assert.match(page('diary'),/vb-missing/);
 delete dataset.illumination;
 assert.match(page(),/vb-missing/);
});
