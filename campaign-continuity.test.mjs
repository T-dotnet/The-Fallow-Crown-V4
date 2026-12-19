import test from 'node:test';
import assert from 'node:assert/strict';
import {ids,routes,southParty,north,team,trophies} from './tools/qa/roads-fixture.mjs';
import {createVault,freshBook,oldKey,prefKey} from './dist/shrine/vault.mjs';
import {createDiaryStore,unlockedPages} from './dist/shrine/diary-progress.mjs';
import {available,createProfile,equip,mastered,reward,train,unlocked} from './dist/shrine/jobs.mjs';
import {reversal} from './dist/shrine/reversal.mjs';
import {purseVictory,trade} from './dist/shrine/provisions.mjs';
import * as fen from './dist/shrine/rules.mjs';
import * as bell from './dist/shrine/boss-rules.mjs';
import * as thresher from './dist/shrine/thresher-rules.mjs';
import {roadRules} from './dist/shrine/road-rules.mjs';
import {winterRules} from './dist/shrine/winter-rules.mjs';
import {isWinter} from './dist/shrine/winter-index.mjs';
import {openWinter} from './dist/shrine/winter-story.mjs';
import {winterDrops} from './dist/shrine/winter-gear.mjs';
import {roundsPlayed} from './dist/shrine/round-count.mjs';

function encounter(id){
 if(id==='glassfen')return fen;
 if(id==='bell')return bell;
 if(id==='thresh')return thresher;
 return isWinter(id)?winterRules(id):roadRules(id);
}

function prepare(id,p){
 if(id==='glassfen')for(const ally of southParty)p=trade(p,'hire',ally);
 if(id==='bell'){
  p=equip(p,'job','founder');
  for(const ally of southParty)p=trade(p,'bench',ally);
 }
 if(id==='scales'){
  p=equip(train(p,'vesna'),'shield','pavise');
  for(const ally of north)p=trade(p,'hire',ally);
 }
 if(id==='furrow'){
  p=train(train(p,'aftertone'),'watchlight');
  assert.ok(mastered(p,'founder'));
  p=equip(equip(equip(p,'active','vesna'),'trait','watchlight'),'job','warden');
 }
 if(id==='gorge')p=equip(equip(p,'shield','chime'),'job','founder');
 return p;
}

function memoryStore(){
 const storage=new Map();
 return {getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)};
}

test('A standalone Bell trophy keeps Act II open during a replay without paying a first-clear reward twice',()=>{
 const memory=memoryStore(),vault=createVault(memory);
 const earned=reward(createProfile(),{kind:'win',boss:true});
 const replay=bell.start(earned);
 memory.setItem(oldKey+':bell',JSON.stringify({s:replay}));
 memory.setItem(prefKey+':growth',JSON.stringify(earned));
 const migrated=vault.get(),p=migrated.profile;
 assert.deepEqual(p.cleared,['bell']);
 assert.ok(openWinter('scales',p.cleared)&&unlocked(p,'founder')&&available(p,'vesper'));
 assert.equal(openWinter('furrow',p.cleared),false);
 assert.deepEqual(migrated.battles.bell.s,replay);
 assert.equal(p.silver,earned.silver);
 assert.equal(purseVictory(p,'bell').silver,p.silver+32);
 assert.ok(vault.put(migrated,'1'));
 assert.deepEqual(vault.load('1').profile,p);
 assert.deepEqual(vault.get().profile,p);
});

test('A lost fight, a preview, unknown trophies and the Thresher alone never grant Bell progress',()=>{
 for(const event of [{kind:'loss',boss:true},{kind:'win',boss:true,preview:true},{kind:'win',boss:true,thresher:true}]){
  const vault=createVault(memoryStore()),book=freshBook();
  book.profile=reward(book.profile,event);
  book.profile.trophies.push('scales','unknown');
  vault.put(book);
  const p=vault.get().profile;
  assert.deepEqual(p.cleared,event.thresher?['thresh']:[]);
  assert.equal(openWinter('scales',p.cleared),false);
  assert.equal(unlocked(p,'founder'),false);assert.equal(available(p,'vesper'),false);
  assert.equal(available(p,'sickle'),!!event.thresher);
 }
});

test('An older campaign slot normalizes both sides of an uncommitted move for Undo',()=>{
 const vault=createVault(memoryStore()),book=freshBook();
 const profile=reward(createProfile(),{kind:'win',boss:true});
 const s=fen.start(profile),key='move',to='E6',heads={mara:0};
 const walk=fen.issue(s,key,to);
 book.profile=walk.events.reduce(reward,profile);
 book.battles.glassfen={s:walk.state,heads,undo:{key,to,s,profile,heads}};
 book.where='battle';
 vault.put(book,'2');
 const loaded=vault.load('2'),entry=loaded.battles.glassfen;
 const undo=reversal(entry.undo,{s:entry.s,heads,profile:loaded.profile},fen);
 assert.deepEqual(undo.profile.cleared,['bell']);
 assert.equal(undo.profile.jp.warden,profile.jp.warden);
 assert.deepEqual(undo.s,s);
});

test('Both acts survive saving and resuming after every combat order, including both bosses and three contracts',()=>{
 const memory=memoryStore();
 const vault=createVault(memory),diary=createDiaryStore(memory);
 let book=freshBook();
 for(const [index,id] of ids.entries()){
  const api=encounter(id),route=routes[id];
  assert.deepEqual(book.profile.cleared,ids.slice(0,index));
  if(isWinter(id))assert.ok(openWinter(id,book.profile.cleared),id+' was still locked');
  let s=api.start(book.profile);
  assert.deepEqual(s.allies.map(a=>a.id),team(id));
  book.where='battle';book.map=id;
  for(const cmd of (route.party||route.solo).split(' ')){
   const turn=id+' on turn '+s.turn+' after '+cmd;
   const currentRound=s.turn;
   const move=api.issue(s,...cmd.split('.'));
   assert.ok(move,'Illegal order at '+turn);
   s=move.state;
   let p=move.events.reduce(reward,book.profile);
   if(s.result)p=purseVictory(reward(p,{kind:s.result,boss:s.boss,thresher:s.thresher}),id);
   book.profile=p;
   book.battles[id]={s,heads:{}};
   assert.ok(vault.put(book));
   book=vault.get();
   assert.equal(book.map,id);
   assert.equal(book.where,'battle');
   assert.deepEqual(book.profile,p,turn);
   const loaded=api.configure(api.restore(book.battles[id]),book.profile);
   assert.deepEqual(loaded,s,turn);
   assert.equal(roundsPlayed(loaded),loaded.result?currentRound:loaded.turn,turn);
   // Continue from the restored state so drift can compound across turns.
   s=loaded;
  }
  assert.equal(s.result,'win',id);
  assert.ok(s.hp>0&&s.allies.every(a=>a.hp>0),id);
  if(s.boss)assert.ok(s.foes.every(f=>!f.hp),id);
  if(id==='thresh')assert.deepEqual([s.turn,s.hp,...s.allies.map(a=>a.hp)],[8,35,21,16]);
  assert.deepEqual(book.profile.trophies,trophies(ids.slice(0,index+1)));
  book.profile=prepare(id,book.profile);
  book.where='map';book.map=ids[index+1]||id;
  assert.ok(vault.put(book));
  book=vault.get();
 }
 assert.deepEqual(book.profile.cleared,ids);
 assert.equal(book.profile.silver,630);
 assert.ok(winterDrops.every(k=>available(book.profile,k.id)));
 assert.equal(unlockedPages(diary.discoveries(book)).size,106);
});
