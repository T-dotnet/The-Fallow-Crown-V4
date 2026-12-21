// Optional DOM integration test. Install linkedom outside the game and run
// NODE_PATH=/path/to/node_modules node tools/qa/v3-navigation.cjs
// Each simulated visit gets its own document, with a persistent save book.
const assert=require('node:assert/strict');
const {parseHTML}=require('linkedom');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const {readFileSync}=require('node:fs');
const {registerHooks}=require('node:module');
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
 if(location.pathname==='/v3/diary/'){
  window.HTMLElement.prototype.scrollIntoView=()=>{};
  globalThis.HTMLScriptElement={};
  globalThis.ResizeObserver=class{observe(){} disconnect(){}};
  assert.equal(document.querySelector('script[type=importmap]'),null);
 }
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
async function checkDiary(small){
 // Give each page a new notebook as a fresh navigation would.
 const hook=registerHooks({resolve(spec,ctx,next){
  const result=next(spec,ctx),parent=ctx.parentURL||'';
  if(parent.includes('/diary/')&&(result.url.endsWith('/shrine/diary.mjs')||result.url.endsWith('/v2/diary/progress.mjs')))result.url+='?qa='+index;
  return result;
 }});
 try{
  const reader='/v3/diary/?edition=complete';
  let $=await page(reader,small);
  $('[data-d=chronicles]').click();
  function gesture(element){
   function dispatch(type,data){
    const event=new window.Event(type,{bubbles:true,cancelable:true});
    element.dispatchEvent(Object.assign(event,data));
   }
   if(!small)return dispatch('keydown',{key:'ArrowRight'});
   const touch={isPrimary:true,pointerType:'touch',pointerId:1,clientY:100};
   dispatch('pointerdown',{...touch,clientX:200});
   dispatch('pointerup',{...touch,clientX:100});
  }
  for(let i=1;i<=5;i++){
   if(small)gesture($('.di-field'));
   assert.equal(location.hash,'#act-'+i,'A touch on the link should not swipe the page');
   gesture($('.di-chronicles h3'));
   assert.equal(location.hash,'#act-'+(i%5+1));
  }
  for(let i=1;i<=5;i++){
   $('.di-era[data-key="'+(i-1)+'"]').click();
   assert.equal(location.hash,'#act-'+i);
   const link=$('.di-field');
   if(i<3){
    link.click();
    for(let n=100;n--&&$('.diary').dataset.view!=='index';)await new Promise(r=>setImmediate(r));
    assert.equal($('.diary').dataset.view,'index');
    assert.equal($('.di-row').dataset.key,i===1?'prologue':'scales-in');
    assert.equal($('.di-back span').textContent,'Chronicles');
    $('.di-back').click();
    assert.equal($('.diary').dataset.view,'chronicles');
   }else{
    const url=newURL(link.href);
    assert.equal(url.pathname,i===3?'/v3/varda/':'/v3/lantern/');
    assert.equal(url.searchParams.get('screen'),'diary');
    assert.equal(url.searchParams.get('battle'),['feast','quarry','rampart'][i-3]);
    assert.equal(url.searchParams.get('chronicle'),String(i));
    assert.equal(url.searchParams.get('edition'),'complete');
   }
  }
  $=await page(reader+'#act-5',small);
  assert.equal($('.diary').dataset.view,'chronicles');
  assert.equal(newURL($('.di-field').href).searchParams.get('battle'),'rampart');
  $('.di-back').click();
  assert.equal($('.diary').dataset.view,'home');
  assert.equal(location.href,base+reader);
 }finally{hook.deregister()}
}
async function checkMixedSaves(small){
 const late='/v3/lantern/?v=3&screen=';
 const updated=Date.now()+10;
 book.set('fallow.varda.2',JSON.stringify({edition:'2',version:1,profile:{},active:'feast',battles:{},updated}));
 book.set('fallow.lantern.2',JSON.stringify({edition:2,version:1,profile:{cleared:['daybreak']},battles:{},active:'daybreak',
  heroic:{current:true,active:'daybreak',battles:{daybreak:{formation:{},orders:[['guard',null]]}}},updated:updated+1}));
 const $=await page('/v3/',small),before=new Map(book);
 assert.equal($('#start').href,late+'battle&battle=daybreak&arrived=1&heroic=1');
 $('#load').click();
 assert.equal(document.querySelectorAll('.save-section').length,2);
 assert.equal($('.save-section small').textContent,'Latest autosave · Act V · Heroic · The Gilded Hunger');
 assert.equal($('.slot .sup').textContent,'Acts I–II · Autosave');
 $('.save-section').click();
 assert.equal(destination.href,base+late+'load&battle=daybreak&back=title');
 $('#close').click();
 $('#save').click();
 assert.equal(destination.href,base+late+'save&battle=daybreak&back=title');
 assert.deepEqual(book,before,'Browsing the save shelf must leave every campaign intact');
}
async function run(small){
 book.clear();destination=null;
 let $=await page('/v3/',small);
 assert.ok(!$('#folio').hasAttribute('inert')&&!$('#folio').hasAttribute('aria-busy'));
 assert.ok($('#start').hidden&&$('#save').disabled);
 assert.ok(!$('.cover-foot a[href="/v2/"]'));
 assert.equal($('.summons-link').href,'/v3/summons/');
 $('#settings').click();
 assert.ok($('#panel').open);
 const blur=$('#background-blur'),style=$('#optic');
 assert.equal(blur.getAttribute('aria-pressed'),'true');
 assert.equal(blur.querySelector('b').textContent,'On');
 assert.equal(/Reduced motion pauses/.test($('#optic-note').textContent),small);
 for(const label of ['Gentle','Action','Gentle']){
  assert.equal($('#optic b').textContent,label);style.click();
 }
 blur.click();
 assert.equal(blur.getAttribute('aria-pressed'),'false');
 assert.equal(blur.querySelector('b').textContent,'Off');
 assert.ok(style.hidden);
 assert.doesNotMatch($('#optic-note').textContent,/Reduced motion pauses/);
 assert.equal(book.get('fallow.v3.lens'),'sharp');
 assert.equal(book.get('fallow.v3.lens.resume'),'action');
 blur.click();
 assert.equal(book.get('fallow.v3.lens'),'action');
 assert.ok(!style.hidden);
 assert.equal($('#optic b').textContent,'Action');
 blur.click();
 $('#tips').click();
 assert.match($('.leaves').textContent,/action close-ups past 1.6×/);
 $('#close').click();
 assert.ok($('#panel').open&&$('#tips'));
 assert.equal($('#background-blur b').textContent,'Off');
 $('#background-blur').click();
 assert.equal($('#optic b').textContent,'Action');
 $('#tips').click();
 const cancel=new window.Event('cancel',{cancelable:true});
 $('#panel').dispatchEvent(cancel);
 assert.ok(cancel.defaultPrevented&&$('#panel').open&&$('#tips'));
 $('#close').click();
 assert.ok(!$('#panel').open);
 $('#guide').click();
 $('#close').click();
 assert.ok(!$('#panel').open);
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
 const tabs=[...document.querySelectorAll('nav a[data-act]')];
 assert.equal(tabs.length,5);
 for(const [i,id] of ['glassfen','scales','feast','quarry','rampart'].entries()){
  tabs[i].click();
  assert.equal(tabs[i].getAttribute('aria-current'),'true');
  assert.equal(location.hash,'#'+id);
  assert.equal($('.entries [aria-pressed=true]').dataset.id,id);
  assert.equal(newURL($('#map').href).searchParams.get('battle'),id);
  assert.equal(location.pathname,'/v3/acts/');
 }
 tabs[0].click();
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
 if(small){
  tabs[3].click();
  const list=$('.entries'),rows=[...list.children],last=rows.at(-1);
  // Short safe-area viewport and a two-line Heroic marker.
  Object.assign(list,{scrollTop:0,scrollHeight:74*rows.length,clientHeight:116});
  rows.forEach((row,i)=>Object.assign(row,{offsetTop:i*74,offsetHeight:74}));
  last.click();
  assert.ok(last.offsetTop>=list.scrollTop&&last.offsetTop+last.offsetHeight<=list.scrollTop+list.clientHeight);
 }
 await checkGallery();
 await checkDiary(small);
 assert.deepEqual(book,before,'Chapter browsing, summon previews and full diary browsing cannot modify progress');
 await checkMixedSaves(small);
 console.log(small?'Phone':'Desktop',entries.size,'chapter entries, all map, village and jobs links, story previews, lens, title, mixed saves and five-act diary');
}
(async()=>{for(const small of [false,true]) await run(small)})().catch(err=>{console.error(err);process.exitCode=1});
