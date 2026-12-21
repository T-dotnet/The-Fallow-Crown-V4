import test from 'node:test';
import assert from 'node:assert/strict';
import {openSync,readSync,closeSync,fstatSync} from 'node:fs';
import {catalogue,projectPages} from './dist/shrine/diary-pages.mjs';
import {createDiaryStore} from './dist/shrine/diary-progress.mjs';
import * as notes from './dist/v2/diary/notes.mjs';
import {reader,rows} from './dist/shrine/diary-render.mjs';
import {diaryArt} from './dist/shrine/diary-art.mjs';
import {films} from './dist/shrine/cinema-catalog.mjs';

const pages=catalogue(films);
const unlocked=projectPages(pages,createDiaryStore(null,{complete:true}).discoveries(),notes);
function illuminate(t){
 const previous=globalThis.document;
 t.after(()=>{if(previous)globalThis.document=previous;else delete globalThis.document});
 globalThis.document={documentElement:{dataset:{edition:'v3',campaign:'true',illumination:'v4'}}};
}
function webp(url){
 const file=openSync('dist'+url,'r');
 try{
  const header=Buffer.alloc(30);
  assert.equal(readSync(file,header),header.length,url);
  assert.equal(header.toString('ascii',8,12),'WEBP',url);
  assert.equal(header.readUInt32LE(4)+8,fstatSync(file).size,url);
  const extended=header.toString('ascii',12,16)==='VP8X';
  return extended?[header.readUIntLE(24,3)+1,header.readUIntLE(27,3)+1]:
   [header.readUInt16LE(26)&16383,header.readUInt16LE(28)&16383];
 }finally{closeSync(file)}
}

test('V4 includes native plates and two lighter sizes for every diary illustration and reel',t=>{
 illuminate(t);
 const unique=new Set();
 for(const p of pages){
  const enemy=p.section==='enemies',film=p.section==='cutscenes';
  const full=diaryArt(p.src);
  if(unique.has(full)){
   assert.equal(p.section,'biomes','Only the two boss illustrations share a location');
   continue;
  }
  unique.add(full);
  assert.match(full,/^\/v4\/diary\/hd\/[a-z-]+\.webp$/);
  assert.deepEqual(webp(full),enemy?[3200,3200]:film?[2880,1620]:[3840,2160],full);
  assert.deepEqual(webp(diaryArt(p.src,'leaf')),enemy?[1152,1152]:[1536,864],full);
  assert.deepEqual(webp(diaryArt(p.src,'thumb')),enemy?[256,256]:[384,216],full);
 }
 assert.equal(unique.size,48+20+36);
});

test('V4 uses small rows and page images and keeps full plates out of the index',t=>{
 illuminate(t);
 const all=rows(unlocked,'');
 for(const p of unlocked){
  const html=reader(p,unlocked);
  assert.ok(all.includes('src="'+diaryArt(p.src,'thumb')+'"'),p.id);
  assert.ok(html.includes('src="'+diaryArt(p.src,'leaf')+'"'),p.id);
  assert.ok(html.includes('data-original="'+p.src+'"'),p.id);
  assert.ok(!html.includes(diaryArt(p.src)),p.id);
 }
 assert.doesNotMatch(all,/hd\/(?!thumb\/)/);
 const closed=projectPages(pages,createDiaryStore(null).discoveries(),notes);
 assert.doesNotMatch(rows(closed,''),/<img|\/diary\/hd\//);
 assert.doesNotMatch(reader(closed[0],closed),/<img|\/diary\/hd\//);
});

test('The shared player leaves other assets and all earlier editions alone',t=>{
 for(const p of pages)assert.equal(diaryArt(p.src),p.src);
 illuminate(t);
 for(const src of ['/shrine/art/diary.webp','/prologue/home.webp','/screens/seventh-tooth.jpg',undefined])
  assert.equal(diaryArt(src),src);
 assert.equal(diaryArt('/shrine/art/diary/thresh.webp'),'/v4/diary/hd/thresh.webp');
 delete document.documentElement.dataset.illumination;
 for(const p of unlocked){
  assert.ok(reader(p,unlocked).includes('src="'+p.src+'"'),p.id);
  assert.equal(diaryArt(p.src,'thumb'),p.src);
 }
 assert.doesNotMatch(rows(unlocked,''),/\/v4\/diary\//);
});
