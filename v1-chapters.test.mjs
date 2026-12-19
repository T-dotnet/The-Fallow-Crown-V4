import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {chapters} from './dist/shrine/chronicle.mjs';
import {winterRoute,contracts} from './dist/shrine/winter-story.mjs';
import {createVault,freshBook,hubUrl,playUrl,slots} from './dist/shrine/vault.mjs';
import {start} from './dist/shrine/rules.mjs';
import {winterRules} from './dist/shrine/winter-rules.mjs';
import {story} from './dist/varda/story.mjs';
import {chapters as lantern} from './dist/lantern/story.mjs';
import {battlePainting} from './dist/lantern/loading.mjs';

// Exercise the actual title commands and markup without WebGL or a network.
// Navigation stops at the handoff to the battle, before its own first save.
async function open(t,query='',book,lanternSave){
 const data=new Map(),storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 if(lanternSave)data.set('fallow.lantern.1',JSON.stringify(lanternSave));
 if(book)for(const slot of slots)createVault(storage).put(structuredClone(book),slot);
 const location=new URL('https://game.test/crown.html?capture&'+query);
 location.assign=location.replace=url=>location.next=url;
 const visit=(_,title,url)=>location.href=url;
 const element=()=>({dataset:{},style:{setProperty(){}},setAttribute(){},addEventListener(){},querySelector(){},after(){},
  append(el){el.parentElement=this},showModal(){this.open=true},close(){this.open=false}});
 const root=element(),dialog=element(),body={...element(),classList:{toggle(){},remove(){}}};
 // Hold the automatic player at the font barrier. The illustrated script
 // and its Skip button exercise the very same navigation as film completion.
 const ready=/screen=(intro|closing|contracts)/.test(query)?new Promise(()=>{}):Promise.resolve();
 const createElement=tag=>tag==='dialog'?{...element(),querySelector:element,showModal:undefined,remove(){},classList:{toggle(){}}}:element();
 const document={body,fonts:{ready},createElement,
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

test('Chapter select keeps the V1 battle list separate from the five map shortcuts',async t=>{
 const {root,body,location,command,data}=await open(t);
 assert.match(root.innerHTML,/data-val="chapters".*Chapter select/);
 command('go','chapters');
 assert.match(root.innerHTML,/aria-label="Campaign maps"/);
 assert.deepEqual([...root.innerHTML.matchAll(/aria-label="Act (\w+) map"/g)].map(m=>m[1]),['I','II','III','IV','V']);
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
   assert.ok(root.innerHTML.includes('Watch opening'));
   for(const [,src]of root.innerHTML.matchAll(/<img [^>]*src="([^"]+)"/g)){
    assert.ok(existsSync(new URL('./dist/'+src,import.meta.url)),src);
   }
   command('chapter-play');
   assert.equal(location.next,hubUrl('intro',c.id,'chapters'));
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
  for(const [key,screen] of [['chapter-play','opening'],['chapter-scene','opening'],['varda','atlas']]){
   await command(key);
   assert.equal(location.next,'/varda/?v=1&screen='+screen+'&battle='+c.id+(key==='chapter-scene'?'&back=chapters':''));
  }
 }
 command('chapter-group','2');
 assert.equal(body.dataset.chapter,contracts[0].id);
 command('chapter-group','3');
 assert.equal(body.dataset.chapter,story[0].id);
 assert.equal(data.size,0);
});

test('V1 chapter links open the selected Act IV and V scenes and maps without changing a campaign',async t=>{
 const {root,body,location,command,data}=await open(t,'screen=chapters&chapter=seedvault');
 assert.equal(body.dataset.chapter,'seedvault');
 for(const c of lantern){
  command('chapter-pick',c.id);
  assert.equal(location.searchParams.get('chapter'),c.id);
  assert.equal(body.dataset.act,c.act===4?'IV':'V');
  assert.ok(root.innerHTML.includes(c.goal));
  const picture=root.innerHTML.match(/<img class="chapter-art"[^>]+>/)[0];
  assert.ok(picture.includes('/lantern/art/'+c.id+'.webp'));
  assert.ok(picture.includes('object-position:'+battlePainting(c.id).portrait));
  assert.doesNotMatch(picture,/scale:|translate:/);
  command('chapter-map',String(c.act));
  assert.equal(location.next,'/lantern/?v=1&screen=map&battle='+c.id+'&back=chapters');
  command('chapter-play');
  assert.equal(location.next,'/lantern/?v=1&screen=scene&battle='+c.id);
  await command('chapter-scene');
  assert.equal(location.next,'/lantern/?v=1&screen=scene&battle='+c.id+'&replay=1&back=chapters');
 }
 assert.equal(data.size,0);
 command('back');assert.equal(body.dataset.page,'title');
});

