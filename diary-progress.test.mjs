import test from 'node:test';
import assert from 'node:assert/strict';
import {battles,createDiaryStore,diaryKey,unlockedPages} from './dist/shrine/diary-progress.mjs';

function storage(){
 const records=new Map();
 return {records,getItem:key=>records.get(key)??null,setItem:(key,value)=>records.set(key,value)};
}
const fresh={visited:[],victories:[],read:[],pinned:[]};

test('a visit grants only this encounter, a victory adds its coda and newly accessible village',()=>{
 const memory=storage(),store=createDiaryStore(memory);
 assert.deepEqual(store.discoveries(),fresh);
 assert.equal(memory.records.size,0);
 const visit=store.recordDiscovery('bell');
 assert.deepEqual(unlockedPages(visit),new Set(['bell','bell-in','bell-boss']));
 assert.deepEqual(store.toggleBookmark('bell-out').pinned,[]);
 assert.deepEqual(store.markRead('bell-out').read,[]);
 const win=store.recordDiscovery('bell',{victory:true});
 assert.deepEqual(unlockedPages(win),new Set(['bell','bell-in','bell-boss','bell-out','loafbridge']));
 assert.deepEqual(store.recordDiscovery('bell'),win);
 assert.deepEqual(store.recordDiscovery('toString',{victory:true}),win);
 assert.deepEqual(store.recordDiscovery('thresh',{victory:'no'}).victories,['bell']);
 assert.deepEqual([...memory.records.keys()],[diaryKey]);
});

test('restore only the chapters in a legacy book and keep discoveries when changing slots',()=>{
 const memory=storage(),first=createDiaryStore(memory);
 const book={profile:{cleared:['glassfen','ferry','mire','ferry']},map:'gate',
  battles:{ford:{s:{}},honey:{s:{result:'win'}},archive:{s:{result:'loss'}},unknown:{s:{}}}};
 const before=structuredClone(book);
 const progress=first.discoveries(book);
 assert.deepEqual(book,before);
 assert.deepEqual(new Set(progress.visited),new Set(['glassfen','ford','ferry','archive','honey']));
 assert.deepEqual(progress.victories,['glassfen','ferry','honey']);
 const pages=unlockedPages(progress);
 assert(pages.has('reedmarket')&&pages.has('honey-thorn')&&pages.has('ford-in'));
 assert(pages.has('glassfen-out')&&pages.has('ferry-out')&&!pages.has('archive-out')&&!pages.has('ford-out'));
 assert(pages.has('honey-in')&&pages.has('honey-out')&&!pages.has('gate')&&!pages.has('loafbridge'));
 first.markRead('ford-in');
 const other=createDiaryStore(memory);
 other.toggleBookmark('ford-in');
 first.recordDiscovery('saltroad');
 const reread=other.discoveries({profile:{cleared:[]},battles:{}});
 assert.deepEqual(reread.pinned,['ford-in']);
 assert.deepEqual(reread.read,['ford-in']);
 assert(reread.visited.includes('saltroad'));
 assert.deepEqual(first.toggleBookmark('ford-in').pinned,[]);
});

test('all pages have a known unlock, including both village notes and all three contracts',()=>{
 const store=createDiaryStore(storage());
 for(const id of battles)store.recordDiscovery(id,{victory:true});
 const pages=unlockedPages(store.discoveries());
 assert.equal(pages.size,36+48+2+20);
 for(const id of pages)store.markRead(id);
 assert.equal(store.discoveries().read.length,pages.size);
});

test('corrupt data can neither inject a page nor break the menu',()=>{
 const memory=storage(),store=createDiaryStore(memory);
 memory.setItem(diaryKey,'[oops');
 assert.deepEqual(store.discoveries(),fresh);
 memory.setItem(diaryKey,JSON.stringify({visited:'glassfen',victories:['ford','ford','fake',2],
  pinned:['bell-out','ford','<script>'],read:['ford-in','ford-in','__proto__']}));
 assert.deepEqual(store.discoveries(),{visited:['ford'],victories:['ford'],pinned:['ford'],read:['ford-in']});
});

test('an unavailable device store falls back to memory and can later catch up',()=>{
 const memory=storage(),save=memory.setItem;
 memory.setItem=()=>{throw new Error('full')};
 const store=createDiaryStore(memory);
 const snapshot=store.recordDiscovery('glassfen');
 snapshot.visited.push('rope');
 store.markRead('glassfen-mire');
 store.toggleBookmark('glassfen-mire');
 assert.equal(store.isTemporary(),true);
 assert.deepEqual(store.discoveries(),{visited:['glassfen'],victories:[],read:['glassfen-mire'],pinned:['glassfen-mire']});
 memory.setItem=save;
 const persisted=store.discoveries();
 assert.equal(store.isTemporary(),false);
 assert.deepEqual(createDiaryStore(memory).discoveries(),persisted);
});
