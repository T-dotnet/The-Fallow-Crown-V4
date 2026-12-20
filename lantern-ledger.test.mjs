import test from 'node:test';
import assert from 'node:assert/strict';
import {ledgerMarkup,mountLedger} from './dist/lantern/ledger.mjs';
import {chapters,contracts,ending} from './dist/lantern/story.mjs';
import {encounter} from './dist/lantern/roster.mjs';
import {board} from './dist/lantern/maps.mjs';
import {finalBoard} from './dist/lantern/finale-maps.mjs';
import {battlePainting} from './dist/lantern/loading.mjs';

const fail=()=>assert.fail('Rendering must not write a save or open a chapter');
const actions={save:fail,load:fail,go:fail,back:fail};
const diary=(id,profile,edition=1)=>ledgerMarkup({...actions,slots:fail,screen:'diary',id,profile,edition});
const entry=html=>html.match(/<article class="ll-page">[^]*?<\/article>/)[0];
const disabled=(html,name)=>html.match(new RegExp('<button [^>]*data-do="'+name+'"[^>]*>'))[0].includes('disabled');
const slotTags=html=>Array.from(html.matchAll(/<button [^>]*data-slot="([0-9])"[^>]*>/g),m=>[m[1],m[0].includes('disabled')]);
const frozen=ids=>Object.freeze(ids);

for(const edition of [1,2]){
 test('Edition '+edition+' indexes both requests and locks each film until its own milestone',()=>{
  for(const c of contracts){
   const locked=diary(c.id,{},edition);
   assert.equal(disabled(locked,'prelude'),true);
   assert.equal(disabled(locked,'scene'),true);
   assert.equal(disabled(locked,'ending'),true);
   assert.match(entry(locked),/Take the request/);
   assert.ok(!locked.includes(c.title));
   const reached=diary(c.id,{reached:[c.id]},edition);
   assert.equal(disabled(reached,'prelude'),false);
   assert.equal(disabled(reached,'scene'),false);
   assert.equal(disabled(reached,'ending'),true);
   assert.ok(reached.includes('data-leaf="'+c.id+'" aria-current="page"'));
   assert.equal([...reached.matchAll(/data-leaf=/g)].length,9);
   assert.match(reached,/0 \/ 7 entries.*1 \/ 2 requests/);
   assert.ok(entry(reached).includes(c.opening[0][1]));
   assert.ok(entry(reached).includes(c.tip));
   assert.ok(entry(reached).includes(battlePainting(c.id).image));
   assert.doesNotMatch(reached,/undefined|NaN/);
   for(const u of encounter(board(c.id)).units.filter(u=>u.side==='enemy')){
    assert.ok(entry(reached).includes(u.name));
    assert.ok(entry(reached).includes(u.tactic));
   }
   const restored=diary(c.id,{cleared:[c.id]},edition);
   assert.equal(disabled(restored,'ending'),false);
   assert.ok(entry(restored).includes(ending[c.id][0][1]));
   const other=contracts.find(x=>x.id!==c.id);
   assert.equal(disabled(diary(other.id,{cleared:[c.id]},edition),'prelude'),true);
  }
 });
 test('Acts IV and V V'+edition+' number manual saves from one while addressing four zero-based slots',()=>{
  const profile=Object.freeze({cleared:frozen(['quarry','quarry','rimeway','feast'])});
  const updated=Date.UTC(2026,5,2,10,28);
  const slots=()=>frozen([null,
   {active:'stormlift',updated,profile,battles:{stormlift:{orders:[['move','A5']]}}},
   {active:'firebird',ending:'firebird',updated,profile,battles:{}},null]);
  const view=screen=>ledgerMarkup({...actions,screen,edition,slots,profile});
  const save=view('save'),load=view('load');
  assert.equal(save.match(/class="sigil sigil-save"/g)?.length,4);
  assert.equal(load.match(/class="sigil sigil-load"/g)?.length,4);
  assert.deepEqual(slotTags(load),[['0',true],['1',false],['2',false],['3',true]]);
  assert.deepEqual(slotTags(save),[['0',false],['1',false],['2',false],['3',false]]);
  for(const html of [load,save]){
   assert.ok(html.includes('Version '+edition));
   assert.match(html,/Slot <\/span>1/);
   assert.match(html,/Slot <\/span>4/);
   assert.match(html,/Stormlift[\s\S]*In battle · 2\/7 victories · 6 gems/);
   assert.match(html,/Lantern Gate[\s\S]*Ending · 2\/7 victories · 6 gems/);
   assert.match(html,/<dialog aria-labelledby="ll-question" aria-describedby="ll-reason">/);
   assert.match(html,/data-do="cancel" autofocus/);
  }
  assert.match(save,/class="ll-confirm">Replace/);
  assert.match(load,/class="ll-confirm">Load/);
 });

 test('Acts IV and V V'+edition+' keep an isolated visit from exposing other locations or ending films',()=>{
  for(const c of chapters){
   const profile=Object.freeze({cleared:frozen([]),reached:frozen([c.id,c.id,'unknown'])});
   const html=diary(c.id,profile,edition);
   assert.ok(html.includes('1 / 7 entries'));
   assert.ok(html.includes('data-do="earlier"'));
   assert.match(html,/aria-current="page"/);
   assert.equal(disabled(html,'scene'),false);
   assert.equal(disabled(html,'ending'),true);
   const leaf=entry(html);
   assert.ok(leaf.includes(c.tip));
   assert.ok(leaf.includes(c.opening[0][1]));
   const picture=leaf.match(/<img class="ll-art"[^>]+>/)[0];
   assert.ok(picture.includes('/lantern/art/'+c.id+'.webp'));
   assert.ok(picture.includes('object-position:'+battlePainting(c.id).portrait));
   assert.doesNotMatch(picture,/scale:|translate:/);
   assert.ok(!leaf.includes(ending[c.id][0][1]));
   const enemies=encounter((c.act===4?board:finalBoard)(c.id)).units.filter(u=>u.side==='enemy');
   for(const u of enemies){
    assert.ok(leaf.includes(u.name),u.name);
    assert.ok(leaf.includes(u.tactic),u.tactic);
   }
   for(const other of chapters){
    if(other===c)continue;
    assert.ok(!html.includes(other.title),other.title);
    assert.ok(!html.includes('/lantern/art/'+other.id+'.webp'));
    const sealed=entry(diary(other.id,profile,edition));
    assert.equal(disabled(sealed,'scene'),true);
    assert.equal(disabled(sealed,'ending'),true);
    assert.doesNotMatch(sealed,/ll-art|ll-foes|<blockquote>/);
    assert.match(sealed,/Win the battle to unlock its ending/);
   }
  }
 });

 test('Acts IV and V V'+edition+' restore both films from victories predating the reached list',()=>{
  for(const c of chapters){
   const restored=diary(c.id,Object.freeze({cleared:frozen([c.id])}),edition);
   assert.equal(disabled(restored,'scene'),false);
   assert.equal(disabled(restored,'ending'),false);
   assert.ok(entry(restored).includes(ending[c.id][0][1]));
  }
 });
}
test('Unknown records cannot inject markup or disclose a future entry',()=>{
 const bad='<img src=x onerror="throw 1">';
 const profile={cleared:[bad],reached:[bad]};
 const html=diary(bad,profile);
 assert.ok(!html.includes(bad));
 assert.match(html,/0 \/ 7 entries/);
 assert.doesNotMatch(html,/ll-art|ll-foes/);
 const slots=()=>[{active:bad,ending:bad,updated:bad,battles:{},profile},null,null,null];
 const load=ledgerMarkup({...actions,screen:'load',edition:bad,slots,profile});
 assert.ok(!load.includes(bad));
 assert.doesNotMatch(load,/Invalid Date|undefined/);
});

