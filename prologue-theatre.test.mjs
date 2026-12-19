import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,statSync} from 'node:fs';
import {cues,duration,leaves} from './dist/prologue/cues.mjs';
import {place,clock,pathFor,sequence,nextLeaf} from './dist/prologue/chronicle.mjs';
import {panels,framing} from './dist/prologue/panels.mjs';

test('The prologue has 39 complete lines, eleven paintings or sets, and seven seekable chapters',()=>{
 assert.equal(clock(duration),'2:49');
 assert.equal(cues.length,39);
 assert.equal(leaves.length,7);
 assert.equal(sequence.length,11);
 assert.equal(sequence.filter(x=>x.theatre).length,4);
 const shots=new Set();
 for(const shot of sequence){
  shots.add(shot.id);
  assert.equal(place(shot.start).shot,shot);
  assert.equal(place(shot.end-.001).shot,shot);
  assert.equal(place((shot.start+shot.end)/2).shade,0);
  if(shot.index)assert.ok(place(shot.start).shade>=.999);
  const file=new URL('./dist/prologue/'+shot.file,import.meta.url);
  assert.ok(existsSync(file)&&statSync(file).size>=75000);
 }
 assert.equal(shots.size,sequence.length);
 for(const cue of cues){
  const first=place(cue.start),last=place(cue.start+cue.voice-.001);
  assert.equal(first.cue,cue);
  assert.equal(last.cue,cue);
  assert.equal(first.leaf.id,cue.leaf);
  assert.equal(last.leaf.id,cue.leaf);
  assert.equal(first.shot,last.shot,cue.id);
 }
 for(const leaf of leaves){
  assert.equal(place(leaf.start).leaf,leaf);
  assert.equal(nextLeaf(leaf.start+5,-1),leaf.start);
  assert.equal(nextLeaf(leaf.start,-1),leaves[Math.max(0,leaf.index-1)].start);
  assert.equal(nextLeaf(leaf.start,1),leaf.end);
  assert.ok(sequence.some(s=>s.start===leaf.start));
 }
 assert.equal(place(duration).shade,1);
 assert.equal(place(Infinity).time,0);
 assert.equal(place(-10).time,0);
 assert.equal(place(duration+30).time,duration);
});

test('New game always hands off to Glassfen and diary replay never points into a new game',()=>{
 for(const v of ['1','2']){
  const q='?v='+v;
  const next=pathFor(q);
  assert.equal(next.href,v==='1'?'/crown.html?screen=intro&chapter=glassfen':'/v2/scene/?battle=glassfen&when=in');
  assert.equal(next.key,'fallow.prologue.seen.'+v);
  const book=v==='1'?'/crown.html?screen=diary':'/v2/diary/';
  assert.equal(pathFor(q+'&replay=1').href,book+'#prologue');
  assert.equal(pathFor(q+'&replay=1&edition=complete').href,book+(v==='1'?'&':'?')+'edition=complete#prologue');
  assert.equal(pathFor(q+'&href=https://other.invalid').href,next.href);
 }
});

test('A portrait player keeps both sides of the conversations in the picture',()=>{
 for(const shot of sequence.filter(x=>!x.theatre))for(const aspect of [.44,.5625,.8,1,1.6,1.78,2.41,3.56]){
  const fixed=framing(shot,shot.start,aspect,true);
  assert.deepEqual(fixed,framing(shot,shot.end-.1,aspect,true));
  for(let at=shot.start;at<shot.end;at+=.16){
   const pose=framing(shot,at,aspect);
   assert.ok(Object.values(pose).every(Number.isFinite));
   assert.ok(pose.height*aspect>=7.2);
   const speakers={vesna:[.329,.506],home:[.29,.585],ana:[.32,.612]}[shot.id];
   if(speakers)for(const x of speakers)assert.ok(Math.abs((x-.5)*16-pose.x)<pose.height*aspect*.46,shot.id);
  }
 }
});

test('Icon screen and gilt are batched and independent of story paintings',()=>{
 const model=panels();
 assert.equal(model.tick(58,1.5),false);
 assert.equal(model.scene.children.length,4);
 const released=[];
 model.scene.traverse(o=>o.geometry?.addEventListener('dispose',()=>released.push(o.name)));
 model.dispose();
 assert.equal(released.length,4);
});
