import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {heroicPlan} from './dist/v3/heroic/film.mjs';
import {heroicPainting} from './dist/v3/heroic/painting.mjs';
import {legend} from './dist/v3/heroic/legend.mjs';

const image=(p,i,v={})=>heroicPainting(p,p.shots[i],v).backgroundImage;
test('Heroic narrated films can seek to their own full-size illustrations and respect data saving',()=>{
 const files=new Set();
 for(const id of Object.keys(legend))for(const ending of [false,true]){
  const plan=heroicPlan(id,ending);
  for(const shot of [...plan.shots].reverse()){
   const metered={navigator:{connection:{saveData:true}}};
   assert.doesNotMatch(image(plan,shot.index,metered),/url\(/);
   const still=heroicPainting(plan,shot,{matchMedia:q=>({matches:q.includes('aspect-ratio')})});
   assert.doesNotMatch(still.backgroundPosition,/undefined/);
   const match=still.backgroundImage.match(/url\("([^"]+\/portraits\/[^"]+.webp)"\)/);
   if(match)files.add(match[1]);
  }
 }
 assert.equal(files.size,11);
 for(const file of files){
  const b=readFileSync(new URL(file));
  assert.equal(b.toString('ascii',8,16),'WEBPVP8 ');
  assert.equal(b.readUInt32LE(4)+8,b.length);
  assert.equal(b.readUInt16LE(26)&16383,1536);
  assert.equal(b.readUInt16LE(28)&16383,960);
 }
});
test('illustrated films preserve the wolf transformation, rescue, handclasp and three lord reveals',()=>{
 const a=heroicPlan('daybreak'),b=heroicPlan('daybreak',true);
 assert.doesNotMatch(image(a,0),/portraits/);
 assert.match(image(a,5),/portraits\/grain\.webp/);
 assert.match(image(a,6),/portraits\/daybreak\.webp/);
 assert.match(image(b,1),/portraits\/fall\.webp/);
 assert.match(image(b,2),/portraits\/mercy\.webp/);
 assert.match(image(b,6),/portraits\/two\.webp/);
 for(const id of ['quarry','rimeway','stormlift']){
  const p=heroicPlan(id),f=p.shots.find(s=>s.frame==='reveal').index;
  assert.doesNotMatch(image(p,f-1),/portraits/);
  assert.ok(image(p,f).includes('portraits/'+id+'.webp'));
  const end=heroicPlan(id,true);
  assert.ok(image(end,end.shots.length-1).includes('portraits/'+legend[id].order+'.webp'));
 }
});
