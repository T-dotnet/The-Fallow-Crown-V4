import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync,readdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {arrivalPrint} from './dist/dungeon/prints.mjs';
import {dungeonBoard} from './dist/dungeon/generator.mjs';
import {themes,bossFloors,lastFloor} from './dist/dungeon/bestiary.mjs';
import {listed} from './dist/dungeon/run.mjs';
import {siegeBoard,sites} from './dist/siege/board.mjs';

const file=print=>fileURLToPath(print.image);
// Width and height from a lossy WebP header.
const size=path=>{const b=readFileSync(path);assert.equal(b.toString('latin1',12,16),'VP8 ',path);return [b.readUInt16LE(26)&0x3fff,b.readUInt16LE(28)&0x3fff]};

test('Every hall, boss and siege opens on a print of its own',()=>{
 const halls=themes.flatMap(t=>t.nouns.map(n=>arrivalPrint({chapter:{title:'The Test '+n},dungeon:{floor:1}})));
 const bosses=bossFloors.map(n=>arrivalPrint(dungeonBoard(listed,n)));
 const sieges=Object.keys(sites).map(id=>arrivalPrint(siegeBoard(id)));
 const all=[...halls,...bosses,...sieges];
 assert.ok(all.every(Boolean));assert.equal(new Set(all.map(p=>p.image)).size,28);
 for(const p of all){
  assert.ok(existsSync(file(p)),p.image);assert.deepEqual(size(file(p)),[1672,941]);
  for(const at of [p.crop,p.portrait])assert.ok(at.split(' ').every(v=>/^\d+%$/.test(v)&&parseInt(v)<=100),at);
 }
 const shipped=['dungeon','siege'].flatMap(f=>readdirSync('./dist/'+f+'/prints'));
 assert.equal(shipped.length,28);
});
test('The print follows the title, in Chapters and in any run',()=>{
 const seen=new Set();
 for(const seed of [listed,1,42,918273])for(let floor=1;floor<=lastFloor;floor++){
  const b=dungeonBoard(seed,floor),name=arrivalPrint(b).image.match(/(\w+)\.webp$/)[1];
  if(!bossFloors.includes(floor))assert.ok(b.chapter.title.toLowerCase().includes(name),b.chapter.title+' '+name);
  if(seed===listed)seen.add(name);
 }
 assert.equal(seen.size,lastFloor);
});
