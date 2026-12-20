import test from 'node:test';
import assert from 'node:assert/strict';
import {icon} from './dist/shrine/icons.mjs';
import {allGear,jobs} from './dist/shrine/jobs.mjs';

function mark(name){
 const svg=icon(name);
 assert.ok(svg.includes('class="sigil sigil-'+name+'"'),name+' fell back to info');
 const body=svg.slice(svg.indexOf('>')+1,svg.lastIndexOf('</svg>'));
 assert.match(body,/currentColor/,name+' lost the button colour');
 assert.match(body,/var\(--sigil-/,name+' lost its enamel');
 assert.doesNotMatch(body,/\bid=|url\(|href=|<image|<filter|<script|<text|NaN|undefined/i);
 assert.equal(body.match(/<g /g)?.length,body.match(/<\/g>/g)?.length,name);
 return body;
}

test('Each early job keeps the same seal in the wardrobe and in battle',()=>{
 const found=new Set();
 for(const {id} of jobs.slice(0,6)){
  const seal=mark('job-'+id);
  assert.equal(seal,mark(id==='storm'?'oracle':id));
  assert.ok(!found.has(seal),id);
  found.add(seal);
 }
 assert.notEqual(mark('job-storm'),mark('storm'));
});

test('Wardrobe gear, controls and the Thresher summon each have a separate drawing',()=>{
 const found=new Set();
 const names=[...allGear.map(item=>item.id),'armor','equip','skill','trait','aftertone','watchlight','boot','arrow','spear'];
 for(const name of names){
  const body=mark(name);
  assert.ok(!found.has(body),name+' reuses a different item');
  found.add(body);
 }
 assert.ok(!found.has(mark('harvest')),'The summon carries a wheel behind the sickle');
});
