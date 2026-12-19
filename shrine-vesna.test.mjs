import {test} from 'node:test';
import assert from 'node:assert/strict';
import {statSync} from 'node:fs';
import {createProfile,reward,equip} from './dist/shrine/jobs.mjs';
import {trade} from './dist/shrine/provisions.mjs';
import {start,issue} from './dist/shrine/rules.mjs';
import {samplePose,timeFor,tactical,resetView,axes} from './dist/shrine/director.mjs';
import {group,sub,shift,dot} from './dist/shrine/forge.mjs';
import {soldier} from './dist/shrine/figures.mjs';
import {animate} from './dist/shrine/motion.mjs';
import {makeVesna} from './dist/shrine/vesna.mjs';
import {createAudio,eventCues,cueSeconds} from './dist/shrine/audio.mjs';
import {Vector3} from './dist/shrine/vendor/three.module.min.js';

function setup(){
 const art={actors:group(),hidden:group(),u:{
  energy:{value:new Vector3()},spell:{value:new Vector3()},hit:{value:0},night:{value:0}
 }};
 const founder=equip(reward(createProfile(),{kind:'win',boss:true}),'job','founder');
 const party=['smith','scout'].reduce((p,id)=>trade(p,'hire',id),founder);
 const s=start(party),units={mara:soldier('mara',art)};
 for(const a of [s,...s.allies])a.hp-=6;
 const {events:[e],state}=issue(s,'vesna',s.at),length=timeFor(e);
 assert.equal(length,5.8);
 assert.equal(e.restored.length,3);
 assert.equal(e.damage.length,s.foes.length);
 assert.ok(state.ward);
 const effect=makeVesna(art,units),root=art.hidden.getObjectByName('Vesna’s Reprieve');
 function snap(t,w=960,h=540,offset=0){
  const poses=samplePose(s,e,t);
  const c=resetView(w,h);c.yaw+=offset;
  const wide=tactical(c,w,h,{left:0,right:0,bottom:0,top:0},s.at);
  const camera=effect.camera(s,e,t,w/h,poses,wide);
  const mara=units.mara;
  mara.root.position.set(...poses.mara.pos);mara.root.rotation.y=poses.mara.yaw;
  animate(mara,t*length,e,t,poses.mara);
  effect.update(s,e,t,length*t,false,poses,camera);
  art.hidden.updateMatrixWorld(true);
  return {camera,wide,poses};
 }
 return {root,effect,s,e,snap,mara:units.mara};
}

test('The queen arrives only when called. Skip, reduced motion and a finished turn hide all regalia',()=>{
 const {root,effect,s,e,snap}=setup();
 const {wide,poses}=snap(0);
 for(const other of [{...e,actor:'guard'},{...e,kind:'tempest'},null]){
  assert.equal(effect.camera(s,other,.28,1.66,poses,wide),wide);
  effect.update(s,other,.28,2,false,poses,wide);
  assert.ok(!root.visible);
 }
 effect.update(s,e,.28,2,true,poses,wide);
 assert.equal(root.children.length,0);
 snap(.28);
 const queen=root.getObjectByName('Vesna');
 assert.ok(root.visible&&queen&&root.getObjectByName('Recast bell'));
 const close=queen.parent.position.clone();
 effect.update(s,e,.28,2,false,poses,wide);
 assert.ok(queen.parent.position.distanceTo(close)>10,'The tactical view used the foreground projection');
 effect.update(s,null,.31,3,false,poses,wide);assert.ok(!root.visible);
 snap(1);assert.ok(!root.visible);
});

test('Vesna’s face, toll and healing wave are seekable on portrait and landscape screens',()=>{
 const {root,e,snap,mara}=setup();
 function capture(t,w,h){
  const {camera,wide,poses}=snap(t,w,h);
  const {look,yaw,pitch,span}=camera;
  if(t===0||t===1)assert.deepEqual(camera,wide);
  const {right,up}=axes(yaw,pitch);
  const inside=(p,x,y,label)=>{
   const q=sub(p,look);
   assert.ok(Math.abs(dot(q,right))<span*x,label+' went off screen');
   assert.ok(Math.abs(dot(q,up))<span*h/w*y,label+' was cropped');
  };
  if(t===.21||t===.35){
   const head=root.getObjectByName('Vesna');
   inside(head.localToWorld(new Vector3(0,0,.33)).toArray(),.162,.184,'Queen');
  }
  if(t===.462)for(const d of e.damage)inside(shift(poses[d.id].pos,0,.891),.493,.481,d.id);
  if(t===.71)for(const a of e.restored)inside(shift(poses[a.id].pos,0,.911),.493,.481,a.id);
  const snapshot=[...look,span,yaw,pitch,...mara.sword.getWorldPosition(new Vector3()).toArray()];
  root.traverseVisible(node=>{
   snapshot.push(...node.matrixWorld.elements);
   const p=node.geometry?.attributes.position;
   if(!p?.isInterleavedBufferAttribute)return;
   const n=node.geometry.drawRange.count;
   assert.ok(n<p.count);
   const ink=p.data.array.subarray(0,n*p.data.stride);
   assert.ok(ink.every(Number.isFinite));
   snapshot.push(n,...ink.slice(-63));
  });
  assert.ok(snapshot.every(Number.isFinite));
  return snapshot;
 }
 for(const [w,h] of [[320,684],[920,416]]){
  const beats=[0,.091,.143,.21,.35,.404,.431,.462,.561,.71,.815,.929,1];
  const first=beats.map(t=>capture(t,w,h));
  for(let i=beats.length-1;i>=0;i--)assert.deepEqual(capture(beats[i],w,h),first[i]);
 }
});

