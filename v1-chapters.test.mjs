import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {chapters} from './dist/shrine/chronicle.mjs';
import {winterRoute,contracts} from './dist/shrine/winter-story.mjs';
import {createVault,freshBook,playUrl,slots} from './dist/shrine/vault.mjs';
import {start} from './dist/shrine/rules.mjs';
import {winterRules} from './dist/shrine/winter-rules.mjs';
import {story} from './dist/varda/story.mjs';

// Exercise the actual title commands and markup without WebGL or a network.
// Navigation stops at the handoff to the battle, before its own first save.
async function open(t,query='',book){
 const data=new Map(),storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 if(book)for(const slot of slots)createVault(storage).put(structuredClone(book),slot);
 const location=new URL('https://game.test/crown.html?capture&'+query);
 location.assign=url=>location.next=url;
 const visit=(_,title,url)=>location.href=url;
 const element=()=>({dataset:{},style:{setProperty(){}},setAttribute(){},addEventListener(){},querySelector(){},after(){},
  append(el){el.parentElement=this},showModal(){this.open=true},close(){this.open=false}});
 const root=element(),dialog=element(),body={...element(),classList:{toggle(){},remove(){}}};
 const document={body,fonts:{ready:Promise.resolve()},createElement:element,
  querySelector:q=>q==='#folio'?root:q==='#question'?dialog:element()};
 const env={location,document,localStorage:storage,window:element(),cancelAnimationFrame(){},matchMedia:()=>({matches:false}),
  history:{pushState:visit,replaceState:visit}};
 for(const [key,value] of Object.entries(env)){
  const original=Object.getOwnPropertyDescriptor(globalThis,key);
  t.after(()=>original?Object.defineProperty(globalThis,key,original):delete globalThis[key]);
  Object.defineProperty(globalThis,key,{value,configurable:true});
 }
 await import('./dist/shrine/ledger.mjs?test='+encodeURIComponent(t.name));
 return {root,dialog,location,data,body,...env.window.ledger};
}

test('Chapter select keeps the V1 battle list separate from the three map shortcuts',async t=>{
 const {root,body,location,command,data}=await open(t);
 assert.match(root.innerHTML,/data-val="chapters".*Chapter select/);
 command('go','chapters');
 assert.match(root.innerHTML,/aria-label="Campaign maps"/);
 assert.equal([...root.innerHTML.matchAll(/aria-label="Act I{1,3} map"/g)].length,3);
 for(const [index,group]of [chapters,winterRoute,contracts].entries()){
  command('chapter-group',String(index));
  assert.equal(body.dataset.page,'chapters');
  assert.deepEqual([...root.innerHTML.matchAll(/data-act="chapter-pick" data-val="([^"]+)"/g)].map(m=>m[1]),group.map(c=>c.id));
  for(const c of group){
   command('chapter-pick',c.id);
   assert.equal(body.dataset.chapter,c.id);
   assert.equal(location.searchParams.get('chapter'),c.id);
   assert.ok(root.innerHTML.includes(c.brief));
   if(group===winterRoute)assert.ok(root.innerHTML.includes('/shrine/art/atlas-'+c.id+'.webp'));
   assert.ok(root.innerHTML.includes(c.contract?'Read opening':'Watch opening'));
   for(const [,src]of root.innerHTML.matchAll(/<img [^>]*src="([^"]+)"/g)){
    assert.ok(existsSync(new URL('./dist/'+src,import.meta.url)),src);
   }
   command('chapter-play');
   assert.equal(location.next,playUrl(c.id));
  }
 }
 assert.equal(data.size,0,'The selector itself must never create a save or discovery');
 command('back');assert.equal(body.dataset.page,'title');
});

test('The Act III list opens all seven V1 battles and scenes without changing either campaign',async t=>{
 const {root,body,location,command,data}=await open(t,'screen=chapters&chapter=feast');
 assert.equal(body.dataset.chapter,'feast');
 assert.equal(body.dataset.act,'III');
 for(const c of story){
  command('chapter-pick',c.id);
  assert.equal(body.dataset.chapter,c.id);
  assert.ok(root.innerHTML.includes(c.brief));
  assert.ok(root.innerHTML.includes('/shrine/art/atlas-'+c.id+'.webp'));
  for(const [key,screen] of [['chapter-play','battle'],['chapter-scene','opening'],['varda','atlas']]){
   await command(key);
   assert.equal(location.next,'/varda/?v=1&screen='+screen+'&battle='+c.id);
  }
 }
 command('chapter-group','2');
 assert.equal(body.dataset.chapter,contracts[0].id);
 command('chapter-group','3');
 assert.equal(body.dataset.chapter,story[0].id);
 assert.equal(data.size,0);
});

test('A later contract can be read directly without unlocking or advancing the campaign',async t=>{
 const {root,body,dialog,command,data}=await open(t,'screen=chapters&chapter=gorge');
 assert.equal(body.dataset.chapter,'gorge');
 assert.match(root.innerHTML,/The Night Watch/);
 await command('chapter-scene');
 assert.ok(dialog.open);
 assert.ok(dialog.innerHTML.includes(contracts.at(-1).opening[0].line));
 command('chapter-pick','unknown');
 assert.equal(body.dataset.chapter,'gorge');
 assert.equal(data.size,0);
});

test('Unfinished fights resume, completed fights replay and lost fights retry without rewriting any slot',async t=>{
 const book=freshBook();
 book.profile.cleared=['glassfen'];
 book.battles.glassfen={s:{...start(book.profile),result:'win'}};
 book.battles.weir={s:{...winterRules('weir').start(book.profile),turn:5,hp:25}};
 book.battles.gorge={s:{...winterRules('gorge').start(book.profile),result:'loss'}};
 const {command,root,data,location}=await open(t,'screen=chapters',book);
 const saved=new Map(data);
 for(const [group,id,label,details,fresh]of [
  ['0','glassfen','Replay battle','1 / 7 complete',true],
  ['1','weir','Resume','Turn 5 · 25 HP',false],
  ['2','gorge','Retry battle','Defeat',true]
 ]){
  command('chapter-group',group);
  if(id!=='weir')command('chapter-pick',id);
  assert.ok(root.innerHTML.includes(label),label);
  assert.ok(root.innerHTML.includes(details),details);
  command('chapter-play');
  assert.equal(location.next,playUrl(id,{fresh}));
 }
 assert.deepEqual(data,saved);
});
