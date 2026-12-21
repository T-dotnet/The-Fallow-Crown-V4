import test from 'node:test';
import assert from 'node:assert/strict';
import {epiloguePlan} from './dist/lantern/epilogue.mjs';
import {filmCues} from './dist/lantern/film-score.mjs';
import {preludePlan} from './dist/lantern/prelude.mjs';
import {chapters,contracts} from './dist/lantern/story.mjs';
import {survey} from './dist/lantern/survey.mjs';
import {statSync} from 'node:fs';
import {playScene,scenePlan} from './dist/lantern/cutscene.mjs';

// Drive the production controller in its renderer-loss mode. The fake audio
// device has independently loaded buffers, one per uninterrupted line.
const settle=()=>new Promise(resolve=>setImmediate(resolve));
async function open(t,id,{ending=false,blocked=false,unavailable=false,mute=false,fail,wait,decode,replay=false,sound=false,music,film,stage,late=false,reduce=true,skipCover=false,v4=false}={}){
 const nodes=new Map(),starts=[],requests=[],writes=[];
 const plan=film||scenePlan(id,ending),leaves=[],sources=[];
 let next,ready=0;
 const el=key=>{
  if(!nodes.has(key))nodes.set(key,{
   events:{},dataset:{},clientWidth:390,clientHeight:844,style:{setProperty(){}},classList:{add(){},toggle(){}},
   setAttribute(k,v){this[k]=v},querySelector:el,focus(){},remove(){},replaceChildren(){},
   addEventListener(k,f){
    this.events[k]=f;
    if(!stage&&k==='webglcontextlost')queueMicrotask(f);
   }
  });
  return nodes.get(key);
 };
 let allowed=false,device;
 class Context{
  currentTime=16;
  constructor(){
   if(unavailable&&!allowed)throw Error('Gesture required');
   this.state=blocked?'interrupted':'running';device=this;
  }
  async resume(){
   if(!allowed)throw Error('Gesture required');
   await Promise.resolve();this.state='running';this.onstatechange?.();
  }
  async decodeAudioData(name){await decode?.(name);return {name,duration:15}}
  createGain(){
   return {connect(){},disconnect(){},gain:{setValueAtTime(){},linearRampToValueAtTime(){}}};
  }
  createBufferSource(){
   const source={
    playbackRate:{value:1},connect(){},disconnect(){},stop(){this.stopped=true;this.onended?.()},
    start(at,offset){this.at=at;this.offset=offset;starts.push([this.buffer.name,offset])}
   };
   sources.push(source);return source;
  }
  async close(){}
 }
 const env={
  document:Object.assign(el('document'),{createElement:el}),
  window:Object.assign(el('window'),{webkitAudioContext:Context}),
  localStorage:{getItem:k=>k.endsWith('.ambience')?music:mute?'off':null,setItem:(k,v)=>writes.push([k,v])},
  requestAnimationFrame:f=>{next=f;return 1},cancelAnimationFrame(){next=null},
  async fetch(url){
   const name=url.split('/').at(-1);
   requests.push(name);
   if(name===fail&&requests.filter(s=>s===name).length===1)return {ok:false};
   if(name===fail)await wait;
   return {ok:true,arrayBuffer:async()=>name};
  }
 };
 if(v4)env.document.documentElement={dataset:{campaign:'true',illumination:'v4'}};
 if(late){
  const timer=globalThis.setTimeout;
  env.setTimeout=(fn,ms,...rest)=>ms===12000?queueMicrotask(fn):timer(fn,ms,...rest);
 }
 const old=Object.entries(env).map(([k,value])=>{
  const d=Object.getOwnPropertyDescriptor(globalThis,k);
  Object.defineProperty(globalThis,k,{value,configurable:true});
  return [k,d];
 });
 let dispose;
 t.after(()=>{
  dispose?.();
  for(const [k,d] of old)d?Object.defineProperty(globalThis,k,d):delete globalThis[k];
 });
 if(skipCover){
  el('root').ownerDocument={querySelector:()=>el('cover')};
  el('[data-film="exit"]').cloneNode=()=>el('shortcut');
  el('cover').append=btn=>queueMicrotask(()=>{
   assert.equal(el('dialog').inert,true);
   btn.events.click();
  });
 }
 dispose=await playScene(el('root'),{id,ending,edition:ending||v4?'2':'1',reduce,sound,replay,ready:()=>ready++,
  go:(...args)=>leaves.push(args)},stage?{plan,stage}:film?{plan,stage:async()=>({dispose(){}})}:null);
 await settle();
 const button=k=>el('[data-film="'+k+'"]'),slider=el('input');
 return {
  starts,requests,writes,leaves,sources,button,plan,dialog:el('dialog'),caption:el('blockquote'),
  dispose,canvas:el('canvas'),delay:el('.cine-delay'),get ready(){return ready},advance(ms){next?.(ms)},
  key(key,repeat=false){
   el('dialog').events.keydown({target:el('dialog'),key,repeat,preventDefault(){}});
  },
  listen:button('listen'),voice:button('voice'),
  allow(){allowed=true},get device(){return device},
  hide(value){document.hidden=value;document.events.visibilitychange()},
  seek(i,offset=0){slider.value=String(plan.shots[i].start+offset);slider.events.input()},
  tap(key){
   const target={closest:q=>q==='button'||q.includes(key)?{dataset:{film:key}}:null};
   el('dialog').events.pointerdown({target});el('dialog').events.click({target});
  }
 };
}

