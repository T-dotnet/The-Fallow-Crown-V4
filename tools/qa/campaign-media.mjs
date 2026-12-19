// Run from the repository with node tools/qa/campaign-media.mjs.
// --list prints the exact paths used by the players, for a staged site audit.
import assert from 'node:assert/strict';
import {statSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {relative} from 'node:path';
import {chapters as south} from '../../dist/shrine/chronicle.mjs';
import {northernChapters as north} from '../../dist/shrine/winter-story.mjs';
import {reelById} from '../../dist/shrine/cinema-catalog.mjs';
import {chapters as capital} from '../../dist/varda/story.mjs';
import {reel} from '../../dist/varda/films.mjs';
import {chapters,contracts} from '../../dist/lantern/story.mjs';
import {scenePlan} from '../../dist/lantern/cutscene.mjs';
import {preludePlan} from '../../dist/lantern/prelude.mjs';
import {epiloguePlan,epiloguePainting} from '../../dist/lantern/epilogue.mjs';
import {campaignArt} from '../../dist/shrine/campaign-art.mjs';
import {battlePainting} from '../../dist/lantern/loading.mjs';
import {filmCues} from '../../dist/lantern/film-score.mjs';
import {sequence} from '../../dist/prologue/chronicle.mjs';

const root=new URL('../../dist/',import.meta.url),assets=new Set(),campaign=new Map();
function check(file){
 const url=new URL(file.replace(/^\//,''),root);
 const key=relative(fileURLToPath(root),fileURLToPath(url)).replaceAll('\\','/');
 assert(!key.startsWith('..'),key);
 const stat=statSync(url);
 assert(stat.isFile()&&stat.size>0,key);
 assets.add(key);
}
function timeline(plan){
 assert(plan.shots.length>1&&plan.duration>1,plan.id);
 let cursor=0;
 for(const shot of plan.shots){
  assert(shot.duration>0&&Math.abs(shot.start-cursor)<.001,plan.id+' • '+shot.index);
  cursor+=shot.duration;
 }
 assert(Math.abs(cursor-plan.duration)<.001,plan.id);
}
function visit(c,act){
 const key=act+'/'+c.id;
 assert(!campaign.has(key),key);
 campaign.set(key,c.contract?'contract':'story');
}
let shared=0,clips=0;
for(const c of [...south,...north,...capital]){
 const city=capital.includes(c);
 visit(c,city?3:north.includes(c)?2:1);
 for(const when of ['in','out']){
  const data=city?reel(c,when):reelById(c.id+'-'+when);
  assert(data&&data.phase===when,c.id);
  timeline(data);
  assert(data.shots.some(s=>s.caption?.line&&s.caption?.speaker),data.id);
  assert.notDeepEqual(data.shots[0].from,data.shots[0].to,data.id);
  check(data.poster);
  check('shrine/sound/dialogue/'+data.id+'.mp3');
  shared++;
 }
}
function late(plan){
 timeline(plan);
 for(const shot of plan.shots){
  if(!shot.line)continue;
  assert(shot.speaker&&shot.clip?.duration>0&&shot.duration>=shot.clip.duration,plan.id+' • '+shot.index);
  check(shot.clip.url);
  clips++;
 }
 for(const cue of filmCues(plan))if(cue.url)check(cue.url);
}
for(const c of [...chapters,...contracts]){
 visit(c,c.act);
 check(battlePainting(c.id).image);
 late(scenePlan(c.id,false));late(scenePlan(c.id,true));
}
for(const id of ['quarry','rampart'])late(preludePlan(id));
late(epiloguePlan());
for(const shot of sequence)check('prologue/'+shot.file);
for(const shot of epiloguePlan().shots){
 const src=epiloguePainting(shot).backgroundImage.split('"')[1];
 check(src);
}
for(const file of ['prologue/prologue.mp3','prologue/music.mp3','shrine/sound/music.mp3',
 'shrine/sound/ambient.mp3','screens/seventh-tooth.jpg'])check(file);
const stories=Array.from(campaign.values()).filter(v=>v==='story').length;
assert.equal(stories,29);
assert.equal(campaign.size-stories,8);
if(process.argv.includes('--hosted')){
 const base='https://fallow-crown-glassfen-tactics.lagpostadi.chatgpt.site/shrine/campaign-art.mjs';
 for(const path of [...assets].sort()){
  const plate=path.match(/^shrine\/art\/atlas-(.+)\.webp$/);
  console.log(path,plate?campaignArt(plate[1],base):new URL('/'+path,base).href);
 }
}else if(process.argv.includes('--list'))console.log([...assets].sort().join('\n'));
else console.log(stories,'story battles and',campaign.size-stories,'requests with opening and ending tracks,',
 shared,'early films,',clips,'late voice clips and',assets.size,'media files checked.');
