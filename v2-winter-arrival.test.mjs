import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {arrival} from './dist/v2/acts/arrival.mjs';
import {campaignArt} from './dist/shrine/campaign-art.mjs';
import {winterNames,winterStory,winterContracts} from './dist/shrine/winter-index.mjs';

function dimensions(url){
 const bytes=readFileSync(new URL('./dist'+url,import.meta.url));
 assert.equal(bytes.toString('ascii',8,12),'WEBP');
 return bytes.toString('ascii',12,16)==='VP8X'?
  [bytes.readUIntLE(24,3)+1,bytes.readUIntLE(27,3)+1]:
  [bytes.readUInt16LE(26)&16383,bytes.readUInt16LE(28)&16383];
}

function enter(id){
 const h1={textContent:'The two acts'},p={textContent:'The Fallow Crown'};
 const requests=[];
 const load={
  h1,p,requests,dataset:{curtain:''},
  ownerDocument:{createElement(tag){
   assert.equal(tag,'img');
   return {style:{},set src(value){requests.push(value)},remove(){this.isConnected=false}};
  }},
  querySelector:q=>({'.crossing h1':h1,'.crossing p':p}[q]),
  prepend(img){this.image=img;img.isConnected=true}
 };
 arrival(load,id);
 assert.equal(load.dataset.curtain,undefined);
 return load;
}

test('All eight story battles request only the district painting, with a bounded diary fallback',()=>{
 for(const id of winterStory){
  const {image,h1,p,requests,dataset}=enter(id);
  assert.equal(h1.textContent,winterNames[id]);
  assert.match(p.textContent,/Price of Bread/);
  assert.deepEqual(requests,[campaignArt(id)]);
  assert.equal(dataset.folio,undefined);
  assert.match(image.style.objectPosition,/^\d+% \d+%$/);
  const [w,h]=dimensions(requests[0]);
  assert.ok(w>=1440&&h>=790&&w*h>1500000,id);
  image.onerror();
  assert.equal(dataset.folio,'');
  assert.equal(requests[1],'/shrine/art/diary/'+id+'.webp');
  assert.deepEqual(dimensions(requests[1]),[960,540]);
  image.onerror();
  assert.equal(image.isConnected,false);
  assert.equal(requests.length,2);
  assert.equal(h1.textContent,winterNames[id]);
 }
});

test('Tavern contracts keep the full 16:9 diary painting, with no request for a missing atlas panel',()=>{
 for(const id of winterContracts){
  const {h1,p,requests,dataset}=enter(id);
  assert.equal(dataset.folio,'');
  assert.equal(h1.textContent,winterNames[id]);
  assert.match(p.textContent,/Tavern contract/);
  assert.deepEqual(requests,['/shrine/art/diary/'+id+'.webp']);
  assert.deepEqual(dimensions(requests[0]),[960,540]);
 }
});

test('The curtain leaves other chapters and recovery controls alone',()=>{
 for(const id of ['ford','bell','glassfen','feast','../../unknown',null]){
  const {p,requests,dataset}=enter(id);
  assert.deepEqual(requests,[]);
  assert.deepEqual(dataset,{});
  assert.equal(p.textContent,'The Fallow Crown');
 }
 for(const opened of [true,false]){
  const load=enter('scales');
  if(opened)load.hidden=true;
  else load.image.remove();
  load.image.onerror();
  assert.deepEqual(load.requests,[campaignArt('scales')]);
 }
});
