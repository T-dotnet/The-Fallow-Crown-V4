// node tools/qa/v3-cinema.mjs
// node --expose-gc tools/qa/v3-cinema.mjs --geometry
// Add --v5 to run the same checks with the packaged film direction and figures.
// Add --geometry to construct the Three stages on the CPU. This tests the
// actual players and their clocks. It never uses a browser, a network
// request, an audio device or a GPU. Raster and asset QA are separate.
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {execFileSync} from 'node:child_process';
import {legend} from '../../dist/v3/heroic/legend.mjs';
import {playReel} from '../../dist/shrine/cinema.mjs';
import {films,reelById} from '../../dist/shrine/cinema-catalog.mjs';
import {sceneRoute} from '../../dist/v2/scene/route.mjs';
import {reel} from '../../dist/varda/films.mjs';
import {chapters as city} from '../../dist/varda/story.mjs';
import {openCampaign} from '../../dist/varda/save.mjs';
import {mount as mountBook} from '../../dist/varda/book.mjs';
import {chapters,contracts} from '../../dist/lantern/story.mjs';
import {playScene,scenePlan} from '../../dist/lantern/cutscene.mjs';
import {playPrelude,preludePlan} from '../../dist/lantern/prelude.mjs';
import {epilogue,epiloguePlan} from '../../dist/lantern/epilogue.mjs';
import {entry,afterFilm} from '../../dist/lantern/journey.mjs';
import {playPrologue} from '../../dist/prologue/player.mjs';
import {duration,leaves} from '../../dist/prologue/cues.mjs';
import {sequence,place} from '../../dist/prologue/chronicle.mjs';

const v5=process.argv.includes('--v5');
const geometry=process.argv.includes('--geometry');
const flush=()=>new Promise(resolve=>setImmediate(resolve));
let stages=0,frames=0,shots=0,played=0,clock=0,handle=0;
const storage=new Map(),callbacks=new Map(),routes=[];
const localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,String(v)),removeItem:k=>storage.delete(k)};
function tick(ms=115){
 clock+=ms;
 const pending=[...callbacks.values()];callbacks.clear();
 for(const fn of pending)fn(clock);
}
async function until(test,message){
 for(let i=0;i<20000;i++){
  if(test())return;
  await flush();tick(0);
 }
 assert.fail(message);
}

