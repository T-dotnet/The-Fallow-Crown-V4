import test from 'node:test';
import assert from 'node:assert/strict';
import {createVault,freshBook,hubUrl,playUrl,resumeUrl} from './dist/shrine/vault.mjs';
import {earlierActs,freshCompany,prefix} from './dist/v2/acts/profile.mjs';
import {openBook} from './dist/lantern/book.mjs';
import {openCampaign} from './dist/varda/save.mjs';
import {snapshot,describe,replaceCampaign,enterGlassfen} from './dist/v2/menu/records.mjs';
import {sceneRoute} from './dist/v2/scene/route.mjs';

function memory(){
 const data=new Map();
 return {data,getItem:key=>data.get(key)??null,removeItem:key=>data.delete(key),setItem(key,value){
  if(this.deny===key)throw Error('No room');
  data.set(key,String(value));
 }};
}

// Exercise the real title handlers. Pause the 3D player at the font barrier
// so Skip can use the normal completion path without a graphics context.
let run=0;
async function open(t,store,v,query=''){
 const url=v===1?'/crown.html?capture&'+query:'/v'+v+'/menu/';
 const location=new URL(url,'https://game.test');
 location.assign=location.replace=url=>location.next=url;
 const nodes=new Map();
 const element=()=>({dataset:{},style:{setProperty(){}},classList:{toggle(){},remove(){}},querySelector(){},
  removeAttribute(){},setAttribute(){},addEventListener(){},after(){},append(node){node.parentElement=this},
  showModal(){this.open=true},close(){this.open=false}});
 const get=key=>{if(!nodes.has(key))nodes.set(key,element());return nodes.get(key)};
 const document={body:element(),fonts:{ready:new Promise(()=>{})},querySelector:get,querySelectorAll:()=>[],createElement:element};
 if(v===4)document.documentElement={dataset:{edition:'v3',campaign:'true',illumination:'v4'}};
 const env={document,location,localStorage:store,window:element(),addEventListener(){},matchMedia:()=>({matches:false}),
  cancelAnimationFrame(){},setTimeout(){},clearTimeout(){}};
 for(const [key,value] of Object.entries(env)){
  const before=Object.getOwnPropertyDescriptor(globalThis,key);
  t.after(()=>before?Object.defineProperty(globalThis,key,before):delete globalThis[key]);
  Object.defineProperty(globalThis,key,{value,configurable:true});
 }
 await import((v===1?'./dist/shrine/ledger.mjs':'./dist/v2/menu/menu.mjs')+'?prologue='+ ++run);
 const modal=get('#question');
 const click=v===1?env.window.ledger.command:id=>get('#'+id).onclick();
 const reply=value=>{assert.ok(modal.open);modal.close();modal.returnValue=value;modal.onclose()};
 return {click,reply,location,get,modal};
}
const opening='/v2/scene/?battle=glassfen&when=in';
const campaign={victories:['glassfen'],profile:freshCompany(['glassfen']),last:'ford','orders.ford':[['end',null]]};
for(const v of [1,2]){
 const path='/prologue/?v='+v;
 const auto=v===1?'fallow-crown:ledger:v3:auto':prefix+'opening';
 const url=store=>v===1?resumeUrl(createVault(store).get()):describe(snapshot(store)).href;
 test('V'+v+' New game enters the prologue, and Continue returns to it after interruption',async t=>{
  const store=memory(),title=await open(t,store,v);
  title.click('new');
  assert.equal(title.location.next,path);
  assert.equal(url(store),path);
  const back=await open(t,store,v);
  if(v===1){
   assert.match(back.get('#folio').innerHTML,/Continue<small>Prologue/);
   back.click('resume');
   assert.equal(back.location.next,path);
  }else{
   assert.equal(back.get('#start small').textContent,'Prologue');
   assert.equal(back.get('#start').href,path);
  }
 });
 test('V'+v+' still lets a first-time player start without writable storage',async t=>{
  const store=memory();
  store.deny=auto;
  const title=await open(t,store,v);
  title.click('new');
  assert.equal(title.location.next,path);
  assert.equal(store.getItem(auto),null);
  assert.equal(store.getItem(prefix+'profile'),null);
 });
 test('V'+v+' only replaces a confirmed autosave, and preserves slots and diary',async t=>{
  const store=memory(),vault=createVault(store);
  const prior={...freshBook(),map:'ford',where:'town'};
  prior.profile.cleared=['glassfen'];
  vault.put(prior);vault.put(prior,'1');
  replaceCampaign(campaign,store);
  store.setItem(prefix+'slot.1',JSON.stringify(campaign));
  store.setItem(prefix+'seen','["ford"]');
  const title=await open(t,store,v),data=new Map(store.data);
  title.click('new');title.reply('no');
  assert.deepEqual(store.data,data);
  store.deny=auto;
  title.click('new');title.reply('yes');
  assert.equal(title.location.next,undefined);
  assert.deepEqual(store.data,data);
  store.deny=null;
  title.click('new');title.reply('yes');
  assert.equal(title.location.next,path);
  assert.equal(url(store),path);
  for(const key of ['fallow-crown:ledger:v3:1',prefix+'slot.1',prefix+'seen',v===1?prefix+'orders.ford':'fallow-crown:ledger:v3:auto'])
   assert.equal(store.getItem(key),data.get(key));
 });
 test('V'+v+' detects another tab changing a save during confirmation',async t=>{
  const store=memory(),vault=createVault(store);
  vault.put(freshBook());replaceCampaign(campaign,store);
  const title=await open(t,store,v);
  title.click('new');
  if(v===1)vault.put({...freshBook(),where:'town'});
  else replaceCampaign(campaign,store);
  const other=new Map(store.data);
  title.reply('yes');
  assert.equal(title.location.next,undefined);
  assert.deepEqual(store.data,other);
 });
}
test('V4 hides Load on first visit and keeps manual slots and V1 imports reachable without Continue',async t=>{
 const store=memory();
 const check=async hidden=>{
  const before=new Map(store.data),title=await open(t,store,4);
  assert.equal(title.get('#load').hidden,hidden);
  assert.equal(title.get('#start').hidden,true);
  assert.equal(title.get('#save').disabled,true);
  assert.deepEqual(store.data,before);
 };
 await check(true);
 // A previous visit has already added the prologue to the shared diary.
 store.setItem(prefix+'diary','{"prologue":true}');
 store.setItem(prefix+'slot.4',JSON.stringify(campaign));
 await check(false);
 store.removeItem(prefix+'slot.4');
 assert.ok(openCampaign('?v=2',store).copy('1','feast'));
 await check(false);
 store.removeItem('fallow.varda.2.1');
 await check(true);
 assert.ok(createVault(store).put(freshBook(),'3'));
 await check(false);
});
test('V4 Continue and Save recover the latest later act when a Glassfen visit left no autosave',async t=>{
 let now=100;
 t.mock.method(Date,'now',()=>++now);
 const store=memory(),city=openCampaign('?v=2',store);
 assert.ok(city.save(city.profile));
 const check=async (route,save)=>{
  // Earlier game versions marked even a first visit with no orders.
  earlierActs(store);
  const before=new Map(store.data),title=await open(t,store,4);
  assert.equal(title.get('#start').hidden,false);
  assert.equal(title.get('#start').href,route);
  assert.equal(title.get('#load').hidden,false);
  assert.match(title.get('#start small').textContent,/^Act (III|IV) · /);
  assert.equal(title.get('#save').disabled,false);
  title.click('save');
  assert.equal(title.location.next,save);
  assert.deepEqual(store.data,before);
 };
 await check('/v4/varda/?v=3','/v4/varda/?v=3&screen=save&back=title');
 const book=openBook(2,{memory:store});
 assert.ok(book.visit('prelude','quarry'));
 await check('/v4/lantern/?v=3&screen=prelude&battle=quarry','/v4/lantern/?v=3&screen=save&battle=quarry&back=title');
 const title=await open(t,store,4);
 title.click('new');
 assert.equal((await open(t,store,4)).get('#start').href,'/v4/prologue/?v=3');
});
test('V1 distinguishes prologue, chapter preview, regular Glassfen opening and battle',async t=>{
 const store=memory(),vault=createVault(store);
 (await open(t,store,1)).click('new');
 vault.put(vault.get(),'1');
 const query='screen=intro&chapter=glassfen';
 await open(t,store,1,query+'&back=chapters');
 assert.equal(vault.get().where,'prologue');
 const intro=await open(t,store,1,query);
 assert.equal(resumeUrl(vault.get()),hubUrl('intro','glassfen'));
 intro.click('skip');
 assert.equal(intro.location.next,playUrl('glassfen',{fresh:true}));
 assert.notEqual(vault.get().where,'prologue');
 assert.equal(resumeUrl(vault.load('1')),'/prologue/?v=1');
 assert.equal(resumeUrl(freshBook()),hubUrl('map','glassfen'));
});
test('V2 interrupted opening belongs to the current campaign, including restored slots',async t=>{
 const store=memory();
 (await open(t,store,2)).click('new');
 const first=snapshot(store);
 const leave=enterGlassfen(store);
 assert.equal(describe(snapshot(store)).href,opening);
 assert.equal(sceneRoute(opening.slice(opening.indexOf('?'))).destination,'/v2/glassfen/?journey=1');
 const slot=snapshot(store);
 replaceCampaign(slot,store);
 assert.equal(leave(),false);
 assert.equal(describe(snapshot(store)).href,opening,'stale player must not clear a restored slot');
 enterGlassfen(store)();
 assert.equal(describe(snapshot(store)).href,'/v2/map/?battle=glassfen');
 assert.equal(enterGlassfen(store),undefined);
 replaceCampaign(first,store);
 assert.equal(describe(snapshot(store)).href,'/prologue/?v=2');
 replaceCampaign({...campaign,opening:'prologue'},store);
 assert.equal(describe(snapshot(store)).href,'/v2/acts/battle.html?battle=ford');
 assert.equal(store.getItem(prefix+'opening'),null);
 replaceCampaign({profile:freshCompany(),victories:[]},store);
 assert.equal(describe(snapshot(store)).href,'/v2/map/?battle=glassfen');
});
test('V1 cannot overwrite a loaded slot by finishing Glassfen in another tab',async t=>{
 const store=memory(),vault=createVault(store);
 (await open(t,store,1)).click('new');
 const title=await open(t,store,1);
 const intro=await open(t,store,1,'screen=intro&chapter=glassfen');
 const saved={...freshBook(),map:'ford',where:'town'};
 saved.profile.cleared=['glassfen'];
 vault.put(saved,'1');
 const other=vault.load('1');
 intro.click('skip');
 assert.equal(intro.location.next,hubUrl('title'));
 Object.defineProperty(globalThis,'location',{value:title.location,configurable:true});
 title.click('resume');
 assert.equal(title.location.next,hubUrl('town','ford'));
 assert.deepEqual(vault.get(),other);
});