test('V1 recognises a pending Crown Dam and keeps it intact during a preview',async t=>{
 const record={edition:'1',version:1,profile:{cleared:['quarry']},battles:{daybreak:{orders:[['guard',null]]}}};
 const {root,location,command,data}=await open(t,'screen=chapters&chapter=quarry',undefined,record);
 assert.match(root.innerHTML,/Replay battle/);
 command('chapter-group','5');
 assert.match(root.innerHTML,/Resume/);
 command('chapter-play');
 assert.equal(location.next,'/lantern/?v=1&screen=battle&battle=daybreak');
 await command('chapter-scene');
 assert.equal(location.next,'/lantern/?v=1&screen=scene&battle=daybreak&replay=1&back=chapters');
 assert.equal(data.size,1);
 assert.equal(data.get('fallow.lantern.1'),JSON.stringify(record));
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
 book.battles.orchard={s:{...winterRules('orchard').start(book.profile),result:'win'}};
 book.profile.cleared.push('orchard');
 book.battles.gorge={s:{...winterRules('gorge').start(book.profile),result:'loss'}};
 const {command,root,data,location}=await open(t,'screen=chapters',book);
 const saved=new Map(data);
 for(const [group,id,label,details,fresh]of [
  ['0','glassfen','Replay battle','1 / 7 complete',true],
  ['1','weir','Resume','Turn 5 · 25 HP',false],
  ['1','orchard','Replay battle','Complete',true],
  ['2','gorge','Retry battle','Defeat',true]
 ]){
  command('chapter-group',group);
  if(id!=='weir')command('chapter-pick',id);
  assert.ok(root.innerHTML.includes(label),label);
  assert.ok(root.innerHTML.includes(details),details);
  command('chapter-play');
  assert.equal(location.next,label==='Replay battle'?hubUrl('intro',id,'chapters'):playUrl(id,{fresh}));
 }
 assert.deepEqual(data,saved);
});

for(const c of [...chapters,...winterRoute,...contracts]){
 test('V1 Chapter Select hands '+c.id+' to its own board without advancing the campaign',async t=>{
  const {command,root,data,location,body}=await open(t,'screen=intro&chapter='+c.id+'&back=chapters');
  assert.equal(body.dataset.page,'intro');
  assert.ok(root.innerHTML.includes(c.opening[0].line));
  command('skip');
  assert.equal(location.next,playUrl(c.id));
  assert.equal(data.size,0);
 });
}

test('V1 victory replay requests a fresh board only after the opening',async t=>{
 const book=freshBook();
 book.profile.cleared.push('honey');
 book.battles.honey={s:{...winterRules('honey').start(book.profile),result:'win'}};
 const {command,data,location}=await open(t,'screen=intro&chapter=honey&back=chapters',book);
 const saved=new Map(data);
 for(const line of contracts[0].opening)command('next');
 assert.equal(location.next,playUrl('honey',{fresh:true}));
 assert.deepEqual(data,saved);
});

test('V1 Loafbridge opens the right script for each contract and resumes unfinished work directly',async t=>{
 const book=freshBook();
 book.profile.cleared=['bell','orchard','mill','honey'];
 book.battles.saltroad={s:{...winterRules('saltroad').start(book.profile),turn:4}};
 const {command,body,root,location}=await open(t,'screen=contracts&chapter=honey',book);
 for(const c of contracts){
  const ongoing=c.id==='saltroad',action=ongoing?'battle':'begin';
  assert.ok(root.innerHTML.includes('data-act="'+action+'" data-val="'+c.id+'"'));
  command(action,c.id);
  if(!ongoing){
   assert.equal(body.dataset.page,'intro');
   assert.ok(root.innerHTML.includes(c.opening[0].line));
   command('skip');
  }
  assert.equal(location.next,playUrl(c.id,{fresh:!ongoing}));
  command('go','contracts');
 }
 assert.equal(createVault().get().battles.saltroad.s.turn,4);
});

for(const c of [winterRoute.at(-1),...contracts]){
 test('V1 finishes '+c.id+' in '+(c.contract?'Loafbridge':'Varda'),async t=>{
  const book=freshBook();
  book.profile.cleared=['bell',c.id];
  const {command,root,body,location}=await open(t,'screen=closing&chapter='+c.id+'&back=battle',book);
  assert.equal(body.dataset.page,'closing');
  assert.ok(root.innerHTML.includes(c.closing[0].line));
  command('skip');
  if(c.contract)assert.equal(body.dataset.page,'contracts');
  else assert.equal(location.next,'/varda/?v=1');
 });
}
