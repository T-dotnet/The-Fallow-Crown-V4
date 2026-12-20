import test from 'node:test';
import assert from 'node:assert/strict';
import {playReel} from './dist/shrine/cinema.mjs';
import {reelById} from './dist/shrine/cinema-catalog.mjs';
import {chapters} from './dist/shrine/chronicle.mjs';
import {contracts,northernChapters,winterRoute} from './dist/shrine/winter-story.mjs';
import {createVault,freshBook,hubUrl,playUrl} from './dist/shrine/vault.mjs';
import {roadRules} from './dist/shrine/road-rules.mjs';

// Use the real cinema, control handlers and campaign with a manual rendering
// clock. Slow network, missing WebGL and a never-ready font are independent.
const settle=async()=>{for(let i=0;i<15;i++)await Promise.resolve()};
function screen(t,route='/v2/scene/'){
 const nodes=new Map(),storage=new Map(),frames=new Map();
 const make=()=>{
  const classes=new Set();
  return {
   events:{},style:{setProperty(){}},dataset:{},
   classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),
    toggle:(k,on)=>on?classes.add(k):classes.delete(k),contains:k=>classes.has(k)},
   addEventListener(k,f){this.events[k]=f},
   setAttribute(k,v){this[k]=v},removeAttribute(k){delete this[k]},
   showModal(){this.open=true},close(){this.open=false},focus(){},remove(){},
   querySelector(){},querySelectorAll(){return []},append(el){el.parentElement=this},after(){},
   async decode(){},getContext(){return {fillRect(){},createRadialGradient:()=>({addColorStop(){}})}}
  };
 };
 function el(key){
  if(!nodes.has(key))nodes.set(key,make());
  return nodes.get(key);
 }
 const dialog=el('dialog'),root=el('#folio'),body=make(),delay=el('.cine-delay');
 // Exercise the map's real commands and markup without a layout engine.
 body.classList.contains=()=>false;
 dialog.querySelector=el;
 delay.hidden=true;
 const location=new URL(route,'https://game.test/crown.html'),links=[];
 location.assign=location.replace=url=>links.push(url);
 const visit=(_,title,url)=>location.href=url;
 const document=Object.assign(make(),{
  body,fonts:{ready:new Promise(()=>{})},
  querySelector:q=>q==='.cinema[open]'?(dialog.open?dialog:null):el(q),
  createElement:q=>q==='dialog'?dialog:make()
 });
 const localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)};
 let serial=0,now=0;
 const env={document,location,localStorage,history:{pushState:visit,replaceState:visit},window:make(),
  matchMedia:()=>({matches:false}),Path2D:class{moveTo(){}lineTo(){}},
  requestAnimationFrame:f=>{frames.set(++serial,f);return serial},cancelAnimationFrame:id=>frames.delete(id)};
 for(const [key,value] of Object.entries(env)){
  const prev=Object.getOwnPropertyDescriptor(globalThis,key);
  t.after(()=>prev?Object.defineProperty(globalThis,key,prev):delete globalThis[key]);
  Object.defineProperty(globalThis,key,{value,configurable:true});
 }
 function tick(ms=100){
  now+=ms;
  for(const [id,f] of [...frames]){frames.delete(id);f(now)}
 }
 const click=(target,dataset)=>target.events.click({target:{closest:()=>({dataset})}});
 return {el,dialog,root,body,links,delay,frames,tick,vault:createVault(localStorage),
  tap:film=>click(dialog,{film}),command:(act,val)=>click(root,{act,val})};
}

const intro=reelById('ford-in');
const prefs={reduce:false,sound:false};
function delayed(t){
 const panel=screen(t),draws=[];
 t.mock.timers.enable({apis:['setTimeout']});
 let resolve,signal,disposed=0;
 const result=playReel(intro,{prefs},(canvas,reel,settings)=>{
  signal=settings.signal;
  return new Promise(ready=>resolve=ready);
 });
 async function load(){
  resolve({resize(){},draw(shot,fraction){draws.push([shot.index,fraction])},dispose(){disposed++}});
  await settle();
 }
 return {...panel,load,draws,result,signal,get disposed(){return disposed}};
}

