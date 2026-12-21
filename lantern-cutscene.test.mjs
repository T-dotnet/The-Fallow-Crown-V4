import test from 'node:test';
import assert from 'node:assert/strict';
import {statSync} from 'node:fs';
import {chapters,ending as endings} from './dist/lantern/story.mjs';
import {survey} from './dist/lantern/survey.mjs';
import {scenePlan,sceneView,playScene,scenePainting,company} from './dist/lantern/cutscene.mjs';
import {battlePainting} from './dist/lantern/loading.mjs';

test('Standalone film assembly waits for the two freshly recruited lead portraits',async()=>{
 const waits=[];
 const lead=()=>({ready:new Promise(done=>waits.push(done))});
 const world={art:{actors:{}},cast:{heroes:{mara:{},ivo:lead(),sela:lead()}}};
 const plan={marks:{},shots:[{speaker:'Ivo'},{speaker:'Sela'}]};
 let complete=false,assembled;
 const staging=new Promise(resolve=>{assembled=resolve});
 const built=company(world,{},plan,()=>assembled()).then(()=>{complete=true});
 await staging;
 for(const release of waits){
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(complete,false);
  release(true);
 }
 await built;
 assert.equal(complete,true);
});

test('The 3D fallback shares the arrival painting and responds to rotation and reduced data',()=>{
 for(const {id} of chapters){
  const {image,crop,portrait}=battlePainting(id);
  for(const narrow of [false,true]){
   const view={matchMedia:q=>({matches:narrow&&q==='(max-aspect-ratio:1/1)'})};
   assert.deepEqual(scenePainting(id,view),{backgroundImage:'url("'+image+'")',
    backgroundSize:'cover',backgroundPosition:narrow?portrait:crop});
  }
  for(const view of [{navigator:{connection:{saveData:true}}},
   {matchMedia:q=>({matches:q==='(prefers-reduced-data: reduce)'})}]){
   const {backgroundImage}=scenePainting(id,view);
   assert.ok(backgroundImage.startsWith('radial-gradient('));
   assert.ok(!backgroundImage.includes('url('));
  }
 }
});

test('Each Lantern dialogue line has a distinct local recording and enough caption time',()=>{
 const files=new Set();
 for(const chapter of chapters)for(const ending of [false,true]){
  const {shots,duration}=scenePlan(chapter.id,ending);
  const script=ending?endings[chapter.id]:chapter.opening;
  assert.deepEqual(shots.slice(1).map(s=>[s.speaker,s.line]),script);
  let elapsed=0;
  for(const [i,shot] of shots.entries()){
   assert.equal(shot.index,i);assert.equal(shot.start,elapsed);
   elapsed+=shot.duration;
   if(!i)continue;
   const {url,duration:seconds}=shot.clip;
   assert.ok(seconds>1&&shot.duration>seconds&&shot.duration<seconds+2);
   assert.ok(statSync(new URL(url)).size>5000);
   assert.equal(new URL(url).pathname.split('/').at(-1),chapter.id+(ending?'-out-':'-in-')+i+'.mp3');
   assert.ok(!files.has(url));files.add(url);
  }
  assert.equal(duration,elapsed);
 }
 assert.equal(files.size,90);
 for(const id of ['firebird','daybreak']){
  const opening=scenePlan(id),ending=scenePlan(id,true);
  assert.notEqual(opening.title,ending.title);
  assert.ok(opening.duration>27);
  assert.equal(ending.shots.length,11);
  assert.ok(ending.duration>38);
 }
});

test('Every Lantern camera is seekable across orientations with steady reduced-motion shots',()=>{
 for(const chapter of chapters)for(const ending of [false,true]){
  const b=survey(chapter.id),plan=scenePlan(chapter.id,ending);
  for(const aspect of [320/568,390/844,1055/979,16/9,844/390]){
   for(const shot of plan.shots){
    const at=(p,reduce)=>sceneView(b,plan,shot,p,aspect,reduce);
    const start=at(0,false);
    for(const p of [0,.35,.58,.61,.62,.83,1])for(const reduce of [false,true]){
     const {look,span,yaw,pitch}=at(p,reduce);
     assert.ok([...look,span,yaw,pitch].every(Number.isFinite),chapter.id);
     assert.ok(span>=.85&&span/aspect>1);
     assert.ok(pitch>0&&pitch<Math.PI/2);
    }
    assert.deepEqual(at(0,false),start);
    assert.deepEqual(at(.41,true),at(.04,true));
    assert.notDeepEqual(at(.41,false),at(.04,false));
   }
  }
 }
});

test('Non-DOM host cannot advance a campaign by opening the Lantern player',async()=>{
 const events=[];
 const cleanup=await playScene(null,{id:'daybreak',step:x=>events.push(x),ready:()=>events.push('ready'),go:()=>events.push('go')});
 cleanup();cleanup();
 assert.deepEqual(events,['scene','ready']);
});
