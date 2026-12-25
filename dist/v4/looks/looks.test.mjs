import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {looks} from './looks.mjs';
import {skirt} from './mount.mjs';
const read=path=>readFile(new URL(path,import.meta.url),'utf8');

test('the study runs the shipped Glassfen page with only its own additions',async()=>{
 const body=s=>s.slice(s.indexOf('<body')).split('\n').filter(l=>!l.includes('/v4/looks/')).join('\n');
 assert.equal(body(await read('./index.html')),body(await read('../glassfen/index.html')));
});
test('the painter still finds its place in the game shader',async()=>{
 const lacquer=await read('../../shrine/lacquer.mjs');
 for(const anchor of ['gl_FragColor=vec4(mist(c,world),reflection>.5?1.:relief);','developLens'])
  assert.ok(lacquer.includes(anchor),anchor);
});
test('every look but the shipped one repaints all shared surfaces',()=>{
 assert.deepEqual(looks.map(l=>l.id),['gilded','vigil','chronicle','saltglass']);
 for(const {id,make} of looks.filter(l=>l.make)){
  const look=make();assert.equal(look.id,id);
  for(const part of ['library','paint','water','willow','falls','develop'])assert.ok(look[part],id+' '+part);
  assert.equal(typeof look.stand,'function');
 }
});
test('the plinth skirt closes round eight sides',()=>{
 const g=skirt([[0,0,0],[0,1,0]]);
 assert.equal(g.getAttribute('position').count,48);
 for(const v of g.getAttribute('position').array)assert.ok(Number.isFinite(v));
});
