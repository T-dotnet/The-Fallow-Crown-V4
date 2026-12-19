import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
import {chapters} from './dist/shrine/chronicle.mjs';
import {winterRoute} from './dist/shrine/winter-story.mjs';
import {filmById,films,playFilm} from './dist/shrine/cinema.mjs';
import {reelById,shotAt} from './dist/shrine/cinema-catalog.mjs';
import {cameraAt} from './dist/shrine/cinema-stage.mjs';

const route=[...chapters,...winterRoute];
const bosses=new Set(['bell','thresh']);
const asset=path=>new URL(path,new URL('./dist/',import.meta.url));
test('the diary can order the two acts, with a second film only for a defeated boss',()=>{
 const ids=route.flatMap(({id})=>bosses.has(id)?[id+'-in',id+'-out']:[id+'-in']);
 assert.equal(ids.length,17);
 assert.deepEqual(films.map(f=>f.id),ids);
 assert.equal(new Set(films.map(f=>f.title)).size,ids.length);
 for(const film of films){
  assert.equal(filmById(film.id),film);
  assert.equal(film.id,film.battle+'-'+film.phase);
  assert.equal(film.act,chapters.some(c=>c.id===film.battle)?1:2);
  assert.ok(film.title&&film.place&&film.location);
  assert.ok(!('shots' in film));
  assert.ok(Object.isFrozen(film));
 }
 assert.equal(filmById('glassfen-out'),undefined);
 assert.equal(filmById('reedmarket-in'),undefined);
});

test('each film carries its entire canonical exchange in order, at reading speed',()=>{
 for(const film of films){
  const scene=route.find(c=>c.id===film.battle),reel=reelById(film.id);
  const words=film.phase==='in'?scene.opening:scene.closing;
  const spoken=reel.shots.filter(s=>Number.isInteger(s.line));
  assert.deepEqual(spoken.map(s=>s.line),words.map((_,i)=>i),film.id);
  assert.deepEqual(spoken.map(s=>s.caption),words,film.id);
  for(const shot of reel.shots){
   if(!shot.caption)continue;
   const {speaker,line}=shot.caption;
   assert.ok(speaker&&line,film.id);
   assert.ok(line.length/shot.duration<=16,film.id+' · '+line);
  }
 }
});

test('cinema timeline seeks exactly at each cut, including quiet holds and the end',()=>{
 for(const film of films){
  const reel=reelById(film.id);
  let edge=0;
  assert.equal(shotAt(reel,-1),reel.shots[0]);
  for(const [index,s] of reel.shots.entries()){
   assert.equal(s.index,index);
   assert.equal(s.start,edge);
   assert.ok(s.duration>0&&Math.abs((s.end-s.start)-s.duration)<.001);
   assert.equal(shotAt(reel,s.start),s);
   assert.equal(shotAt(reel,s.end-.001),s);
   edge=s.end;
  }
  assert.equal(edge,film.duration);
  assert.equal(shotAt(reel,edge),reel.shots.at(-1));
 }
});

test('all camera tracks stay finite and upright across portrait, desktop and short landscape',()=>{
 const locate=anchor=>Array.isArray(anchor)?anchor:[1,.34,-.81];
 for(const film of films){
  for(const shot of reelById(film.id).shots){
   for(const [width,height] of [[320,568],[390,844],[1280,720],[844,390]]){
    for(const t of [0,.28,.53,.77,1]){
     const v=cameraAt(shot,t,width/height,locate,height<506);
     const label=film.id+' · '+shot.index;
     assert.ok([v.yaw,v.pitch,v.span,...v.look].every(Number.isFinite),label);
     assert.ok(v.pitch>0&&v.pitch<Math.PI/2&&v.span>0,label);
    }
   }
  }
 }
});

test('every film has its own 800×450 scene capture and all sound cues are on disk',()=>{
 assert.equal(new Set(films.map(f=>f.poster)).size,films.length);
 const sounds=new Set(['ambient']);
 for(const film of films){
  const p=readFileSync(asset(film.poster));
  assert.equal(p.toString('ascii',8,12),'WEBP',film.id);
  const tag=p.toString('ascii',12,16);
  const size=tag==='VP8X'?[p.readUIntLE(24,3)+1,p.readUIntLE(27,3)+1]:
   [p.readUInt16LE(26)&0x3fff,p.readUInt16LE(28)&0x3fff];
  assert.deepEqual(size,[800,450],film.id);
  for(const {cue} of reelById(film.id).shots)if(cue)sounds.add(cue);
 }
 for(const cue of sounds)assert.ok(statSync(asset('./shrine/sound/'+cue+'.mp3')).size>0,cue);
});

test('missing films and headless journal reads never open a player',async()=>{
 assert.equal(await playFilm('unknown'),'unavailable');
 assert.equal(await playFilm('bell-in'),'unavailable');
});
