import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {partIcon} from './dist/shrine/hud.mjs';
import {relicCuts,relicIcon} from './dist/shrine/relic-icons.mjs';
import {seats as bell} from './dist/shrine/basilica-board.mjs';
import {seats as thresher,thresherCuts} from './dist/shrine/thresher-board.mjs';
import {atlasPins} from './dist/shrine/atlas-view.mjs';
import {route,markup} from './dist/lantern/atlas.mjs';

test('Both classic standards and all eight targetable parts have distinct, tintable cuts',()=>{
 const art=new Set();
 for(const seats of [bell,thresher])for(const id of ['bell',...Object.keys(seats)]){
  const svg=partIcon(id);
  assert.match(svg,/class="sigil bh-relic"/);
  assert.match(svg,/aria-hidden="true" focusable="false" viewBox="0 0 32 32"/);
  const cut=seats===bell?svg.slice(svg.indexOf('>')+1,-6):thresherCuts[id];
  assert.match(cut,/currentColor/,id);
  assert.match(cut,/--sigil-highlight/,id);
  assert.doesNotMatch(cut,/\bid=|href=|<filter|<image|url\(|undefined|NaN/i,id);
  art.add(cut);
 }
 assert.equal(art.size,10);
});

test('A boss portrait never swaps the Bell and Thresher when the same limb ID is reused',()=>{
 const bellParts=relicCuts(),millParts=relicCuts(true);
 for(const id of ['bell',...Object.keys(bell)]){
  assert.equal(relicIcon(bellParts,id),partIcon(id));
  const mill=relicIcon(millParts,id);
  assert.ok(mill.includes(thresherCuts[id]));
  assert.ok(!mill.includes(bellParts[id]));
 }
 for(const key of ['mire','__proto__','toString'])assert.equal(relicIcon(millParts,key),'');
 assert.equal(relicIcon(null,'heart'),'');
});

test('Numbered seals retain the battle status independently of the Heroic seal and edge arrow',t=>{
 const before=globalThis.document;
 globalThis.document={documentElement:{dataset:{campaign:'true',edition:'v3'}}};
 t.after(()=>before===undefined?delete globalThis.document:globalThis.document=before);
 const road=route({act:4,profile:{cleared:['quarry','rimeway']},heldIds:['rimeway']});
 const pins=markup(road).match(/<button [^>]*data-act="site".*?<\/button>/g);
 for(const [id,state,sign] of [['quarry','cleared','confirm'],['rimeway','resumable','play']]){
  const pin=pins.find(html=>html.includes('data-anchor="'+id+'"'));
  assert.ok(pin.includes('class="site '+state));
  assert.ok(pin.includes('sigil-'+sign));
  assert.ok(pin.includes('class="hc-seal"'));
 }
 const points=road.available.map(({id},i)=>({id,width:130,height:34,x:57+i*110,y:70}));
 for(const chip of [34,36]){
  const positions=atlasPins(points,{left:0,right:320,width:320,top:0,bottom:180},[],chip,true);
  for(const id of ['quarry','rimeway'])assert.equal(positions.get(id).compact,true);
 }
 const css=readFileSync(new URL('./dist/shrine/ledger.css',import.meta.url),'utf8');
 const badge=css.match(/\.site\.index:is\(([^)]+)\):not\(\.quay,\.bearing\)\s*>\s*i\s*\{([^}]+)\}/);
 assert.ok(badge,'Show status only on compact pins without a bearing or village icon');
 assert.deepEqual(badge[1].split(',').sort(),['.cleared','.locked','.resumable']);
 assert.match(badge[2],/display:flex/);
 assert.match(badge[2],/position:absolute/);
 assert.match(badge[2],/pointer-events:none/);
 assert.match(css,/\.site\.index:not\(\.quay\):after\{content:attr\(data-n\)/);
});
