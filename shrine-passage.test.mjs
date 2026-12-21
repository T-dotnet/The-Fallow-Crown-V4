import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Script} from 'node:vm';

const read=file=>readFileSync(new URL('./dist/'+file,import.meta.url),'utf8');
const code=read('shrine/passage.js');
const passage=new Script(code,{filename:'passage.js'});
const pages=[
 'index.html','crown.html','varda/index.html','lantern/index.html','glassfen-3d.html','v2/index.html',
 'v2/acts/battle.html','v2/glassfen/index.html','v2/acts/index.html','v2/map/index.html','v2/jobs/index.html',
 'v2/menu/index.html','v2/town/index.html','v2/diary/index.html','v2/scene/index.html','v2/show/index.html'
];

// Run the real classic script in isolation, using the markers in each
// shipped shell. Deliver observer batches explicitly, without wall time.
function shell(file,search='',hostname='game.test'){
 const source=read(file).replace(/<(noscript|template)\b[^>]*>[\s\S]*?<\/\1>/g,'');
 const find=regex=>source.match(regex)?.[0]||'';
 const script=find(/<script [^>]+data-passage[^>]*>/);
 const kind=script.match(/data-passage="(.*?)"/)[1],version=script.match(/data-version="(.*?)"/)?.[1];
 const byID=id=>find(new RegExp('<[^<>]+ id="'+id+'"[^>]*>'));
 const nodes={},handlers={},window={},navigator={onLine:true};
 let status,style,tick,delay,changes,filter,attempts=0;
 function el(opening=''){
  const attributes=new Map();
  for(const [,key,value] of opening.matchAll(/\s([\w-]+)(?:="([^"]*)")?/g))attributes.set(key,value||'');
  return {
   dataset:{},style:{},textContent:'',classList:{contains:s=>attributes.get('class')?.split(' ').includes(s)},
   getAttribute:key=>attributes.get(key),hasAttribute:key=>attributes.has(key),
   setAttribute:(key,value)=>attributes.set(key,value),removeAttribute:key=>attributes.delete(key),
   hidden:attributes.has('hidden'),tagName:opening.match(/^<(\w+)/)?.[1]?.toUpperCase(),
   before(child){nodes[child.id]=child},remove(){if(this===status)status=null;if(this===style)style=null}
  };
 }
 const body=el(find(/<body[^>]*>/)),main=el(find(/<main[^>]*>/));
 for(const name of ['folio','title','rescue','retry','load','veil'])if(byID(name))nodes[name]=el(byID(name));
 const screen={main};
 const controls={strong:el(),button:el(),nav:el('<nav hidden>'),p:el(),a:el()};
 const currentScript={dataset:{passage:kind,version}};
 const document={body,currentScript,head:{append(node){style=node}},
  getElementById(id){return id==='passage'?status:nodes[id]},
  querySelector(q){
   if(q==='#retry:not([hidden])')return nodes.retry&&!nodes.retry.hidden?nodes.retry:null;
   return q.startsWith('#')?nodes[q.slice(1)]:screen[q];
  },
  createElement(tag){
   const out=el('<'+tag+'>');
   if(tag==='aside')out.querySelector=q=>controls[q];
   return out;
  }};
 body.append=node=>{status=node};
 class MutationObserver{
  constructor(fn){this.fn=fn}
  observe(target,options){assert.equal(target,body);changes=this.fn;filter=options.attributeFilter}
  disconnect(){changes=null}
 }
 const context={window,document,navigator,MutationObserver,URLSearchParams,
  location:{search,hostname,reload(){attempts++}},
  setTimeout(fn,ms){tick=fn;delay=ms;return 7},clearTimeout(){tick=null},
  addEventListener(event,fn){handlers[event]=fn},
  removeEventListener(event,fn){if(handlers[event]===fn)delete handlers[event]}
 };
 function ready(){
  if(kind==='title'||kind==='jobs'){
   main.removeAttribute('aria-busy');main.removeAttribute('inert');
  }else if(kind==='chapters'){
   nodes.title.textContent='Glassfen';screen['.enter[href]']=el();
  }else if(kind==='scene')screen['dialog.cinema[open] [data-film="exit"]']=el();
  else if(kind==='chapter'||kind==='battle')(nodes.load||nodes.veil).hidden=true;
  else if(kind==='show')body.dataset.ready='true';
  else nodes.folio.firstElementChild=el();
  changes?.();
 }
 function released(){
  assert.equal(status,null,file+' banner removed');
  assert.equal(style,null,file+' temporary rules removed');
  assert.equal(changes,null,file+' observer disconnected');
  assert.equal(tick,null,file+' timeout cancelled');
  assert.deepEqual(Object.keys(handlers),[],file+' listeners removed');
 }
 return {kind,window,body,main,nodes,controls,navigator,handlers,currentScript,ready,released,
  boot(){passage.runInNewContext(context)},flush(){changes?.()},slow(){assert.equal(delay,10000);tick()},
  get status(){return status},get filter(){return filter},get attempts(){return attempts}};
}

test('All 16 campaign shells put recovery before the game and expose a usable gallery when scripts are off',()=>{
 for(const page of pages){
  const html=read(page);
  assert.match(html,/<head>[\s\S]*?<noscript><link rel="stylesheet" href="\/shrine\/noscript.css"><\/noscript>\s*<\/head>/,page);
  assert.match(html,/<noscript><div id="no-script">[\s\S]+Enable JavaScript[\s\S]+href="\/visit\/"[\s\S]+<\/noscript>/,page);
  assert.equal(html.match(/src="\/shrine\/passage.js"/g)?.length,1,page);
  assert.ok(html.indexOf('data-passage=')<html.indexOf('<script type="module"'),page);
 }
 assert.match(read('visit/index.html'),/<noscript><video controls/);
 for(const css of [read('shrine/noscript.css'),code]){
  for(const edge of ['top','bottom','left','right'])assert.ok(css.includes('safe-area-inset-'+edge));
  assert.match(css,/min-height:44px/);
 }
 assert.match(code,/@media\(prefers-reduced-motion:no-preference\)/);
});

test('Slow loads offer a manual retry and edition-correct return, then yield to the real page in every shell',()=>{
 for(const file of pages){
  const s=shell(file);s.boot();
  const native=['chapter','show','scene','battle'].includes(s.kind);
  assert.equal(s.status.hidden,native,file);
  assert.equal(s.controls.nav.hidden,true);
  s.slow();
  assert.equal(s.status.hidden,false);
  assert.equal(s.controls.nav.hidden,false);
  assert.match(s.controls.p.textContent,/Still loading/);
  const target=s.kind==='crown'?'/crown.html?screen=chapters':file==='glassfen-3d.html'?'/crown.html?screen=title':
   s.kind==='title'?'/v2/acts/':'/v2/menu/';
  assert.equal(s.controls.a.href,target,file);
  assert.equal(s.attempts,0);
  s.controls.button.onclick();
  assert.equal(s.attempts,1);
  s.ready();s.released();
 }
});

test('A broken module reports immediately. Optional assets and cancelled errors leave the loader alone.',()=>{
 for(const file of pages){
  const s=shell(file,'?v=1&screen=map');s.boot();
  for(const tagName of ['IMG','LINK','AUDIO'])s.handlers.error({target:{tagName}});
  s.handlers.error({target:s.window,defaultPrevented:true});
  assert.equal(s.controls.nav.hidden,true,file);
  s.handlers.error({target:{tagName:'SCRIPT'}});
  assert.equal(s.controls.nav.hidden,false);
  assert.match(s.controls.p.textContent,/could not open/);
  if(['chapter','crown'].includes(s.kind))assert.equal(s.controls.a.href,'/crown.html?screen=title');
  s.ready();s.released();
 }
 const s=shell('v2/diary/index.html');
 s.boot();s.navigator.onLine=false;
 s.handlers.unhandledrejection({target:s.window});
 assert.match(s.controls.p.textContent,/offline/);
 s.ready();s.released();
});

test('Local V4 loading and recovery still work without an internet connection',()=>{
 for(const host of ['127.0.0.1','localhost','[::1]']){
  const s=shell('v4/index.html','',host);
  s.navigator.onLine=false;
  s.boot();s.slow();
  assert.match(s.controls.p.textContent,/Still loading/);
  s.handlers.error({target:{tagName:'SCRIPT'}});
  assert.match(s.controls.p.textContent,/could not open/);
  s.controls.button.onclick();
  assert.equal(s.attempts,1);
  s.ready();s.released();
 }
});

test('Recovery stays out of an already ready page, including in the gap before its observer callback',()=>{
 for(const file of pages){
  const s=shell(file);s.ready();s.boot();s.released();
  const b=shell(file);b.boot();b.body.dataset.ready='true';
  b.handlers.error({target:b.window});b.released();
 }
 const m=shell('v2/menu/index.html');
 m.boot();m.main.removeAttribute('aria-busy');m.flush();
 assert.ok(m.status);assert.ok(m.filter.includes('inert'));
 m.main.removeAttribute('inert');m.flush();m.released();
 const c=shell('v2/acts/index.html');
 c.boot();c.nodes.title.textContent='Glassfen';c.flush();
 assert.ok(c.status);assert.ok(c.filter.includes('href'));
 c.ready();c.released();
 const v=shell('crown.html','?screen=map');
 v.boot();v.body.setAttribute('class','loading');v.ready();assert.ok(v.status);
 v.body.removeAttribute('class');v.flush();v.released();
});

test('Native battle, chapter and stage recovery already own the screen. V1 keeps its existing escape link.',()=>{
 for(const file of ['varda/index.html','lantern/index.html','glassfen-3d.html','v2/index.html','v2/acts/battle.html','v2/glassfen/index.html','v2/show/index.html']){
  const s=shell(file);s.boot();s.slow();
  const native=s.nodes.rescue||s.nodes.retry,href=native.getAttribute('href');
  native.hidden=false;s.flush();s.released();
  assert.equal(native.getAttribute('href'),href);
  if(file==='glassfen-3d.html'){
   s.nodes['passage-retry'].onclick();
   assert.equal(s.attempts,1);
  }else assert.equal(s.nodes['passage-retry'],undefined);
 }
});
