import test from 'node:test';
import assert from 'node:assert/strict';
import {playReel} from './dist/shrine/cinema.mjs';
import {reelById} from './dist/shrine/cinema-catalog.mjs';
import {chapters} from './dist/varda/story.mjs';
import {reel as varda} from './dist/varda/films.mjs';

// Exercise the real playback controller without a renderer or speakers.
// Losing the canvas forces its normal captioned still while the player
// continues to own the same clock and the same playback controls.
const flush=async()=>{for(let i=0;i<12;i++)await Promise.resolve()};
function open(t,reel,{blocked,unavailable,muted,failures=0,wait}={}){
 const nodes=new Map(),starts=[],urls=[],writes=[];
 const el=key=>{
  if(!nodes.has(key))nodes.set(key,{
   events:{},style:{setProperty(){}},dataset:{},classList:{add(){},toggle(){}},
   setAttribute(k,v){this[k]=v},removeAttribute(k){delete this[k]},
   addEventListener(k,f){this.events[k]=f},focus(){},remove(){},
   showModal(){this.open=true},close(){this.open=false},querySelector:el
  });
  return nodes.get(key);
 };
 const localStorage={getItem:()=>muted?'off':null,setItem:(k,v)=>writes.push([k,v])};
 let allowed=false,context;
 class Context extends EventTarget{
  constructor(){
   super();
   if(unavailable&&!allowed)throw Error('Waiting for user gesture');
   this.state=blocked?'interrupted':'running';
   context=this;
  }
  createGain(){return {gain:{},connect(){}}}
  createBufferSource(){return {start:(at,offset,length)=>starts.push([offset,length]),stop(){},connect(){},disconnect(){}}}
  async decodeAudioData(){return {duration:reel.duration}}
  async resume(){
   if(!allowed)throw Error('Tap required');
   await Promise.resolve();
   this.state='running';this.dispatchEvent(new Event('statechange'));
  }
  async close(){}
 }
 const env={
  document:Object.assign(el('document'),{createElement:el,body:{append(){}}}),
  window:Object.assign(el('window'),{webkitAudioContext:Context}),
  localStorage,cancelAnimationFrame(){},requestAnimationFrame:()=>1,
  async fetch(url){
   urls.push(url.pathname.slice(url.pathname.lastIndexOf('/shrine/')));
   if(urls.length===2)await wait;
   return {ok:failures--<=0,async arrayBuffer(){return new ArrayBuffer(16)}};
  }
 };
 const original=Object.entries(env).map(([k,value])=>{
  const descriptor=Object.getOwnPropertyDescriptor(globalThis,k);
  Object.defineProperty(globalThis,k,{value,configurable:true});
  return [k,descriptor];
 });
 const abort=new AbortController();
 t.after(()=>{
  abort.abort();
  for(const [k,d] of original)d?Object.defineProperty(globalThis,k,d):delete globalThis[k];
 });
 playReel(reel,{prefs:{sound:false,reduce:true},signal:abort.signal});
 el('canvas').events.webglcontextlost();
 const slider=el('input'),button=name=>el('[data-film="'+name+'"]');
 return {
  urls,writes,starts,listen:button('listen'),voice:button('voice'),
  allow(){allowed=true},get context(){return context},
  hidden(value){document.hidden=value;document.events.visibilitychange()},
  seek(at){slider.value=String(at);slider.events.input()},
  tap(key){
   const target={closest:q=>q==='button'||q.includes(key)?{dataset:{film:key}}:null};
   el('dialog').events.pointerdown({target});
   el('dialog').events.click({target});
  }
 };
}

