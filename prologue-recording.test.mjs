import test from 'node:test';
import assert from 'node:assert/strict';
import {createSound} from './dist/prologue/sound.mjs';
import {recording} from './dist/prologue/recording.mjs';
import {duration,leaves} from './dist/prologue/cues.mjs';

const flush=()=>new Promise(resolve=>setImmediate(resolve));

function install(t,values){
 for(const [name,value] of Object.entries(values)){
  const old=Object.getOwnPropertyDescriptor(globalThis,name);
  Object.defineProperty(globalThis,name,{configurable:true,value});
  t.after(()=>old?Object.defineProperty(globalThis,name,old):delete globalThis[name]);
 }
}

// Advance the film, device, downloads and decoder independently. A delayed
// server can still deliver its response after the request was cancelled.
function studio(t,{webkit=false,suspended=false}={}){
 const requests=[],gains=[],sources=[],changes=[];
 const device={state:suspended?'suspended':'running',currentTime:0,resumes:0,closes:0,destination:{},
  resume(){
   this.resumes++;
   if(this.denied)return Promise.reject({name:'NotAllowedError'});
   this.state='running';return Promise.resolve();
  },
  close(){this.closes++;this.state='closed';return Promise.resolve()},
  decodeAudioData(bytes,done){
   const buffer={file:new TextDecoder().decode(bytes),duration};
   if(this.delay===buffer.file){this.finish=()=>done(buffer);return}
   if(webkit){queueMicrotask(()=>done(buffer));return}
   return Promise.resolve(buffer);
  },
  createGain(){
   const node={gain:{},connect(to){this.to=to},disconnect(){this.to=null}};
   gains.push(node);return node;
  },
  createBufferSource(){
   return {connect(to){this.to=to},disconnect(){this.to=null},stop(){this.stopped=true},
    start(when,at){this.when=when;this.at=at;sources.push(this)}};
  }
 };
 class Context{constructor(options){device.options=options;return device}}
 install(t,{AudioContext:webkit?undefined:Context,webkitAudioContext:webkit?Context:undefined,
  localStorage:{getItem:()=>null}});
 t.mock.method(globalThis,'fetch',(url,{signal})=>new Promise(resolve=>{
  const file=new URL(url).pathname.split('/').pop();
  requests.push({file,signal,answer(status=200){
   resolve({ok:status>=200&&status<300,status,arrayBuffer:async()=>new TextEncoder().encode(file).buffer});
  }});
 }));
 const mix=createSound({edition:'3',onChange:change=>changes.push(change)});
 t.after(()=>mix.dispose());
 const audible=()=>sources.filter(s=>!s.stopped).map(s=>[s.buffer.file,s.when,s.at]);
 return {device,requests,sources,gains,mix,changes,audible};
}
const pair=(when,at)=>[['music.mp3',when,at],['prologue.mp3',when,at]];

test('The score and dialogue share the latest cue and one device clock across seeks and drift',async t=>{
 const {device,requests,sources,gains,mix,audible}=studio(t);
 mix.play(1,true);
 assert.equal(device.options.sampleRate,32000);
 assert.deepEqual(requests.map(r=>r.file),['music.mp3','prologue.mp3']);
 requests[1].answer();await flush();
 assert.ok(mix.preparing);assert.equal(sources.length,0);
 const at=leaves[2].start;
 mix.seek(at);device.currentTime=5;
 requests[0].answer();await flush();
 assert.ok(!mix.preparing&&!mix.failed&&!mix.blocked);
 assert.deepEqual(audible(),pair(5,at));
 assert.ok(sources.every(s=>s.to.to===device.destination));
 assert.deepEqual(sources.map(s=>s.to.gain.value),[.88,.94]);
 device.currentTime=5.14;mix.sync(at+.12,true);
 assert.equal(sources.length,2);
 device.currentTime=5.6;mix.sync(at+.16,true);
 assert.deepEqual(audible(),pair(5.6,at+.16));
 mix.seek(1.25);assert.deepEqual(audible(),pair(5.6,1.25));
 mix.pause();mix.seek(11);
 assert.ok(sources.every(s=>s.stopped&&!s.to));
 device.currentTime=20;mix.play(11);
 assert.deepEqual(audible(),pair(20,11));
 mix.sync(duration,true);assert.deepEqual(audible(),[]);
 assert.equal(requests.length,2);
 mix.dispose();mix.dispose();
 assert.equal(device.closes,1);assert.ok(gains.every(g=>!g.to));
});