for(const [kind,options,label] of [
 ['opening',{},'Skip to battle'],['replay',{replay:true},'Close'],
 ['prelude',{film:preludePlan('quarry')},'Skip'],['ending',{ending:true},'Skip']
])test('V4 Lantern '+kind+' has the correct exit label',async t=>{
 const p=await open(t,'quarry',{...options,v4:true});
 assert.ok(p.dialog.innerHTML.includes('data-film="exit" aria-label="'+label+'" title="'+label+'"><span>'+label+'</span>'));
 p.tap('exit');
 assert.deepEqual(p.leaves,[['finished','quarry']]);
});

test('An interrupted scrub resumes the visible Act V caption only and does not undo Pause',async t=>{
 const p=await open(t,'rampart');
 const slider=p.dialog.querySelector('input');
 slider.events.pointerdown();
 p.seek(3,.815);
 assert.deepEqual(p.starts,[]);
 p.hide(true);p.advance(60000);
 assert.deepEqual(p.starts,[]);
 p.hide(false);
 assert.equal(p.starts.length,1);
 assert.equal(p.starts[0][0],'rampart-in-3.mp3');
 assert.ok(Math.abs(p.starts[0][1]-.815)<1e-6);
 p.tap('pause');slider.events.pointerdown();p.seek(2,.52);
 p.hide(true);p.hide(false);
 assert.equal(p.starts.length,1);
 p.tap('pause');
 assert.equal(p.starts.at(-1)[0],'rampart-in-2.mp3');
 assert.ok(Math.abs(p.starts.at(-1)[1]-.52)<1e-6);
});

test('Act IV unlock starts the second line from zero exactly once on interrupted iOS audio',async t=>{
 const p=await open(t,'quarry',{blocked:true});
 p.seek(2,.86);
 assert.equal(p.listen.hidden,false);
 assert.match(p.listen.innerHTML,/Tap for voices/);
 p.allow();p.tap('listen');await settle();
 p.device.onstatechange();
 assert.equal(p.listen.hidden,true);
 assert.deepEqual(p.starts,[['quarry-in-2.mp3',0]]);
 assert.deepEqual(p.writes,[]);
});

test('Act V retries a missing ending clip and keeps the other recording and pause state',async t=>{
 const p=await open(t,'daybreak',{ending:true,fail:'daybreak-out-2.mp3'});
 p.seek(1);
 assert.equal(p.voice.dataset.state,'ready');
 p.seek(2,1.2);p.tap('pause');
 assert.match(p.listen.innerHTML,/Retry voices/);
 assert.equal(p.listen.hidden,false);
 p.tap('listen');await settle();
 const all=scenePlan('daybreak',true).shots.slice(1).map(s=>s.clip.url.split('/').at(-1));
 assert.deepEqual(p.requests,[...all,'daybreak-out-2.mp3']);
 assert.equal(p.starts.length,1);
 p.tap('pause');
 assert.deepEqual(p.starts.at(-1),['daybreak-out-2.mp3',0]);
 assert.deepEqual(p.writes,[]);
});

test('a fresh context and a replacement context leave English on without writing preferences',async t=>{
 const p=await open(t,'rampart',{unavailable:true});
 assert.equal(p.voice.dataset.state,'unavailable');
 p.seek(1,1.32);p.allow();p.tap('voice');await settle();
 assert.deepEqual(p.starts,[['rampart-in-1.mp3',0]]);
 const old=p.device;old.state='closed';old.onstatechange();
 p.tap('listen');
 assert.notEqual(p.device,old);
 assert.equal(old.onstatechange,null);
 assert.equal(p.requests.length,scenePlan('rampart').shots.length-1);
 assert.equal(p.starts.length,2);
 assert.deepEqual(p.writes,[]);
});