test('The Bellfounder raises the blade before contact and presents the shield to the last note',()=>{
 const {mara,snap}=setup();
 const rel=node=>mara.root.worldToLocal(node.getWorldPosition(new Vector3()));
 const tip=()=>mara.root.worldToLocal(mara.sword.localToWorld(new Vector3(0,.841,0)));
 snap(0);const down=tip().y,idle=rel(mara.guard);
 snap(.078);const bow=rel(mara.neck).y;
 snap(.268);assert.ok(tip().y>down+1);
 snap(.46);assert.ok(tip().z>.89);
 snap(.764);assert.ok(rel(mara.neck).y>bow+.04);
 assert.ok(rel(mara.guard).distanceTo(idle)>.11);
});

test('The camera never flips when the player starts on the opposite side of the board',()=>{
 const {s,e,effect}=setup(),poses=samplePose(s,e,.1);
 for(const yaw of [-9.3,-1.77,.122,2.77,3.54,10.451]){
  const wide={yaw,pitch:.6,look:[.5,1.3,-.4],span:12.45};
  let prev=wide;
  for(let n=1;n<=280;n++){
   const next=effect.camera(s,e,n/280,.51,poses,wide);
   assert.ok(Math.abs(next.yaw-prev.yaw)<.15,'Spin at '+n);
   prev=next;
  }
  assert.equal(prev,wide);
 }
});

test('Both tempos ring on contact, and reduced motion has a single short note',()=>{
 const event={kind:'vesna',defeated:['hammer','halo']};
 for(const [seconds,key] of [[5.8,'vesna'],[2.9,'vesna-fast']]){
  const [chord,strike,next]=eventCues(event,seconds);
  assert.equal(chord.key,key);assert.equal(cueSeconds[key],seconds);
  assert.equal(strike.key,'break');assert.equal(strike.delay,.46*seconds);
  assert.ok(next.delay>strike.delay&&next.delay<seconds);
  assert.ok(statSync(new URL('./dist/shrine/sound/'+key+'.mp3',import.meta.url)).size>24000);
 }
 const reduced=eventCues(event,.255);
 assert.deepEqual(reduced.map(c=>c.key),['select']);
});

test('Skipping cancels pending and scheduled action sounds without stopping the score',async()=>{
 const restore={document:globalThis.document,AudioContext:globalThis.AudioContext,fetch:globalThis.fetch};
 const starts=[],stops=[];
 const parameter=()=>({value:0,cancelScheduledValues(){},setValueAtTime(){},linearRampToValueAtTime(){},setTargetAtTime(){}});
 class Speaker{
  state='running';currentTime=1;
  createDynamicsCompressor(){return {threshold:{},knee:{},ratio:{},attack:{},release:{},connect(){}}}
  createGain(){return {gain:parameter(),connect(){},disconnect(){}}}
  createBufferSource(){return {connect(){},disconnect(){},playbackRate:{},start(){starts.push(this.buffer.key)},stop(){stops.push(this.buffer.key)}}}
  decodeAudioData(key){return Promise.resolve({key,duration:90})}
  close(){return Promise.resolve()}
  suspend(){return Promise.resolve()}
 }
 const speaker=createAudio(),flush=()=>new Promise(resolve=>setImmediate(resolve));
 try{
  globalThis.document={hidden:false,addEventListener(){},removeEventListener(){}};
  globalThis.AudioContext=Speaker;
  globalThis.fetch=async url=>({ok:true,arrayBuffer:async()=>url.pathname.split('/').pop()});
  speaker.setEnabled(true);
  speaker.playEvent({kind:'vesna'},5.8);speaker.skip();await flush();
  assert.ok(!starts.includes('vesna.mp3'));
  speaker.playEvent({kind:'vesna',defeated:['hammer']},2.9);await flush();
  assert.ok(starts.includes('vesna-fast.mp3')&&starts.includes('break.mp3'));
  speaker.skip();
  assert.deepEqual(stops.sort(),['break.mp3','vesna-fast.mp3']);
  assert.ok(starts.includes('music.mp3')&&starts.includes('ambient.mp3'));
 }finally{
  speaker.stop();
  for(const [key,value] of Object.entries(restore))if(value===undefined)delete globalThis[key];else globalThis[key]=value;
 }
});
