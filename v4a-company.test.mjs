import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const read=path=>readFileSync(new URL('dist/'+path,import.meta.url),'utf8');

test('the company dais opens on the campaign save, not the diorama practice save',()=>{
 const page=read('v4/company/stone.html');
 assert.match(page,/\/v4\/diorama\/company\/company\.mjs/);
 assert.doesNotMatch(page,/private-save|veteran/);
 const code=read('v4/diorama/company/company.mjs');
 assert.match(code,/asked=new URLSearchParams\(location\.search\),book=company\(asked\)/);
 assert.doesNotMatch(code,/__place|\/v4\/diorama\/(village|phoenix)\/|'\/v3\//,'no study doors and no V3 addresses');
});

test('the company keeps the bag, camp supports and party swap of V4',()=>{
 const code=read('v4/diorama/company/company.mjs');
 for(const piece of [/tool\('bag','Bag','bag'\)/,/tool\('supports','Supports','hire'\)/,/data-act="swap"/])assert.match(code,piece);
});

test('every battle page wears the light console that matches its command bar',()=>{
 for(const [file,style] of [['acts/battle.html','acts'],['first/index.html','acts'],['glassfen/index.html','play'],
   ['choir/index.html','acts'],['lantern/index.html','acts'],['varda/index.html','acts']]){
  const page=read('v4/'+file);
  assert.ok(page.includes('/v4/diorama/'+style+'/battle.css'),file);
  assert.ok(page.includes('/v4/diorama/realm/gilding.css'),file);
 }
});