test('A 3D load longer than the entire film starts at its first frame, even after the 12s offer',async t=>{
 const p=delayed(t);
 t.mock.timers.tick(12000);
 assert.equal(p.delay.hidden,false);
 assert.equal(p.dialog.dataset.shot,undefined);
 assert.match(p.el('.cine-picture').style.backgroundImage,/\/shrine\/art\/cinema-ford-in\.webp/);
 t.mock.timers.tick(60000);
 for(let i=0;i<160;i++)p.tick(400);
 assert.equal(p.frames.size,0);
 assert.equal(p.dialog.open,true);
 await p.load();
 assert.equal(p.delay.hidden,true);
 assert.deepEqual(p.draws,[[0,0]]);
 p.tick();p.tick();
 assert.ok(p.draws.at(-1)[1]>0);
 p.tap('exit');
 assert.equal(await p.result,'skipped');
 assert.equal(p.frames.size,0);
 assert.equal(p.disposed,1);
});

test('Next and Pause before the renderer arrives hold the chosen shot until Play',async t=>{
 const p=delayed(t);
 p.tap('next');p.tap('pause');
 assert.equal(p.dialog.dataset.shot,'1');
 assert.equal(p.frames.size,0);
 await p.load();
 assert.deepEqual(p.draws,[[1,0]]);
 assert.equal(p.frames.size,0);
 p.tap('pause');p.tick();p.tick();
 assert.ok(p.draws.at(-1)[1]>0);
 p.tap('exit');
 assert.equal(await p.result,'skipped');
});

for(const key of ['illustrated','exit']){
 test('Choosing '+key+' cancels the 3D load and disposes any late stage exactly once',async t=>{
  const p=delayed(t);
  t.mock.timers.tick(12000);p.tap(key);
  assert.equal(p.signal.aborted,true);
  await p.load();
  assert.equal(p.disposed,1);
  assert.deepEqual(p.draws,[]);
  if(key==='illustrated'){
   assert.equal(p.dialog.dataset.shot,'0');
   assert.equal(p.frames.size,1);
   assert.equal(p.delay.hidden,true);
   p.tap('exit');
  }
  assert.equal(await p.result,'skipped');
  assert.equal(p.frames.size,0);
 });
}

test('Without WebGL every shot plays immediately in the illustrated version',async t=>{
 const p=screen(t),result=playReel(intro,{prefs});
 await settle();
 assert.equal(p.dialog.classList.contains('is-still'),true);
 assert.equal(p.dialog.dataset.shot,'0');
 const seen=new Set();
 for(let i=0;i<160&&p.dialog.open;i++){
  seen.add(Number(p.dialog.dataset.shot));
  p.tick(400);
 }
 assert.equal(p.dialog.open,false);
 assert.deepEqual([...seen],intro.shots.map(s=>s.index));
 assert.equal(await result,'ended');
});

test('Leaving the app during a drag releases the timeline on return, but keeps an explicit Pause',async t=>{
 const p=delayed(t);
 await p.load();
 const slider=p.el('input');
 function switchApp(){
  slider.events.pointerdown();
  slider.value=intro.shots[1].start+.37;
  slider.events.input();
  assert.equal(p.frames.size,0);
  document.hidden=true;document.events.visibilitychange();
  assert.equal(p.frames.size,0);
  document.hidden=false;document.events.visibilitychange();
 }
 switchApp();
 assert.equal(p.frames.size,1);
 const spot=p.draws.at(-1);
 p.tick();p.tick();
 assert.ok(p.draws.at(-1)[1]>spot[1]);
 p.tap('pause');switchApp();
 assert.equal(p.frames.size,0);
 p.tap('pause');assert.equal(p.frames.size,1);
 slider.events.pointerdown();slider.events.lostpointercapture();
 assert.equal(p.frames.size,1);
 p.tap('exit');
 assert.equal(await p.result,'skipped');
});

test('A failed stage load starts the illustrated film at zero and keeps Skip available',async t=>{
 const p=screen(t);
 t.mock.method(console,'warn',()=>{});
 const result=playReel(intro,{prefs},async()=>{throw Error('Missing 3D asset')});
 await settle();
 assert.equal(p.dialog.classList.contains('is-still'),true);
 assert.equal(p.dialog.dataset.shot,'0');
 assert.equal(p.frames.size,1);
 p.tap('exit');
 assert.equal(await result,'skipped');
});

async function campaign(t,route,book){
 const panel=screen(t,route);
 if(book)panel.vault.put(book);
 await import('./dist/shrine/ledger.mjs?cinema-load='+encodeURIComponent(t.name));
 await settle();
 return panel;
}

