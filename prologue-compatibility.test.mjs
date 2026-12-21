import test from 'node:test';
import assert from 'node:assert/strict';
import {playPrologue} from './dist/prologue/player.mjs';
import {place,sequence} from './dist/prologue/chronicle.mjs';
import {duration,leaves} from './dist/prologue/cues.mjs';
import {icon,miniature} from './dist/shrine/icons.mjs';

function replace(t,target,key,value){
 const before=Object.getOwnPropertyDescriptor(target,key);
 Object.defineProperty(target,key,{value,configurable:true,writable:true});
 t.after(()=>before?Object.defineProperty(target,key,before):delete target[key]);
}

test('The opening drawing, end frame and icon fallback work without newer built-ins',async t=>{
 replace(t,Object,'hasOwn',undefined);
 replace(t,Array.prototype,'at',undefined);
 // The first set joins the pen strokes at module evaluation time.
 const ink=await import('./dist/prologue/lesson-ink.mjs');
 assert.equal(typeof ink.handwriting,'function');
 const end=place(duration);
 assert.equal(end.leaf,leaves[leaves.length-1]);
 assert.equal(end.shot,sequence[sequence.length-1]);
 assert.match(icon('play'),/sigil-play/);
 for(const invalid of ['constructor','__proto__','missing']){
  assert.equal(icon(invalid),icon('info'));
  assert.equal(miniature(invalid,'crest'),miniature('info','crest'));
 }
});

function phone(t,nativeMenu=false){
 const nodes=new Map(),draws=[],attempts=[],exits=[];
 const get=key=>{
  if(!nodes.has(key))nodes.set(key,{
   dataset:{},classList:{toggle(){}},style:{setProperty(){}},children:[],events:{},
   setAttribute(name,value){this[name]=value},addEventListener(name,fn){this.events[name]=fn},
   focus(){this.focused=true},append(node){this.children.push(node)}
  });
  return nodes.get(key);
 };
 const chapters=get('#chapters');
 chapters.querySelectorAll=()=>get('#chapters ol').children.map(item=>item.children[0]);
 if(nativeMenu){
  chapters.showModal=()=>{chapters.open=true;chapters.modal=true};
  chapters.close=()=>{chapters.open=false;chapters.modal=false;chapters.onclose()};
 }
 let frame,tapping=false,stop;
 t.after(()=>stop?.());
 const motion={matches:false,addListener(fn){this.redraw=fn},removeListener(fn){
  assert.equal(fn,this.redraw);this.redraw=null;
 }};
 class Audio{
  constructor(){this.currentTime=0;this.playbackRate=1;this.readyState=4}
  play(){
   attempts.push(tapping);
   return tapping?Promise.resolve():Promise.reject({name:'NotAllowedError'});
  }
  pause(){}
  removeAttribute(){}
  load(){}
 }
 const document={querySelector:get,querySelectorAll:()=>[],addEventListener(){},createElement:tag=>get(Symbol(tag)),
  documentElement:{dataset:{edition:'v3',campaign:'true'}}};
 const location={search:'?v=3',hash:'',replace:href=>exits.push(href)};
 const env={document,location,window:get('window'),Audio,queueMicrotask:undefined,
  matchMedia:()=>motion,requestAnimationFrame:fn=>{frame=fn;return 1},cancelAnimationFrame(){frame=null}};
 for(const [key,value] of Object.entries(env))replace(t,globalThis,key,value);
 replace(t,Object,'hasOwn',undefined);
 replace(t,Array.prototype,'at',undefined);
 stop=playPrologue(()=>({draw({time},reduce){draws.push([time,reduce]);return 'plate'},dispose(){}}));
 return {get,motion,attempts,draws,exits,
  flush(){const fn=frame;frame=null;fn(performance.now())},
  tap(id){tapping=true;try{get('#'+id).onclick()}finally{tapping=false}}
 };
}

for(const native of [false,true]){
 test('Chapter selection preserves pause, focus and playback '+(native?'with':'without')+' native dialogs',async t=>{
  const {get,tap,flush,exits}=phone(t,native);
  const menu=get('#chapters'),film=get('dialog.cinema');
  await new Promise(resolve=>setImmediate(resolve));
  tap('silent');tap('pause');
  tap('index');
  assert.equal(menu.open,true);
  const choices=menu.querySelectorAll('li button');
  assert.equal(choices.length,leaves.length);
  if(native)assert.ok(menu.modal);
  else{
   assert.ok(film.hidden&&!menu.hidden&&choices[0].focused);
   flush();
  }
  tap('close');
  assert.equal(get('#pause').title,'Play');
  assert.ok(!menu.open&&!film.hidden);
  if(!native)assert.ok(menu.hidden&&get('#index').focused);
  tap('index');
  choices[3].onclick();
  assert.equal(get('input').value,leaves[3].start);
  assert.equal(get('#pause').title,'Pause');
  tap('index');
  assert.equal(choices[3]['aria-current'],'true');
  if(native)tap('close');
  else get('window').events.keydown({key:'Escape',preventDefault(){}});
  assert.ok(!menu.open&&!film.hidden);
  assert.equal(get('#pause').title,'Pause');
  assert.deepEqual(exits,[]);
 });
}

for(const choice of ['listen','silent']){
 test('Legacy motion listener and blocked sound support the '+choice+' choice',async t=>{
  const {get,motion,attempts,draws,exits,flush,tap}=phone(t);
  await new Promise(resolve=>setImmediate(resolve));
  assert.deepEqual(attempts,[false,false]);
  assert.equal(get('#consent').hidden,false);
  assert.ok(get('#listen').focused);
  flush();
  motion.matches=true;motion.redraw();flush();
  assert.deepEqual(draws[draws.length-1],[0,true]);
  tap(choice);
  // A deferred play() would lose the original iPhone tap.
  assert.deepEqual(attempts.slice(2),choice==='listen'?[true,true]:[]);
  assert.equal(get('#consent').hidden,true);
  const input=get('input');
  input.valueAsNumber=duration-.01;input.oninput();
  assert.equal(get('#next').title,'Continue');
  tap('next');
  assert.deepEqual(exits,['/v3/scene/?battle=glassfen&when=in']);
  assert.equal(motion.redraw,null);
 });
}