test('A suspended WebKit context resumes inside a tap and callback-only decoding follows a later seek',async t=>{
 const {device,requests,mix,audible}=studio(t,{webkit:true,suspended:true});
 mix.play(0);mix.sync(0,true);mix.seek(20);
 assert.ok(mix.blocked&&!mix.preparing&&!mix.failed);
 assert.equal(device.resumes,0);assert.equal(requests.length,0);
 device.denied=true;mix.play(20,true);
 assert.equal(device.resumes,1);
 await flush();
 assert.ok(mix.blocked&&!mix.failed);assert.equal(requests.length,0);
 device.denied=false;mix.play(20,true);
 assert.equal(device.resumes,2);
 await flush();
 for(const request of requests)request.answer();
 mix.seek(37);await flush();
 assert.deepEqual(audible(),pair(0,37));
 device.state='interrupted';mix.sync(37.1,true);
 assert.ok(mix.blocked);assert.deepEqual(audible(),[]);
 mix.play(42,true);await flush();
 assert.deepEqual(audible(),pair(0,42));assert.equal(requests.length,2);
});

test('A partial server response leaves the score available and only retries the missing voice',async t=>{
 const {requests,mix,audible}=studio(t);
 mix.play(3,true);requests[0].answer();requests[1].answer(206);await flush();
 assert.ok(mix.failed&&!mix.blocked&&!mix.preparing);
 assert.deepEqual(audible(),[['music.mp3',0,3]]);
 mix.sync(3.05,true);mix.sync(3.1,true);
 mix.pause();assert.deepEqual(audible(),[]);
 // A visibility return is allowed to restart the healthy stem, with no
 // automatic network retry or interruption of the picture.
 mix.play(3.1);
 assert.deepEqual(audible(),[['music.mp3',0,3.1]]);
 assert.ok(mix.failed&&!mix.preparing);
 assert.equal(requests.length,2);
 mix.play(3.1,true);assert.ok(mix.preparing);
 // The film clock is frozen while preparing. Hold the score here too.
 assert.deepEqual(audible(),[]);
 assert.deepEqual(requests.map(r=>r.file),['music.mp3','prologue.mp3','prologue.mp3']);
 mix.seek(22);requests[2].answer();await flush();
 assert.ok(!mix.failed&&!mix.preparing);
 assert.deepEqual(audible(),pair(0,22));
});

test('A stalled download cannot hold the film or take over a newer recording',async t=>{
 t.mock.timers.enable({apis:['setTimeout']});
 const {requests,mix,audible}=studio(t);
 mix.play(12,true);requests[0].answer();await flush();
 assert.ok(mix.preparing);
 t.mock.timers.tick(9000);
 assert.ok(requests[1].signal.aborted&&mix.failed&&!mix.preparing);
 assert.deepEqual(audible(),[['music.mp3',0,12]]);
 mix.play(17,true);requests[1].answer();await flush();
 assert.ok(mix.preparing);
 requests[2].answer();await flush();
 assert.deepEqual(audible(),pair(0,17));
});

test('WebKit can finish decoding a downloaded voice after the network timeout without losing the first line',async t=>{
 t.mock.timers.enable({apis:['setTimeout']});
 const {device,requests,mix,audible}=studio(t,{webkit:true});
 device.delay='prologue.mp3';
 mix.play(0,true);
 for(const request of requests)request.answer();
 await flush();t.mock.timers.tick(10000);
 assert.ok(mix.preparing&&!mix.failed);
 assert.deepEqual(audible(),[]);
 assert.ok(requests.every(r=>!r.signal.aborted));
 device.currentTime=10;device.finish();await flush();
 assert.deepEqual(audible(),pair(10,0));
 t.mock.timers.tick(40000);
 assert.ok(!mix.preparing&&!mix.failed);
 assert.equal(requests.length,2);
});

test('Late music joins the latest cue without restarting dialogue or requesting another copy',async t=>{
 t.mock.timers.enable({apis:['setTimeout']});
 const {device,requests,sources,mix,audible}=studio(t);
 device.delay='music.mp3';
 mix.play(0,true);
 for(const request of requests)request.answer();
 await flush();device.currentTime=8.5;t.mock.timers.tick(8500);
 assert.ok(!mix.preparing&&!mix.failed);
 assert.deepEqual(audible(),[['prologue.mp3',8.5,0]]);
 device.currentTime=10;mix.seek(40);
 const voice=sources.at(-1);
 device.currentTime=13.5;device.finish();await flush();
 assert.deepEqual(audible(),[['prologue.mp3',10,40],['music.mp3',13.5,43.5]]);
 assert.ok(!voice.stopped&&!mix.failed);
 assert.equal(requests.length,2);
 mix.pause();assert.deepEqual(audible(),[]);
});

