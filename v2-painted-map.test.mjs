import {test} from 'node:test';
import assert from 'node:assert/strict';
import {chapters} from './dist/shrine/chronicle.mjs';
import {winterStory,winterContracts} from './dist/shrine/winter-index.mjs';
import {mapRoad} from './dist/v2/map/road.mjs';
import {travel} from './dist/v2/acts/profile.mjs';

const river=chapters.map(c=>c.id);
const full=[...river,...winterStory];
const ids=list=>list.map(c=>c.id);
function memory(victories=[],pending=[],last){
 const data={victories:JSON.stringify(victories),last};
 for(const id of pending)data['orders.'+id]=JSON.stringify([['end',null]]);
 return {
  getItem(key){
   assert.ok(key.startsWith('fallow.v2.'),'V2 map read '+key);
   return data[key.slice('fallow.v2.'.length)]??null;
  },
  setItem(){assert.fail('Opening a map cannot change a campaign')}
 };
}
const query=(id,from)=>'?battle='+id+(from?'&from='+from:'');

test('The painted roads reveal one visible destination per story victory, with a fresh plate beyond the Bell',()=>{
 for(let i=0;i<full.length;i++){
  const id=full[i],list=i<river.length?river:winterStory,n=list.indexOf(id);
  const saved=memory(full.slice(0,i));
  const road=mapRoad(query(id,full[i-1]),saved);
  const {initial}=road;
  assert.equal(initial.id,id);
  assert.equal(mapRoad('',saved).initial.id,id);
  assert.deepEqual(ids(initial.road),list.slice(0,n+1));
  assert.equal(initial.progress,n);
  assert.equal(initial.primary.url,'/v2/scene/?battle='+id+'&when=in');
  assert.equal(road.reveal,n?id:'');
  assert.equal(road.departed,n?list[n-1]:'');
  assert.equal(road.crossing,id==='scales');
  assert.equal(initial.cycle(1),list[0]);
  assert.equal(road.select(list[0]).cycle(-1),id);
  assert.equal(road.address(id),'/v2/map/?battle='+id);
 }
 const end=mapRoad('',memory(full));
 assert.equal(end.initial.id,'thresh');
 assert.equal(end.initial.primary.label,'Replay');
 assert.ok(end.won('thresh'));
 assert.equal(end.select('bell').progress,7);
 assert.equal(end.select('scales').progress,8);
});

test('An isolated practice result never lights intervening chapters or fabricates a reveal',()=>{
 const road=mapRoad('?battle=kiln&from=archive',memory(['archive','gate']));
 assert.equal(road.initial.id,'glassfen');
 assert.deepEqual(ids(road.initial.road),['glassfen']);
 assert.equal(road.reveal,'');
 const winter=mapRoad('?battle=rope',memory(['scales','letter'])).initial;
 assert.deepEqual(ids(winter.road),['scales']);
 assert.equal(winter.locked,true);
 assert.match(winter.caption,/Drowned Bell/);
 assert.equal(winter.primary.url,'/v2/map/?battle=glassfen');
 assert.deepEqual(winter.lit,[]);
 assert.equal(mapRoad('?battle=glassfen&from=kiln',memory(['kiln'])).reveal,'');
 assert.equal(mapRoad('?battle=ford&from=glassfen',memory()).reveal,'');
 assert.equal(mapRoad('?battle=ford&from=glassfen',memory(['glassfen','ford'])).reveal,'');
});

test('Standalone V2 turns resume through the fog, including an encounter before its first saved order',()=>{
 const saved=memory(['glassfen'],['bell','rope'],'rope');
 const road=mapRoad('',saved);
 assert.deepEqual(ids(road.initial.road),['scales','rope']);
 assert.equal(road.initial.id,'rope');
 assert.equal(road.initial.busy,true);
 assert.equal(road.initial.primary.url,'/v2/acts/battle.html?battle=rope');
 assert.equal(road.initial.locked,false);
 assert.equal(road.select('scales').locked,true);
 assert.deepEqual(ids(road.select('bell').road),['glassfen','ford','bell']);
 assert.equal(road.select('bell').primary.label,'Resume');
 assert.equal(road.select('bell').otherId,'rope');
 for(const id of [...full,...winterContracts]){
  const back=mapRoad(query(id)+'&back=battle',memory());
  const field=travel(id,'map').battle;
  assert.equal(back.initial.id,id);
  assert.equal(back.initial.primary.url,field);
  assert.equal(back.back,field);
  const moved=mapRoad(new URL(back.address('glassfen'),'https://game.test').search,memory());
  assert.equal(moved.back,field);
  assert.equal(moved.initial.id,'glassfen');
 }
});

test('Contracts return to Loafbridge and leave the painted story road unchanged',()=>{
 for(const id of winterContracts){
  const selected=mapRoad('?battle='+id,memory(full)).initial;
  assert.equal(selected.selected,'town');
  assert.equal(selected.town.name,'Loafbridge');
  assert.deepEqual(ids(selected.road),winterStory);
  assert.equal(selected.primary.url,'/v2/scene/?battle='+id+'&when=in');
  const pending=mapRoad('',memory([],[id],id)).initial;
  assert.equal(pending.id,id);
  assert.equal(pending.primary.label,'Resume');
  assert.deepEqual(ids(pending.road),['scales']);
  assert.equal(mapRoad('?from='+id,memory(['bell',id])).initial.id,'scales');
 }
});

test('Only recognized routes survive damaged or unavailable storage',()=>{
 const blocked={getItem(){throw Error('storage unavailable')}};
 for(const suffix of ['','?battle=__proto__&back=battle','?battle=<button>&from=glassfen','?battle=constructor']){
  const road=mapRoad(suffix,blocked);
  assert.equal(road.initial.id,'glassfen');
  assert.equal(road.back,'/v2/menu/');
 }
 const broken={getItem:key=>key.endsWith('orders.bell')?'[null]':key.endsWith('.last')?'bell':'malformed'};
 assert.equal(mapRoad('',broken).initial.id,'glassfen');
});