test('A replacement device retries an abandoned line once and ignores errors from the old decoder',async t=>{
 let rejectOld;
 const file='rampart-in-1.mp3';
 const p=await open(t,'rampart',{decode(name){
  if(name===file&&!rejectOld)return new Promise((ok,fail)=>{rejectOld=fail});
 }});
 p.seek(1,1.29);
 assert.equal(p.voice.dataset.state,'loading');
 const old=p.device;old.state='closed';old.onstatechange();
 p.tap('listen');await settle();
 assert.notEqual(p.device,old);
 assert.equal(p.requests.length,scenePlan('rampart').shots.length);
 assert.deepEqual(p.starts,[[file,0]]);
 rejectOld(Error('Decoder closed'));
 await settle();
 assert.equal(p.voice.dataset.state,'ready');
 assert.deepEqual(p.starts,[[file,0]]);
});

test('a late line cannot override a deliberate seek, a hidden tab or the persistent mute',async t=>{
 let done;
 const wait=new Promise(resolve=>{done=resolve});
 const p=await open(t,'firebird',{ending:true,mute:true,fail:'firebird-out-1.mp3',wait});
 assert.equal(p.voice.dataset.state,'off');
 assert.equal(p.listen.hidden,true);
 assert.deepEqual(p.requests,[]);
 p.tap('voice');await settle();
 assert.equal(p.listen.hidden,false);
 p.seek(1,.4);p.tap('listen');p.hide(true);p.seek(2,.7);
 done();await settle();
 assert.equal(p.starts.length,0);
 p.hide(false);
 assert.equal(p.starts.length,1);assert.equal(p.starts[0][0],'firebird-out-2.mp3');
 assert.ok(Math.abs(p.starts[0][1]-.7)<.0001);
 p.tap('voice');
 assert.deepEqual(p.writes,[['fallow.cinema.english.1','on'],['fallow.cinema.english.1','off']]);
});

test('All 21 late films have local sound cues inside the playable timeline',()=>{
 const plans=[...chapters,...contracts].flatMap(c=>[scenePlan(c.id),scenePlan(c.id,true)]);
 plans.push(preludePlan('rampart'),preludePlan('quarry'),epiloguePlan());
 assert.equal(plans.length,21);
 for(const plan of plans){
  const cues=filmCues(plan);
  assert.ok(cues.length>=2,plan.title);
  for(const cue of cues){
   assert.ok(cue.at>=0&&cue.at<cue.hit&&cue.hit<plan.duration);
   assert.ok(statSync(new URL(cue.url)).size>500);
  }
 }
});

test('Voice and ambience are independent across a pause, seek and exit',async t=>{
 const p=await open(t,'firebird',{ending:true,sound:true,music:'on'});
 assert.equal(p.button('sound')['aria-pressed'],'true');
 const music=p.sources.find(s=>s.buffer.name==='music.mp3');
 assert.equal(music.loop,true);
 p.seek(6,.12);
 assert.ok(music.stopped);
 const voice=p.sources.findLast(s=>s.buffer.name==='firebird-out-6.mp3');
 const bash=p.sources.findLast(s=>s.buffer.name==='bash.mp3');
 assert.ok(bash.at>p.device.currentTime);
 p.key('m');assert.ok(bash.stopped);assert.equal(voice.stopped,undefined);
 assert.equal(p.voice.dataset.state,'ready');
 p.key('v');assert.ok(voice.stopped);
 assert.equal(p.voice.dataset.state,'off');assert.equal(p.button('sound')['aria-pressed'],'false');
 p.tap('sound');p.key(' ');assert.ok(p.sources.every(s=>s.stopped));
 assert.equal(p.dialog.dataset.shot,'6');
 p.key('ArrowLeft');assert.equal(p.dialog.dataset.shot,'5');
 p.key('ArrowRight',true);assert.equal(p.dialog.dataset.shot,'5');
 p.key('Home');assert.equal(p.dialog.dataset.shot,'0');
 p.key(' ');assert.equal(p.button('pause').title,'Pause');
 assert.ok(p.sources.some(s=>!s.stopped&&s.loop));
 p.tap('exit');assert.ok(p.sources.every(s=>s.stopped));
 p.dispose();assert.deepEqual(p.leaves,[['finished','firebird']]);
 assert.deepEqual(p.writes,[['fallow.varda.2.ambience','off'],['fallow.cinema.english.1','off'],['fallow.varda.2.ambience','on']]);
});