test('an iPhone audio unlock restarts the whole spoken line once, without changing preferences',async t=>{
 const reel=reelById('ford-out'),p=open(t,reel,{blocked:true});
 await flush();
 p.seek(reel.shots[1].start+1.2);
 assert.match(p.listen.innerHTML,/Tap for voices/);
 assert.equal(p.listen.hidden,false);
 assert.deepEqual(p.starts,[]);
 p.allow();p.tap('listen');await flush();
 p.context.dispatchEvent(new Event('statechange'));
 assert.deepEqual(p.starts,[[reel.shots[1].start,reel.shots[1].duration]]);
 assert.equal(p.listen.hidden,true);
 assert.deepEqual(p.writes,[]);
});

test('a failed contract download offers Retry voices and respects a paused player',async t=>{
 const reel=reelById('honey-out'),p=open(t,reel,{failures:1});
 const line=reel.shots.find(s=>s.caption);
 await flush();
 p.seek(line.start+1.3);p.tap('pause');
 assert.equal(p.voice.dataset.state,'unavailable');
 assert.equal(p.listen.hidden,false);
 assert.match(p.listen.innerHTML,/Retry voices/);
 p.tap('listen');await flush();
 assert.deepEqual(p.urls,Array(2).fill('/shrine/sound/dialogue/honey-out.mp3'));
 assert.deepEqual(p.starts,[]);
 p.tap('pause');
 assert.equal(p.starts.length,1);assert.equal(p.starts[0][0],line.start);
 assert.deepEqual(p.writes,[]);
});

test('a failed Varda context can be created on tap without switching English off',async t=>{
 const reel=varda(chapters.find(c=>c.id==='toll'),'in');
 const p=open(t,reel,{unavailable:true});
 const line=reel.shots.find(s=>s.caption);
 p.seek(line.start+1);
 assert.equal(p.voice.dataset.state,'unavailable');
 assert.deepEqual(p.urls,[]);
 p.allow();p.tap('voice');await flush();
 assert.equal(p.voice.dataset.state,'ready');
 assert.deepEqual(p.urls,['/shrine/sound/dialogue/varda-toll-in.mp3']);
 assert.equal(p.starts.length,1);assert.equal(p.starts[0][0],line.start);
 assert.deepEqual(p.writes,[]);
});

test('the saved English mute suppresses the prompt and network requests until explicitly enabled',async t=>{
 const p=open(t,reelById('glassfen-out'),{muted:true});
 await flush();
 assert.equal(p.listen.hidden,true);
 assert.equal(p.voice.dataset.state,'off');
 assert.deepEqual(p.urls,[]);
 p.tap('voice');await flush();
 assert.deepEqual(p.writes,[['fallow.cinema.english.1','on']]);
 assert.equal(p.starts.length,1);
 p.tap('voice');
 assert.equal(p.writes.at(-1)[1],'off');
});

test('a late retry cannot undo a seek or speak while the tab is hidden',async t=>{
 let finish;
 const wait=new Promise(resolve=>{finish=resolve});
 const reel=reelById('archive-out'),p=open(t,reel,{failures:1,wait});
 await flush();
 p.seek(1.8);p.tap('listen');p.seek(reel.shots[2].start+.5);
 p.hidden(true);finish();await flush();
 assert.equal(p.voice.dataset.state,'ready');
 assert.deepEqual(p.starts,[]);
 p.hidden(false);
 assert.equal(p.starts.length,1);
 assert.equal(p.starts[0][0],reel.shots[2].start+.5);
});

test('a closed context is replaced and the old context cannot interrupt the recovered voice',async t=>{
 const reel=reelById('ferry-out'),p=open(t,reel);
 await flush();
 const old=p.context;
 p.seek(reel.shots[1].start+.25);
 old.state='closed';old.dispatchEvent(new Event('statechange'));
 assert.equal(p.listen.hidden,false);
 p.tap('listen');
 assert.notEqual(p.context,old);
 const count=p.starts.length;
 old.dispatchEvent(new Event('statechange'));
 assert.equal(p.starts.length,count);
 assert.equal(p.starts.at(-1)[0],reel.shots[1].start);
 assert.equal(p.urls.length,1);
});
