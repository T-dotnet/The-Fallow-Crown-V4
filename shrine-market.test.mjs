import test from 'node:test';
import assert from 'node:assert/strict';
import {chapters,companions} from './dist/shrine/chronicle.mjs';
import {winterCompanions} from './dist/shrine/winter-company.mjs';
import {winterFormation} from './dist/shrine/winter-index.mjs';
import {createProfile,restoreProfile,reward,train,equip} from './dist/shrine/jobs.mjs';
import {supplies,candidates,freshPurse,restorePurse,trade,tradeNote,purseVictory} from './dist/shrine/provisions.mjs';

function freeze(o){
 if(o&&typeof o==='object'&&!Object.isFrozen(o)){
  for(const v of Object.values(o))freeze(v);
  Object.freeze(o);
 }
 return o;
}
const all=candidates.map(c=>c.id);
const reedmarket=companions.map(c=>c.id);
const hireAll=(p,ids=reedmarket)=>ids.reduce((q,id)=>trade(q,'hire',id),p);
const save=p=>restorePurse(JSON.parse(JSON.stringify(p)));

test('Reedmarket and Loafbridge contracts preserve story identity and field ability data',()=>{
 assert.deepEqual(all,[...reedmarket,...winterFormation]);
 assert.deepEqual(winterCompanions.map(c=>c.id),winterFormation);
 for(const c of [...companions,...winterCompanions]){
  const hire=candidates.find(v=>v.id===c.id);
  for(const key of Object.keys(c))assert.equal(hire[key],c[key]);
  assert.ok(hire.cost>0&&hire.ability&&hire.description&&Object.isFrozen(hire));
 }
 assert.deepEqual(candidates.map(c=>[c.id,c.hp,c.range,c.uses]),[
  ['archer',16,5,null],['guard',22,3,2],['healer',15,3,3],['mage',14,4,3],
  ['smith',21,1,null],['scout',16,2,null]
 ]);
 assert.deepEqual(supplies.map(s=>s.id),['tonic','salt','balm']);
 for(const item of supplies)assert.ok(item.cost>item.sell&&item.sell>0&&Object.isFrozen(item));
 assert.ok(Object.isFrozen(supplies)&&Object.isFrozen(candidates));
});

test('old saves get untouched starter stock, without shared mutable collections',()=>{
 const first=freshPurse(),other=freshPurse();
 assert.deepEqual(first,{silver:100,bag:{tonic:1,salt:1,balm:1},roster:[],party:[],cleared:[]});
 for(const raw of [null,undefined,[],false,'{}',{job:'cantor',xp:{warden:30}}]){
  assert.deepEqual(restorePurse(raw),first);
 }
 for(const k of ['bag','roster','party','cleared'])assert.notEqual(first[k],other[k]);
 const empty={...first,silver:0,bag:{tonic:0,salt:0,balm:0}};
 assert.deepEqual(restorePurse({...first,silver:0,bag:{tonic:0}}),empty);
 assert.deepEqual(save(empty),empty);
});

test('restoring hand-edited saves keeps only real allies, chapters and quantities',()=>{
 const raw=freeze({silver:-4,job:'saint',xp:{warden:100},
  bag:{tonic:3,salt:Infinity,balm:4.2,sword:1},
  roster:['guard','healer','guard','constructor','mage',null,'ghost'],
  party:['archer','ghost','healer','healer','guard','mage'],
  cleared:['bell','drowned','bell',{},null,'glassfen','__proto__']});
 const p=restorePurse(raw);
 assert.deepEqual(p,{silver:0,bag:{tonic:3,salt:0,balm:0},
  roster:['guard','healer','mage'],party:['healer','guard'],cleared:['bell','glassfen']});
 assert.deepEqual(save(p),p);
 for(const n of [-1,.5,'12',NaN,Number.MAX_SAFE_INTEGER+1,null,{},[],true]){
  assert.equal(restorePurse({silver:n}).silver,0);
  assert.equal(restorePurse({bag:{tonic:n}}).bag.tonic,0);
 }
 assert.deepEqual(restorePurse({bag:Object.create({tonic:9001})}).bag,{tonic:0,salt:0,balm:0});
 assert.deepEqual(restorePurse({party:['archer'],roster:'archer'}).party,[]);
 assert.deepEqual(restorePurse({roster:['healer'],party:[]}).party,[]);
});

