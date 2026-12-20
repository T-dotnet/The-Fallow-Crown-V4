import test from 'node:test';
import assert from 'node:assert/strict';
import {formation,openBook} from './dist/lantern/book.mjs';
import {keyFor,release} from './dist/lantern/progress.mjs';
import {rules} from './dist/lantern/combat.mjs';
import {board} from './dist/lantern/maps.mjs';
import {finalBoard,finalIds} from './dist/lantern/finale-maps.mjs';
import {nextOrder} from './dist/lantern/auto.mjs';
import {makeOverlay} from './dist/lantern/overlay.mjs';
import {glyph} from './dist/lantern/hud-signs.mjs';
import {prize} from './dist/lantern/honours.mjs';
import {settleTraining,trainingSummary,verifiedTraining} from './dist/lantern/training.mjs';

const game=id=>rules(finalIds.includes(id)?finalBoard(id):board(id));
function sheet(edition,g,s,profile,settlement){
 const dialog={dataset:{},addEventListener(){},showModal(){this.open=true},querySelector:()=>null};
 const draw=makeOverlay({querySelector:()=>dialog},{board:g.board,rules:g,edition});
 const ui={open:s.result,settlement,firstWin:true};
 draw(s,ui,profile);
 const first=dialog.innerHTML;
 draw(s,ui,profile);
 assert.equal(dialog.innerHTML,first);
 return first;
}

for(const edition of [1,2])test('Edition '+edition+' · actual settlement on victory and defeat follows the original job',()=>{
 const id='quarry',g=game(id);
 const book=openBook(edition,{readonly:true,training:{xp:{warden:16}}});
 for(const result of ['win','loss']){
  const setup=formation(book.profile,id),log=[];
  let s=g.start(setup);
  assert.ok(book.checkpoint(id,setup,log,s));
  for(let i=0;i<150&&!s.result;i++){
   const {order,to}=result==='win'?nextOrder(s,g):{order:'guard'};
   const move=g.apply(s,order,to);
   assert.ok(move.ok);s=move.state;
   log.push([order,to??null]);
   if(!s.result)assert.ok(book.checkpoint(id,setup,log,s));
   if(result==='loss'&&i===1){
    assert.ok(book.equip('job','ranger'));
    assert.ok(book.train('riposte'));
   }
  }
  assert.equal(s.result,result);
  const held=book.current.battles[id],before=book.profile.training;
  assert.ok(book.checkpoint(id,setup,log,s));
  const training=trainingSummary(before,book.profile.training,held.formation);
  const snapshot=structuredClone(book.current);
  const text=sheet(edition,g,s,book.profile,{saved:true,training});
  assert.deepEqual(book.current,snapshot);
  assert.equal(training.id,'warden');
  assert.ok(text.includes('Crown Warden · +'+(result==='win'?24:8)+' JP'));
  if(result==='win'){
   assert.deepEqual(training.opened,['cantor','ranger']);
   assert.ok(text.split('<details')[0].includes(glyph('job-cantor')));
   assert.match(text,/Rank up · 1 → 2.*8 XP to rank 3.*New jobs.*Vesper Cantor.*Fen Ranger/s);
   assert.match(text,/28 silver.*Chalk Eye/s);
  }else{
   assert.equal(book.profile.training.job,'ranger');
   assert.deepEqual(training.opened,['duelist','mender']);
   assert.match(text,/Rank up · 2 → 3.*32 XP to rank 4.*New jobs.*Ash Duelist.*Field Mender/s);
   assert.doesNotMatch(text,/Fen Ranger|Vesper Cantor|silver/);
   assert.match(text,/data-restart/);
  }
 }
});

function render(id,result,raw,{saved=true,legacy=false,edition=2}={}){
 const g=game(id),before=verifiedTraining(raw);
 const start=legacy?{}:{training:before};
 const s={...g.start(start),result};
 const after=settleTraining(before,start,result);
 const training=saved?trainingSummary(before,after,start):null;
 return sheet(edition,g,s,{training:after,cleared:[id],silver:108},{saved,training});
}

test('A secret appears by name only at the moment its rank and trophy gates both open',()=>{
 for(const [id,job,xp,trophy,name] of [
  ['firebird','duelist',{warden:48,duelist:72,founder:24},'bell','Veil Dancer'],
  ['daybreak','storm',{warden:24,cantor:48,ranger:24,storm:40,scribe:48},'thresh','Star Witness']
 ]){
  for(const result of ['win','loss']){
   const old={job,xp},ready={...old,trophies:[trophy]};
   const earned=render(id,result,ready);
   assert.ok(earned.includes('New job')&&earned.includes(name));
   assert.ok(!render(id,result,old).includes(name));
   assert.ok(!render(id,result,{...ready,xp:{...xp,[job]:0}}).includes(name));
   assert.ok(!render(id,result,{...ready,xp:{...xp,[job]:120}}).includes(name));
   if(result==='win'){
    const gift=prize(id);
    assert.ok(earned.split('<details')[0].includes(glyph(gift.order)));
    assert.ok(earned.includes('<div class="lo-reward"><i>'+glyph('coin')+'</i><div><b>'));
    assert.ok(earned.includes(glyph(gift.order))&&earned.includes(gift.label));
    assert.ok(earned.includes(glyph(gift.mark))&&earned.includes(gift.relic));
   }
  }
 }
});

test('Partial and zero gains at the XP cap, failed writes and contracts do not claim false rewards',()=>{
 for(const id of ['kiln','mooring']){
  const max=Number.MAX_SAFE_INTEGER;
  const partial=render(id,'win',{xp:{warden:max-3}});
  assert.match(partial,/Crown Warden · \+3 JP.*Rank 5 · Highest rank/s);
  assert.match(partial,/Finish request.*data-go="village"/s);
  assert.doesNotMatch(partial,/New job|Rank up/);
  const capped=render(id,'loss',{xp:{warden:max}});
  assert.match(capped,/JP limit reached/);
  assert.doesNotMatch(capped,/New job|Rank up|\+\d+ JP/);
  for(const result of ['win','loss']){
   const missed=render(id,result,{xp:{warden:16}},{saved:false});
   assert.match(missed,/role="alert".*Could not save this result/s);
   assert.doesNotMatch(missed,/New job|Rank up|\+\d+ JP|silver/);
  }
 }
});

test('Resuming a pre-training formation credits Warden against the current record, without changing its kit',()=>{
 const id='quarry',g=game(id),edition=1;
 const old={version:release,edition,active:id,profile:{training:{job:'ranger',xp:{warden:40}}},
  battles:{[id]:{formation:{},orders:[['guard',null]]}}};
 const memory={getItem:key=>key===keyFor(edition)?JSON.stringify(old):null};
 const book=openBook(edition,{readonly:true,memory});
 const before=book.profile.training,deployed=book.current.battles[id].formation;
 assert.ok(!deployed.training);
 const state={...g.start(deployed),result:'loss'};
 assert.ok(book.checkpoint(id,deployed,[['guard',null],['guard',null]],state));
 const training=trainingSummary(before,book.profile.training,deployed);
 assert.deepEqual(training,{id:'warden',gain:8,from:2,to:3,remaining:32,opened:['duelist','mender']});
 const text=sheet(edition,g,state,book.profile,{saved:true,training});
 assert.match(text,/Crown Warden · \+8 JP.*Rank up · 2 → 3/s);
 assert.ok(!deployed.training);
});
