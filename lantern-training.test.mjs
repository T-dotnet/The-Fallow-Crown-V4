import test from 'node:test';
import assert from 'node:assert/strict';
import {restoreCompany} from './dist/varda/gear.mjs';
import {openBook,formation,restore} from './dist/lantern/book.mjs';
import {keyFor,release} from './dist/lantern/progress.mjs';
import {trainingReward,verifiedTraining} from './dist/lantern/training.mjs';
import {rules} from './dist/lantern/combat.mjs';
import {survey} from './dist/lantern/survey.mjs';
import {nextOrder} from './dist/lantern/auto.mjs';
import {unit} from './dist/lantern/roster.mjs';
import {buy} from './dist/lantern/economy.mjs';

function local(){
 const data=new Map();
 return {getItem:key=>data.get(key)??null,setItem:(key,value)=>data.set(key,value)};
}
function advance(g,s,order,to){
 const next=g.apply(s,order,to);
 assert.ok(next.ok,next.reason);
 return next.state;
}
const mara=s=>unit(s,'mara');

for(const edition of [1,2]){
 test('Edition '+edition+' carries only checked job progress into a separate Lantern economy',()=>{
  const memory=local(),training=restoreCompany({xp:{warden:48,ranger:48},jp:{warden:48,ranger:48},
   job:'ranger',weapon:'keylance',roster:['marshal'],party:['marshal'],silver:889,bag:{tonic:99}},['lastkey']);
  const open=()=>openBook(edition,{memory,training});
  const b=open();
  assert.equal(b.profile.training.job,'ranger');
  assert.equal(b.profile.training.weapon,'keylance');
  assert.deepEqual(b.profile.roster,[]);
  assert.equal(b.profile.silver,48);
  for(const key of ['silver','roster','party','bag'])assert.ok(!Object.hasOwn(b.profile.training,key));
  assert.ok(!b.equip('job','regent'));
  assert.ok(!b.equip('shield','rainshield'));
  assert.ok(!b.equip('trait','keeneye'));
  assert.ok(b.train('keeneye'));assert.ok(!b.train('keeneye'));
  assert.ok(b.equip('trait','keeneye'));
  assert.ok(b.train('reedshot'));assert.ok(b.equip('active','reedshot'));
  assert.ok(b.equip('job','warden'));
  assert.ok(b.equip('shield','kite'));
  assert.ok(!b.train('skirmish'));
  assert.ok(b.save(0));
  assert.ok(b.write(buy(b.profile,'flask',4).next));
  const copy=open(),p=copy.profile;
  assert.equal(p.goods.flask,1);assert.equal(p.silver,32);
  assert.equal(p.training.jp.ranger,4);assert.equal(p.training.xp.ranger,48);
  assert.equal(p.training.job,'warden');assert.equal(p.training.trait,'keeneye');
  assert.equal(training.jp.ranger,48);
  assert.ok(copy.write({...p,training:{...p.training,varda:['cistern'],job:'regent'}}));
  assert.equal(copy.profile.training.job,'warden');
  assert.ok(!copy.equip('job','regent'));
  assert.ok(copy.load(0));
  assert.equal(copy.profile.goods.flask,0);assert.equal(copy.profile.silver,48);
  assert.deepEqual(copy.profile.training,p.training);
  assert.equal(openBook(3-edition,{memory}).profile.training.jp.ranger,0);
  const late=openBook(edition,{memory,training:restoreCompany({},['cistern'])});
  assert.ok(late.equip('job','regent'));
  assert.equal(late.profile.training.jp.ranger,4);
  assert.equal(late.profile.training.weapon,'keylance');
 });

 test('Edition '+edition+' credits each older win once without refitting pending orders or old manual slots',()=>{
  const memory=local(),key=keyFor(edition),id='rimeway',g=rules(survey(id));
  const profile={cleared:['quarry','quarry','mooring','cistern'],silver:13,goods:{flask:1}};
  const start=formation(profile,id),state=advance(g,g.start(start),'guard');
  assert.ok(!mara(state).loadout);
  const old={version:release,edition,profile,active:id,battles:{[id]:{formation:start,orders:[['guard',null]]}}};
  const raw=JSON.stringify(old);
  memory.setItem(key,raw);memory.setItem(key+'.slot.1',raw);
  const b=openBook(edition,{memory});
  assert.equal(memory.getItem(key),raw);
  assert.equal(b.profile.training.jp.warden,48);
  assert.ok(!b.equip('job','regent'));
  assert.ok(b.train('rally'));assert.ok(b.equip('active','rally'));
  assert.ok(b.equip('job','ranger'));
  assert.equal(b.profile.training.jp.warden,36);
  const fresh=g.start(formation(b.profile,id));
  assert.equal(mara(fresh).loadout.job,'ranger');assert.equal(mara(fresh).loadout.active,'rally');
  const held=b.current.battles[id];
  assert.ok(!Object.hasOwn(held.formation,'training'));
  assert.deepEqual(restore(held,g),state);
  const next=advance(g,state,'guard');
  assert.ok(b.checkpoint(id,formation(b.profile,id),[...held.orders,['guard',null]],next));
  const reload=openBook(edition,{memory});
  assert.deepEqual(restore(reload.current.battles[id],g),next);
  assert.equal(reload.profile.training.jp.warden,36);
  assert.ok(reload.save(1));
  for(const slot of [0,0,1,0,1]){
   assert.ok(reload.load(slot));
   assert.equal(reload.profile.training.jp.warden,slot?36:48);
   assert.equal(reload.profile.training.xp.warden,48);
   assert.equal(reload.profile.silver,13);assert.equal(reload.profile.goods.flask,1);
   assert.deepEqual(restore(reload.current.battles[id],g),slot?next:state);
  }
  assert.equal(memory.getItem(key+'.slot.1'),raw);
 });

 test('Edition '+edition+' pays the deployed job once on win and loss, even across tab, film and slot replays',()=>{
  const memory=local(),id='quarry',g=rules(survey(id));
  const open=()=>openBook(edition,{memory});
  const book=open();
  let earned=0;
  for(const expected of ['win','loss']){
   const start=formation(book.profile,id),orders=[];
   let s=g.start(start);
   assert.ok(book.checkpoint(id,start,orders,s));
   for(let i=0;i<150&&!s.result;i++){
    const {order,to}=expected==='loss'?{order:'guard'}:nextOrder(s,g);
    s=advance(g,s,order,to);
    orders.push([order,to??null]);
    if(s.result)break;
    assert.ok(book.checkpoint(id,start,orders,s));
    if(i===1&&expected==='loss'){
     assert.ok(book.equip('job','ranger'));
     assert.equal(mara(restore(open().current.battles[id],g)).loadout.job,'warden');
    }
   }
   assert.equal(s.result,expected);
   const stale=open();
   assert.ok(book.checkpoint(id,start,orders,s));
   assert.ok(!stale.checkpoint(id,start,orders,s));
   assert.equal(stale.profile.training.jp.warden,earned);
   assert.ok(!stale.train('rally'));
   earned+=expected==='win'?24:8;
   assert.equal(book.profile.training.jp.warden,earned);
   assert.equal(book.profile.training.xp.warden,earned);
   assert.equal(book.profile.training.jp.ranger,0);
   assert.ok(book.save(2));
   assert.ok(book.checkpoint(id,start,orders,s));
   assert.ok(book.finish(id));
   assert.ok(book.checkpoint(id,start,orders,s));
   assert.ok(book.load(2));assert.ok(book.finish(id));
   assert.equal(open().profile.training.jp.warden,earned);
   assert.equal(book.profile.silver,76);
  }
  assert.equal(open().profile.training.job,'ranger');
 });
}