test('a starting purse in Reedmarket or a Bell victory purse in Loafbridge covers any local pair and any supply',()=>{
 for(const a of candidates)for(const b of candidates){
  if(a===b)continue;
  const north=winterFormation.includes(a.id)||winterFormation.includes(b.id);
  const purse=north?purseVictory(freshPurse(),'bell'):freshPurse();
  const p=freeze({...purse,job:'duelist',learned:['rally'],trophies:['bell']});
  const q=freeze(trade(trade(p,'hire',a.id),'hire',b.id));
  assert.deepEqual(q.party,[a.id,b.id]);
  assert.deepEqual(q.roster,q.party);
  assert.equal(q.silver,p.silver-a.cost-b.cost);
  assert.equal(trade(q,'hire',a.id),q);
  assert.equal(trade(q,'deploy',a.id),q);
  assert.equal(q.job,p.job);
  assert.equal(q.learned,p.learned);
  assert.equal(q.trophies,p.trophies);
  for(const item of supplies)assert.equal(trade(q,'buy',item.id).silver,q.silver-item.cost);
 }
});

test('buy and sell settle one unit, reject missing stock and cannot create silver',()=>{
 for(const {id,name,cost,sell} of supplies){
  let p=freeze({...freshPurse(),silver:cost});
  const q=freeze(trade(p,'buy',id));
  assert.equal(q.silver,0);
  assert.equal(q.bag[id],2);
  assert.notEqual(q.bag,p.bag);
  assert.equal(p.bag[id],1);
  assert.equal(trade(q,'buy',id),q);
  assert.ok(tradeNote(p,'buy',id).includes(name));
  assert.equal(tradeNote(q,'buy',id),'Need '+cost+' more silver.');
  const r=freeze(trade(q,'sell',id));
  assert.equal(r.silver,sell);
  assert.ok(r.silver<p.silver);
  assert.deepEqual(r.bag,p.bag);
  p=freeze(trade(r,'sell',id));
  assert.equal(p.bag[id],0);
  assert.equal(trade(p,'sell',id),p);
  assert.ok(tradeNote(p,'sell',id).includes(name));
  assert.deepEqual(save(p),p);
 }
});

test('reserves can replace either slot for free and signed recruits are never charged twice',()=>{
 const p=freeze(hireAll(purseVictory(purseVictory(freshPurse(),'glassfen'),'bell')));
 assert.deepEqual(p.roster,reedmarket);
 assert.deepEqual(p.party,['archer','guard']);
 assert.equal(trade(p,'deploy','mage'),p);
 assert.match(tradeNote(p,'deploy','mage'),/bench/i);
 assert.equal(trade(p,'bench','healer'),p);
 const q=freeze(trade(p,'bench','archer'));
 const r=freeze(trade(q,'deploy','healer'));
 assert.deepEqual(r.party,['guard','healer']);
 assert.equal(r.silver,p.silver);
 assert.deepEqual(save(r),r);
 for(const id of reedmarket){
  assert.equal(trade(r,'hire',id),r);
  assert.match(tradeNote(r,'hire',id),/already/);
 }
 const partial=freeze(trade(trade(trade({...freshPurse(),silver:180},'hire','mage'),'bench','mage'),'hire','archer'));
 assert.deepEqual(partial.roster,['mage','archer']);
 assert.deepEqual(partial.party,['archer']);
});

test('both Loafbridge recruits can wait in reserve, deploy together after a reload and never charge twice',()=>{
 const earned=chapters.reduce((p,c)=>purseVictory(p,c.id),freshPurse());
 const p=freeze(save(hireAll(earned,all)));
 assert.deepEqual(p.roster,all);
 assert.deepEqual(p.party,['archer','guard']);
 assert.equal(p.silver,earned.silver-38-40-42-44-48-46);
 let q=p;
 for(const [i,id] of winterFormation.entries()){
  assert.equal(trade(q,'deploy',id),q);
  assert.match(tradeNote(q,'deploy',id),/bench/i);
  q=freeze(save(trade(trade(q,'bench',p.party[i]),'deploy',id)));
 }
 assert.deepEqual(q.party,winterFormation);
 assert.equal(p.silver,q.silver);
 for(const id of all){
  assert.equal(trade(q,'hire',id),q);
  assert.match(tradeNote(q,'hire',id),/already/);
 }
});