test('A stuck decoder releases the picture, then offers a retry and ignores obsolete audio',async t=>{
 t.mock.timers.enable({apis:['setTimeout']});
 const {device,requests,mix,audible}=studio(t);
 device.delay='prologue.mp3';
 mix.play(5,true);
 for(const request of requests)request.answer();
 await flush();t.mock.timers.tick(8500);t.mock.timers.tick(5500);
 assert.ok(!mix.preparing&&!mix.failed);
 assert.deepEqual(audible(),[['music.mp3',0,5]]);
 t.mock.timers.tick(18000);
 assert.ok(mix.failed&&requests[1].signal.aborted);
 device.delay=null;mix.play(30,true);
 device.finish();await flush();
 assert.ok(mix.preparing);assert.deepEqual(audible(),[]);
 requests[2].answer();await flush();
 assert.deepEqual(audible(),pair(0,30));
 assert.ok(!mix.failed&&!mix.preparing);
});

test('Leaving during fetch and decode prevents late audio, new gain nodes and UI updates',async t=>{
 const {device,requests,gains,sources,mix,changes}=studio(t);
 device.delay='music.mp3';
 mix.play(0,true);requests[0].answer();await flush();
 mix.dispose();
 assert.ok(requests.every(r=>r.signal.aborted));assert.equal(device.closes,1);
 const count=changes.length;
 device.finish();requests[1].answer();await flush();
 mix.play(12,true);mix.seek(1);mix.sync(2,true);
 assert.equal(requests.length,2);assert.equal(changes.length,count);
 assert.equal(gains.length,0);assert.equal(sources.length,0);
});

test('Pausing during a device unlock prevents its late resolution from downloading either stem',async t=>{
 const {device,requests,mix,audible}=studio(t,{suspended:true});
 let unlock;
 device.resume=()=>new Promise(resolve=>{unlock=resolve});
 mix.play(5,true);assert.ok(mix.preparing);
 mix.pause();device.state='running';unlock();await flush();
 assert.ok(!mix.preparing&&!mix.blocked);
 assert.equal(requests.length,0);assert.deepEqual(audible(),[]);
 mix.play(7);assert.equal(requests.length,2);
 mix.pause();
 for(const request of requests)request.answer();
 await flush();
 assert.deepEqual(audible(),[]);
 mix.play(11);await flush();
 assert.deepEqual(audible(),pair(0,11));
 assert.equal(requests.length,2);
});

test('Without Web Audio the play rejection and media error share a single fallback on the unlocked element',async t=>{
 const nodes=[],played=[],requests=[];
 class Audio{
  constructor(){nodes.push(this);this.currentTime=0;this.readyState=4}
  canPlayType(){return 'probably'}
  play(){
   played.push(this.src);
   return this.src.startsWith('blob:')?Promise.resolve():Promise.reject({name:'NotSupportedError'});
  }
  pause(){}
  removeAttribute(name){delete this[name]}
  load(){}
 }
 install(t,{Audio,AudioContext:class{constructor(){throw Error('No sound device')}},webkitAudioContext:undefined,
  localStorage:{getItem:key=>key==='fallow.v2.scene.sound'?'off':null}});
 assert.equal(recording([['music',1]],()=>0,()=>{}),null);
 t.mock.method(globalThis,'fetch',()=>new Promise(resolve=>requests.push(resolve)));
 const mix=createSound();t.after(()=>mix.dispose());
 mix.play(2,true);
 const voice=nodes[0];voice.error={code:4};voice.onerror();await flush();
 assert.equal(requests.length,1);assert.match(played[0],/\/prologue\/prologue\.mp3$/);
 mix.seek(37);
 requests[0]({ok:true,status:200,blob:async()=>new Blob(['ID3'],{type:'audio/mpeg'})});
 await flush();
 assert.equal(nodes.length,1);assert.equal(played.length,2);assert.match(played[1],/^blob:/);
 assert.equal(voice.currentTime,37);assert.ok(!mix.failed&&!mix.blocked);
});