test('Replay closes through the host without changing the user’s preferences',async t=>{
 const p=await open(t,'daybreak',{ending:true,replay:true,film:epiloguePlan()});
 assert.match(p.dialog.innerHTML,/data-film="exit" aria-label="Close"/);
 p.seek(21,.25);assert.equal(p.caption.textContent,'The flower stayed.');
 assert.equal(p.button('next').title,'Close');
 p.tap('prev');assert.equal(p.dialog.dataset.shot,'20');
 p.key('ArrowRight');assert.equal(p.dialog.dataset.shot,'21');
 p.key('Escape');p.dispose();
 assert.deepEqual(p.leaves,[['finished','daybreak']]);
 assert.deepEqual(p.writes,[]);
});

// Advance the animation clock in ordinary frames. A gap of a few seconds
// is a suspended renderer, which must keep the current lines readable.
function playFor(player,ms){
 for(let stamp=0;stamp<ms;stamp+=80)player.advance(stamp);
 player.advance(ms);
}

test('A suspended frame cannot skip the opening or silently finish the epilogue',async t=>{
 const p=await open(t,'daybreak',{ending:true,film:epiloguePlan()});
 p.advance(0);p.advance(Math.ceil(p.plan.duration*1000)+1);
 assert.deepEqual(p.leaves,[]);
 assert.equal(p.dialog.dataset.shot,'0');
 p.tap('exit');
 assert.deepEqual(p.leaves,[['finished','daybreak']]);
});

test('A natural epilogue finish and Skip use the same host callback exactly once',async t=>{
 const p=await open(t,'daybreak',{ending:true,film:epiloguePlan()});
 assert.match(p.dialog.innerHTML,/data-film="exit" aria-label="Skip"/);
 playFor(p,Math.ceil(p.plan.duration*1000)+1);
 assert.deepEqual(p.leaves,[['finished','daybreak']]);
 p.dispose();assert.equal(p.leaves.length,1);
});

test('Disposing a film or replacing the route does not silently finish it',async t=>{
 const p=await open(t,'daybreak',{ending:true,film:epiloguePlan()});
 p.seek(20);p.dispose();p.advance(200000);
 assert.ok(p.sources.every(s=>s.stopped));assert.deepEqual(p.leaves,[]);
});

test('An explicit edition mute takes precedence over an old music switch without muting EN',async t=>{
 const p=await open(t,'rampart',{music:'on',sound:false});
 assert.equal(p.button('sound')['aria-pressed'],'false');
 assert.equal(p.voice.dataset.state,'ready');
 assert.ok(p.requests.every(key=>key.startsWith('rampart-in-')));
 p.tap('sound');await settle();
 assert.ok(p.sources.some(s=>s.buffer.name==='music.mp3'&&s.loop));
});

test('A saved film mute is kept across acts with no automatic preference writes',async t=>{
 const p=await open(t,'quarry',{sound:true,music:'off'});
 assert.ok(!p.requests.includes('music.mp3'));assert.deepEqual(p.writes,[]);
 assert.equal(p.button('sound')['aria-pressed'],'false');
});

function studio(id){
 const frames=[],board=survey(id);
 let disposed=0;
 return {
  frames,board,get disposed(){return disposed},
  resize(w,h){assert.equal(w,390);assert.equal(h,844)},
  draw({shot,p,time,view}){frames.push({shot:shot.index,p,time,view})},
  dispose(){disposed++}
 };
}

test('A slow renderer preserves the entire opening until the first animated frame',async t=>{
 const w=studio('mooring');
 let release;
 const p=await open(t,'mooring',{stage:()=>new Promise(resolve=>{release=()=>resolve(w)}),late:true,reduce:false,sound:true});
 assert.equal(p.delay.hidden,false);
 assert.match(p.dialog.innerHTML,/Loading the 3D scene…/);
 assert.match(p.dialog.innerHTML,/data-film="illustrated" aria-label="Play illustrated version"/);
 p.advance(0);p.advance(45000);
 assert.equal(p.dialog.dataset.shot,'0');assert.deepEqual(p.starts,[]);assert.deepEqual(p.leaves,[]);
 release();await settle();
 assert.equal(p.delay.hidden,true);assert.equal(p.dialog.dataset.renderer,'3d');
 assert.equal(w.frames[0].shot,0);assert.equal(w.frames[0].p,0);
 p.advance(46000);p.advance(46200);
 assert.ok(w.frames.at(-1).p>0&&w.frames.at(-1).p<.1);
 assert.ok(p.starts.length>0);
});

