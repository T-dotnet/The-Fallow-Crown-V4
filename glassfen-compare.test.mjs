import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {viewKey,views,splitAmount,plate} from './dist/compare/compare.mjs';
test('the first pair and offline plates stay local while hosted details share the media origin',()=>{
 for(const key of Object.keys(views))for(const v of [2,3]){
  const root='https://media.example/compare/',file='v'+v+'-'+key+'.webp';
  assert.equal(plate(v,key),file);
  assert.equal(plate(v,key,root),key==='crossing'?file:root+file);
 }
});

const read=file=>readFileSync(new URL('./dist/compare/'+file,import.meta.url));
test('the comparison has a matched full-size render from each build for every view',()=>{
 const html=read('index.html').toString();
 const links=[...html.matchAll(/href="#([a-z]+)"/g)].map(m=>m[1]);
 assert.deepEqual(links,Object.keys(views));
 assert.match(html,/href="\/v2\/glassfen\/\?journey=1"/);
 assert.match(html,/href="\/v3\/glassfen\/"/);
 assert.match(html,/href="\/v3\/">Play V3</);
 for(const key of links){
  assert.equal(viewKey('#'+key),key);
  const pair=[2,3].map(v=>read('v'+v+'-'+key+'.webp'));
  assert.ok(!pair[0].equals(pair[1]));
  for(const image of pair){
   assert.equal(image.toString('ascii',8,16),'WEBPVP8 ');
   assert.equal(image.readUInt32LE(4)+8,image.length);
   assert.equal(image.readUInt16LE(26)&16383,1920);
   assert.equal(image.readUInt16LE(28)&16383,1248);
  }
  assert.equal(views[key].filter(Boolean).length,4);
 }
});
test('unknown shot links open the crossing, and the divider does not reveal the wrong edition',()=>{
 for(const bad of ['','#','#__proto__','#constructor','#V3','#../../art'])assert.equal(viewKey(bad),'crossing');
 assert.equal(splitAmount('v2',24),100);
 assert.equal(splitAmount('v3',85),0);
 for(const [input,expected] of [[-10,0],[0,0],[50,50],[100,100],[123,100],['12.7',13],[NaN,50],[Infinity,50]]){
  assert.equal(splitAmount('split',input),expected);
 }
});
