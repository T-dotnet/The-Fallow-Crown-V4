import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {playPrologue} from './dist/prologue/player.mjs';
import {place,sequence} from './dist/prologue/chronicle.mjs';
import {leaves,duration} from './dist/prologue/cues.mjs';
import {stage} from './dist/prologue/stage.mjs';

const flush=()=>new Promise(resolve=>setImmediate(resolve));
function install(t,properties){
 for(const [key,value] of Object.entries(properties)){
  const old=Object.getOwnPropertyDescriptor(globalThis,key);
  Object.defineProperty(globalThis,key,{configurable:true,value});
  t.after(()=>old?Object.defineProperty(globalThis,key,old):delete globalThis[key]);
 }
}
function nodes(){
 const all=new Map();
 function get(key){
  if(!all.has(key))all.set(key,{
   hidden:true,events:{},dataset:{},style:{setProperty(){}},classList:{toggle(){}},
   addEventListener(name,fn){this.events[name]=fn},removeEventListener(name){delete this.events[name]},
   setAttribute(k,v){this[k]=v},removeAttribute(k){delete this[k]},focus(){this.focused=true},
   querySelector:get,getElementById:get,querySelectorAll:()=>[]
  });
  return all.get(key);
 }
 return get;
}

// Play the actual inline emergency passage with only its dynamic import
// replaced. No dependency of the player can be required to use this exit.
function passageFor(v){
 const path=v==='3'?'v3/prologue':'prologue';
 const html=readFileSync(new URL('./dist/'+path+'/index.html',import.meta.url),'utf8');
 return html.match(/<script>([\s\S]*?)<\/script>/)[1].replaceAll('import(','load(');
}
for(const v of ['1','2','3'])test('V'+v+' retains an exit if the prologue module fails or is still downloading',async()=>{
 const passage=passageFor(v);
 for(const failure of [false,true]){
  const get=nodes(),document=get('document'),location={search:'?v='+v,reload(){this.reloaded=true}};
  let resolve,reject,pending,started=false;
  const calls=[];
  const load=path=>{
   calls.push(path);
   if(calls.length===2)return Promise.reject(Error('Backup offline'));
   return new Promise((yes,no)=>{resolve=yes;reject=no});
  };
  const setTimeout=(fn,ms)=>{assert.equal(ms,12000);pending=fn};
  runInNewContext(passage,{document,location,URLSearchParams,load,setTimeout,clearTimeout(){pending=undefined},console:{warn(){}}});
  if(failure){reject(Error('Offline'));await flush()}
  else pending();
  assert.equal(get('passage').hidden,false);
  assert.equal(get('retry').focused,true);
  assert.deepEqual(calls,failure?['/prologue/player.mjs','/v3/prologue/player.mjs']:['/prologue/player.mjs']);
  assert.equal(get('menu').href,v==='1'?'/crown.html':'/v'+v+'/menu/');
  assert.equal(get('onward').href,v==='1'?'/crown.html?screen=intro&chapter=glassfen':'/v'+v+'/scene/?battle=glassfen&when=in');
  assert.match(get('trouble').textContent,failure?/could not open/:/still loading/);
  get('retry').onclick();assert.ok(location.reloaded);
  if(!failure){
   resolve({playPrologue(){started=true}});await flush();
   assert.ok(started&&get('passage').hidden);
   assert.equal(get('dialog.cinema').inert,false);
  }
  assert.equal(pending,undefined);
 }
});

test('A missing primary import starts the backup at the beginning, without skipping or replaying twice',async()=>{
 const get=nodes(),doc=get('document'),calls=[];
 let starts=0,cleared=false;
 const load=async path=>{
  calls.push(path);
  if(path==='/prologue/player.mjs')throw Error('Missing icon dependency');
  return {playPrologue(){starts++}};
 };
 runInNewContext(passageFor('3'),{document:doc,location:{search:'?v=3'},URLSearchParams,load,
  setTimeout(){return 1},clearTimeout(){cleared=true},console:{warn(){}}});
 await flush();
 assert.deepEqual(calls,['/prologue/player.mjs','/v3/prologue/player.mjs']);
 assert.ok(cleared&&get('passage').hidden);
 assert.equal(starts,1);
 assert.equal(get('dialog.cinema').inert,false);
});

