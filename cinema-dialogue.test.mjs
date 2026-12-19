import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createDialogue} from './dist/shrine/cinema-dialogue.mjs';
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
