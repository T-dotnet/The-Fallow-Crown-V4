import {test} from 'node:test';
import assert from 'node:assert/strict';
import {journal,discover} from './dist/v2/acts/progress.mjs';
import {campaignIds,campaignBoard} from './dist/v2/acts/boards.mjs';
import {roadRules} from './dist/v2/acts/roads.mjs';
import {bossRules} from './dist/v2/acts/bosses.mjs';
import * as glassfen from './dist/v2/glassfen/rules.mjs';

const completed='fallow.v2.victories';
const key=id=>'fallow.v2.orders.'+id;
const kilnRoute='move:I6 guard move:C6 pin:F3 move:H6 frost:H5 end move:I2 beacon:I2 move:C2 beacon:C2'
 .split(' ').map(order=>order.split(':'));
function store(){
 const data=new Map();
 return {getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k)};
}
function rulesFor(id){
 if(id==='glassfen')return glassfen;
 const board=campaignBoard(id);
 return board.boss?bossRules(board):roadRules(board);
}
function replay(id,memory,commands){
 const rules=rulesFor(id);
 let log=journal(id,rules,memory),s=log.restore();
 for(const [order,target] of commands){
  const result=rules.apply(s,order,target);
  assert.ok(result.ok,[id,order,result.reason].join(' '));
  s=result.state;
  assert.equal(log.record(order,target,s),true);
  // Reopen after each command, including the move before its undo.
  log=journal(id,rules,memory);
  const restored=log.restore();
  if(s.result){
   assert.deepEqual(restored,rules.start());
   assert.equal(log.resumed,false);
   assert.equal(memory.getItem(key(id)),null);
  }else{
   assert.deepEqual(restored,s);
   assert.equal(log.resumed,true);
   s=restored;
  }
 }
 return s;
}

test('Every campaign board restores selection, undo, enemy orders and the beginning of round two independently',()=>{
 const memory=store(),states=new Map();
 for(const id of ['glassfen',...campaignIds]){
  const r=rulesFor(id),to=r.targets(r.start(),'move')[0];
  const s=replay(id,memory,[['move',to],['undo'],['select','sela'],['guard'],['end']]);
  assert.equal(s.round,2);
  states.set(id,s);
 }
 assert.equal(states.size,18);
 journal('glassfen',glassfen,memory).reset();
 for(const [id,s] of states){
  const r=rulesFor(id);
  assert.deepEqual(journal(id,r,memory).restore(),id==='glassfen'?r.start():s);
 }
 assert.equal(memory.getItem(completed),null);
});

test('A stale or illegal command invalidates the entire resume without changing another chapter or victory',()=>{
 const memory=store(),rules=rulesFor('kiln');
 memory.setItem(completed,'["bell"]');
 memory.setItem(key('ford'),'[["move","D6"]]');
 for(const raw of ['{','[null]','[[3]]','[["move",{}]]','[["move","I6"],["move","I6"]]',
   '[["move","Z99"]]','[["unknown"]]','[["undo"]]',JSON.stringify(kilnRoute)]){
  memory.setItem(key('kiln'),raw);
  const log=journal('kiln',rules,memory);
  assert.deepEqual(log.restore(),rules.start());
  assert.equal(log.resumed,false);
  assert.equal(memory.getItem(key('kiln')),null);
  assert.equal(memory.getItem(key('ford')),'[["move","D6"]]');
  assert.equal(memory.getItem(completed),'["bell"]');
 }
});

test('A win clears the order journal, deduplicates victories and can be replayed after damaged victory JSON',()=>{
 const memory=store();
 for(const [raw,expected] of [['["glassfen","glassfen",null]',['glassfen','kiln']],['["kiln"]',['kiln']],['{',['kiln']]]){
  memory.setItem(completed,raw);
  assert.equal(replay('kiln',memory,kilnRoute).result,'win');
  assert.deepEqual(JSON.parse(memory.getItem(completed)),expected);
 }
});

test('Losing the grain stores clears just this battle and does not record a win',()=>{
 const memory=store();
 memory.setItem(completed,'["bell"]');
 const r=rulesFor('scales'),orders=[];
 let s=r.start();
 while(!s.result&&s.round<=5){
  s=r.apply(s,'end').state;
  orders.push(['end']);
 }
 assert.equal(replay('scales',memory,orders).result,'loss');
 assert.equal(memory.getItem(completed),'["bell"]');
});

test('Denied storage leaves the game playable and reports failed saves to the HUD',()=>{
 const inaccessible=()=>{throw Error('Disabled storage')};
 const log=journal('glassfen',glassfen,{getItem:inaccessible,setItem:inaccessible,removeItem:inaccessible});
 const s=log.restore();
 assert.deepEqual(s,glassfen.start());
 const moved=glassfen.apply(s,'move','C6');
 assert.ok(moved.ok);
 assert.equal(log.record('move','C6',moved.state),false);
 assert.doesNotThrow(()=>log.reset());
});

test('At the replay limit the last valid checkpoint remains available',()=>{
 const memory=store(),id='glassfen',log=journal(id,glassfen,memory);
 const list=Array.from({length:1024},(_,i)=>['select',i%2?'sela':'ivo']);
 const checkpoint=JSON.stringify(list);
 memory.setItem(key(id),checkpoint);
 const s=log.restore();
 assert.equal(s.active,'sela');
 assert.equal(log.record('select','mara',glassfen.apply(s,'select','mara').state),false);
 assert.equal(memory.getItem(key(id)),checkpoint);
 assert.deepEqual(journal(id,glassfen,memory).restore(),s);
});

test('Resume remembers the last battle played even if another journal is reset',()=>{
 const memory=store(),last='fallow.v2.last';
 replay('glassfen',memory,[['move','C6']]);
 replay('kiln',memory,kilnRoute.slice(0,1));
 assert.equal(memory.getItem(last),'kiln');
 journal('glassfen',glassfen,memory).reset();
 assert.equal(memory.getItem(last),'kiln');
 journal('kiln',rulesFor('kiln'),memory).reset();
 assert.equal(memory.getItem(last),null);
});

test('Diary visits survive a restart without writing a victory or V1 save',()=>{
 const memory=store();
 memory.setItem('fallow.v2.seen','{');
 for(const id of ['glassfen','ford','glassfen'])assert.equal(discover(id,memory),true);
 journal('glassfen',glassfen,memory).reset();
 assert.deepEqual(JSON.parse(memory.getItem('fallow.v2.seen')),['glassfen','ford']);
 assert.equal(memory.getItem(completed),null);
 assert.equal(discover('ford',{getItem(){throw Error('Storage unavailable')}}),false);
});
