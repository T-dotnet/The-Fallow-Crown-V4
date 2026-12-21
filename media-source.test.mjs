import test from 'node:test';
import assert from 'node:assert/strict';
import {completeTrack,sourceRejected,soundtrack} from './dist/shrine/media-source.mjs';

const original='https://example.test/sound/menu.mp3';
const unsupported={name:'NotSupportedError'};
const flush=()=>new Promise(resolve=>setImmediate(resolve));
const mp3=()=>new Blob(['ID3'],{type:'audio/mpeg'});

function fixture(t){
 const requests=[],played=[],copies=[],revoked=[];
 t.mock.method(globalThis,'fetch',(url,{signal})=>new Promise(resolve=>{
  requests.push({url,signal,answer(data=mp3(),status=200){
   resolve({status,ok:status>=200&&status<300,blob:async()=>data});
  }});
 }));
 t.mock.method(URL,'createObjectURL',data=>'blob:music-'+copies.push(data));
 t.mock.method(URL,'revokeObjectURL',url=>revoked.push(url));
 const node={src:original,paused:true,error:unsupported,
  canPlayType:type=>type==='audio/mpeg'?'probably':'',
  play(){
   played.push(this.src);
   if(this.error)return Promise.reject(this.error);
   this.paused=false;return Promise.resolve();
  },
  pause(){this.paused=true}
 };
 const music=soundtrack(node);
 t.after(()=>music.release());
 return {node,music,requests,played,copies,revoked};
}

test('Only an actual source rejection can trigger the local MP3 fallback',()=>{
 const mpeg={canPlayType:type=>type==='audio/mpeg'?'maybe':''};
 assert.ok(sourceRejected(mpeg,unsupported));
 assert.ok(sourceRejected(mpeg,{code:4}));
 assert.equal(sourceRejected({canPlayType:()=>''},unsupported),false);
 assert.equal(sourceRejected({},unsupported),false);
 for(const error of [null,{code:2},{code:3},Error('Offline')]){
  assert.equal(sourceRejected(mpeg,error),false);
 }
});

test('Autoplay denial, security restrictions and cancellation never cause a second play or download',async t=>{
 const {node,music,played,requests}=fixture(t);
 for(const name of ['NotAllowedError','SecurityError','AbortError']){
  const error=node.error={name,code:4};
  await assert.rejects(music.play(),reason=>reason===error);
 }
 node.error=null;
 const allowed=music.play();
 assert.deepEqual(played,[original,original,original,original]);
 await allowed;
 assert.ok(!node.paused);assert.equal(requests.length,0);
});

test('A complete track accepts the full MP3 and rejects partial, empty, missing and HTML responses',async t=>{
 const {requests}=fixture(t);
 const {signal}=new AbortController();
 const load=(blob,status)=>{
  const pending=completeTrack(original,signal);
  const request=requests[requests.length-1];
  assert.equal(request.signal,signal);
  request.answer(blob,status);
  return pending;
 };
 const whole=mp3();
 assert.equal(await load(whole,200),whole);
 await assert.rejects(load(whole,206));
 await assert.rejects(load(whole,404));
 await assert.rejects(load(new Blob([]),200));
 await assert.rejects(load(new Blob(['<html>'],{type:'text/html'}),200));
});

test('One local retry keeps the original element, resumes its copy and releases the URL once',async t=>{
 const {node,music,played,requests,copies,revoked}=fixture(t);
 const pending=music.play();
 assert.deepEqual(played,[original]);
 await flush();
 assert.equal(requests.length,1);assert.equal(requests[0].url,original);
 const data=mp3();node.error=null;requests[0].answer(data);await pending;
 const local=node.src;
 assert.deepEqual(copies,[data]);assert.match(local,/^blob:/);
 assert.deepEqual(played,[original,local]);assert.ok(!node.paused);
 music.pause();assert.ok(node.paused);
 await music.play();
 assert.deepEqual(played,[original,local,local]);assert.equal(requests.length,1);
 music.release();music.release();
 assert.deepEqual(revoked,[local]);assert.ok(node.paused);assert.equal(node.src,original);
});

test('A rejected local copy surfaces the second error without starting another fetch',async t=>{
 const {music,node,requests,played}=fixture(t);
 const pending=music.play();await flush();
 const failure=node.error={name:'NotSupportedError',message:'Bad bytes'};
 requests[0].answer();
 await assert.rejects(pending,reason=>reason===failure);
 assert.equal(requests.length,1);assert.equal(played.length,2);
});

test('Repeated Next taps share one download even when an older cancelled request settles',async t=>{
 const {music,node,requests,played,copies}=fixture(t);
 const cancelled=music.play();await flush();
 music.pause();
 const first=music.play(),second=music.play();await flush();
 assert.equal(requests.length,2);
 assert.ok(requests[0].signal.aborted&&!requests[1].signal.aborted);
 requests[0].answer();await cancelled;
 const third=music.play();await flush();
 assert.equal(requests.length,2);assert.ok(!requests[1].signal.aborted);
 assert.deepEqual(played,[original,original]);
 node.error=null;requests[1].answer();await Promise.all([first,second,third]);
 assert.equal(copies.length,1);assert.ok(!node.paused);
 assert.deepEqual(played,[original,original,node.src]);
});

for(const action of ['pause','release']){
 test('A late full-track response cannot restart music after '+action,async t=>{
  const {music,node,requests,played,copies}=fixture(t);
  const pending=music.play();await flush();
  music[action]();assert.ok(requests[0].signal.aborted);
  node.error=null;requests[0].answer();await pending;
  assert.equal(node.src,original);assert.ok(node.paused);
  assert.deepEqual(played,[original]);assert.equal(copies.length,0);
 });
}

test('Replacing a scene while its track downloads leaves the new source untouched',async t=>{
 const {music,node,requests,played,copies}=fixture(t);
 const pending=music.play();await flush();
 const next=node.src='https://example.test/sound/scene.mp3';
 requests[0].answer();await pending;
 assert.equal(node.src,next);assert.deepEqual(played,[original]);
 assert.equal(copies.length,0);
});