// Keep elements stable across a paint. Events are dispatched synchronously
// and honour the AbortSignal owned by each film, including page changes.
class Element{
 constructor(tag='div'){
  this.kind=tag;this.tagName=tag.toUpperCase();
  this.listeners=new Map();this.nodes=new Map();this.dataset={};
  this.children=[];this.style={setProperty(){}};
  const classes=new Set();
  this.classList={add:k=>classes.add(k),remove:k=>classes.delete(k),
   toggle:(k,on)=>on?classes.add(k):classes.delete(k),contains:k=>classes.has(k)};
  this.clientWidth=1280;this.clientHeight=800;this.ownerDocument=globalThis.document;
  this.paused=true;this.value='0';
 }
 get valueAsNumber(){return Number(this.value)}
 setAttribute(k,v){this[k]=String(v)}
 removeAttribute(k){delete this[k]}
 addEventListener(k,f,{signal}={}){
  if(!this.listeners.has(k))this.listeners.set(k,new Set());
  const group=this.listeners.get(k);group.add(f);
  signal?.addEventListener('abort',()=>group.delete(f),{once:true});
 }
 removeEventListener(k,f){this.listeners.get(k)?.delete(f)}
 fire(type,extra={}){
  const e={type,target:this,preventDefault(){this.defaultPrevented=true},stopPropagation(){},...extra};
  this['on'+type]?.(e);
  for(const f of this.listeners.get(type)||[])f(e);
  return e;
 }
 closest(q){return q==='button'&&this.tagName==='BUTTON'?this:null}
 contains(el){return this===el}
 querySelector(selector){
  if(selector==='dialog[open]')return document.dialog?.open?document.dialog:null;
  if(selector==='.vb-spoken'&&!this.innerHTML?.includes('class="vb-spoken"'))return null;
  if(selector.startsWith('#load.battle-arrival'))return null;
  const key=selector.replaceAll('"','');
  if(!this.nodes.has(key)){
   const cmd=key.match(/^\[data-film=(.+)\]$/)?.[1];
   const node=new Element(cmd?'button':key);
   if(cmd)node.dataset.film=cmd;
   if(key==='.vb-depart a')node.href=this.innerHTML?.match(/class="vb-depart"[^>]*><a [^>]+href="([^"]+)"/)?.[1]?.replaceAll('&amp;','&');
   this.nodes.set(key,node);
  }
  return this.nodes.get(key);
 }
 querySelectorAll(q){
  if(q==='li button')return document.querySelector('#chapters ol').children.map(li=>li.children[0]);
  return [];
 }
 append(...nodes){this.children.push(...nodes)}
 replaceChildren(...nodes){this.children=nodes}
 createElement(tag){
  const node=new Element(tag);
  if(tag==='dialog')this.dialog=node;
  return node;
 }
 showModal(){this.open=true}
 close(){this.open=false;this.onclose?.()}
 remove(){this.removed=true}
 focus(){document.activeElement=this}
 scrollIntoView(){}
 click(){this.fire('click')}
 play(){this.paused=false;return Promise.resolve()}
 pause(){this.paused=true}
 load(){}
 getContext(kind){
  if(kind==='2d'){
   // Procedural illustrations use a canvas texture. No pixels are sampled here.
   const gradient=()=>({addColorStop(){}});
   const createImageData=(w,h)=>({data:new Uint8ClampedArray(4*w*h)});
   return new Proxy({canvas:this,createRadialGradient:gradient,createLinearGradient:gradient,createImageData},brush);
  }
  return geometry?{getExtension:()=>null}:null;
 }
}
function noop(){}
const brush={get:(obj,key)=>obj[key]??noop};
function visit(href,encounter){
 callbacks.clear();routes.length=0;
 // The previous document normally goes away on navigation.
 if(geometry)globalThis.gc?.();
 const doc=new Element(),win=new Element(),url=new URL(href,'https://game.test');
 doc.ownerDocument=null;win.ownerDocument=doc;
 doc.documentElement={dataset:{edition:'v3',campaign:'true',encounter}};
 if(v5)Object.assign(doc.documentElement.dataset,{cinema:'v5',paint:'v4'});
 doc.body=new Element('body');doc.hidden=false;
 win.matchMedia=()=>Object.assign(new Element(),{matches:false});
 win.devicePixelRatio=1;
 if(geometry)win.WebGL2RenderingContext=class {};
 const travel=destination=>routes.push(destination);
 const location={href:url.href,origin:url.origin,pathname:url.pathname,hash:url.hash,search:url.search,
  assign:travel,replace:travel};
 Object.assign(globalThis,{window:win,document:doc,location,localStorage,devicePixelRatio:1,
  Image:Element,Audio:Element,Path2D:class {constructor(){return new Proxy({},brush)}},
  matchMedia:win.matchMedia,addEventListener:win.addEventListener.bind(win),
  requestAnimationFrame(fn){callbacks.set(++handle,fn);return handle},cancelAnimationFrame:id=>callbacks.delete(id),
  fetch(){throw Error('Unexpected request in offline cinema test')}});
 return q=>doc.querySelector(q);
}

