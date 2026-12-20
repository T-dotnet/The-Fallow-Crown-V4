import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
import {survey} from './dist/lantern/survey.mjs';
import {filmCues} from './dist/lantern/film-score.mjs';
import {heroicPlan,heroicView} from './dist/v3/heroic/film.mjs';
import {legend} from './dist/v3/heroic/legend.mjs';
import {exchange,manifest} from './tools/voices/heroic.mjs';

for(const id of Object.keys(legend))for(const ending of [false,true]){
 const name=id+(ending?'-out':'-in');
 test('Heroic '+name+' has a complete English performance and camera for every shot',()=>{
  const plan=heroicPlan(id,ending),b=survey(id,true);
  const script=exchange.find(e=>e.id==='lantern-'+name);
  assert.equal(plan.filmId,'heroic-'+name);
  assert.equal(plan.shots.length,script.lines.length+1);
  assert.ok(plan.shots.length>=5);
  assert.ok(plan.title&&plan.chapter.title.includes('Heroic'));
  let start=0;
  for(const [i,shot] of plan.shots.entries()){
   assert.equal(shot.start,start);
   start+=shot.duration;
   if(i===0)assert.equal(shot.clip,undefined);
   else{
    const {speaker,line}=script.lines[i-1];
    assert.equal(shot.speaker,speaker);
    assert.equal(shot.line,line);
    assert.ok(shot.duration>shot.clip.duration+.25);
    assert.ok(statSync(new URL(shot.clip.url)).size>1024);
    assert.ok(shot.clip.url.endsWith('/'+name+'-'+i+'.mp3'));
   }
   for(const aspect of [320/720,390/844,1,16/9,932/430]){
    for(const t of [0,.5,1]){
     const v=heroicView(b,plan,shot,t,aspect);
     assert.ok([v.yaw,v.pitch,v.span,...v.look].every(Number.isFinite));
     assert.ok(v.span>0);
     if(v.track)assert.ok(Number.isFinite(v.offset));
    }
    assert.deepEqual(heroicView(b,plan,shot,0,aspect,true),heroicView(b,plan,shot,1,aspect,true));
   }
  }
  assert.equal(plan.duration,start);
  const score=filmCues(plan);
  assert.ok(score.length>=2);
  for(const sound of score){
   assert.ok(sound.hit>=0&&sound.hit<start);
   assert.ok(statSync(new URL(sound.url)).size>64);
  }
 });
}
test('Updating dialogue requires refreshed takes and measured timing for each Heroic voice',()=>{
 const seconds={};
 for(const id of Object.keys(legend))for(const ending of [false,true]){
  for(const s of heroicPlan(id,ending).shots.slice(1)){
   seconds[id+(ending?'-out-':'-in-')+s.index]=s.clip.duration;
  }
 }
 assert.equal(manifest(seconds),readFileSync(new URL('./dist/v3/heroic/voices/index.mjs',import.meta.url),'utf8'));
});