test('An invalid district, forged equipment or unrelated result does not grant an earlier seal',()=>{
 const p=verifiedTraining({varda:['firebird','quarry','daybreak'],learned:['writ'],active:'writ',
  job:'regent',weapon:'keylance',shield:'rainshield',xp:{regent:90},jp:{regent:90}});
 assert.equal(p.job,'warden');assert.equal(p.active,'');
 assert.equal(p.weapon,'sword');assert.equal(p.shield,'sun');assert.equal(p.jp.regent,0);
 assert.deepEqual(p.varda,[]);assert.deepEqual(p.learned,[]);
 assert.deepEqual(['win','loss','','ending'].map(trainingReward),[24,8,0,0]);
});

test('An empty deployment or an unrelated log cannot collect an old result',()=>{
 const memory=local(),book=openBook(2,{memory}),id='quarry',g=rules(survey(id));
 const start=formation(book.profile,id),s=g.start(start);
 assert.ok(book.checkpoint(id,start,[],s));
 assert.ok(!book.checkpoint(id,start,[],{...s,result:'loss'}));
 assert.ok(!book.checkpoint(id,start,[['guard',null],['guard',null]],{...s,result:'win'}));
 const orders=[['guard',null]];
 assert.ok(book.checkpoint(id,start,orders,advance(g,s,'guard')));
 orders[0][0]='strike';
 assert.ok(!book.checkpoint(id,start,[...orders,['guard',null]],{...s,result:'win'}));
 assert.equal(book.profile.training.xp.warden,0);
 assert.equal(book.profile.silver,48);
 assert.deepEqual(book.current.battles[id].orders,[['guard',null]]);
});
