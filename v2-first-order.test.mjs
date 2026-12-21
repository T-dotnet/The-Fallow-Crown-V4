import test from 'node:test';
import assert from 'node:assert/strict';
import * as fen from './dist/v2/glassfen/rules.mjs';
import {initiative} from './dist/v2/acts/initiative.mjs';
import {campaignBoard,campaignIds} from './dist/v2/acts/boards.mjs';
import {bossRules} from './dist/v2/acts/bosses.mjs';
import {roadRules} from './dist/v2/acts/roads.mjs';
import {inProgress,prefix,travel} from './dist/v2/acts/profile.mjs';
import {journal} from './dist/v2/acts/progress.mjs';
import {mapRoad} from './dist/v2/map/road.mjs';
import {describe,replaceCampaign,snapshot} from './dist/v2/menu/records.mjs';
import {sceneRoute} from './dist/v2/scene/route.mjs';
import {openBook} from './dist/lantern/book.mjs';
import {campaignBookmarks} from './dist/varda/bookmark.mjs';

function memory(t){
 const entries=new Map();
 const store={getItem:key=>entries.get(key)??null,setItem:(key,v)=>entries.set(key,v),removeItem:key=>entries.delete(key)};
 const original=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
 Object.defineProperty(globalThis,'localStorage',{value:store,configurable:true});
 t.after(()=>original?Object.defineProperty(globalThis,'localStorage',original):delete globalThis.localStorage);
 return store;
}

for(const id of ['glassfen',...campaignIds]){
 test('V2 '+id+' · a fully undone move keeps the deployment and takes the opening on campaign routes',t=>{
  const store=memory(t),board=id==='glassfen'?null:campaignBoard(id);
  const rules=initiative(!board?fen:board.boss?bossRules(board):roadRules(board));
  const open=()=>journal(id,rules,store,{company:true});
  const log=open(),start=log.restore();
  const tile=rules.targets(start,'move')[0],move=rules.apply(start,'move',tile);
  assert.ok(move.ok);
  assert.ok(log.record('move',tile,move.state,move.events));
  const town=()=>travel(id,'map'),query='?battle='+id;
  assert.equal(mapRoad(query,store).initial.primary.label,'Resume');
  assert.equal(town().launch,town().battle);
  assert.deepEqual(open().restore(),move.state);
  const undo=rules.apply(move.state,'undo');
  assert.ok(undo.ok);
  assert.deepEqual(undo.state,start);
  assert.ok(log.record('undo',null,undo.state,undo.events));
  const copy=snapshot(store),route=town(),road=mapRoad(query,store);
  assert.equal(route.deployed,true);
  assert.equal(route.pending,false);
  assert.equal(road.initial.id,id);
  assert.equal(road.initial.locked,false);
  assert.equal(road.initial.primary.url,'/v2/scene/?battle='+id+'&when=in');
  assert.equal(route.launch,road.initial.primary.url);
  assert.equal(sceneRoute(route.launch.split('?')[1]).destination,route.battle);
  assert.equal(mapRoad(query+'&back=battle',store).initial.primary.url,route.battle);
  assert.equal(describe(copy).href,route.battle,'explicit Continue');
  assert.deepEqual(snapshot(store),copy);
  const guard=rules.apply(undo.state,'guard');
  assert.ok(guard.ok);
  assert.ok(log.record('guard',null,guard.state,guard.events));
  assert.equal(rules.apply(guard.state,'undo').ok,false);
  assert.equal(town().pending,true);
  assert.equal(mapRoad(query,store).initial.primary.url,route.battle);
  assert.ok(replaceCampaign(copy,store));
  assert.deepEqual(snapshot(store),copy);
  assert.deepEqual(open().restore(),start);
 });
}

test('Only a saved early order takes Continue back from a newer late campaign',t=>{
 let now=100;
 t.mock.method(Date,'now',()=>++now);
 const store=memory(t),rules=initiative(fen),log=journal('glassfen',rules,store,{company:true});
 const start=log.restore(),book=openBook(2,{memory:store});
 assert.ok(book.visit('prelude','quarry'));
 const latest=()=>campaignBookmarks(2,0,store).latest;
 assert.equal(latest().chapter,'quarry');
 const move=rules.apply(start,'move','F6');
 assert.ok(move.ok);
 const write=store.setItem;
 store.setItem=()=>{throw Error('Storage full')};
 assert.equal(log.record('move','F6',move.state,move.events),false);
 store.setItem=write;
 assert.equal(latest().chapter,'quarry');
 assert.ok(log.record('move','F6',move.state,move.events));
 assert.equal(latest(),null);
 assert.equal(describe(snapshot(store)).dest.id,'glassfen');
});

test('V2 · legacy selections survive the Ford opening after Glassfen',t=>{
 const store=memory(t);
 store.setItem(prefix+'victories','["glassfen"]');
 store.setItem(prefix+'orders.ford','[["select","sela"]]');
 const road=mapRoad('?battle=ford&from=glassfen',store);
 assert.equal(road.reveal,'ford');
 assert.equal(road.initial.primary.url,'/v2/scene/?battle=ford&when=in');
 const r=initiative(roadRules(campaignBoard('ford')));
 assert.equal(journal('ford',r,store,{company:true}).restore().active,'sela');
 assert.equal(store.getItem(prefix+'orders.ford'),'[["select","sela"]]');
});

test('V2 · only picks and cancelled steps are preparation',()=>{
 const step=['jump','C6'],undo=['undo',null],pick=['select','mara'];
 assert.equal(inProgress([step]),true);
 assert.equal(inProgress([pick,step,undo,pick]),false);
 for(const id of ['guard','end','ring','lunge','beacon','salt','hour','lantern']){
  assert.equal(inProgress([[id,null],step,undo]),true,id);
 }
 assert.equal(inProgress([['move','E2'],step,undo]),true);
});