test('A paused caption preview waits for the 3D stage without spending its voice',async t=>{
 const w=studio('quarry');
 let release;
 const stage=()=>new Promise(resolve=>{release=()=>resolve(w)});
 const p=await open(t,'quarry',{stage,late:true,reduce:false});
 assert.equal(p.ready,1);assert.equal(p.dialog.dataset.renderer,'loading');assert.ok(p.canvas.hidden);
 p.seek(3,.83);p.tap('pause');
 const caption=p.caption.textContent,before=p.starts.slice();
 assert.deepEqual(before,[]);
 release();await settle();
 assert.equal(p.ready,1);assert.equal(p.dialog.dataset.renderer,'3d');
 assert.equal(p.canvas.hidden,false);assert.equal(w.frames.at(-1).shot,3);
 assert.ok(Math.abs(w.frames.at(-1).p*p.plan.shots[3].duration-.83)<.001);
 assert.equal(p.caption.textContent,caption);
 assert.deepEqual(p.starts,before);assert.equal(w.disposed,0);
 p.tap('pause');p.advance(10);p.advance(133);
 assert.ok(w.frames.at(-1).p>w.frames[0].p);
 p.dispose();assert.equal(w.disposed,1);
});

test('Explicit illustrated play starts the selected line and discards a late stage',async t=>{
 const w=studio('rampart');
 let release;
 const p=await open(t,'rampart',{stage:()=>new Promise(resolve=>{release=()=>resolve(w)}),late:true});
 p.key('ArrowRight');p.advance(1000);p.advance(80000);
 assert.equal(p.dialog.dataset.shot,'1');assert.deepEqual(p.starts,[]);
 p.tap('illustrated');
 assert.equal(p.delay.hidden,true);assert.equal(p.dialog.dataset.renderer,'painting');
 assert.deepEqual(p.starts,[['rampart-in-1.mp3',0]]);
 release();await settle();
 assert.equal(w.disposed,1);assert.equal(w.frames.length,0);
 assert.equal(p.dialog.dataset.renderer,'painting');assert.equal(p.ready,1);
 playFor(p,120000);
 assert.deepEqual(p.leaves,[['finished','rampart']]);
});

test('A definite renderer failure after the wait starts the illustrated film automatically',async t=>{
 let release;
 const p=await open(t,'quarry',{stage:()=>new Promise(resolve=>{release=resolve}),late:true});
 release();await settle();
 assert.equal(p.delay.hidden,true);assert.equal(p.dialog.dataset.renderer,'painting');
 playFor(p,3200);
 assert.equal(p.dialog.dataset.shot,'1');
 assert.equal(p.starts[0][0],'quarry-in-1.mp3');
});

test('Skip is usable on the arrival screen before the timeout',async t=>{
 const w=studio('seedvault');
 let release;
 const p=await open(t,'seedvault',{stage:()=>new Promise(resolve=>{release=()=>resolve(w)}),skipCover:true});
 assert.deepEqual(p.leaves,[['finished','seedvault']]);assert.equal(p.ready,0);
 release();await settle();
 assert.equal(w.disposed,1);assert.equal(w.frames.length,0);
});

test('Skip while still loading disposes the late world exactly once and never steals the screen',async t=>{
 const w=studio('daybreak');
 let release;
 const p=await open(t,'daybreak',{stage:()=>new Promise(resolve=>{release=()=>resolve(w)}),late:true});
 p.tap('exit');release();await settle();
 assert.deepEqual(p.leaves,[['finished','daybreak']]);
 assert.equal(w.disposed,1);assert.equal(w.frames.length,0);assert.equal(p.ready,1);
});

test('A restored WebGL context resumes on the current line of the film',async t=>{
 const first=studio('rampart'),second=studio('rampart'),worlds=[first,second];
 const p=await open(t,'rampart',{stage:async()=>worlds.shift()});
 let kept=false;
 assert.equal(p.dialog.dataset.renderer,'3d');
 p.canvas.events.webglcontextlost({preventDefault(){kept=true}});
 assert.ok(kept);assert.equal(first.disposed,1);assert.equal(p.dialog.dataset.renderer,'painting');
 p.seek(3);p.canvas.events.webglcontextrestored();await settle();
 assert.equal(p.dialog.dataset.renderer,'3d');assert.equal(p.ready,1);
 assert.equal(second.frames.at(-1).shot,3);assert.equal(p.canvas.hidden,false);
 p.dispose();assert.equal(second.disposed,1);
});