test('Replay buttons choose the correct opening film and return to the diary without advancing the story',t=>{
 const windowBefore=globalThis.window,documentBefore=globalThis.document;
 t.after(()=>{
  if(windowBefore===undefined)delete globalThis.window;else globalThis.window=windowBefore;
  if(documentBefore===undefined)delete globalThis.document;else globalThis.document=documentBefore;
 });
 globalThis.window=new EventTarget();
 globalThis.document={};
 for(const c of [...chapters,...contracts]){
  const back={back:'diary',replay:'1',returnLeaf:c.id};
  const film=c.act===4?'quarry':'rampart',calls=[];
  let click;
  const root={
   querySelector:q=>q==='[data-leaf="'+c.id+'"]'?{scrollIntoView(){}}:null,
   addEventListener:(event,fn)=>{if(event==='click')click=fn}
  };
  const ctx={...actions,screen:'diary',id:c.id,profile:{cleared:[c.id]},go:(...args)=>calls.push(args)};
  const close=mountLedger(root,ctx);
  for(const page of ['prelude','scene','ending','epilogue'])click({target:{closest:()=>({dataset:{do:page}})}});
  const expected=[['prelude',film,back],['scene',c.id,back],['ending',c.id,back]];
  if(c.id==='daybreak')expected.push(['epilogue',c.id,back]);
  assert.deepEqual(calls,expected);
  close();
  calls.length=0;
  const locked=mountLedger(root,{...ctx,profile:{}});
  for(const page of ['prelude','scene','ending','epilogue'])click({target:{closest:()=>({dataset:{do:page}})}});
  assert.deepEqual(calls,[]);
  locked();
 }
});