if(geometry){
 // Use Three's own scene graph, world matrices, camera math, character
 // rigs, geometry and materials. Substitute texture decoding and WebGL.
 const original=new URL('../../dist/shrine/vendor/three.module.min.js',import.meta.url).href;
 const shim=[
  'export * from "'+original+'";',
  'import {Texture} from "'+original+'";',
  'export class TextureLoader {',
  ' load(url,ok){const t=new Texture({width:1024,height:683});queueMicrotask(()=>ok?.(t));return t}',
  ' async loadAsync(url){return this.load(url)}',
  '}',
  'export const WebGLRenderer=globalThis.FilmRenderer;'
 ].join('\n');
 const bridge='data:text/javascript,'+encodeURIComponent(shim);
 globalThis.FilmRenderer=class {
  constructor({canvas}){this.domElement=canvas;stages++}
  capabilities={maxTextureSize:2048,getMaxAnisotropy:()=>1};
  info={reset(){}};
  getContext(){return {MAX_VIEWPORT_DIMS:1,getParameter:k=>k===1?[2048,2048]:2048,
   FRAMEBUFFER:0x8D40,FRAMEBUFFER_COMPLETE:0x8CD5,checkFramebufferStatus:target=>target===0x8D40?0x8CD5:0}}
  setSize(){} clear(){} setClearColor(){} dispose(){} forceContextLoss(){}
  setRenderTarget(q){this.target=q}
  render(scene,camera){
   if(!this.target||this.target.depthTexture){
    scene.updateMatrixWorld();
    if(!camera.parent)camera.updateMatrixWorld();
    assert.ok(camera.projectionMatrix.elements.every(Number.isFinite));
    assert.ok(camera.matrixWorldInverse.elements.every(Number.isFinite));
    assert.ok(camera.position.toArray().every(Number.isFinite));
    assert.ok(scene.children.length);
    scene.traverseVisible(node=>{
     assert.ok(node.matrixWorld.elements.every(Number.isFinite),node.name||node.type);
    });
    frames++;
   }
  }
 };
 const dist=new URL('../../dist/',import.meta.url).href;
 const diorama=dist+'v4/diorama/';
 // Mirror the scene import map in tools/stage-diorama.mjs. The substitutes
 // themselves still import the original rigs under /shrine and /lantern.
 const swaps=new Map(['motion','figures','companions','thresher-rig','colossus']
  .map(f=>[dist+'shrine/'+f+'.mjs',diorama+'campaign/'+f+'.mjs']));
 for(const [name,file] of Object.entries({cast:'campaign/court',foes:'lantern/foes','bird-actor':'campaign/bird',
  phoenix:'phoenix/phoenix','phoenix-plume':'phoenix/plume','phoenix-wings':'phoenix/wings'}))
  swaps.set(dist+'lantern/'+name+'.mjs',diorama+file+'.mjs');
 for(const name of ['finish','table'])swaps.set(dist+'v5/film/'+name+'.mjs',diorama+'campaign/'+name+'.mjs');
 registerHooks({resolve(spec,ctx,next){
  if(spec!==original&&spec.endsWith('/three.module.min.js'))return {url:bridge,shortCircuit:true};
  if(v5&&/^\/(shrine|lantern)\//.test(spec))spec=dist+spec.slice(1);
  const resolved=next(spec,ctx);
  if(v5&&!ctx.parentURL?.startsWith(diorama)&&swaps.has(resolved.url))return next(swaps.get(resolved.url),ctx);
  return resolved;
 }});
}

async function opening(){
 const menu=visit('/v3/');
 await import('../../dist/v2/menu/menu.mjs?v3-cinema');
 assert.equal(menu('#start').hidden,true);
 menu('#new').click();
 assert.deepEqual(routes,['/v3/prologue/?v=3']);
 assert.equal(storage.get('fallow.v2.opening'),'prologue');
 const q=visit(routes[0]),film=q('dialog.cinema'),slider=q('input');
 clock=performance.now();playPrologue();
 const ready=async()=>{
  await until(()=>film.dataset.renderer!=='loading','Prologue did not load');
  assert.equal(film.dataset.renderer,geometry?'3d':'plate',film.dataset.shot);
 };
 await ready();
 // Simulate a slow first frame, app switch and back-forward cache restore.
 tick(10000);assert.ok(slider.valueAsNumber<=.4);
 window.fire('pagehide',{persisted:true});
 const suspended=slider.valueAsNumber;
 tick(5000);assert.equal(slider.valueAsNumber,suspended);
 window.fire('pageshow',{persisted:true});
 tick(100);assert.ok(slider.valueAsNumber<=suspended+.4);
 q('#pause').click();tick();
 assert.equal(film.classList.contains('is-paused'),true);
 const press=key=>window.fire('keydown',{key});
 const sound=q('#sound'),initial=sound['aria-pressed'];
 assert.equal(press('m').defaultPrevented,true);await flush();
 assert.notEqual(sound['aria-pressed'],initial);
 sound.click();await flush();assert.equal(sound['aria-pressed'],initial);
 q('#next').click();await ready();
 assert.equal(slider.valueAsNumber,leaves[1].start);
 q('#prev').click();await ready();assert.equal(slider.valueAsNumber,0);
 for(const [i,shot] of sequence.entries()){
  const at=(shot.start+shot.end)/2;
  slider.value=at;slider.fire('input');await ready();
  const {leaf,cue}=place(at);
  assert.equal(film.dataset.shot,shot.id);
  assert.equal(q('#title').textContent,leaf.title);
  if(cue)assert.equal(q('blockquote').textContent,cue.line);
  q('.cine-picture').clientWidth=i%2?390:1440;
  q('.cine-picture').clientHeight=i%2?844:840;
  window.fire('resize');tick(0);
 }
 q('#index').click();
 assert.equal(q('#chapters').open,true);
 assert.equal(q('#chapters ol').children.length,leaves.length);
 q('#close').click();
 press('c');
 q('#chapters ol').children[1].children[0].click();await ready();
 assert.equal(q('#chapters').open,false);
 assert.equal(q('#title').textContent,leaves[1].title);
 assert.equal(film.classList.contains('is-paused'),false);
 press('k');assert.equal(film.classList.contains('is-paused'),true);
 slider.fire('pointerdown');slider.value=duration;slider.fire('input');await ready();
 assert.equal(film.dataset.shot,sequence.at(-1).id);
 assert.deepEqual(routes,[],'Dragging to the edge should preview the final shot');
 window.fire('pointerup');tick(220);
 assert.deepEqual(routes,[],'Releasing a paused slider should preserve the last shot');
 slider.value=duration-.03;slider.fire('input');await ready();
 q('#pause').click();tick(180);tick(240);
 assert.deepEqual(routes,['/v3/scene/?battle=glassfen&when=in']);
 assert.equal(storage.get('fallow.prologue.seen.2'),'1');
 return routes[0];
}

async function exercise(dialog,plan,natural=false){
 const tag=dialog.dataset.filmId,lines=plan.shots;
 const q=s=>dialog.querySelector(s),slider=q('input');
 const button=name=>q('[data-film='+name+']');
 const press=name=>dialog.fire('click',{target:button(name)});
 const key=(key,target=dialog)=>dialog.fire('keydown',{target,key});
 const seek=time=>{slider.value=String(time);slider.fire('input')};
 const number=()=>Number(dialog.dataset.shot);
 const check=shot=>{
  assert.equal(number(),shot.index,tag+' · shot '+shot.index);
  const text=shot.caption||shot;
  assert.equal(q('blockquote').textContent,text.line||'',tag);
  assert.equal(q('.cine-lines strong').textContent,text.speaker||'',tag);
  assert.ok(slider['aria-valuetext'],tag+' · accessible time');
  assert.equal(q('canvas').hidden,!geometry,tag+' · rendering path');
 };
 check(lines[0]);
 tick();const first=slider.valueAsNumber;
 tick(10000);const elapsed=slider.valueAsNumber-first;
 assert.ok(elapsed>0&&elapsed<=.401,tag+' · shader stall advanced '+elapsed+' seconds');
 check(lines[0]);
 const before=slider.valueAsNumber;
 document.hidden=true;document.fire('visibilitychange');tick(8000);
 assert.equal(slider.valueAsNumber,before,tag+' · background pause');
 document.hidden=false;document.fire('visibilitychange');tick(0);
 press('pause');tick(800);
 assert.equal(button('pause').title,'Play',tag);
 assert.equal(slider.valueAsNumber,before,tag);
 const saved=button('sound').title;
 assert.equal(key('m').defaultPrevented,true);
 assert.notEqual(button('sound').title,saved,tag+' · mute');
 press('sound');assert.equal(button('sound').title,saved,tag+' · restore sound');
 assert.equal(key(' ',button('pause')).defaultPrevented,undefined);
 assert.equal(key('ArrowRight',slider).defaultPrevented,undefined);
 assert.equal(key('ArrowRight').defaultPrevented,true);check(lines[1]);
 press('prev');check(lines[0]);
 for(const shot of lines){
  seek(shot.start+shot.duration*.48);check(shot);shots++;
  dialog.clientWidth=shot.index%2?390:1440;
  dialog.clientHeight=shot.index%2?844:840;
  window.fire('resize');check(shot);
 }
 // Scrubbing to the right edge must not consume the ending on pointerdown.
 slider.fire('pointerdown');seek(plan.duration);check(lines.at(-1));
 assert.ok(!dialog.removed);
 window.fire('pointerup');
 key('Home');check(lines[0]);
 press('next');check(lines[1]);
 seek(plan.duration-.08);
 if(natural){key(' ');tick(45);tick(210)}
 else press('next');
 assert.equal(dialog.removed,true,tag+' · completion');
 press('exit');key('Escape');
 await flush();
 assert.equal(callbacks.size,0,tag+' · stopped clock');
 played++;
}

// The edition module binds a board at import time. Each Heroic battle gets
// the same fresh module graph it would have after navigating to its URL.
async function trial(id){
 assert.ok(Object.hasOwn(legend,id));
 const {heroicPlan,playScene}=await import('../../dist/v3/heroic/film.mjs');
 for(const ending of [false,true]){
  visit('/v3/lantern/?v=3&heroic=1&screen='+(ending?'ending':'scene')+'&battle='+id,'lantern');
  document.documentElement.dataset.heroic='true';
  const plan=heroicPlan(id,ending),exits=[];
  let ready=0;
  const close=await playScene(new Element(),{id,edition:'2',ending,reduce:ending,sound:false,
   profile:{cleared:[id]},go:(...args)=>exits.push(args),ready:()=>ready++});
  assert.equal(ready,1,plan.filmId);
  assert.equal(document.dialog.dataset.filmId,plan.filmId);
  assert.equal(document.dialog.dataset.renderer,geometry?'3d':'painting',id);
  await exercise(document.dialog,plan,!ending);
  close();
  assert.deepEqual(exits,[['finished',id]]);
 }
 assert.equal(played,2);
 if(geometry)assert.equal(stages,2);
 console.log('Heroic',id,shots,'shots,',frames,'CPU render calls.');
}
const specific=process.argv.find(a=>a.startsWith('--heroic='));
if(specific){
 await trial(specific.slice(9));
 process.exit(0);
}
const first=await opening();
if(geometry)console.log('Prologue rendered with '+sequence.length+' shots.');
for(const film of films){
 const path='/v3/scene/?battle='+film.battle+'&when='+film.phase;
 if(!played)assert.equal(path,first);
 visit(path);
 const plan=reelById(film.id),route=sceneRoute(location.search);
 assert.equal(route.film.id,film.id);
 await import('../../dist/v2/scene/player.mjs?qa='+film.id);
 await until(()=>document.dialog?.classList.contains('is-ready'),film.id);
 assert.equal(document.dialog.dataset.filmId,film.id);
 if(!played){
  assert.equal(storage.get('fallow.v2.opening'),'glassfen');
  if(!geometry){
   // Restoring a page disposed by pagehide must re-open the player without
   // consuming the checkpoint or advancing twice.
   const firstDialog=document.dialog;
   window.fire('pagehide',{persisted:true});await flush();
   assert.equal(firstDialog.removed,true);
   assert.equal(callbacks.size,0);
   assert.deepEqual(routes,[]);
   window.fire('pageshow',{persisted:true});
   await until(()=>document.dialog!==firstDialog&&document.dialog.classList.contains('is-ready'),film.id+' · pageshow');
   assert.equal(storage.get('fallow.v2.opening'),'glassfen');
  }
 }
 await exercise(document.dialog,plan,played%2===0);
 assert.deepEqual(routes,[route.destination]);
 assert.ok(routes[0].startsWith('/v3/'));
 if(played===1){
  assert.equal(routes[0],'/v3/first/?journey=1');
  assert.equal(storage.has('fallow.v2.opening'),false);
 }
}
assert.equal(played,36);
if(geometry)console.log('Acts I–II rendered.');
for(const chapter of city)for(const phase of ['in','out']){
 const screen=phase==='in'?'opening':'closing';
 visit('/v3/varda/?v=3&screen='+screen+'&battle='+chapter.id,'varda');
 storage.set('fallow.v2.preferences',JSON.stringify({quality:'low',reduce:phase==='out'}));
 const plan=reel(chapter,phase),root=new Element(),ctx=openCampaign(location.search,localStorage);
 // Make the spoken script available in a disposable, fully unlocked profile.
 ctx.profile.varda=city.map(c=>c.id);
 const close=await mountBook(root,ctx);
 const departure=root.querySelector('.vb-depart a').href;
 assert.ok(departure?.startsWith('/v3/'),plan.id+' · missing departure');
 await until(()=>document.dialog?.classList.contains('is-ready'),plan.id);
 assert.equal(document.dialog.dataset.filmId,plan.id);
 await exercise(document.dialog,plan,phase==='out');
 assert.deepEqual(routes,[departure]);
 close();
}
assert.equal(played,56);
if(geometry)console.log('Act III rendered.');

async function late(screen,id){
 visit('/v3/lantern/?v=3&screen='+screen+'&battle='+id,'lantern');
 const root=new Element(),ending=screen==='ending',pre=screen==='prelude',last=screen==='epilogue';
 const plan=pre?preludePlan(id):last?epiloguePlan():scenePlan(id,ending);
 const exits=[];
 let ready=0;
 const options={id,edition:'2',ending,reduce:ending,sound:false,go:(...args)=>exits.push(args),ready:()=>ready++};
 const close=await (last?epilogue({root,...options}):pre?playPrelude(root,options):playScene(root,options));
 assert.equal(ready,1,screen+' '+id);
 assert.equal(document.dialog.dataset.renderer,geometry?'3d':'painting',id);
 await exercise(document.dialog,plan,!ending);
 close();
 assert.deepEqual(exits,[['finished',id]]);
 const [next,target,flags]=afterFilm(screen,id);
 if(pre)assert.equal(entry(next,target,{arrived:flags.arrived==='1'}).page,'scene');
 if(screen==='scene')assert.equal(next,'battle');
 if(ending&&id==='daybreak')assert.equal(next,'epilogue');
 if(last)assert.equal(next,'map');
}
for(const {id} of [...chapters,...contracts]){
 if(entry('scene',id).page==='prelude')await late('prelude',id);
 await late('scene',id);
 await late('ending',id);
}
assert.equal(played,76);
await late('epilogue','daybreak');

// Hold the renderer promise open to test input and stale callbacks when a
// player skips, leaves the page or scrubs before a stage has been built.
async function loading(runner,action){
 const shared=runner==='shared',plan=shared?reelById('glassfen-in'):scenePlan('quarry',false);
 visit('/v3/');
 let release,freed=0;
 const deferred=()=>new Promise(resolve=>{release=resolve});
 const exits=[];
 const result=shared?playReel(plan,{replay:true},deferred):
  playScene(new Element(),{id:'quarry',replay:true,go:reason=>exits.push(reason)},{stage:deferred});
 const dialog=document.dialog,slider=dialog.querySelector('input');
 const press=name=>dialog.fire('click',{target:dialog.querySelector('[data-film='+name+']')});
 const key=key=>dialog.fire('keydown',{key});
 assert.equal(typeof release,'function');
 tick(14000);
 assert.equal(slider.valueAsNumber,0,'Loading must not consume dialogue');
 if(action==='abort')window.fire('pagehide');
 else if(action==='skip')press('exit');
 else{
  key('ArrowRight');tick(8000);
  assert.equal(slider.valueAsNumber,plan.shots[1].start);
  if(shared)dialog.querySelector('canvas').fire('webglcontextlost');
  else press('illustrated');
  assert.equal(dialog.querySelector('canvas').hidden,true);
  press('pause');tick(500);
  assert.equal(slider.valueAsNumber,plan.shots[1].start);
  slider.value=plan.duration-.18;slider.fire('input');
  press('next');
  if(shared){
   assert.equal(slider.valueAsNumber,0,'Replay should restart at the first shot');
   assert.equal(key('Escape').defaultPrevented,true);
  }
 }
 assert.equal(dialog.removed,true);
 release({dispose(){freed++}});
 const final=await result;
 if(shared)assert.equal(final,action==='abort'?'aborted':'closed');
 else{
  final();
  assert.deepEqual(exits,action==='abort'?[]:['finished']);
 }
 await flush();tick();
 assert.equal(freed,1,runner+' · discard late stage');
 assert.equal(callbacks.size,0,runner+' · no stale clock');
}
for(const runner of ['shared','lantern'])for(const action of ['abort','skip','seek'])await loading(runner,action);

// Inspect the source scheduling, not speaker output. The shared player
// addresses one track per film. Lantern addresses each spoken line locally.
for(const shared of [true,false]){
 storage.clear();visit('/v3/');
 const starts=[];
 window.AudioContext=class extends Element{
  constructor(){super('audio');this.currentTime=0;this.state='running'}
  createGain(){return {gain:{},connect(){}}}
  createBufferSource(){return {
   connect(){},disconnect(){},stop(){this.stopped=true},
   start(when,offset){this.offset=offset;starts.push(this)}
  }}
  async decodeAudioData(){return {duration:120}}
  async close(){this.state='closed'}
 };
 globalThis.fetch=async()=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(16)});
 const plan=shared?reelById('glassfen-in'):scenePlan('quarry',false);
 const done=shared?playReel(plan,{prefs:{sound:false}},()=>null):
  playScene(new Element(),{id:'quarry',sound:false},{stage:()=>null});
 const dialog=document.dialog,slider=dialog.querySelector('input'),key=key=>dialog.fire('keydown',{key});
 const voice=dialog.querySelector('[data-film=voice]');
 await until(()=>voice.dataset.state==='ready','Dialogue did not start');
 const shot=plan.shots.find(s=>s.caption||s.clip);
 slider.value=shot.start+.1;slider.fire('input');tick(100);
 const count=starts.length,expected=(shared?shot.start:0)+.5;
 assert.ok(count>0);
 tick(10000);
 assert.equal(starts.length,count+1,'A stalled spoken line must rejoin its caption once');
 assert.ok(Math.abs(starts.at(-1).offset-expected)<1e-6);
 assert.equal(Number(dialog.dataset.shot),shot.index);
 key('v');assert.equal(voice.dataset.state,'off');assert.ok(starts.at(-1).stopped);
 key('v');assert.equal(voice.dataset.state,'ready');
 assert.ok(Math.abs(starts.at(-1).offset-expected)<1e-6);
 key('Escape');await done;
 assert.ok(starts.at(-1).stopped);
 assert.equal(callbacks.size,0);
}

