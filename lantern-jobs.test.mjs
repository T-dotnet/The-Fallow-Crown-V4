import test from 'node:test';
import assert from 'node:assert/strict';
import {entry,preparePath} from './dist/lantern/journey.mjs';
import {fieldBag,fittingFor} from './dist/lantern/jobs.mjs';
import {openBook,formation} from './dist/lantern/book.mjs';
import {keyFor} from './dist/lantern/progress.mjs';
import {makeOverlay} from './dist/lantern/overlay.mjs';
import {rules} from './dist/lantern/combat.mjs';
import {board} from './dist/lantern/maps.mjs';
import {unit} from './dist/lantern/roster.mjs';
import {vestry} from './dist/varda/town-vestry.mjs';
import {restoreCompany} from './dist/varda/gear.mjs';
import {openCampaign} from './dist/varda/save.mjs';

const storage=()=>{
 const items=new Map();
 return {getItem:k=>items.get(k)??null,setItem:(k,v)=>items.set(k,v)};
};
const room=(book,act=4)=>fittingFor({act,book,returnTo:'village',returnHref:'village',preparation:id=>id});
function shelf(book,start){
 const fitting=room(book);
 const panel=vestry({fitting,start,link:fitting.link,press:(op,id,body)=>body,go:(url,body)=>body,
  commit:(next,note,focus,op)=>{
   assert.notEqual(next,book.profile.training,note);
   return fitting.save(...op);
  }});
 return {draw:()=>panel.render(book.profile.training),
  press:(op,id)=>panel.choose(op,id,book.profile.training,()=>{}),preview:()=>panel.outfit(book.profile.training)};
}

test('Jobs can return from a second fitting screen to either act and every original destination',()=>{
 const path=(at,to,flags)=>preparePath(at,to,new URLSearchParams(flags));
 for(const id of ['quarry','kiln','rampart','mooring'])assert.deepEqual(entry('jobs',id),{page:'jobs',battle:id});
 for(const from of ['battle','village','map']){
  const jobs=path(from,'jobs',{});
  assert.deepEqual(jobs,{back:from});
  const relics=path('jobs','relics',jobs);
  const gems=path('relics','gems',relics);
  assert.deepEqual(gems,{back:'relics',via:'jobs',origin:from});
  assert.deepEqual(path('gems','relics',gems),relics);
  assert.deepEqual(path('relics','jobs',relics),jobs);
 }
 assert.deepEqual(path('jobs','relics',{back:'relics',via:'village'}),{back:'village'});
 assert.deepEqual(path('jobs','back',{back:'map',via:'battle'}),{back:'battle'});
 assert.deepEqual(path('jobs','gems',{back:'jobs',via:'javascript:foo'}),{back:'jobs'});
 assert.deepEqual(path('jobs','gems',{back:'other',via:'battle'}),{back:'jobs'});
});

for(const edition of [1,2])test('Edition '+edition+' · the shared fitting room spends local JP and preserves earlier and opposite saves',()=>{
 const memory=storage(),early=openCampaign('?v='+edition,memory);
 assert.ok(early.save({...early.profile,xp:{warden:72},jp:{warden:72},silver:500}));
 const inherited=memory.getItem(early.key);
 const read=()=>openBook(edition,{memory,training:early.profile});
 const book=read(),ui=shelf(book);
 assert.match(ui.draw(),/72 JP/);
 ui.press('job','cantor');
 assert.equal(ui.preview().job,'cantor');
 assert.equal(memory.getItem(keyFor(edition)),null);
 assert.ok(ui.press('equip','cantor'));
 ui.press('tab','skills');ui.press('job','warden');
 for(const id of ['rally','riposte']){
  assert.equal(ui.press('learn',id),true);
  assert.equal(ui.press('apply',id),true);
 }
 assert.equal(book.profile.training.jp.warden,48);
 assert.equal(book.profile.training.xp.warden,72);
 ui.press('tab','gear');ui.press('piece','sabre');
 assert.match(ui.draw(),/Compare equipment/);
 assert.ok(ui.press('equip','sabre'));
 ui.press('slot','shield');ui.press('piece','kite');
 assert.ok(ui.press('equip','kite'));
 const p=read().profile;
 const mara=unit(rules(board('quarry')).start(formation(p,'quarry')),'mara');
 assert.deepEqual(mara.loadout,{job:'cantor',active:'rally',trait:'riposte',weapon:'sabre',shield:'kite'});
 assert.deepEqual(p.training,book.profile.training);
 assert.ok(book.save(0,'quarry'));
 ui.press('tab','skills');
 assert.ok(ui.press('remove','riposte'));
 assert.equal(read().profile.training.trait,'');
 assert.ok(book.load(0));assert.deepEqual(read().profile,p);
 assert.equal(memory.getItem(early.key),inherited);
 assert.equal(memory.getItem(keyFor(3-edition)),null);
 const before=memory.getItem(keyFor(edition));
 memory.setItem=()=>{throw Error('No more storage')};
 assert.equal(room(book).save('equip','job','warden'),false);
 assert.equal(room(book).save('train','fireproof'),false);
 assert.deepEqual(book.profile,p);
 assert.equal(memory.getItem(keyFor(edition)),before);
});

