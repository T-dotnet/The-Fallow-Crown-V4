import {test} from 'node:test';
import assert from 'node:assert/strict';
import {statSync} from 'node:fs';
import {createAudio,cueSeconds,eventCues,pathCues,preloadCues} from './dist/shrine/audio.mjs';
import {footfalls,timeFor} from './dist/shrine/director.mjs';

const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+' did not meet '+b);
const stamp=(cue,at)=>(cue.delay||0)+(at-(cue.offset||0))/(cue.rate||1);
const movement=(actor='mara',path=['B6','B5','B4','C4'],frame={turn:2,ice:{}})=>({
 kind:['mire','extra','thorn'].includes(actor)?'enemy-move':'move',actor,path,frame
});

test('Heel and hoof sounds follow actual plants, with the destination surface under each step',()=>{
 for(const id of ['mara','archer','guard','healer','mage','smith','scout','mire','extra','thorn']){
  const event=movement(id);
  for(const speed of [1,2]){
   const seconds=timeFor(event)/speed,marks=footfalls(event,seconds);
   const sound=eventCues(event,seconds);
   assert.equal(sound.length,9);
   assert.ok(new Set(sound.map(s=>s.rate)).size>3);
   for(const [i,cue] of sound.entries()){
    close(stamp(cue,.117),marks[i].time);
    assert.ok(cue.delay>=0&&cue.offset>=0&&cue.offset<.117);
    assert.ok(cue.gain>0&&cue.gain<1.4);
    assert.ok(preloadCues.includes(cue.key));
   }
   if(id==='thorn')assert.ok(sound.every(s=>s.key==='hoof'));
  }
  const compact=eventCues(event,.255);
  assert.equal(compact.length,1);
  assert.ok(stamp(compact[0],.117)<.2);
 }
 const route=movement('archer',['A6','B6','C6','D6','E6'],{turn:2,ice:{E6:4}});
 assert.deepEqual(pathCues(route),['move','move','plank','skate']);
 assert.deepEqual(eventCues(route,2.1).map(s=>s.key),[
  'earth','earth','move','move','plank','plank','plank','skate','skate','skate'
 ]);
 route.frame.turn=5;
 assert.deepEqual(eventCues(route,2.1).slice(-6).map(s=>s.key),['wade','wade','wade','skate','skate','skate']);
 assert.ok(eventCues(movement(),1.72).every(s=>s.key==='enemy-move'));
});

test('Native impacts stay on contact at both speeds and on a fatal follow-through',()=>{
 for(const [kind,nominal] of Object.entries({
  strike:1.45,spear:1.59,arrow:1.58,bash:1.51,parry:1.62,counter:1.88,
  jump:1.26,charge:1.52,ember:1.73,frost:1.86,lightning:2.08,lunge:1.59,
  sanctuary:5.1,tempest:2.55,sunburst:1.971
 })){
  for(const speed of [1,2])for(const down of [false,true]){
   const duration=(nominal+(down?.42:0))/speed;
   const [body,fall]=eventCues({kind,attacker:'mire',defeated:down?['mire']:[]},duration);
   const fraction=kind==='jump'?.76:.46;
   close(stamp(body,cueSeconds[body.key]*fraction),duration*fraction);
   assert.ok(body.delay>=0&&body.offset>=0);
   if(kind==='arrow'||kind==='counter'){
    const second=kind==='counter'?.61:.345;
    close(stamp(body,cueSeconds[body.key]*second),duration*second);
    assert.equal(body.key,speed===2?kind+'-fast':kind);
   }
   if(down){
    const contact=kind==='counter'?.61:.46;
    close(stamp(fall,.785),duration*(contact+(1-contact)*.785));
   }
  }
 }
 for(const kind of ['strike','frost','arrow','counter','slam']){
  const [hit,fall]=eventCues({kind,defeated:['mara']},.255);
  close(stamp(hit,cueSeconds[hit.key]*.46),.255*.46);
  close(stamp(fall,.785),.255*(.46+.54*.785));
 }
});

test('New foley fits a small mobile download budget and loads once',()=>{
 const keys=['hoof','earth','powder','counter-fast','arrow-fast'];
 const cost=keys.reduce((bytes,key)=>{
  assert.equal(preloadCues.filter(name=>name===key).length,1);
  return bytes+statSync(new URL('./dist/shrine/sound/'+key+'.mp3',import.meta.url)).size;
 },0);
 assert.ok(cost<70*1024);
});

test('Playback drops late decodes and unsounded steps without interrupting the score',async()=>{
 const restore={document:globalThis.document,AudioContext:globalThis.AudioContext,fetch:globalThis.fetch};
 const starts=[],stops=[],requests=[];
 const param=()=>({value:0,cancelScheduledValues(){},setValueAtTime(){},linearRampToValueAtTime(){},setTargetAtTime(){}});
 let sound;
 class Speaker{
  state='running';currentTime=1;
  constructor(){sound=this}
  createDynamicsCompressor(){return {threshold:{},knee:{},ratio:{},attack:{},release:{},connect(){}}}
  createGain(){return {gain:param(),connect(){},disconnect(){}}}
  createBufferSource(){return {connect(){},disconnect(){},playbackRate:{},
   start(time,offset){starts.push({key:this.buffer.key,time,offset,rate:this.playbackRate.value})},
   stop(at){stops.push({at,key:this.buffer.key});this.onended?.()}
  }}
  decodeAudioData(key){return Promise.resolve({key,duration:90})}
  close(){return Promise.resolve()}
  suspend(){return Promise.resolve()}
 }
 const player=createAudio(),flush=()=>new Promise(resolve=>setImmediate(resolve));
 try{
  globalThis.document={hidden:false,addEventListener(){},removeEventListener(){}};
  globalThis.AudioContext=Speaker;
  globalThis.fetch=async url=>{
   const name=url.pathname.split('/').pop().slice(0,-4);
   requests.push(name);
   return {ok:true,arrayBuffer:async()=>name};
  };
  const walk=movement();
  player.playEvent(walk,1.72);
  assert.deepEqual(requests,[]);
  player.setEnabled(true);
  await flush();
  assert.equal(requests.length,preloadCues.length);
  assert.equal(new Set(requests).size,requests.length);
  player.playEvent(walk,1.72);
  await flush();
  const hits=footfalls(walk,1.72);
  assert.equal(starts.length,2+hits.length);
  for(const [i,item] of starts.slice(2).entries()){
   close(item.time+(.117-item.offset)/item.rate,1.007+hits[i].time);
  }
  sound.currentTime=1.48;
  player.playEvent({kind:'strike'},1.45);
  await flush();
  assert.equal(stops.length,hits.filter(m=>1.007+m.time>1.48).length);
  assert.ok(stops.every(s=>s.key==='enemy-move'&&s.at===1.48));
  const before=starts.length;
  player.playEvent(walk,1.72);
  sound.currentTime+=2;
  await flush();
  assert.equal(starts.length,before);
  player.playEvent(walk,1.72);
  player.skip();
  await flush();
  assert.equal(starts.length,before);
  assert.ok(stops.every(s=>!['music','ambient'].includes(s.key)));
 }finally{
  player.stop();
  for(const [key,value] of Object.entries(restore))if(value===undefined)delete globalThis[key];else globalThis[key]=value;
 }
});
