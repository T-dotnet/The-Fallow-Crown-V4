import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createSound} from './dist/prologue/sound.mjs';
import {cues,duration} from './dist/prologue/cues.mjs';
import {prefKey} from './dist/shrine/vault.mjs';

const voice='fallow.cinema.english.1',bed='fallow.v2.scene.sound';
const latest=cues.at(-1).start;
const flush=()=>new Promise(resolve=>setImmediate(resolve));
const denied=()=>Object.assign(Error('Tap to listen'),{name:'NotAllowedError'});

function setup(t,prefs={},version='2'){
 const changes=[],tracks=[],values=new Map(Object.entries(prefs));
 const store={getItem:key=>values.get(key)??null,setItem:(key,value)=>values.set(key,value)};
 const env={start:()=>Promise.resolve(),readyState:4};
 class Audio{
  constructor(){
   tracks.push(this);
   this.readyState=env.readyState;
   this.paused=true;this.playbackRate=1;
   this.currentTime=0;this.attempts=0;
  }
  play(){
   this.paused=false;this.attempts++;
   return env.start(this);
  }
  pause(){this.paused=true}
  removeAttribute(name){delete this[name]}
  load(){this.unloaded=true}
 }
 for(const [k,value] of Object.entries({localStorage:store,Audio})){
  const before=Object.getOwnPropertyDescriptor(globalThis,k);
  t.after(()=>before?Object.defineProperty(globalThis,k,before):delete globalThis[k]);
  Object.defineProperty(globalThis,k,{configurable:true,value});
 }
 const sound=createSound({edition:version,onChange:s=>changes.push(s)});
 t.after(()=>sound.dispose());
 return {sound,changes,tracks,values,env,store};
}

test('Both full recordings follow the movie clock through pause, resume, drift and the last cue',async t=>{
 const {sound,tracks,changes}=setup(t);
 assert.ok(sound.enabled);
 sound.play(2.1,true);
 assert.equal(tracks.length,2);
 // Both calls must happen during the user gesture, before any await.
 assert.ok(tracks.every(a=>a.currentTime===2.1&&a.attempts===1));
 const [music,speech]=tracks;
 assert.match(speech.src,/\/prologue\/prologue\.mp3$/);
 assert.match(music.src,/\/prologue\/music\.mp3$/);
 assert.ok(music.volume>0&&speech.volume>music.volume&&speech.volume<=1);
 await flush();
 speech.currentTime=2.06;music.currentTime=2.27;sound.sync(2.18,true);
 assert.ok(speech.playbackRate>1&&speech.playbackRate<=1.04);
 assert.ok(music.playbackRate<1&&music.playbackRate>=.96);
 assert.equal(speech.currentTime,2.06);
 music.currentTime=2.29;sound.sync(2.32,true);
 assert.equal(speech.currentTime,2.32);
 assert.ok(tracks.every(a=>a.playbackRate===1));
 sound.pause();sound.seek(latest);
 assert.ok(tracks.every(a=>a.currentTime===latest&&a.paused));
 sound.sync(latest,true);
 assert.ok(tracks.every(a=>a.attempts===2&&!a.paused));
 await flush();
 sound.sync(duration,true);
 assert.ok(tracks.every(a=>a.paused));
 sound.seek(-1);sound.play(0);
 assert.ok(tracks.every(a=>a.currentTime===0&&!a.paused));
 assert.deepEqual(changes,[]);
});

test('A blocked phone waits for a gesture, then reuses both elements at the latest seek',async t=>{
 const {sound,tracks,changes,env,values}=setup(t);
 env.start=a=>{if(a.src.endsWith('music.mp3'))throw denied();return Promise.reject(denied())};
 sound.play(.5);
 await flush();
 assert.ok(sound.enabled&&sound.blocked&&!sound.failed);
 for(let n=0;n<88;n++)sound.sync(.51+n/60,true);
 sound.seek(45);sound.sync(45,false);sound.play(45);
 assert.ok(tracks.every(a=>a.attempts===1&&a.paused));
 env.start=()=>Promise.resolve();
 sound.play(45.75,true);
 await flush();
 assert.equal(tracks.length,2);
 assert.ok(tracks.every(a=>!a.paused&&a.currentTime===45.75&&a.attempts===2));
 assert.deepEqual(changes.map(s=>s.blocked),[true,false]);
 assert.equal(values.size,0);
});

