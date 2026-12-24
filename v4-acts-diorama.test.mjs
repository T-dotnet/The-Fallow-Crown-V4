import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {themes} from './dist/v4/diorama/acts/themes.mjs';
import {recipes} from './dist/v4/diorama/acts/plants.mjs';
import {campaignIds} from './dist/v2/acts/boards.mjs';

const dir=new URL('./dist/v4/diorama/',import.meta.url),read=p=>readFileSync(new URL(p,dir),'utf8');
const map=p=>JSON.parse(read(p).match(/<script type="importmap">([^]*?)<\/script>/)[1]);
const hex=/^[0-9a-f]{6}$/;

test('Every dressed crossing is a real battle with surfaces, light and water',()=>{
 for(const [id,t] of Object.entries(themes)){
  assert.ok(campaignIds.includes(id),id);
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
test('The battles share one performance, and it can still reach the original',()=>{
 for(const page of ['play','phoenix','acts']){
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
