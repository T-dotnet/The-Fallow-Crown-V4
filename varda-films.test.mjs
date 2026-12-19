import test from 'node:test';
import assert from 'node:assert/strict';
import {statSync} from 'node:fs';
import {chapters} from './dist/varda/story.mjs';
import {reel} from './dist/varda/films.mjs';
import {takes} from './dist/varda/film-timing.mjs';
import {board} from './dist/varda/maps.mjs';
import {cityVoices} from './tools/voices/varda.mjs';

test('each Varda encounter and contract has a timed opening and ending, full audio, and grounded entrances',async()=>{
 const tracks=await cityVoices(true);
 const recordings=await cityVoices(false);
 assert.equal(tracks.length,20);
 assert.equal(tracks.flatMap(t=>t.lines).length,78);
 for(const c of chapters)for(const phase of ['in','out']){
  const movie=reel(c,phase),map=board(c.id);
  const track=tracks.find(t=>t.id===movie.id),script=recordings.find(t=>t.id===movie.id);
  assert.equal(movie.act,3);assert.equal(movie.phase,phase);
  assert.equal(movie.battle,c.id);
  assert.equal(movie.duration,track.duration);
  assert.equal(movie.shots[0].start,0);
  assert.equal(movie.shots[0].caption,undefined);
  assert.ok(statSync('dist/shrine/sound/dialogue/'+movie.id+'.mp3').size>4000*movie.duration);
  assert.ok(statSync('dist'+movie.poster).size>100000);
  assert.deepEqual(track.lines.map(({start,duration,...line})=>line),script.lines);
  assert.deepEqual(movie.shots.slice(1).map(s=>s.duration),takes[movie.id]);
  assert.deepEqual(movie.shots.slice(1).map(s=>s.caption),c[phase==='in'?'opening':'closing']);
  for(const [name,[tile,yaw]] of Object.entries(movie.cast)){
   assert.ok(map.cell(tile)&&Number.isFinite(yaw),movie.id+' '+name+' '+tile);
  }
  let pos=0;
  for(const shot of movie.shots){
   assert.equal(shot.start,pos);
   assert.ok(shot.duration>=2);
   if(shot.cue)assert.ok(statSync('dist/shrine/sound/'+shot.cue+'.mp3').size>0);
   for(const [anchor,...values] of [shot.from,shot.to]){
    assert.ok(movie.cast[anchor]||map.cell(anchor)||shot.landmark===anchor||anchor==='quarry',movie.id+' '+anchor);
    assert.ok(values.every(Number.isFinite));
   }
   for(const [actor,verb] of Object.entries(shot.act||{})){
    if(Array.isArray(verb)&&verb[0]==='walk'){
     assert.ok(map.cell(shot.cast[actor][0]));
     assert.deepEqual(verb.slice(1),movie.cast[actor]);
    }
   }
   pos=shot.end;
  }
  assert.equal(pos,movie.duration);
 }
});
test('the ending holds on the quarry for the last spoken line',()=>{
 const last=reel(chapters.find(c=>c.id==='lastkey'),'out').shots.at(-1);
 assert.ok(last.duration>=6.6);
 assert.equal(last.event,'release');assert.equal(last.from[0],'quarry');
});
