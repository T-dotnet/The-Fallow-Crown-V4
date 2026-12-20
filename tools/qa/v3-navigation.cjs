// Optional DOM integration test. Install linkedom outside the game and run
// NODE_PATH=/path/to/node_modules node tools/qa/v3-navigation.cjs
// Each simulated visit gets its own document, with a persistent save book.
const assert=require('node:assert/strict');
const {parseHTML}=require('linkedom');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const {readFileSync}=require('node:fs');
const dist=path.resolve(__dirname,'../../dist');
const read=f=>readFileSync(path.join(dist,f),'utf8');
const book=new Map();
const storage={
 getItem:k=>book.get(k)??null,setItem:(k,v)=>book.set(k,String(v)),removeItem:k=>book.delete(k)
};
const base='https://crown.invalid';
const newURL=href=>new URL(href,base);
let destination,index=0;
async function page(href,small){
 const location=newURL(href),{document,window}=parseHTML(read(location.pathname+'index.html'));
 const replace=u=>location.href=new URL(u,location.href);
 const jump=url=>destination=newURL(url);
 Object.assign(location,{assign:jump,replace:jump});
 Object.assign(globalThis,{document,location,localStorage:storage,window,
  history:{replaceState:(_,t,u)=>replace(u),pushState:(_,t,u)=>replace(u)},
  matchMedia:()=>({matches:small,addEventListener(){}}),
  Image:class Image{constructor(){return document.createElement('img')}},
  addEventListener:window.addEventListener.bind(window),
  removeEventListener:window.removeEventListener.bind(window)
 });
 window.scrollTo=()=>{};
 for(const d of document.querySelectorAll('dialog')){
  d.showModal=()=>{d.open=true};
  d.close=value=>{d.open=false;d.returnValue=value??'';d.onclose?.()};
 }
 const $=q=>document.querySelector(q);
 if($('audio')){
  const music=$('audio');music.paused=true;
  music.play=async()=>{music.paused=false;music.onplay?.()};
  music.pause=()=>{music.paused=true;music.onpause?.()};
 }
 const entry=$('script[type=module][src]');
 assert.ok(entry,href);
 const src=newURL(entry.getAttribute('src'));
 const module=pathToFileURL(path.join(dist,src.pathname));
 module.searchParams.set('visit',++index);
 await import(module.href);
 return $;
}
async function checkGallery(){
 const {contents}=await import('../../dist/shrine/diary-render.mjs');
 const {mountTreasury}=await import('../../dist/lantern/reliquary.mjs');
 const {returnLink,catalogue}=await import('../../dist/v3/summons/catalogue.mjs');
 const panel=document.createElement('main');
 document.body.append(panel);
 for(const complete of [false,true]){
  panel.innerHTML=contents([],false,complete);
  const uri=newURL(panel.querySelector('.di-summons').href);
  assert.equal(uri.pathname,'/v3/summons/');
  assert.equal(returnLink(uri.search).href,'/v3/diary/'+(complete?'?edition=complete':''));
 }
 const initial='/v3/lantern/?v=3&screen=relics&battle=rampart&panel=inn';
 const context={profile:{cleared:[]},id:'rampart',edition:2,save:assert.fail,go:assert.fail};
 location.href=base+initial;
 mountTreasury(panel,context);
 panel.querySelector('[data-rq=summons]').click();
 assert.equal(location.href,base+initial+'#summons');
 const calls=()=>[...panel.querySelectorAll('a.rq-watch')];
 const orders=new Set(catalogue.map(x=>x.order));
 const previews=calls().map(a=>newURL(a.href));
 // Tovin's Oath is a companion art. Every other entry, including locked
 // Heroic rewards, must have a distinct route from the Reliquary.
 assert.equal(previews.length,catalogue.length-1);
 for(const link of previews){
  assert.equal(link.pathname,'/v3/summons/');
  assert.ok(orders.delete(link.hash.slice(1)),link.href);
  assert.equal(returnLink(link.search).href,'/v3/lantern/?v=3&screen=relics&battle=rampart&panel=summons');
 }
 assert.deepEqual([...orders],['oath']);
 location.href=base+returnLink(previews[0].search).href;
 mountTreasury(panel,context);
 assert.equal(calls().length,previews.length);
 panel.querySelector('[data-rq=relics]').click();
 assert.ok(!location.searchParams.has('panel'));
 assert.equal(calls().length,0);
 document.documentElement.dataset.campaign='false';
 for(const edition of [1,2]){
  assert.ok(!contents([],false,true).includes('di-summons'));
  mountTreasury(panel,{...context,edition});
  panel.querySelector('[data-rq=summons]').click();
  assert.equal(calls().length,0);
 }
 panel.remove();
}
async function run(small){
 book.clear();destination=null;
 let $=await page('/v3/',small);
 assert.ok($('#start').hidden&&$('#save').disabled);
 assert.ok(!$('.cover-foot a[href="/v2/"]'));
 assert.equal($('.summons-link').href,'/v3/summons/');
 $('#settings').click();
 assert.ok($('#panel').open);
 for(const label of ['Action','Diorama','Sharp','Action']){
  assert.equal($('#optic b').textContent,label);$('#optic').click();
 }
 assert.equal(book.get('fallow.v3.lens'),'diorama');
 $('#tips').click();
 assert.match($('.leaves').textContent,/Diorama/);
 $('#close').click();
 $('#new').click();
 assert.equal(destination.href,base+'/v3/prologue/?v=3');
 $=await page('/v3/menu/',small);
 assert.equal($('#start').href,'/v3/prologue/?v=3');
 $('#save').click();
 assert.ok($('#panel').open);
 const slots=()=>document.querySelectorAll('button.slot');
 assert.equal(slots().length,5);
 slots()[1].click();assert.ok(book.has('fallow.v2.slot.1'));
 $('#close').click();
 $('#load').click();slots()[1].click();assert.ok($('#question').open);
 $('#question').close('yes');
 assert.equal(destination.href,base+'/v3/prologue/?v=3');
 $('#close').click();
 const before=new Map(book);
 $=await page('/v3/acts/#glassfen',small);
 const entries=new Set();
 const next=$('[data-change="1"]');
 const valid=element=>{
  const url=newURL(element.href);
  assert.match(url.pathname,/^\/v3\//,url.href);
  assert.ok(url.pathname!=='/v3/glassfen/',url.href);
  assert.ok(!url.href.includes('undefined'),url.href);
  if(['/v3/varda/','/v3/lantern/'].includes(url.pathname))assert.equal(url.searchParams.get('v'),'3');
  return url;
 };
 for(let i=0;i<6;i++){
  const cards=[...document.querySelectorAll('.entries button')];
  assert.ok(cards.length>0);
  for(const card of cards){
   card.click();
   const id=card.dataset.id;
   entries.add(id);
   assert.equal(location.hash,'#'+id);
   assert.equal(document.querySelectorAll('.entries [aria-pressed=true]').length,1,id);
   for(const a of document.querySelectorAll('[data-act],#village,#jobs,#map,.brand,#late-town,#late-jobs'))if(!a.hidden)valid(a);
   const jump=valid($('.enter'));
   assert.equal(jump.searchParams.get('battle'),id);
   assert.ok(jump.searchParams.get('when')==='in'||['scene','opening'].includes(jump.searchParams.get('screen')),jump.href);
   $('#read').click();
   assert.ok($('dialog').open);
   assert.ok($('dl dd')&&!$('dl').textContent.includes('undefined'),id);
   const replay=valid($('.watch'));
   assert.equal(replay.searchParams.get('battle'),id);
   assert.equal(replay.searchParams.get('back'),'chapters');
   $('#close').click();
   assert.ok(!$('dialog').open);
  }
  next.click();
 }
 assert.equal(entries.size,32);
 await checkGallery();
 assert.deepEqual(book,before,'Chapter browsing and summon previews cannot modify progress');
 console.log(small?'Phone':'Desktop',entries.size,'chapter entries, all maps, village and jobs links, story previews, lens, title and save/load');
}
(async()=>{for(const small of [false,true]) await run(small)})().catch(err=>{console.error(err);process.exitCode=1});
