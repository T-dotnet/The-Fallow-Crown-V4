import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const read=path=>readFileSync(new URL('dist/'+path,import.meta.url),'utf8');

test('the company dais opens on the campaign save, not the diorama practice save',()=>{
 const page=read('v4/company/stone.html');
 assert.match(page,/\/v4\/diorama\/company\/company\.mjs/);
 assert.doesNotMatch(page,/private-save|veteran/);
 assert.match(read('v4/diorama/company/company.mjs'),/company\(new URLSearchParams\(location\.search\)\)/);
});

test('every battle page wears the light console that matches its command bar',()=>{
 for(const [file,style] of [['acts/battle.html','acts'],['first/index.html','acts'],['glassfen/index.html','play'],
   ['choir/index.html','acts'],['lantern/index.html','acts'],['varda/index.html','acts']]){
  const page=read('v4/'+file);
  assert.ok(page.includes('/v4/diorama/'+style+'/battle.css'),file);
  assert.ok(page.includes('/v4/diorama/realm/gilding.css'),file);
 }
});