test('Failed dialogue retries independently and late metadata follows the current time',async t=>{
 const {sound,tracks,env}=setup(t);
 env.readyState=0;
 env.start=a=>a.src.endsWith('prologue.mp3')?Promise.reject(Error('Offline')):Promise.resolve();
 sound.play(1);
 await flush();
 const [music,firstVoice]=tracks;
 assert.ok(sound.failed&&!sound.blocked&&firstVoice.paused&&!music.paused);
 music.readyState=3;music.onloadedmetadata();
 sound.seek(81);sound.sync(81,true);
 assert.equal(music.currentTime,81);
 assert.equal(firstVoice.attempts,1);
 env.start=()=>Promise.resolve();
 sound.play(81.2,true);
 assert.ok(firstVoice.unloaded);
 assert.equal(music.attempts,1);
 const second=tracks[2];
 sound.seek(111.16);
 second.readyState=2;second.onloadedmetadata();
 await flush();
 assert.equal(second.currentTime,111.16);
 assert.ok(!second.paused&&!sound.failed);
 second.error={code:3};second.onerror();
 assert.ok(sound.failed&&second.paused&&!music.paused);
});

test('Page suspension and late playback promises cannot bring audio back or report a spurious failure',async t=>{
 const {sound,env,changes,tracks}=setup(t);
 const reject=[];
 env.start=()=>new Promise((resolve,no)=>reject.push(no));
 sound.play(30,true);sound.sync(30.2,false);
 for(const no of reject)no(denied());
 await flush();
 assert.ok(tracks.every(a=>a.paused));
 env.start=()=>Promise.resolve();
 sound.sync(31.2,true);await flush();
 tracks[0].pause();sound.sync(31.35,true);
 assert.ok(tracks.every(a=>!a.paused));
 assert.equal(tracks[0].attempts,3);
 assert.equal(tracks[1].attempts,2);
 sound.pause();
 env.start=()=>Promise.reject(Error('Stopped'));
 sound.play(latest);sound.dispose();sound.dispose();await flush();
 sound.play(1,true);sound.seek(42);sound.sync(88,true);sound.toggle(55,true);
 assert.deepEqual(changes,[]);
 assert.ok(tracks.every(a=>a.unloaded&&!a.src&&a.paused&&!a.onerror&&!a.onloadedmetadata));
});

test('A stalled phone surfaces a retry without renegotiating play on every frame',async t=>{
 const {sound,tracks,env}=setup(t);
 env.readyState=0;
 env.start=()=>new Promise(()=>{});
 sound.play(40);
 for(let n=0;n<100;n++)sound.sync(40+n*.1,true);
 assert.ok(sound.failed&&tracks.every(a=>a.paused&&a.attempts===1));
 env.readyState=4;env.start=()=>Promise.resolve();
 sound.play(50,true);
 await flush();
 assert.ok(!sound.failed&&tracks.slice(2).every(a=>a.currentTime===50&&!a.paused));
});

test('Mute is scoped to this prologue and edition, and toggling on while paused stays quiet',async t=>{
 const prefs={[prefKey]:'{"sound":true,"reduce":true}',[voice]:'on',[bed]:'on'};
 const {sound,values,tracks}=setup(t,prefs,1);
 sound.play(8,true);await flush();
 sound.toggle(8.5,true);sound.sync(9,true);
 assert.ok(!sound.enabled&&tracks.every(a=>a.paused));
 assert.equal(createSound({edition:'1'}).enabled,false);
 assert.equal(createSound({edition:2}).enabled,true);
 sound.toggle(10,false);
 assert.ok(sound.enabled&&tracks.every(a=>a.currentTime===10&&a.paused));
 sound.play(10.5,true);
 assert.ok(tracks.every(a=>!a.paused&&a.currentTime===10.5));
 for(const [key,value] of Object.entries(prefs))assert.equal(values.get(key),value);
});

