import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {pages,stagePage} from './tools/stage-battle.cjs';
import {boot} from './dist/v2/acts/arrival.mjs';

test('V3 battlefield distribution uses a shared versioned module and a source-module recovery route',()=>{
 for(const [file,kind] of pages){
  const read=readFileSync(new URL('./dist/'+file,import.meta.url),'utf8');
  const url='/v3/campaign-play.mjs?r=test';
  const page=stagePage(read,kind,url);
  assert.match(page,new RegExp('pack\\.'+kind+'\\(\\)'));
  assert.ok(page.includes(url));
  if(kind==='early')assert.ok(page.includes('rel="modulepreload" href="'+url+'"'));
  if(kind==='city'||kind==='late')assert.match(page,/params\.get\('screen'\)==='battle'/);
  if(kind==='late')assert.ok(page.includes("||params.get('heroic')==='1'?"),'Heroic films use the same render pack as their battles');
  const recovery={early:'/v2/main.mjs',city:'/varda/main.mjs',late:'/lantern/main.mjs',gallery:'/v3/summons/gallery.mjs'};
  assert.ok(page.includes("import('"+recovery[kind]+"')"));
  assert.equal((page.match(/<script/g)||[]).length,(read.match(/<script/g)||[]).length);
 }
 assert.throws(()=>stagePage('Invalid','early','/pack.mjs'));
 assert.equal(typeof boot,'function');
});
test('Embedded browser recovery keeps native features and can snapshot a cyclic battle state',()=>{
 const script=readFileSync(new URL('./tools/battle-compat.js',import.meta.url),'utf8');
 const shell=vm.createContext();
 vm.runInContext('Object.hasOwn=undefined; Array.prototype.at=undefined; String.prototype.at=undefined;',shell);
 vm.runInContext(script,shell);
 assert.equal(vm.runInContext("Object.hasOwn({a:1},'a') && [0,1,2].at(-2)===1 && 'hero'.at(-1)==='o'",shell),true);
 assert.equal(vm.runInContext('const u={hp:1};const s={units:[u],byId:new Map([["mara",u]]),ice:new Set(["C3"])};s.previous=s;const t=structuredClone(s);t.units[0].hp=0;t.byId.get("mara")===t.units[0]&&t.previous===t&&t.ice.has("C3")&&u.hp===1',shell),true);
 const original=vm.runInContext('Array.prototype.at',shell);
 vm.runInContext(script,shell);
 assert.equal(vm.runInContext('Array.prototype.at',shell),original);
});
