import test from 'node:test';
import assert from 'node:assert/strict';
import {chapter,createVault,freshBook,hubUrl,playUrl} from './dist/shrine/vault.mjs';
import {roadRules} from './dist/shrine/road-rules.mjs';
import {winterRules} from './dist/shrine/winter-rules.mjs';
import {trade} from './dist/shrine/provisions.mjs';

function initial(id,cleared=[]){
 const book=freshBook();
 book.map=id;
 book.profile=trade(book.profile,'hire','archer');
 book.profile.cleared=cleared;
 const rules=chapter(id).act===2?winterRules(id):roadRules(id);
 book.battles[id]={s:rules.start(book.profile),heads:{mara:.74268}};
 return book;
}

// Run the real commands, markup and vault. Hold the automatic cinema at
// the font barrier so the script's Next and Skip can exercise finish().
async function open(t,book,screen='map',id=book.map){
 const data=new Map(),localStorage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 const vault=createVault(localStorage);
 vault.put(book);
 const location=new URL('https://game.test/crown.html?capture&screen='+screen+'&chapter='+id);
 location.assign=location.replace=url=>location.next=url;
 const visit=(_,title,url)=>location.href=url;
 const element=()=>({
  dataset:{},style:{setProperty(){}},classList:{toggle(){},remove(){},contains(){return false}},
  querySelector(){},setAttribute(){},addEventListener(){},after(){},append(el){el.parentElement=this},
  async decode(){},getContext(){return {fillRect(){},createRadialGradient:()=>({addColorStop(){}})}}
 });
 const root=element(),body=element();
 const document={body,fonts:{ready:new Promise(()=>{})},addEventListener(){},
  querySelector:q=>q==='#folio'?root:element(),createElement:element};
 const env={document,location,localStorage,history:{pushState:visit,replaceState:visit},window:element(),
  cancelAnimationFrame(){},matchMedia:()=>({matches:false}),Path2D:class{moveTo(){}lineTo(){}}};
 for(const [key,value] of Object.entries(env)){
  const prev=Object.getOwnPropertyDescriptor(globalThis,key);
  t.after(()=>prev?Object.defineProperty(globalThis,key,prev):delete globalThis[key]);
  Object.defineProperty(globalThis,key,{value,configurable:true});
 }
 await import('./dist/shrine/ledger.mjs?first-order='+encodeURIComponent(t.name));
 return {root,body,location,vault,command:env.window.ledger.command};
}

for(const [won,next,cleared] of [
 ['glassfen','ford',['glassfen']],['ford','ferry',['glassfen','ford']]
]){
 test('V1 victory at '+won+' plays the '+next+' opening over a saved deployment',async t=>{
  const book=initial(next,cleared);
  book.where='closing';book.map=won;
  const {root,command,body,vault,location}=await open(t,book,'closing');
  command('skip');
  assert.equal(body.dataset.page,'map');
  assert.equal(body.dataset.chapter,next);
  assert.ok(root.innerHTML.includes('data-act="begin" data-val="'+next+'"'));
  const before=vault.get();
  command('begin',next);
  assert.equal(body.dataset.page,'intro');
  assert.ok(root.innerHTML.includes(chapter(next).opening[0].line));
  if(next==='ford')for(const line of chapter(next).opening)command('next');
  else command('skip');
  assert.equal(location.next,playUrl(next));
  assert.deepEqual(vault.get(),before);
 });
}

for(const [order,tile] of [['move','C4'],['parry'],['move-archer','C4'],['art-archer','C3'],['use-salt'],['end']]){
 test('V1 keeps direct Resume after '+order,async t=>{
  const book=initial('ford',['glassfen']);
  const entry=book.battles.ford;
  entry.s=roadRules('ford').issue(entry.s,order,tile).state;
  const {root,command,location,vault}=await open(t,book);
  assert.match(root.innerHTML,/data-act="battle" data-val="ford"[^>]*>.*?Resume/);
  command('go','chapters');command('chapter-play');
  assert.equal(location.next,playUrl('ford'));
  location.next=null;
  command('chapter-map','1');command('battle','ford');
  assert.equal(location.next,playUrl('ford'));
  assert.deepEqual(vault.get().battles.ford,entry);
 });
}

for(const id of ['ferry','scales']){
 test('A saved '+id+' practice pin keeps its own opening without uncovering the road',async t=>{
  const book=initial(id);
  const {root,body,command,vault,location}=await open(t,book);
  assert.ok(root.innerHTML.includes('data-act="begin" data-val="'+id+'"'));
  assert.doesNotMatch(root.innerHTML,/data-anchor="ford"/);
  command('go','chapters');command('chapter-play');
  assert.equal(location.next,hubUrl('intro',id,'chapters'));
  command('chapter-map',id==='ferry'?'1':'2');command('begin',id);
  assert.equal(body.dataset.page,'intro');
  command('skip');
  assert.equal(location.next,playUrl(id));
  assert.deepEqual(vault.get().profile.cleared,[]);
  assert.deepEqual(vault.get().battles,book.battles);
 });
}

test('The tavern plays an untouched contract opening and keeps any orders issued in another tab',async t=>{
 const book=initial('honey',['bell']);
 const {root,body,command,vault,location}=await open(t,book,'contracts');
 assert.match(root.innerHTML,/data-act="begin" data-val="honey"/);
 command('begin','honey');
 assert.equal(body.dataset.page,'intro');
 const concurrent=vault.get(),entry=concurrent.battles.honey;
 entry.s=winterRules('honey').issue(entry.s,'parry').state;
 vault.put(concurrent);
 command('skip');
 assert.equal(location.next,playUrl('honey'));
 assert.deepEqual(vault.get(),concurrent);
});

test('Title Continue and Load restore a deliberately saved deployment directly',async t=>{
 const book=initial('ford',['glassfen']);book.where='battle';
 const {command,location}=await open(t,book,'title');
 command('resume');
 assert.equal(location.next,playUrl('ford'));
 location.next=null;
 command('go','load');command('load','auto');
 assert.equal(location.next,playUrl('ford'));
});