test('Explicit English, V1 music and V2 scene preferences are honored without changing campaign settings',t=>{
 const {sound,values,tracks}=setup(t,{[prefKey]:'{"sound":false}',[bed]:'on'},1);
 sound.play(4,true);
 assert.equal(tracks.length,1);assert.match(tracks[0].src,/prologue\.mp3$/);
 values.set(voice,'off');
 const v2=createSound({edition:'2'});
 v2.play(5,true);
 assert.equal(tracks.length,2);assert.match(tracks[1].src,/music\.mp3$/);
 v2.dispose();values.set(bed,'off');
 const quiet=createSound({edition:2});
 quiet.play(7);
 assert.ok(!quiet.enabled&&tracks.length===2);
 quiet.toggle(9,true);
 assert.ok(quiet.enabled&&tracks.length===4);
 assert.equal(values.get(voice),'off');assert.equal(values.get(bed),'off');
 quiet.dispose();
});

test('Storage restrictions and an unavailable decoder leave a working silent fallback',t=>{
 const {store,env}=setup(t);
 store.getItem=store.setItem=()=>{throw Error('Storage not available')};
 env.start=()=>{throw Object.assign(Error('No decoder'),{name:'NotSupportedError'})};
 const s=createSound();
 s.play(4,true);
 assert.ok(s.failed&&!s.blocked);
 s.toggle(4,true);
 assert.ok(!s.enabled&&!s.failed&&!s.blocked);
 s.dispose();
});

test('A host without Range support gets one seekable copy on the original unlocked element',async t=>{
 const {sound,tracks}=setup(t,{[bed]:'off'});
 const response=[];
 t.mock.method(globalThis,'fetch',(_,options)=>new Promise(resolve=>response.push({resolve,signal:options.signal})));
 const revoke=t.mock.method(URL,'revokeObjectURL');
 sound.play(0,true);await flush();
 const [a]=tracks;
 a.seekable={length:1,end:()=>0};
 a.buffered={length:1,end:()=>duration};
 sound.seek(12);sound.seek(48);
 assert.equal(response.length,1);
 assert.equal(a.attempts,1);
 response[0].resolve({ok:true,blob:async()=>new Blob(['MP3'],{type:'audio/mpeg'})});
 await flush();
 const local=a.src;
 assert.match(local,/^blob:/);
 assert.equal(a.attempts,2);
 assert.equal(tracks.length,1);
 a.seekable.end=()=>duration;
 a.onloadedmetadata();
 assert.equal(a.currentTime,48);
 sound.dispose();
 assert.ok(revoke.mock.calls.some(call=>call.arguments[0]===local));
});

test('Leaving the film aborts a pending seek fallback before a late response can play',async t=>{
 const {sound,tracks}=setup(t,{[bed]:'off'});
 let request;
 t.mock.method(globalThis,'fetch',(_,options)=>new Promise(resolve=>{request={resolve,signal:options.signal}}));
 sound.play(0,true);await flush();
 const [a]=tracks;
 a.seekable={length:0};a.buffered={length:1,end:()=>duration};
 sound.seek(42);sound.dispose();
 assert.ok(request.signal.aborted);
 request.resolve({ok:true,blob:async()=>new Blob(['MP3'])});
 await flush();
 assert.ok(a.paused&&!a.src&&a.attempts===1);
});

test('Decoder recovery is bounded and never fights a slow seek or moves a paused frame',async t=>{
 const {sound,tracks}=setup(t,{[bed]:'off'});
 sound.play(10,true);await flush();
 const [a]=tracks;
 a.seeking=true;
 sound.sync(10.23,true);
 assert.equal(a.currentTime,10);
 a.seeking=false;a.onplaying();
 assert.ok(a.currentTime>=10.23&&a.currentTime<=10.34);
 const first=a.currentTime;
 sound.sync(10.52,true);
 assert.equal(a.currentTime,first);
 assert.ok(a.playbackRate>1);
 sound.sync(10.52,false);sound.seek(41);
 assert.ok(a.paused&&a.currentTime===41&&a.playbackRate===1);
});

test('All 39 spoken cues share one uninterrupted pair of media elements',async t=>{
 const {sound,tracks,changes}=setup(t);
 sound.play(0,true);await flush();
 assert.equal(cues.length,39);
 for(const cue of cues){
  assert.ok(cue.start+cue.voice<duration);
  sound.seek(cue.start);
  assert.ok(tracks.every(a=>Math.abs(a.currentTime-cue.start)<.013&&!a.paused));
  for(const a of tracks)a.currentTime+=.21;
  sound.sync(cue.start+.21,true);
 }
 assert.equal(tracks.length,2);
 assert.ok(tracks.every(a=>a.attempts===1));
 assert.deepEqual(changes,[]);
});