// Block only the first autoplay attempt. Both consent choices must continue
// the same chapter, and Skip and Escape must share the regular handoff.
if(!geometry)for(const option of ['silent','listen']){
 storage.clear();storage.set('fallow.v2.opening','prologue');
 const q=visit('/v3/prologue/?v=3');
 let blocked=true;
 globalThis.Audio=class extends Element{
  async play(){
   if(blocked)throw new DOMException('Gesture required','NotAllowedError');
   this.paused=false;
  }
 };
 clock=performance.now();playPrologue();await flush();
 assert.equal(q('#consent').hidden,false);
 tick(1500);assert.equal(q('input').valueAsNumber,0);
 blocked=false;q('#'+option).click();await flush();tick();
 assert.equal(q('#consent').hidden,true);
 assert.equal(q('#sound')['aria-pressed'],String(option==='listen'));
 assert.ok(q('input').valueAsNumber>0);
 if(option==='listen')window.fire('keydown',{key:'Escape'});
 else q('#skip').click();
 assert.deepEqual(routes,[first]);
 assert.equal(callbacks.size,0);
}
assert.equal(played,77);
if(geometry)assert.equal(stages,played+1);
for(const id of Object.keys(legend)){
 execFileSync(process.execPath,[process.argv[1],'--heroic='+id,...(geometry?['--geometry']:[]),...(v5?['--v5']:[])],{stdio:'inherit'});
}
console.log('Title → prologue ('+sequence.length+' shots) → Glassfen, 37 openings and endings, two act preludes, one epilogue, '+shots+' more shots. '+
 (geometry?stages+' CPU stages and '+frames+' render calls.':'Illustrated playback.'));