test('Emergency exits respect diary replays, complete editions and a new game in another tab',async()=>{
 for(const v of ['1','2','3'])for(const mode of ['','&replay=1','&replay=1&edition=complete']){
  const get=nodes(),document=get('document'),location={search:'?v='+v+mode};
  let changed=false;
  const localStorage={getItem(){return changed?'new':'original'}};
  runInNewContext(passageFor(v),{document,location,URLSearchParams,localStorage,load:async()=>{throw Error('Unavailable')},
    setTimeout(){},clearTimeout(){},console:{warn(){}}});
  await flush();
  const link=get('onward');
  if(mode){
   const diary=v==='1'?'/crown.html?screen=diary':'/v'+v+'/diary/';
   assert.equal(link.href,diary+(mode.includes('complete')?(v==='1'?'&':'?')+'edition=complete':'')+'#prologue');
   assert.equal(link.textContent,'Return to diary');
  }else{
   changed=true;link.onclick();assert.equal(link.href,get('menu').href);
  }
 }
});

function open(t,v,{medium='3d',hidden=false,replay=false,v4=false}={}){
 const get=nodes(),document=get('document'),window=get('window'),tracks=[],history=[],writes=[];
 if(v4)document.documentElement={dataset:{campaign:'true',illumination:'v4'}};
 const values=new Map(),storage={getItem:k=>values.get(k)??null,setItem(k,v){values.set(k,v);writes.push(k)}};
 const location={search:'?v='+v+(replay?'&replay=1&edition=complete':''),hash:'',replace:href=>history.push(href)};
 const time={now:0},frames=[],audio={blocked:false},waits=new Map();
 let frame,redraw,disposed=0;
 document.hidden=hidden;
 class Audio{
  constructor(){this.paused=true;this.readyState=4;this.playbackRate=1;this.currentTime=0;tracks.push(this)}
  play(){this.paused=false;return audio.blocked?Promise.reject({name:'NotAllowedError'}):Promise.resolve()}
  pause(){this.paused=true}
  removeAttribute(name){delete this[name]}
  load(){}
 }
 const timers={setTimeout(fn,ms){assert.ok([8500,12000].includes(ms));waits.set(fn,ms);return fn},clearTimeout(fn){waits.delete(fn)}};
 let cleanup;
 t.after(()=>cleanup?.());
 install(t,{document,window,location,localStorage:storage,Audio,...timers,performance:{now:()=>time.now},
  matchMedia:()=>({matches:false,addEventListener(){}}),
  requestAnimationFrame:fn=>{frame=fn;return 1},cancelAnimationFrame(){frame=null}});
 cleanup=playPrologue((picture,invalidate)=>{
  redraw=invalidate;
  return {draw({time}){frames.push(time);return medium},illustrate(){medium='plate'},dispose(){disposed++}};
 });
 return {get,history,writes,values,tracks,audio,frames,get disposed(){return disposed},get at(){return Number(get('input').value)},
  advance(ms=16){time.now+=ms;const task=frame;frame=null;task?.(time.now)},
  visibility(hidden){document.hidden=hidden;document.events.visibilitychange()},
  cache(hide){window.events[hide?'pagehide':'pageshow']({persisted:true})},
  seek(seconds){get('input').valueAsNumber=seconds;get('input').oninput()},
  render(mode){medium=mode;redraw()},expire(){for(const fn of waits.keys())fn()},
  click(id){get('#'+id).onclick()}
 };
}
for(const replay of [false,true])test('V4 prologue exit '+(replay?'closes a diary replay':'names the part being skipped'),t=>{
 const p=open(t,'3',{v4:true,replay,medium:'plate'});
 assert.equal(p.get('#skip').textContent,replay?'Close':'Skip prologue');
 p.click('skip');
 assert.deepEqual(p.history,[replay?'/v4/diary/?edition=complete#prologue':'/v4/scene/?battle=glassfen&when=in']);
});
test('A slow audio start holds the first frame without resubmitting the 3D shot and mute lets it play',t=>{
 const requests=[];
 install(t,{AudioContext:class{state='running';currentTime=0;close(){}},
  fetch:(url,{signal})=>{requests.push(signal);return new Promise(()=>{})}});
 const p=open(t,'3');
 const initial=p.frames.length;
 for(let i=0;i<45;i++)p.advance(20);
 assert.equal(requests.length,2);
 assert.equal(p.at,0);
 assert.equal(p.frames.length,initial);
 assert.equal(p.get('#audio-wait').hidden,false);
 assert.equal(p.get('#recover').hidden,true);
 p.click('sound');p.advance(100);
 assert.equal(p.get('#audio-wait').hidden,true);
 assert.ok(p.at>0&&p.at<.2);
 assert.equal(p.frames.length,initial+1);
 p.click('skip');assert.ok(requests.every(signal=>signal.aborted));
});
for(const v of ['1','2']){
 const glassfen=v==='1'?'/crown.html?screen=intro&chapter=glassfen':'/v2/scene/?battle=glassfen&when=in';
 test('V'+v+' opening remains at zero while hidden and keeps a paused or running return intact',async t=>{
  const p=open(t,v,{hidden:true});
  p.advance(240000);
  assert.equal(p.at,0);assert.deepEqual(p.history,[]);assert.equal(p.tracks.length,0);
  p.visibility(false);p.advance(150);await flush();
  assert.ok(p.at>0&&p.at<.2);assert.equal(p.tracks.length,2);
  const old=p.at;
  p.visibility(true);p.cache(true);p.advance(200000);
  assert.ok(p.tracks.every(a=>a.paused));assert.equal(p.at,old);
  p.cache(false);p.visibility(false);p.advance(110);await flush();
  assert.ok(p.at>old&&p.at<old+.2);assert.ok(p.tracks.every(a=>!a.paused));
  p.click('pause');const paused=p.at;
  p.cache(true);p.advance(40000);p.cache(false);p.advance(40000);
  assert.equal(p.at,paused);assert.ok(p.tracks.every(a=>a.paused));
  p.click('pause');p.advance(360000);
  assert.ok(p.at<=paused+.401);assert.deepEqual(p.history,[]);
  p.seek(duration-.1);p.advance(200);p.click('skip');
  assert.deepEqual(p.history,[glassfen]);assert.equal(p.disposed,1);
  assert.deepEqual(p.writes,['fallow.prologue.seen.'+v]);
 });
 test('V'+v+' slow scenery waits without spending dialogue and Skip only enters Glassfen once',async t=>{
  const p=open(t,v,{medium:'loading'});
  assert.equal(p.get('#skip').textContent,'Skip');
  p.expire();p.advance(40000);
  assert.equal(p.get('.cine-delay').hidden,false);assert.equal(p.at,0);assert.equal(p.tracks.length,0);
  p.render('3d');p.advance(80000);await flush();
  assert.equal(p.get('.cine-delay').hidden,true);assert.equal(p.at,0);
  assert.equal(p.tracks.length,2);p.advance(250);assert.equal(p.at,.25);
  p.render('loading');p.click('next');p.expire();p.advance(35000);
  assert.equal(p.at,leaves[1].start);assert.ok(p.tracks.every(a=>a.paused));
  p.click('illustrated');p.advance(300);await flush();
  assert.equal(p.get('dialog.cinema').dataset.renderer,'plate');
  assert.ok(p.at>leaves[1].start);
  p.click('skip');p.click('skip');
  assert.deepEqual(p.history,[glassfen]);assert.equal(p.disposed,1);
 });
 test('V'+v+' a replacement save in another tab cannot be sent past the prologue',t=>{
  const p=open(t,v);
  p.values.set(v==='1'?'fallow-crown:ledger:v3:auto':'fallow.v2.epoch','replacement');
  p.click('skip');
  assert.deepEqual(p.history,[v==='1'?'/crown.html':'/v2/menu/']);assert.deepEqual(p.writes,[]);
 });
 test('V'+v+' Close returns from a complete diary replay without touching a save',t=>{
  const p=open(t,v,{replay:true,medium:'plate'});
  assert.equal(p.get('#skip').textContent,'Close');
  p.click('skip');
  assert.deepEqual(p.history,[v==='1'?'/crown.html?screen=diary&edition=complete#prologue':'/v2/diary/?edition=complete#prologue']);
  assert.deepEqual(p.writes,[]);
 });
}

