import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createDialogue} from './dist/shrine/cinema-dialogue.mjs';
import {createScore} from './dist/shrine/cinema-score.mjs';
import {films,reelById} from './dist/shrine/cinema-catalog.mjs';

test('each captioned reel ships a dialogue track',()=>{
 let lines=0;
 for(const {id} of films){
  const n=reelById(id).shots.filter(s=>s.caption).length;
  assert.ok(n>0,id);lines+=n;
  const bytes=readFileSync(new URL('./dist/shrine/sound/dialogue/'+id+'.mp3',import.meta.url));
  assert.equal(bytes.subarray(0,3).toString(),'ID3');
  assert.ok(bytes.length>8000*n,id);
 }
 assert.equal(lines,108);
});
test('a late decode follows seeks, respects silent shots and releases all voices',async t=>{
 const oldFetch=globalThis.fetch;
 const starts=[],stops=[];
 let decoded,at=0;
 const ctx=Object.assign(new EventTarget(),{state:'running',destination:{},
  decodeAudioData:()=>new Promise(resolve=>{decoded=resolve}),
  createBufferSource:()=>({connect(){},disconnect(){},start(...a){starts.push(a)},stop(){stops.push(at)}})});
 t.after(()=>{globalThis.fetch=oldFetch;delete globalThis.document});
 globalThis.document={hidden:false};
 globalThis.fetch=async()=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(16)});
 const reel=reelById('glassfen-in'),dialogue=createDialogue(reel,()=>at);
 dialogue.prime(ctx);dialogue.play(reel.shots[0]);
 await new Promise(resolve=>setImmediate(resolve));
 at=reel.shots[1].start+.72;dialogue.play(reel.shots[1]);
 decoded({duration:reel.duration});
 await new Promise(resolve=>setImmediate(resolve));
 assert.equal(starts.length,1);assert.equal(starts[0][1],at);
 dialogue.quiet();assert.equal(stops.length,1);
 dialogue.play(reel.shots[3]);assert.equal(starts.length,1);
 dialogue.toggle();at=reel.shots[4].start;dialogue.play(reel.shots[4]);assert.equal(starts.length,1);
 dialogue.toggle();assert.equal(starts[1][1],at);
 ctx.state='suspended';ctx.dispatchEvent(new Event('statechange'));
 assert.equal(stops.length,2);
 at+=.5;ctx.state='running';ctx.dispatchEvent(new Event('statechange'));
 assert.equal(starts[2][1],at);
 dialogue.stop();ctx.dispatchEvent(new Event('statechange'));
 assert.equal(stops.length,3);assert.equal(starts.length,3);
});

test('A closed WebKit decoder cannot block or replace the new context’s current speech',async t=>{
 const reel=reelById('ford-in'),line=reel.shots.find(s=>s.caption);
 const starts=[],fetch=globalThis.fetch;
 let stale;
 function device(decodeAudioData){
  return Object.assign(new EventTarget(),{state:'running',decodeAudioData,
   createBufferSource(){return {connect(){},disconnect(){},stop(){},
    start(t,offset){starts.push([this.buffer.id,offset])}
   }}
  });
 }
 globalThis.document={hidden:false};
 globalThis.fetch=async()=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(16)});
 const speech=createDialogue(reel,()=>line.start+.41);
 t.after(()=>{speech.stop();globalThis.fetch=fetch;delete globalThis.document});
 const old=device((data,ok)=>{stale=ok});
 speech.prime(old);speech.play(line);
 await new Promise(resolve=>setImmediate(resolve));
 old.state='closed';old.dispatchEvent(new Event('statechange'));
 const next=device((data,ok)=>ok({duration:reel.duration,id:'new'}));
 speech.prime(next);
 await new Promise(resolve=>setImmediate(resolve));
 stale({duration:reel.duration,id:'old'});
 await new Promise(resolve=>setImmediate(resolve));
 assert.equal(speech.state,'ready');
 assert.deepEqual(starts,[['new',line.start+.41]]);
});

test('Callback-only WebKit rejoins music and dialogue at the current caption after a device interruption',async t=>{
 const source=[],reel=reelById('ford-in'),line=reel.shots.find(s=>s.caption);
 let at=line.start+.52,ctx;
 class Context extends EventTarget{
  constructor(){super();ctx=this;this.state='running';this.currentTime=16}
  decodeAudioData(key,done){queueMicrotask(()=>done({key,duration:reel.duration+10}))}
  createGain(){return {gain:{setTargetAtTime(){},setValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){},disconnect(){}}}
  createOscillator(){return {frequency:{setValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){},start(){},stop(){}}}
  createBufferSource(){return {connect(){},disconnect(){},stop(){},start(t,p){source.push([this.buffer.key,p])}}}
  async close(){}
 }
 const fetch=globalThis.fetch;
 globalThis.document={hidden:false};globalThis.window={webkitAudioContext:Context};
 globalThis.fetch=async url=>({ok:true,arrayBuffer:async()=>url.pathname.split('/').at(-1)});
 const score=createScore(reel,{prefs:{sound:true}},()=>at);
 t.after(()=>{score.stop();globalThis.fetch=fetch;delete globalThis.window;delete globalThis.document});
 await new Promise(resolve=>setImmediate(resolve));
 score.play(line,at-line.start);
 assert.equal(score.speech.state,'ready');
 const change=state=>{ctx.state=state;ctx.dispatchEvent(new Event('statechange'))};
 change('interrupted');source.length=0;at+=.62;
 score.play(line,at-line.start);
 assert.deepEqual(source,[]);
 change('running');change('running');
 assert.deepEqual(source,[['ambient.mp3',at%24],[reel.id+'.mp3',at]]);
 score.quiet();source.length=0;change('interrupted');change('running');
 assert.deepEqual(source,[]);
});
