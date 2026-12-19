import test from 'node:test';
import assert from 'node:assert/strict';
import {playScene,scenePlan} from './dist/lantern/cutscene.mjs';

// Drive the production controller in its renderer-loss mode. The fake audio
// device has two independently loaded buffers, one per uninterrupted line.
const settle=()=>new Promise(resolve=>setImmediate(resolve));
async function open(t,id,{ending=false,blocked=false,unavailable=false,mute=false,fail,wait}={}){
 const nodes=new Map(),starts=[],requests=[],writes=[];
 const plan=scenePlan(id,ending);
 const el=key=>{
  if(!nodes.has(key))nodes.set(key,{
   events:{},dataset:{},style:{setProperty(){}},classList:{add(){},toggle(){}},
   setAttribute(k,v){this[k]=v},querySelector:el,focus(){},remove(){},replaceChildren(){},
   addEventListener(k,f){
    this.events[k]=f;
    if(k==='webglcontextlost')queueMicrotask(f);
   }
  });
  return nodes.get(key);
 };
 let allowed=false,device;
 class Context{
  constructor(){
   if(unavailable&&!allowed)throw Error('Gesture required');
   this.state=blocked?'interrupted':'running';device=this;
  }
  async resume(){
   if(!allowed)throw Error('Gesture required');
   await Promise.resolve();this.state='running';this.onstatechange?.();
  }
  async decodeAudioData(name){return {name,duration:15}}
  createBufferSource(){
   return {connect(){},disconnect(){},stop(){},start(at,offset){starts.push([this.buffer.name,offset])}};
  }
  async close(){}
 }
 const env={
  document:Object.assign(el('document'),{createElement:el}),
  window:Object.assign(el('window'),{webkitAudioContext:Context}),
  localStorage:{getItem:()=>mute?'off':null,setItem:(k,v)=>writes.push([k,v])},
  requestAnimationFrame:()=>1,cancelAnimationFrame(){},
  async fetch(url){
   const name=url.split('/').at(-1);
   requests.push(name);
   if(name===fail&&requests.filter(s=>s===name).length===1)return {ok:false};
   if(name===fail)await wait;
   return {ok:true,arrayBuffer:async()=>name};
  }
 };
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
 dispose=await playScene(el('root'),{id,ending,edition:ending?'2':'1',reduce:true,sound:false});
 await settle();
 const button=k=>el('[data-film="'+k+'"]'),slider=el('input');
 return {
  starts,requests,writes,listen:button('listen'),voice:button('voice'),
  allow(){allowed=true},get device(){return device},
  hide(value){document.hidden=value;document.events.visibilitychange()},
  seek(i,offset=0){slider.value=String(plan.shots[i].start+offset);slider.events.input()},
  tap(key){
   const target={closest:q=>q==='button'||q.includes(key)?{dataset:{film:key}}:null};
   el('dialog').events.pointerdown({target});el('dialog').events.click({target});
  }
 };
}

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
 assert.deepEqual(p.requests,['daybreak-out-1.mp3','daybreak-out-2.mp3','daybreak-out-2.mp3']);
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
 assert.equal(p.requests.length,2);
 assert.equal(p.starts.length,2);
 assert.deepEqual(p.writes,[]);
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
