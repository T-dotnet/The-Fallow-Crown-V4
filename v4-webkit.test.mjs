import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {illuminatedPages} from './tools/stage-v4.mjs';

const dist=new URL('./dist/',import.meta.url);
const read=file=>readFileSync(new URL(file,dist),'utf8');

test('The shared arrival stylesheet resolves the same Glassfen painting as the V4 preload',()=>{
 const path=read('v4/icon.css').match(/--district:\s*url\(["']?([^"')]+)["']?\)/)[1];
 for(const sheet of ['/shrine/arrival.css','/v4/icon.css']){
  const url=new URL(path,'https://game.test'+sheet);
  assert.equal(url.pathname,'/v4/art/glassfen.webp');
  assert.ok(existsSync(new URL(url.pathname.slice(1),dist)));
 }
});

test('V4 inline modules load the same player whether WebKit uses the page address or its base',()=>{
 for(const {file,html} of illuminatedPages()){
  const page=new URL(file,'https://game.test/');
  const base=new URL(html.match(/<base href="([^"]+)"/)?.[1]||page,page);
  assert.doesNotMatch(html,/<script type="importmap"/,file);
  for(const [,script] of html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)){
   for(const [,ref] of script.matchAll(/(?:\bimport\s*\(\s*|\bfrom\s+)['"]([^'"]+)['"]/g)){
    const target=new URL(ref,page);
    assert.equal(target.href,new URL(ref,base).href,file+' → '+ref);
    assert.ok(existsSync(new URL(target.pathname.slice(1),dist)),file+' → '+ref);
   }
  }
 }
});

test('Cached V4 pages that requested local player files reach the same shared modules',()=>{
 const old={
  'prologue/player':'prologue/player','lantern/main':'lantern/main',
  'varda/loading':'varda/loading','varda/main':'varda/main',
  'first/main':'v2/main','choir/main':'v2/main','acts/main':'v2/main'
 };
 for(const [path,source] of Object.entries(old)){
  const file='v4/'+path+'.mjs';
  const ref=read(file).match(/export \* from '([^']+)'/)[1];
  assert.equal(new URL(ref,new URL(file,dist)).href,new URL(source+'.mjs',dist).href);
  assert.ok(existsSync(new URL(source+'.mjs',dist)));
 }
});

test('An interrupted V4 prologue can recover without skipping a scene or leaving the edition',async()=>{
 const html=read('v4/prologue/index.html');
 const script=html.match(/<script>([\s\S]*?)<\/script>/)[1].replaceAll('import(','load(');
 async function start(search,fallback=false){
  const nodes={passage:{hidden:true},retry:{focus(){}},trouble:{},menu:{},onward:{}};
  const film={removeAttribute(){}},requests=[];
  let plays=0,epoch='old';
  await runInNewContext(script,{
   URLSearchParams,location:{search},localStorage:{getItem:()=>epoch},
   document:{getElementById:id=>nodes[id],querySelector:()=>film},
   setTimeout(){},clearTimeout(){},
   async load(path){
    requests.push(path);
    if(fallback&&requests.length===2)return {playPrologue(){plays++}};
    throw Error('Interrupted');
   }
  });
  assert.deepEqual(requests,['/prologue/player.mjs','/v3/prologue/player.mjs']);
  assert.equal(plays,fallback?1:0);
  assert.equal(nodes.passage.hidden,fallback);
  assert.equal(film.hidden,!fallback);
  assert.equal(nodes.menu.href,'/v4/menu/');
  epoch='new';
  return nodes.onward;
 }
 await start('?v=3',true);
 const onward=await start('?v=3');
 assert.equal(onward.href,'/v4/scene/?battle=glassfen&when=in');
 onward.onclick();
 assert.equal(onward.href,'/v4/menu/');
 const replay=await start('?v=3&replay=1&edition=complete');
 assert.equal(replay.href,'/v4/diary/?edition=complete#prologue');
});

test('The V4 cover respects reduced motion with legacy media query listeners and dialog fallback',async t=>{
 const makeQuery=()=>({matches:false,addListener(fn){this.notify=fn}});
 const motion=makeQuery(),phone=makeQuery(),panel={};
 const dust={count:0,set textContent(value){this.count=0},append(){this.count++}};
 const nodes={'.starlight':dust,'#panel':panel};
 const env={
  document:{documentElement:{},querySelector:key=>nodes[key],createElement:()=>({style:{}})},
  matchMedia:q=>q.includes('reduced-motion')?motion:q.includes('aspect-ratio')?phone:{matches:false},
  localStorage:{getItem:()=>null}
 };
 for(const [key,value] of Object.entries(env)){
  const original=Object.getOwnPropertyDescriptor(globalThis,key);
  t.after(()=>original?Object.defineProperty(globalThis,key,original):delete globalThis[key]);
  Object.defineProperty(globalThis,key,{value,configurable:true});
 }
 await import('./dist/v4/cover.mjs?legacy');
 assert.ok(dust.count>0);
 motion.matches=true;motion.notify();
 assert.equal(dust.count,0);
 motion.matches=false;panel.onclose();
 assert.ok(dust.count>0);
 const desktop=dust.count;
 phone.matches=true;phone.notify();
 assert.ok(dust.count>0&&dust.count<desktop);
});

test('V4 runs the same compatibility helpers as the packaged game before the players start',()=>{
 const helpers=read('v4/compat.js');
 assert.equal(helpers,readFileSync(new URL('./tools/battle-compat.js',import.meta.url),'utf8'));
 for(const {file,html} of [...illuminatedPages(),{file:'v4/index.html',html:read('v4/index.html')}]){
  const start=html.indexOf('<script src="/v4/compat.js"></script>');
  assert.ok(start>=0&&start<html.indexOf('</head>'),file);
 }
 assert.equal(runInNewContext(
  'Object.hasOwn=Array.prototype.at=globalThis.structuredClone=undefined;'+helpers+
  'Object.hasOwn({turn:1},"turn") && structuredClone([4,5]).at(-1)===5'
 ),true);
});