for(const {id} of [...chapters,...northernChapters]){
 test('Fresh V1 chapter '+id+' opens its film before the board without waiting for fonts',async t=>{
  const p=await campaign(t,hubUrl('intro',id,'chapters'));
  assert.equal(p.dialog.dataset.filmId,id+'-in');
  assert.equal(p.dialog.open,true);
  assert.deepEqual(p.links,[]);
  assert.equal(p.vault.get(),null);
  p.tap('exit');await settle();
  assert.deepEqual(p.links,[playUrl(id)]);
  assert.equal(p.vault.get(),null);
 });
}

const road=[...chapters,...winterRoute].map(c=>c.id);
for(const won of road.slice(0,-1)){
 const next=road[road.indexOf(won)+1];
 test('V1 victory at '+won+' leads through the map and '+next+' film before combat',async t=>{
  const book=freshBook();
  book.map=won;book.where='closing';
  book.profile.cleared=road.slice(0,road.indexOf(won)+1);
  const p=await campaign(t,hubUrl('closing',won,'battle'),book);
  assert.equal(p.dialog.dataset.filmId,won+'-out');
  p.tap('exit');await settle();
  assert.equal(p.body.dataset.page,'map');
  assert.equal(p.body.dataset.chapter,next);
  assert.ok(p.root.innerHTML.includes('data-act="begin" data-val="'+next+'"'));
  p.command('begin',next);await settle();
  assert.equal(p.dialog.open,true);
  assert.equal(p.dialog.dataset.filmId,next+'-in');
  assert.deepEqual(p.links,[]);
  p.tap('exit');await settle();
  assert.deepEqual(p.links,[playUrl(next,{fresh:true})]);
 });
}

for(const {id} of contracts){
 test('V1 tavern contract '+id+' plays its opening before combat',async t=>{
  const book=freshBook();
  book.map=id;book.profile.cleared=road;
  const p=await campaign(t,hubUrl('contracts',id),book);
  assert.ok(p.root.innerHTML.includes('data-act="begin" data-val="'+id+'"'));
  p.command('begin',id);await settle();
  assert.equal(p.dialog.dataset.filmId,id+'-in');
  assert.deepEqual(p.links,[]);
  p.tap('exit');await settle();
  assert.deepEqual(p.links,[playUrl(id,{fresh:true})]);
 });
}

test('V1 Skip remains responsive while importing the cinema and never navigates twice',async t=>{
 const book=freshBook();
 const p=await campaign(t,hubUrl('map','glassfen'),book);
 p.command('begin','glassfen');p.command('skip');
 await settle();
 assert.deepEqual(p.links,[playUrl('glassfen',{fresh:true})]);
 assert.equal(p.dialog.open,undefined);
});

test('A stale Resume pin plays the new deployment opening without replacing the new save',async t=>{
 const book=freshBook(),rules=roadRules('ford');
 book.map='ford';book.profile.cleared=['glassfen'];
 const fresh=rules.start(book.profile);
 book.battles.ford={s:rules.issue(fresh,'parry').state,heads:{}};
 const p=await campaign(t,hubUrl('map','ford'),book);
 assert.match(p.root.innerHTML,/data-act="battle" data-val="ford"/);
 const restored=p.vault.get();
 restored.battles.ford={s:fresh,heads:{mara:1.75}};
 p.vault.put(restored);
 p.command('battle','ford');await settle();
 assert.equal(p.dialog.dataset.filmId,'ford-in');
 assert.deepEqual(p.links,[]);
 p.tap('exit');await settle();
 assert.deepEqual(p.links,[playUrl('ford')]);
 assert.deepEqual(p.vault.get(),restored);
});

for(const phase of ['intro','closing']){
 test('Completing the Ford '+phase+' preserves a slot restored while the film was open',async t=>{
  const book=freshBook();
  book.map='ford';book.where=phase;
  book.profile.cleared=phase==='intro'?['glassfen']:['glassfen','ford'];
  const p=await campaign(t,hubUrl(phase,'ford'),book);
  assert.equal(p.dialog.open,true);
  p.vault.put(freshBook(),'1');
  const restored=p.vault.load('1');
  p.tap('exit');await settle();
  assert.deepEqual(p.vault.get(),restored);
  assert.deepEqual(p.links,[hubUrl('title')]);
 });
}