test('Only earned Varda workshop pieces enter the directory. The travelling kit lists the actual active heroes, goods and crew',()=>{
 const empty=openBook(1,{readonly:true});
 assert.match(fieldBag(empty.profile),/Ivo · Place 1[\s\S]*Sela · Place 2/);
 const locked=shelf(empty,'gear-watchblade');
 assert.equal(locked.preview().weapon,'sword');
 assert.doesNotMatch(locked.draw(),/Watch sword|Gilt Hide|Craft at/);
 const training=restoreCompany({materials:{blade:1},crafted:['fenhide'],bag:{tonic:24},party:['torch'],roster:['torch']},['cistern']);
 const book=openBook(1,{readonly:true,training});
 const loadout={...book.profile,goods:{flask:1,lens:1},party:['pilot'],roster:['pilot','mason'],
  gems:{ivo:{armor:'ice1'}},relics:{sela:'firebird'},cleared:['firebird']};
 assert.ok(book.write(loadout));
 const kit=shelf(book,'bag');
 for(const label of ['Tonic × 3','Riverglass lens','Luka Vale','Rime Pearl','Ashen Plume','Mara','Lida · Place 1','Place 2 · Open','village inn'])assert.ok(kit.draw().includes(label),label);
 assert.doesNotMatch(fieldBag(book.profile),/Pavel Flint|Ivo|Sela|Tonic × 24|workshop|Market/);
 const catalogue=room(book).gear.map(g=>g.id);
 assert.ok(catalogue.includes('watchblade')&&catalogue.includes('fenhide'));
 assert.ok(!catalogue.includes('watchshield')&&!catalogue.includes('hornblade'));
 const gear=shelf(book,'gear-watchblade');
 assert.match(gear.draw(),/Watch sword/);
 assert.equal(gear.preview().weapon,'watchblade');
 const jobs=shelf(book);
 jobs.draw();jobs.press('job','regent');
 assert.match(jobs.draw(),/2 Focus · 2 uses/);
});

test('Battle outcomes show the deployed job and its actual award even after a visit to the fitting room',()=>{
 const map=board('quarry'),g=rules(map);
 const book=openBook(1,{readonly:true,training:{xp:{warden:24},jp:{warden:24}}});
 const s=g.start(book.profile);
 assert.ok(book.equip('job','cantor'));
 const dialog={dataset:{},addEventListener(){},showModal(){this.open=true},querySelector:()=>null};
 const paint=makeOverlay({querySelector:()=>dialog},{board:map,rules:g,edition:1});
 for(const [open,amount] of [['win',24],['loss',8]]){
  paint({...s,result:open},{open,firstWin:true},{...book.profile,cleared:['quarry']});
  assert.ok(dialog.innerHTML.includes('Crown Warden · +'+amount+' JP'));
  assert.doesNotMatch(dialog.innerHTML,/Vesper Cantor/);
  if(open==='win')assert.match(dialog.innerHTML,/28 silver.*Chalk Eye/s);
 }
});
