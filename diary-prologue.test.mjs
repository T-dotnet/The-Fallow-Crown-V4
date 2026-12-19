import test from 'node:test';
import assert from 'node:assert/strict';
import {films} from './dist/shrine/cinema-catalog.mjs';
import {createDiaryStore,unlockedPages,diaryKey} from './dist/shrine/diary-progress.mjs';
import {campaignPages,projectPages,selectPages,tally} from './dist/shrine/diary-pages.mjs';
import {contents,reader,rows} from './dist/shrine/diary-render.mjs';
import {diaryCounts,prologueReplay} from './dist/shrine/diary.mjs';
import * as notes from './dist/shrine/diary-notes.mjs';
import {clock,pathFor,title} from './dist/prologue/chronicle.mjs';
import {duration} from './dist/prologue/cues.mjs';

const pages=campaignPages(films);
const project=record=>projectPages(pages,record,notes);
const scenes=list=>selectPages(list,{section:'cutscenes'});
function storage(){
 const values=new Map();
 return {values,getItem:key=>values.get(key)??null,setItem:(key,value)=>values.set(key,value)};
}
const notebook=(memory,edition)=>createDiaryStore(memory,{edition,key:edition===1?diaryKey:'fallow.v2.diary'});

for(const edition of [1,2]){
 test('V'+edition+' the prologue stays sealed until watched or skipped, independently from Glassfen and the other edition',()=>{
  const memory=storage(),store=notebook(memory,edition);
  memory.setItem('fallow.prologue.seen.'+(3-edition),'1');
  memory.setItem('fallow.prologue.seen.'+edition,'0');
  memory.setItem('fallow.v2.opening','prologue');
  const sealed=project(store.discoveries({where:'prologue',map:'glassfen'}));
  const first=sealed[0];
  assert.equal(first.id,'prologue');
  assert.equal(first.found,false);
  assert.equal(first.src,undefined);
  assert.equal(selectPages(sealed,{query:title}).length,0);
  assert.doesNotMatch(rows([first],first.id)+reader(first,sealed),/A House in the Ring|prologue\/home|data-d="replay"/);
  assert.deepEqual(store.toggleBookmark('prologue').pinned,[]);
  assert.deepEqual(store.markRead('prologue').read,[]);
  assert.equal(memory.values.has(store.key),false);

  memory.setItem('fallow.prologue.seen.'+edition,'1');
  const opened=project(store.discoveries());
  assert.deepEqual(tally(opened),{total:107,found:1,unread:1});
  assert.deepEqual(tally(scenes(opened)),{total:37,found:1,unread:1});
  assert.match(contents(opened,false),/Cutscenes, 1 of 37 unlocked, 1 new/);
  assert.equal(opened[0].title,title);
  assert.equal(opened[0].duration,clock(duration));
  assert.equal(opened[0].duration,'2:49');
  assert.deepEqual(selectPages(opened,{act:1,query:'prologue',filter:'found'}),[opened[0]]);
  assert.deepEqual(scenes(opened).slice(1).map(p=>p.id),films.map(f=>f.id));
  assert.match(reader(opened[0],opened),/aria-label="Replay cutscene · A House in the Ring"/);
  assert.match(reader(opened[0],opened),/src="\/prologue\/home\.webp"/);
  store.toggleBookmark('prologue');
  store.markRead('prologue');
  const next=notebook(memory,edition).discoveries();
  assert.deepEqual(next.read,['prologue']);
  assert.deepEqual(next.pinned,['prologue']);
  assert.deepEqual(tally(project(next)),{total:107,found:1,unread:0});
  assert.deepEqual([...unlockedPages(next)],['prologue']);
 });

 test('V'+edition+' a legacy encounter adds the prologue without unlocking any missing chapter, changing past reads or overwriting a save',()=>{
  const memory=storage(),store=notebook(memory,edition);
  const book={profile:{cleared:[]},battles:{glassfen:{s:{}}}},before=structuredClone(book);
  const first=store.discoveries(book);
  assert.deepEqual(tally(scenes(project(first))),{total:37,found:2,unread:2});
  assert.equal(unlockedPages(first).has('glassfen-out'),false);
  assert.deepEqual(book,before);
  memory.setItem(store.key,JSON.stringify({visited:['thresh'],victories:['thresh'],read:['thresh-in'],pinned:['thresh-out']}));
  const later=store.discoveries();
  assert.deepEqual(later.read,['thresh-in']);
  assert.deepEqual(later.pinned,['thresh-out']);
  assert.deepEqual(scenes(project(later)).filter(p=>p.found).map(p=>p.id),['prologue','thresh-in','thresh-out']);
  assert.deepEqual(tally(scenes(project(later))),{total:37,found:3,unread:2});
  assert.deepEqual([...memory.values.keys()],[store.key]);
 });

 test('V'+edition+' prologue replay returns to the same leaf, including complete review without campaign writes',()=>{
  const memory=storage(),game=notebook(memory,edition);
  const preview=createDiaryStore(memory,{edition,complete:true});
  assert.deepEqual(tally(project(preview.discoveries())),{total:107,found:107,unread:107});
  assert.deepEqual(tally(scenes(project(preview.markRead('prologue')))),{total:37,found:37,unread:36});
  assert.equal(memory.values.has(game.key),false);
  assert.equal(unlockedPages(game.discoveries()).size,0);
  for(const complete of [false,true]){
   const link=prologueReplay(edition,complete);
   assert.equal(link,'/prologue/?v='+edition+'&replay=1'+(complete?'&edition=complete':''));
   const replay=pathFor(new URL(link,'https://game.test').search);
   const dest=edition===1?'/crown.html?screen=diary':'/v2/diary/';
   assert.equal(replay.replay,true);
   assert.equal(replay.href,dest+(complete?(edition===1?'&':'?')+'edition=complete':'')+'#prologue');
  }
 });
}

