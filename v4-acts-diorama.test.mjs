import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {themes,nave} from './dist/v4/diorama/acts/themes.mjs';
import {capital} from './dist/v4/diorama/acts/capital.mjs';
import {heights} from './dist/v4/diorama/acts/heights.mjs';
import {depths} from './dist/v4/diorama/acts/depths.mjs';
import {themes as regions} from './dist/dungeon/bestiary.mjs';
import {stone} from './dist/v4/diorama/acts/stone.mjs';
import {recipes} from './dist/v4/diorama/acts/plants.mjs';
import {campaignIds} from './dist/v2/acts/boards.mjs';

const dir=new URL('./dist/v4/diorama/',import.meta.url),read=p=>readFileSync(new URL(p,dir),'utf8');
const map=p=>JSON.parse(read(p).match(/<script type="importmap">([^]*?)<\/script>/)[1]);
const hex=/^[0-9a-f]{6}$/;

test('Alder Ford and every campaign stage skip the dungeon painter',async t=>{
 const saved={document:globalThis.document,location:globalThis.location};
 t.after(()=>{for(const [k,v] of Object.entries(saved))if(v===undefined)delete globalThis[k];else globalThis[k]=v});
 for(const [region,id] of [['','ford'],['','scales'],['choir','choir'],['varda','feast'],['lantern','quarry'],['lantern','daybreak']]){
  globalThis.document={documentElement:{dataset:region?{region}:{}}};
  globalThis.location={search:'?battle='+id};
  const {plan,theme}=await import('./dist/v4/diorama/acts/themes.mjs?stage='+id);
  assert.deepEqual(theme,({choir:nave,...themes,...capital,...heights})[id],id);
  assert.equal(plan.studio,undefined,id);
  assert.doesNotThrow(()=>plan.studio?.prepare({}),id);
 }
});

test('Every dressed crossing is a real battle with surfaces, light and water',()=>{
 for(const [id,t] of [themes,capital,heights,{choir:nave},depths].flatMap(Object.entries)){
  if(themes[id]===t)assert.ok(campaignIds.includes(id),id);
  for(const layer of t.layers){
   const name=layer.split('=').at(-1);
   assert.ok(['scans/','realm/scans/','acts/scans/'].some(d=>existsSync(new URL(d+name+'.webp',dir))&&existsSync(new URL(d+name+'-relief.jpg',dir))),id+' '+name);
  }
  for(const part of ['wall','top','cover','shore']){
   assert.ok(t.layers.some(l=>l.startsWith(part+'=')),id+' '+part);
   assert.match(t[part].colour,hex,id+' '+part);
  }
  for(const k of ['sun','sky','ground','lamp'])assert.equal(t.light[k].length,3,id+' '+k);
  for(const k of ['deep','shoal','sky','haze'])assert.match(t.water[k],hex,id+' '+k);
  for(const [name,p] of Object.entries(t.plants))assert.equal(typeof recipes[p.kind],'function',id+' '+name);
  assert.ok(t.lamps<=9,id+': the tenth lamp is the flash of a blow');
 }
});
test('Act I is dressed from the ford to the bell',()=>{
 for(const id of ['ford','ferry','archive','kiln','gate','bell'])assert.ok(themes[id],id);
});
test('Act II is dressed from the scales to the thresher, with its three contracts',()=>{
 for(const id of ['scales','furrow','orchard','weir','mill','letter','rope','thresh','honey','saltroad','gorge'])assert.ok(themes[id],id);
 assert.deepEqual(campaignIds.filter(id=>id!=='glassfen'&&!themes[id]),[]);
});
test('Acts III to V are dressed, and every floor has a measured colour',()=>{
 assert.deepEqual(Object.keys(capital),['feast','witness','dye','cistern','glass','hospice','lastkey','courier','salvage','toll']);
 // The phoenix has a page of her own.
 assert.deepEqual(Object.keys(heights),['quarry','rimeway','stormlift','kiln','mooring','rampart','seedvault','daybreak']);
 for(const [id,t] of [themes,capital,heights,{choir:nave},depths].flatMap(Object.entries)){
  assert.doesNotThrow(()=>stone(t),id);
  // Planks and rails are drawn with this photograph on every map.
  assert.ok(t.layers.includes('timber'),id);
 }
});
test('Each act opens its own dressed maps',()=>{
 for(const page of ['varda','lantern']){
  const html=read(page+'/index.html');
  assert.match(html,new RegExp('data-region="'+page+'"'));assert.match(html,/realm\/private-save\.js/);assert.match(html,/realm\/gilding\.css/);
  assert.equal(map(page+'/index.html').imports['/'+page+'/scene.mjs'],'/v4/diorama/'+page+'/scene.mjs');
 }
});
test('The battles share one performance, and it can still reach the original',()=>{
 for(const page of ['play','phoenix','acts','choir','varda','lantern']){
  const {imports,scopes}=map(page+'/index.html');
  assert.equal(imports['/shrine/motion.mjs'],'/v4/diorama/realm/performance.mjs',page);
  // Each module a page replaces must stay reachable from the study.
  for(const k of Object.keys(imports).filter(k=>scopes['/v4/diorama/'][k]))assert.equal(scopes['/v4/diorama/'][k],k,page);
  assert.equal(scopes['/v4/diorama/']['/shrine/motion.mjs'],'/shrine/motion.mjs',page);
 }
});
test('The crossings keep their own save and the shared stylesheet',()=>{
 const html=read('acts/index.html');
 for(const f of [/private-save\.js/,/realm\/gilding\.css/,/data-diorama="acts"/])assert.match(html,f);
});
test('The Sunken Choir and the four heroic rematches open on the same stage',()=>{
 const html=read('choir/index.html');
 for(const f of [/private-save\.js/,/realm\/gilding\.css/,/data-region="choir"/])assert.match(html,f);
 assert.equal(map('choir/index.html').imports['/v2/scene.mjs'],'/v4/diorama/choir/scene.mjs');
 // A rematch is dressed like the battle it returns to, and writes only
 // after the private drawer has replaced the campaign's.
 for(const id of ['quarry','rimeway','stormlift','daybreak'])assert.ok(heights[id],id);
 const page=read('lantern/index.html');
 assert.ok(page.indexOf('private-save.js')<page.indexOf("'fallow.lantern.2'"));
});
test('The patrols of Acts IV and V carry the added weight',()=>{
 assert.equal(map('lantern/index.html').imports['/lantern/foes.mjs'],'/v4/diorama/lantern/foes.mjs');
 const own=read('lantern/foes.mjs'),game=readFileSync(new URL('./dist/lantern/foes.mjs',import.meta.url),'utf8');
 for(const type of ['wolf','mason','sentinel','eel','duelist','kite','bull','crane','coil']){assert.ok(own.includes(type+':{reach'),type);assert.ok(game.includes(type),type)}
});
test('Every region under the river is dressed, and its page stages the dungeon',()=>{
 assert.deepEqual(Object.keys(depths),regions.map(r=>r.id));
 const html=read('dungeon/index.html'),{imports,scopes}=map('dungeon/index.html');
 for(const f of [/data-region="dungeon"/,/data-encounter="dungeon"/,/realm\/private-save\.js/,/realm\/gilding\.css/])assert.match(html,f);
 // The halls are fought with the modules of Acts IV and V.
 assert.deepEqual({imports,scopes},map('lantern/index.html'));
});
