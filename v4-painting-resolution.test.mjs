import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {paintings} from './dist/v4/gallery/world.mjs';
import {people} from './dist/v4/gallery/people.mjs';
import {paintingThumbnail} from './dist/shrine/campaign-art.mjs';
import {paintedPortrait,portraitDetail,recruitmentCard} from './dist/shrine/portraits.mjs';

function size(path){
 const data=readFileSync(new URL('./dist'+path,import.meta.url));
 assert.equal(data.toString('ascii',8,12),'WEBP',path);
 assert.equal(data.readUInt32LE(4)+8,data.length,path);
 if(data.toString('ascii',12,16)==='VP8X')return [data.readUIntLE(24,3)+1,data.readUIntLE(27,3)+1];
 assert.equal(data.toString('ascii',12,16),'VP8 ',path);
 return [data.readUInt16LE(26)&16383,data.readUInt16LE(28)&16383];
}
test('All 42 opening and location plates have separate small chapter prints',()=>{
 const sources=new Set(paintings.map(p=>p.image));
 assert.equal(sources.size,42);
 for(const src of sources){
  const [w,h]=size(src);
  assert.ok(w>=1600&&h>=900&&Math.abs(w/h-16/9)<.02,src);
  const [tw,th]=size(paintingThumbnail(src));
  assert.ok(tw===832&&Math.abs(th-468)<2,src);
  assert.equal(portraitDetail(src),src);
 }
 assert.deepEqual(size('/v4/art/cover-detail.webp'),[1254,1254]);
 assert.deepEqual(size('/v4/art/glassfen-detail.webp'),[910,1729]);
});

test('All portrait plates have enlarged art, including the crew and four guest speakers',async()=>{
 const base='/v4/art/';
 const company='mara archer mage guard healer smith scout torch marshal'.split(' ').map(id=>id+'.webp');
 const cast=readdirSync(new URL('./dist/v4/art/diary/',import.meta.url)).filter(x=>x.endsWith('.webp'));
 assert.equal(cast.length,25);
 const plates=new Set();
 for(const file of [...company,...cast.map(file=>'diary/'+file)]){
  const src=base+file;
  assert.equal(paintingThumbnail(src),src);
  assert.deepEqual(size(portraitDetail(src,'cards')),[768,768],src);
  plates.add(portraitDetail(src));
 }
 for(const {fullImage} of await people())if(fullImage)plates.add(fullImage);
 assert.equal(plates.size,42);
 for(const path of plates)assert.deepEqual(size(path),[1254,1254],path);
 for(const path of ['./previews/hero-mara.webp','/prologue/home.webp','/v4/art/brush.webp','']){
  assert.equal(portraitDetail(path),path);
  assert.equal(paintingThumbnail(path),path);
 }
});
test('V4 recruitment uses the larger portrait without changing combat or earlier editions',t=>{
 const old=globalThis.document;
 t.after(()=>{if(old)globalThis.document=old;else delete globalThis.document});
 const dataset={illumination:'v4'};
 globalThis.document={documentElement:{dataset}};
 assert.equal(recruitmentCard('archer'),'/v4/art/cards/archer.webp');
 assert.equal(paintedPortrait('Ivo'),'/v4/art/archer.webp');
 delete dataset.illumination;
 assert.equal(recruitmentCard('archer'),'');
});