test('A phone refusing the first sound waits for consent at zero, even after slow graphics',async t=>{
 const p=open(t,'2',{medium:'loading'});
 p.audio.blocked=true;p.render('3d');p.advance(27000);await flush();
 assert.equal(p.get('#consent').hidden,false);assert.equal(p.get('#listen').focused,true);
 p.advance(200000);assert.equal(p.at,0);assert.deepEqual(p.history,[]);
 p.audio.blocked=false;p.click('listen');p.advance(140);await flush();
 assert.equal(p.get('#consent').hidden,true);assert.ok(p.at>0&&p.at<.15);
 assert.ok(p.tracks.every(a=>!a.paused));assert.deepEqual(p.writes,[]);
});

test('A later blocked phone session retries at the chosen cue without rewinding to the title',async t=>{
 const p=open(t,'2');
 await flush();p.advance(200);
 const aim=leaves[4].start+2.01;
 p.seek(aim);p.visibility(true);p.audio.blocked=true;p.visibility(false);await flush();p.advance(200);
 assert.equal(p.get('#consent').hidden,true);assert.equal(p.get('#recover').hidden,false);
 assert.ok(p.at>=aim);
 p.audio.blocked=false;p.click('recover');await flush();
 assert.ok(p.tracks.every(a=>!a.paused&&Math.abs(a.currentTime-p.at)<.04));
 assert.equal(p.get('#recover').hidden,true);assert.deepEqual(p.writes,[]);
});

