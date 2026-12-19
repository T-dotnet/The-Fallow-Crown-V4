import test from 'node:test';
import assert from 'node:assert/strict';
import {catalogue,selectPages,projectPages,tally,sections} from './dist/shrine/diary-pages.mjs';
import {createDiaryStore,diaryKey,completeDiaryKey,isCompleteEdition,unlockedPages} from './dist/shrine/diary-progress.mjs';
import {films} from './dist/shrine/cinema-catalog.mjs';
import {winterChapters} from './dist/shrine/winter-index.mjs';
import * as notes from './dist/shrine/diary-notes.mjs';
import {mementos,rows,reader} from './dist/shrine/diary-render.mjs';

const pages=catalogue(films);
function storage(){
 const data=new Map();
 return {data,getItem:key=>data.get(key),setItem:(key,value)=>data.set(key,value)};
}

test('the preview edition is confined to the diary route',()=>{
 assert(isCompleteEdition('?screen=diary&edition=complete'));
 assert(isCompleteEdition('?edition=complete&chapter=bell&screen=diary'));
 for(const search of ['','?edition=complete','?screen=map&edition=complete','?screen=diary','?screen=diary&edition=1']){
  assert(!isCompleteEdition(search),search);
 }
});

test('the complete edition grants the full collection, including codas and keepsakes, in isolation',()=>{
 const memory=storage();
 const campaign=createDiaryStore(memory);
 campaign.recordDiscovery('glassfen');
 campaign.markRead('glassfen-in');
 campaign.toggleBookmark('glassfen-mire');
 const before=memory.getItem(diaryKey);
 const preview=createDiaryStore(memory,{complete:true});
 const progress=preview.discoveries();
 assert.equal(memory.getItem(completeDiaryKey),undefined,'opening alone makes no writes');
 assert.deepEqual(new Set(pages.map(p=>p.id)),unlockedPages(progress));
 assert.equal(pages.length,100);
 assert.equal(new Set(pages.map(p=>p.id)).size,pages.length);
 const published=projectPages(pages,progress,notes);
 assert.deepEqual(tally(published),{total:100,found:100,unread:100});
 assert.deepEqual(sections.map(s=>selectPages(published,{section:s.id}).length),[30,48,2,20]);
 assert.equal(mementos(progress,published).filter(t=>t.earned).length,5);
 assert.equal(selectPages(published,{filter:'pinned'}).length,0);
 preview.markRead('thresh-out');
 preview.toggleBookmark('thresh-out');
 const reloaded=createDiaryStore(memory,{complete:true}).discoveries();
 assert.deepEqual(reloaded.read,['thresh-out']);
 assert.deepEqual(reloaded.pinned,['thresh-out']);
 assert.equal(memory.getItem(diaryKey),before);
 assert.deepEqual(campaign.discoveries().pinned,['glassfen-mire']);
});

test('each cinematic has its own recollection, poster and clock, in story order',()=>{
 const scenes=pages.filter(p=>p.section==='cutscenes');
 assert.deepEqual(scenes.map(p=>p.id),films.map(f=>f.id));
 assert.equal(new Set(scenes.map(p=>p.lore)).size,scenes.length);
 for(const p of scenes){
  const film=films.find(f=>f.id===p.id);
  assert(p.lore?.length>45,p.id);
  assert.match(p.duration,/^\d+:[0-5]\d$/);
  const [minutes,seconds]=p.duration.split(':').map(Number);
  assert.equal(60*minutes+seconds,Math.floor(film.duration),p.id);
  assert.equal(p.src,film.poster);
 }
 assert.deepEqual(scenes.filter(p=>p.id.endsWith('-out')).map(p=>p.id),['bell-out',...winterChapters.map(id=>id+'-out')]);
});

test('every Act II visit opens its own film and only a victory unlocks the ending',()=>{
 for(const id of winterChapters){
  const store=createDiaryStore(storage());
  const select=record=>projectPages(pages,record,notes).filter(p=>p.section==='cutscenes'&&p.found);
  assert.deepEqual(select(store.recordDiscovery(id)).map(p=>p.id),[id+'-in']);
  const pair=select(store.recordDiscovery(id,{victory:true}));
  assert.deepEqual(pair.map(p=>p.id),[id+'-in',id+'-out']);
  for(const page of pair)assert.match(reader(page,pair),/data-d="replay"/);
 }
});

test('a hidden name, foe stat, tactical note or search term cannot reveal a locked page',()=>{
 const store=createDiaryStore(storage());
 const sealed=projectPages(pages,store.discoveries(),notes);
 assert.deepEqual(selectPages(sealed,{query:'Fen Warden'}),[]);
 assert.deepEqual(selectPages(sealed,{query:'Parry'}),[]);
 for(const p of sealed){
  for(const key of ['site','lore','tactic','src','hp','duration','parts'])assert.equal(p[key],undefined);
  assert(p.title&&p.reach,p.id);
  const html=reader(p,sealed);
  assert.doesNotMatch(html,/<img|data-d="replay"|data-d="pin"|data-d="related"/);
  assert(html.includes('Undiscovered'));
 }
 assert.doesNotMatch(rows(sealed,''),/<img|Fen Warden|Parry/);
 const visited=projectPages(pages,store.recordDiscovery('glassfen'),notes);
 assert.equal(selectPages(visited,{query:'WaRDeN lightning'})[0]?.id,'glassfen-mire');
 assert.equal(selectPages(visited,{act:2,filter:'found'}).length,0);
 assert.equal(selectPages(visited,{filter:'locked'}).length,95);
 assert.deepEqual(tally(visited),{total:100,found:5,unread:5});
 assert.match(reader(visited.find(p=>p.id==='glassfen-in'),visited),/data-d="replay"/);
});

test('a boss practice visit records its opening, never its aftermath or any other battle',()=>{
 const store=createDiaryStore(storage());
 for(const key of ['bell','thresh']){
  const progress=store.recordDiscovery(key);
  const all=projectPages(pages,progress,notes);
  assert(!all.find(p=>p.id===key+'-out').found);
  const list=all.filter(p=>p.battle===key&&p.found).map(p=>p.id);
  assert.deepEqual(list,[key+'-in',key+'-boss',key]);
 }
 const all=projectPages(pages,store.recordDiscovery('bell',{victory:true}),notes);
 assert.deepEqual(selectPages(all,{section:'cutscenes',filter:'new'}).map(p=>p.id),['bell-in','bell-out','thresh-in']);
});
