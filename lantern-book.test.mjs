import test from 'node:test';
import assert from 'node:assert/strict';
import {openBook,restore,award,formation} from './dist/lantern/book.mjs';
import {progress,inBattle,keyFor} from './dist/lantern/progress.mjs';
import {chapters} from './dist/lantern/story.mjs';
import {survey} from './dist/lantern/survey.mjs';
import {rules} from './dist/lantern/combat.mjs';
import {nextOrder} from './dist/lantern/auto.mjs';
import {unit} from './dist/lantern/roster.mjs';
import {attach} from './dist/lantern/honours.mjs';

function local(){
 const data=new Map();
 return {getItem:key=>data.get(key)??null,setItem:(key,value)=>data.set(key,value)};
}
function order(g,s,name,to){
 const result=g.apply(s,name,to);
 assert.ok(result.ok,[s.id,name,result.reason].join(' '));
 return result.state;
}

for(const v of [1,2]){
 test('Edition '+v+' offers the opening until a command has been committed, for every field',()=>{
  const memory=local(),book=openBook(v,{memory});
  for(const {id} of chapters){
   const g=rules(survey(id)),p=formation(book.profile,id),s=g.start(p);
   assert.ok(book.checkpoint(id,p,[],s));
   assert.deepEqual(progress(v,memory).pending,[]);
   const to=g.menu(s).find(c=>c.id==='move').tiles[0];
   const moved=order(g,s,'move',to),log=[['move',to]];
   assert.ok(book.checkpoint(id,p,log,moved));
   assert.deepEqual(progress(v,memory).pending,[id]);
   const copy=openBook(v,{memory});
   assert.deepEqual(restore(copy.current.battles[id],g),moved);
   const back=order(g,moved,'undo');
   assert.ok(book.checkpoint(id,p,[...log,['undo',null]],back));
   assert.deepEqual(progress(v,memory).pending,[]);
   assert.equal(unit(back,'mara').at,unit(s,'mara').at);
   assert.deepEqual(progress(3-v,memory).pending,[]);
  }
 });
 test('Edition '+v+' can reload midway through every fight and retains a single victory film',()=>{
  const memory=local();
  let book=openBook(v,{memory,inherited:['vesna','harvest','not-a-summon']});
  assert.deepEqual(book.profile.prior,['vesna','harvest']);
  for(const {id} of chapters){
   const g=rules(survey(id)),p=formation(book.profile,id),log=[];
   let s=g.start(p),reloaded=false;
   for(let i=0;i<160&&!s.result;i++){
    const {order:name,to}=nextOrder(s,g);
    s=order(g,s,name,to);
    log.push([name,to??null]);
    assert.ok(book.checkpoint(id,p,log,s));
    if(i===3&&!s.result){
     assert.ok(book.save(1,id));
     book=openBook(v,{memory});
     assert.equal(book.active,id);
     assert.deepEqual(restore(book.current.battles[id],g),s);
     assert.equal(book.slots()[1].battles[id].orders.length,4);
     reloaded=true;
    }
   }
   assert.ok(reloaded,id);
   assert.equal(s.result,'win',id);
   assert.equal(book.current.ending,id);
   assert.equal(book.current.battles[id],undefined);
   assert.ok(book.save(3));
   assert.ok(book.load(1));
   assert.equal(book.current.ending,'');
   assert.ok(book.load(3));
   assert.equal(progress(v,memory).ending,id);
   assert.equal(book.profile.cleared.filter(c=>c===id).length,1);
   assert.ok(book.finish(id));
   assert.equal(openBook(v,{memory}).current.ending,'');
  }
  assert.equal(book.profile.cleared.length,7);
 });
}
test('Broken supports weaken only the next phase and rescued crews survive a replay',()=>{
 const memory=local(),book=openBook(1,{memory});
 const g=id=>rules(survey(id)).start(formation(book.profile,id));
 const win=(id,parts=[],evacuated=0)=>{
  const s=g(id);s.result='win';s.evacuated=evacuated;
  for(const name of parts)unit(s,name).hp=0;
  assert.ok(book.checkpoint(id,formation(book.profile,id),[],s));
 };
 win('firebird');win('rampart',['left']);
 const vault=g('seedvault');
 assert.equal(unit(vault,'left').hp,9);
 assert.equal(unit(vault,'right').hp,18);
 const hero=unit(g('daybreak'),'mara').hp;
 win('seedvault',['right'],2);win('seedvault',[],0);
 assert.equal(unit(g('daybreak'),'left').hp,23);
 assert.equal(unit(g('daybreak'),'right').hp,12);
 assert.equal(unit(g('daybreak'),'mara').hp,hero+6);
 assert.equal(unit(g('rampart'),'left').hp,19);
 assert.deepEqual(award(book.profile,{id:'daybreak',result:'loss'}),book.profile);
 assert.deepEqual(openBook(1,{memory}).profile,book.profile);
});
test('Each suspended battle remembers its own equipment and other tabs cannot replace it',()=>{
 const memory=local(),g=rules(survey('quarry'));
 const a=openBook(2,{memory}),b=openBook(2,{memory});
 const plan=formation(a.profile,'quarry'),s=order(g,g.start(plan),'guard');
 assert.ok(a.checkpoint('quarry',plan,[['guard',null]],s));
 assert.ok(!b.seen('stormlift'));assert.ok(b.save(0));
 assert.deepEqual(progress(2,memory).pending,['quarry']);
 assert.ok(!b.load(0));
 const p={...a.profile,cleared:['daybreak']};
 assert.ok(a.write({...p,relics:attach(p,'mara','daybreak')}));
 const again=openBook(2,{memory});
 assert.deepEqual(restore(again.current.battles.quarry,g),s);
 assert.equal(unit(g.start(again.profile),'mara').maxAP,4);
 assert.equal(unit(s,'mara').maxAP,3);
 assert.ok(!again.save(-1));assert.ok(!again.load(4));
 assert.equal(restore({formation:plan,orders:[['move','Z99']]},g),null);
});
test('Invalid records, read-only capture and unavailable storage do not replace the saves',()=>{
 assert.equal(inBattle({orders:[]}),false);
 assert.equal(inBattle({orders:[['move','B6'],['undo'],['guard']]}),true);
 assert.equal(inBattle({orders:[['move','B6'],['undo'],['move','B7'],['undo']]}),false);
 const memory=local(),key=keyFor(2);memory.setItem(key,'{');
 const view=openBook(2,{memory,readonly:true});
 assert.ok(view.seen('rimeway'));assert.ok(!view.save(0));
 assert.equal(memory.getItem(key),'{');
 const bad=openBook(1,{memory:{getItem(){throw Error('disabled')}}});
 assert.ok(!bad.seen('quarry'));
 assert.deepEqual(bad.profile.reached,['quarry']);
});