test('chapter wins pay once per call, replays pay less, restores never pay',()=>{
 const fresh=freeze(freshPurse());
 for(const {id} of chapters){
  const first=freeze(purseVictory(fresh,id));
  assert.equal(first.silver-fresh.silver,id==='bell'?50:36);
  assert.deepEqual(first.cleared,[id]);
  const again=freeze(purseVictory(save(first),id));
  assert.equal(again.silver-first.silver,id==='bell'?32:24);
  assert.deepEqual(again.cleared,[id]);
  assert.deepEqual(save(save(again)),again);
 }
 const cleared=chapters.reduce((p,c)=>purseVictory(p,c.id),fresh);
 assert.deepEqual(cleared.cleared,chapters.map(c=>c.id));
 assert.deepEqual(cleared.bag,fresh.bag);
 assert.deepEqual(hireAll(purseVictory(purseVictory(fresh,'glassfen'),'ford')).roster,reedmarket);
 let p=trade(trade(fresh,'hire','healer'),'hire','mage');
 p=trade(p,'buy','salt');
 for(let i=0;i<3;i++)p=save(purseVictory(p,'glassfen'));
 assert.equal(hireAll(p).roster.length,4);
});

test('job training, boss drops and the town purse survive a single profile round trip',()=>{
 let p=createProfile();
 p=trade(p,'hire','mage');
 p=trade(p,'hire','healer');
 p=trade(p,'buy','salt');
 assert.equal(p.silver,0);
 p=purseVictory(reward(p,{kind:'win',boss:true}),'bell');
 p=train(p,'rally');
 p=equip(p,'weapon','vesper');
 p=trade(p,'hire','archer');
 p=trade(p,'bench','healer');
 p=trade(p,'deploy','archer');
 p=trade(p,'sell','balm');
 assert.equal(p.silver,16);
 assert.deepEqual(p.bag,{tonic:1,salt:2,balm:0});
 assert.equal(p.weapon,'vesper');
 assert.deepEqual(p.trophies,['bell']);
 assert.deepEqual(p.cleared,['bell']);
 assert.deepEqual(p.learned,['rally']);
 assert.equal(p.jp.warden,4);
 assert.deepEqual(p.roster,['mage','healer','archer']);
 assert.deepEqual(p.party,['mage','archer']);
 assert.deepEqual(restoreProfile(JSON.stringify({profile:p})),p);
});

test('unknown commands, malformed saves and impossible payments leave profile identity unchanged',()=>{
 const p=freeze(freshPurse());
 for(const id of [null,{},'constructor','toString','__proto__','unlisted','',undefined]){
  for(const action of ['buy','sell','hire','deploy','bench'])assert.equal(trade(p,action,id),p);
  assert.equal(purseVictory(p,id),p);
 }
 for(const [key,id] of [['sell','archer'],['hire','tonic'],['bench','mage'],['deploy','archer'],['reject','guard'],['buy','sword']]){
  assert.equal(trade(p,key,id),p);
 }
 for(const bad of [null,{},[],{...p,roster:['mage','mage']},{...p,party:['guard']},
   {...p,bag:{tonic:-1}}, {...p,cleared:['other']},{...p,silver:NaN}]){
  assert.equal(trade(bad,'hire','archer'),bad);
  assert.equal(purseVictory(bad,'bell'),bad);
 }
 const rich=freeze({...p,silver:Number.MAX_SAFE_INTEGER});
 assert.equal(trade(rich,'sell','salt'),rich);
 assert.equal(purseVictory(rich,'glassfen').silver,rich.silver);
 const full=freeze({...p,bag:{...p.bag,tonic:Number.MAX_SAFE_INTEGER}});
 assert.equal(trade(full,'buy','tonic'),full);
 const poor=freeze({...p,silver:37});
 assert.equal(trade(poor,'hire','archer'),poor);
 assert.equal(tradeNote(poor,'hire','archer'),'Need 1 more silver.');
});