test('manual slots and later act saves only grant their own edition’s prologue',()=>{
 for(const [edition,key,data] of [
  [1,'fallow-crown:ledger:v3:3',{version:3,profile:{cleared:['glassfen']},battles:{}}],
  [2,'fallow.v2.slot.4',{victories:[],'orders.ford':[['guard',null]]}],
  [1,'fallow.varda.1.2',{version:1,edition:'1',profile:{varda:['feast']},battles:{}}],
  [2,'fallow.lantern.2',{version:1,edition:2,profile:{reached:['quarry']},battles:{}}],
  [2,'fallow.lantern.2.slot.3',{version:1,edition:2,profile:{cleared:['daybreak']},battles:{}}]
 ]){
  const memory=storage(),snapshot=JSON.stringify(data);
  memory.setItem(key,snapshot);
  assert.deepEqual([...unlockedPages(notebook(memory,edition).discoveries())],['prologue'],key);
  assert.equal(unlockedPages(notebook(memory,3-edition).discoveries()).size,0,key);
  assert.equal(memory.getItem(key),snapshot);
 }
});

test('the two menu counters agree with the reader after a skip, an imported save and bookmarking',async t=>{
 const memory=storage(),before=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:memory});
 t.after(()=>{if(before)Object.defineProperty(globalThis,'localStorage',before);else delete globalThis.localStorage});
 const v2=await import('./dist/v2/diary/progress.mjs');
 const v1=await import('./dist/shrine/diary-progress.mjs');
 const book={where:'prologue',map:'glassfen',battles:{},profile:{cleared:[]}};
 memory.setItem('fallow.v2.opening','prologue');
 assert.deepEqual(diaryCounts(book,films),{total:107,found:0,unread:0});
 assert.equal(v2.unread(),0);
 memory.setItem('fallow.prologue.seen.2','1');
 assert.equal(v2.unread(),1);
 assert.equal(diaryCounts(book,films).unread,0);
 v2.diaryStore().markRead('prologue');
 assert.equal(v2.unread(),0);
 memory.setItem('fallow.v2.victories','["glassfen"]');
 assert.equal(v2.unread(),7);
 book.where='intro';
 assert.deepEqual(diaryCounts(book,films),{total:107,found:1,unread:1});
 v1.diaryStore().toggleBookmark('prologue');
 v1.diaryStore().markRead('prologue');
 assert.deepEqual(diaryCounts(book,films),{total:107,found:1,unread:0});
 assert.equal(v2.unread(),7);
 assert.deepEqual(v2.diaryStore().discoveries().pinned,[]);
 assert.deepEqual(v1.diaryStore().discoveries().pinned,['prologue']);
});

test('a blocked notebook can still read and pin a discovered prologue in memory',()=>{
 const memory=storage(),store=notebook(memory,1),save=memory.setItem;
 memory.setItem('fallow.prologue.seen.1','1');
 memory.setItem=()=>{throw new Error('full')};
 assert.equal(store.discoveries().prologue,true);
 assert.deepEqual(store.markRead('prologue').read,['prologue']);
 assert.deepEqual(store.toggleBookmark('prologue').pinned,['prologue']);
 assert.equal(store.isTemporary(),true);
 memory.setItem=save;
 const next=store.discoveries();
 assert.equal(store.isTemporary(),false);
 assert.deepEqual(notebook(memory,1).discoveries(),next);
});
