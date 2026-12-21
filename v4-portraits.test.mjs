import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {paintedPortrait,unitPortrait} from './dist/shrine/portraits.mjs';
import {actor,turnStrip} from './dist/v3/command/field.mjs';
import {start as choir} from './dist/v2/rules.mjs';
import {start as glassfen} from './dist/v2/glassfen/rules.mjs';
import {campaignIds,campaignBoard} from './dist/v2/acts/boards.mjs';
import {roadRules} from './dist/v2/acts/roads.mjs';
import {bossRules} from './dist/v2/acts/bosses.mjs';
import {ids,board} from './dist/varda/maps.mjs';
import {rules} from './dist/varda/combat.mjs';
import {portrait as capital} from './dist/varda/hud-art.mjs';
import {portrait as lantern} from './dist/lantern/hud-signs.mjs';
import {survey} from './dist/lantern/survey.mjs';
import {residents} from './dist/lantern/roster.mjs';
import {rules as lanternRules} from './dist/lantern/combat.mjs';
import {legend} from './dist/v3/heroic/legend.mjs';

function visit(t){
 const dataset={edition:'v3',campaign:'true',illumination:'v4'};
 globalThis.document={documentElement:{dataset}};
 t.after(()=>delete globalThis.document);
 return dataset;
}
const foes=state=>state.units.filter(u=>u.side==='enemy');
const url=key=>'/v4/art/diary/'+key+'.webp';

test('V4 uses the same face in turn order, the active locket and district inspections',t=>{
 visit(t);
 const check=(state,inspect)=>{
  const strip=turnStrip(state,()=>'fallback');
  for(const u of foes(state)){
   const src=unitPortrait(u);
   assert.ok(src.startsWith('/v4/art/diary/'),u.name);
   assert.ok(existsSync(new URL('./dist'+src,import.meta.url)),src);
   assert.ok(strip.includes(src),u.name);
   assert.ok(actor(u,'fallback').includes(src),u.name);
   if(inspect)assert.ok(inspect(u).includes(src),u.name);
  }
 };
 check(choir());
 check(glassfen());
 for(const id of campaignIds){
  const b=campaignBoard(id);
  if(!b.boss)check(roadRules(b).start());
 }
 for(const id of ids)check(rules(board(id)).start(),capital);
 for(const id of Object.keys(residents))check(lanternRules(survey(id)).start(),lantern);
});

test('V4 reuses names across dialogue and combat without confusing opponents with the same unit ID',async t=>{
 const dataset=visit(t);
 const {artisan,headshot}=await import('./dist/varda/town-faces.mjs?portraits');
 assert.equal(artisan,url('anka'));
 assert.equal(headshot('Veyra'),url('veyra'));
 assert.equal(paintedPortrait('Sera'),url('sera'));
 assert.equal(paintedPortrait('Vesna'),url('queen'));
 assert.equal(paintedPortrait('Fen Warden'),url('glassfen-mire'));
 const opponent=name=>({name,id:'thorn',side:'enemy'});
 for(const [name,file] of [['Thornback','glassfen-thorn'],['Night Hound','hound'],['Rime Wolf','wolf'],
  ['Water Ram','ram'],['Honey Bear','bear'],['Geode aurochs','ox'],['Voltaic eel','eel']]){
  assert.equal(unitPortrait(opponent(name)),url(file));
 }
 for(const name of ['Mara','wolf','unknown','toString'])assert.equal(unitPortrait(opponent(name)),'');
 assert.equal(unitPortrait({side:'neutral',name:'Veyra'}),'');
 delete dataset.illumination;
 assert.equal(paintedPortrait('Sera'),'');
 assert.equal(unitPortrait(opponent('Thornback')),'');
 assert.match(capital(opponent('Night Hound')),/src="\/varda\/portraits\/hound\.webp"/);
 assert.match(lantern(opponent('Voltaic eel')),/class="effigy"/);
});

test('V4 preserves the dedicated seals on machines, boss parts and Heroic encounters',t=>{
 visit(t);
 for(const id of ['bell','thresh']){
  for(const u of foes(bossRules(campaignBoard(id)).start()))assert.equal(unitPortrait(u),'');
 }
 for(const heroic of [false,true]){
  const ids=heroic?Object.keys(legend):['firebird','rampart','seedvault','daybreak'];
  for(const id of ids){
   for(const u of foes(lanternRules(survey(id,heroic)).start())){
    const file=!heroic&&u.id==='boss'?(id==='firebird'?'phoenix':'dask'):'';
    assert.equal(unitPortrait(u),file?url(file):'',u.name);
    if(!file)assert.match(lantern(u),/class="effigy"/);
   }
  }
 }
});