test('An unavailable GPU immediately shows the painting, and late 3D cannot steal a chosen illustration',async()=>{
 for(const mode of ['unavailable','illustrated','closed']){
  const get=nodes(),picture=get('picture'),canvas=get('canvas'),state=place(0);
  let release,disposed=0;
  canvas.getContext=()=>mode==='unavailable'?null:{getExtension:()=>null};
  const scene=stage(picture,()=>{},()=>new Promise(resolve=>{release=resolve}));
  assert.equal(scene.draw(state,false),mode==='unavailable'?'plate':'loading');
  if(mode==='illustrated')scene.illustrate();
  if(mode==='closed')scene.dispose();
  if(release){
   release({dispose(){disposed++}});await flush();assert.equal(disposed,1);
  }
  assert.equal(picture.dataset.medium,'plate');
  if(mode!=='closed')assert.equal(scene.draw(state,false),'plate');
  scene.dispose();
 }
});

test('A broken model or graphics failure affects one set and a restored context can render again',async t=>{
 install(t,{devicePixelRatio:1});
 const get=nodes(),canvas=get('canvas'),picture=get('picture');
 canvas.getContext=()=>({getExtension:()=>null});
 picture.clientWidth=720;picture.clientHeight=450;
 let pulse,crash=false,renders=0,disposed=0;
 const scene=stage(picture,()=>pulse?.(),async()=>({
  setSize(){},dispose(){disposed++},render(){if(crash)throw Error('Rejected frame');renders++}
 }));
 t.after(()=>scene.dispose());
 const pose=async id=>{
  const state=place(sequence.find(s=>s.id===id).start+.04);
  for(let i=0;i<5;i++){
   const tick=new Promise(resolve=>{pulse=resolve});
   const status=scene.draw(state,false);
   if(status!=='loading')return status;
   await tick;
  }
  assert.fail('Renderer never settled on '+id);
 };
 // The map's handwriting surface genuinely requires document.createElement,
 // which this CPU-only test does not provide.
 assert.equal(await pose('lesson'),'plate');
 assert.equal(await pose('bell'),'3d');
 crash=true;assert.equal(await pose('bell'),'plate');
 crash=false;assert.equal(await pose('crossing'),'3d');
 canvas.events.webglcontextlost({preventDefault(){}});
 assert.equal(disposed,1);assert.equal(await pose('crossing'),'plate');
 canvas.events.webglcontextrestored();
 assert.equal(await pose('crossing'),'3d');assert.equal(renders,3);
});
