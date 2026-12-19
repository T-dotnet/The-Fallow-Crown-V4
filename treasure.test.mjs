import test from 'node:test';
import assert from 'node:assert/strict';
import {allGear} from './dist/varda/gear.mjs';
import {icon} from './dist/shrine/icons.mjs';
import {emblem} from './dist/shrine/treasure.mjs';

const ids=[...allGear.map(g=>g.id),'tonic','salt','balm','flask','grip','lens','boots'];

test('The fitting room, workshop and supply stores have distinct painted equipment',()=>{
 assert.equal(ids.length,35);
 const art=new Set();
 for(const id of ids){
  const svg=emblem(id);
  assert.match(svg,/^<svg class="treasure" aria-hidden="true" viewBox="0 0 64 64">.*<\/svg>$/,id);
  assert.ok(new Set(svg.match(/#[\da-f]{6}/gi)).size>=5,id);
  assert.match(svg,/<path d=/,id);
  assert.ok(!art.has(svg),'repeated equipment '+id);
  art.add(svg);
 }
});

test('Treasure remains self-contained across repeated instances in one document',()=>{
 for(const id of ids){
  const svg=emblem(id);
  assert.equal(emblem(id),svg);
  assert.doesNotMatch(svg,/\bid=|href|url\(|style=|NaN|undefined|Infinity|<(?!(?:\/?(?:svg|g)|path|ellipse)\b)/i,id);
  assert.equal(svg.match(/<g /g).length,svg.match(/<\/g>/g).length,id);
  for(const [,d] of svg.matchAll(/ d="([^"]+)"/g)){
   assert.match(d,/^M[MLHVCSQTAZ. ,\d-]+$/,id+' '+d);
   for(const [,cmd,args] of d.matchAll(/([MLHVCSQTA])([^A-Z]*)/g)){
    const arity={M:2,L:2,H:1,V:1,C:6,S:4,Q:4,T:2,A:7}[cmd];
    const n=args.match(/-?(?:\d*\.)?\d+/g)?.length;
    assert.ok(n&&n%arity===0,id+' '+cmd+args);
   }
  }
 }
});

test('Other action marks and unknown values go through the existing sigils',()=>{
 for(const id of ['strike','armor','__proto__','constructor','" onload="x','future-item',undefined,null]){
  assert.equal(emblem(id),icon(id));
 }
});
