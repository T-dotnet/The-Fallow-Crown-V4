import test from 'node:test';
import assert from 'node:assert/strict';
import {candidates,trade,freshPurse,supplies} from './dist/shrine/provisions.mjs';
import {bulk,provisions} from './dist/shrine/exchange.mjs';
import {company,hiring,exchangeCompanion,swapPlaces,navigateCompany,openBag} from './dist/shrine/village-party.mjs';
import {freshBook,createVault} from './dist/shrine/vault.mjs';
import {start as river} from './dist/shrine/rules.mjs';
import {winterRules} from './dist/shrine/winter-rules.mjs';
import {freshCompany,readProfile,saveProfile} from './dist/v2/acts/profile.mjs';
import {supplyText} from './dist/v2/acts/kit.mjs';
import {start as crossing} from './dist/v2/glassfen/rules.mjs';
import {campaignBoard} from './dist/v2/acts/boards.mjs';
import {roadRules} from './dist/v2/acts/roads.mjs';

const ids=list=>list.map(c=>c.id);
const byId=id=>candidates.find(c=>c.id===id);
const ready=()=>({...freshCompany(),roster:ids(candidates)});
const dialog=()=>({
 getAttribute(){},setAttribute(){},removeAttribute(){},
 showModal(){this.open=true},
 close(value=''){this.open=false;this.returnValue=value;this.onclose?.()}
});

test('The southern tavern keeps northern hires visible and previews costs before a commitment',()=>{
 const p=freshPurse();
 assert.deepEqual(ids(company(p,false)),['archer','guard','healer','mage']);
 assert.deepEqual(ids(company(p,true)).slice(0,2),['smith','scout']);
 const scout=byId('scout');
 assert.match(hiring(p,scout).hint,/Joins the party · 54 silver/);
 assert.equal(hiring({...p,silver:45},scout).short,true);
 assert.match(hiring({...p,silver:45},scout).hint,/Need 1 more silver/);
 const hired=trade(p,'hire','scout');
 assert.equal(hiring(hired,scout).action,'bench');
 const reserve=trade(hired,'bench','scout');
 assert.deepEqual(ids(company(reserve,false)),['archer','guard','healer','mage','scout']);
 assert.equal(hiring(reserve,scout).action,'deploy');
 assert.equal(swapPlaces(reserve),reserve);
 const full=freshCompany();
 assert.match(hiring(full,scout).hint,/reserve · 54 silver/);
 assert.equal(hiring(trade(full,'hire','scout'),scout).action,'swap');
 assert.deepEqual(p,freshPurse());
});

test('All 30 deployed pairs can reverse or replace either slot without moving the other companion',()=>{
 const p=ready(),seats=ids(candidates);
 const winter=winterRules('scales'),mill=roadRules(campaignBoard('scales'));
 const start=[
  profile=>river(profile).allies.map(a=>[a.id,a.at]),
  profile=>winter.start(profile).allies.map(a=>[a.id,a.at]),
  profile=>crossing(profile).units.filter(u=>u.recruit).map(u=>[u.recruit,u.at]),
  profile=>mill.start(profile).units.filter(u=>u.recruit).map(u=>[u.recruit,u.at])
 ];
 for(const a of seats)for(const b of seats){
  if(a===b)continue;
  const before=Object.freeze({...p,party:Object.freeze([a,b])});
  const flipped=swapPlaces(before);
  assert.deepEqual(flipped,{...before,party:[b,a]});
  assert.deepEqual(swapPlaces(flipped),before);
  for(const board of start){
   const [[,left],[,right]]=board(before);
   assert.notEqual(left,right);
   assert.deepEqual(board(flipped),[[b,left],[a,right]]);
   const c=seats.find(id=>id!==a&&id!==b);
   assert.deepEqual(board(exchangeCompanion(before,c,a)),[[c,left],[b,right]]);
   assert.deepEqual(board(exchangeCompanion(before,c,b)),[[a,left],[c,right]]);
  }
  for(const id of seats.filter(id=>id!==a&&id!==b)){
   assert.deepEqual(exchangeCompanion(before,id,a),{...before,party:[id,b]});
   assert.deepEqual(exchangeCompanion(before,id,b),{...before,party:[a,id]});
  }
  for(const [incoming,outgoing] of [[a,b],[a,a],['invalid',a],[b,'invalid']])
   assert.equal(exchangeCompanion(before,incoming,outgoing),before);
 }
});

test('Portrait navigation follows the number of columns and leaves browser shortcuts alone',()=>{
 const parentElement={children:[]};
 const cards=company(freshPurse(),true).map(({id},index)=>({
  dataset:{val:id},offsetTop:index<3?10:98,parentElement,closest(){return this}
 }));
 parentElement.children=cards;
 const moves=[],root={querySelector:()=>({focus:()=>moves.push('focus')})};
 const go=(key,i,modifiers)=>navigateCompany({target:cards[i],key,preventDefault(){},...modifiers},root,id=>moves.push(id));
 go('ArrowDown',0);go('ArrowUp',4);go('End',1);go('Home',4);
 go('ArrowRight',5);go('ArrowLeft',0);go('ArrowLeft',4,{altKey:true});go('Tab',1);
 assert.deepEqual(moves,['guard','focus','scout','focus','mage','focus','smith','focus']);
});

test('Bag prices lead to a single review, preserve edition effects and cannot sell an empty stack',()=>{
 for(const describe of [undefined,supplyText]){
  const p=freshPurse(),modal=dialog(),orders=[];
  const review=(op,id)=>orders.push([op,id]);
  const open=()=>openBag(modal,provisions(p,supplies,describe),'Flour Exchange',review);
  open();
  assert.match(modal.innerHTML,describe?/2 Focus/:/Lightning and 1 Frost charge/);
  assert.match(modal.innerHTML,/value="buy-salt".+?Buy 14/);
  modal.close();assert.deepEqual(orders,[]);
  open();modal.close('buy-salt');modal.close('buy-salt');
  open();modal.close('sell-salt');
  assert.deepEqual(orders,[['buy','salt'],['sell','salt']]);
  assert.deepEqual(p,freshPurse());
  const bought=bulk(p,...orders[0],2),sold=bulk(bought.next,...orders[1],3);
  assert.equal(sold.next.silver,93);assert.equal(sold.next.bag.salt,0);
  openBag(modal,provisions(sold.next,supplies,describe),'Flour Exchange',review);
  assert.match(modal.innerHTML,/value="sell-salt"[^>]+disabled/);
  modal.close('sell-salt');assert.equal(orders.length,2);
 }
});

// Run the actual village menu handlers in painted mode. The captured markup
// and native dialog return values are enough to exercise both save paths.
async function village(t,edition){
 const v1=edition===1,data=new Map(),writes=[];
 const storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>{writes.push(k);data.set(k,v)}};
 const vault=createVault(storage),initial={...freshCompany(),silver:120};
 if(v1)vault.put({...freshBook(),profile:initial});
 else saveProfile(initial,undefined,storage);
 writes.length=0;
 const read=()=>v1?vault.get().profile:readProfile(storage);
 const change=p=>v1?vault.put({...vault.get(),profile:p}):saveProfile(p,read(),storage);
 const location=new URL('https://game.test/'+(v1?'crown.html?chapter=':'v2/town/?battle=')+'scales&capture&view=paint&screen=tavern');
 const listeners={};
 const el=()=>({dataset:{},style:{setProperty(){}},classList:{add(){},remove(){},toggle(){}},contains(){return false},
  setAttribute(){},addEventListener(){},querySelector(){},after(){},append(node){node.parentElement=this}});
 const root=el(),modal=dialog(),body=el();
 root.addEventListener=(name,fn)=>listeners[name]=fn;
 const doc={body,fonts:{ready:Promise.resolve()},createElement:el,
  querySelector:q=>q==='#folio'?root:q==='#question'||q==='#swap'?modal:el()};
 const timer=globalThis.setTimeout;
 const env={document:doc,window:el(),location,localStorage:storage,addEventListener(){},cancelAnimationFrame(){},MutationObserver:class{disconnect(){}},
  matchMedia:()=>({matches:false,addEventListener(){}}),setTimeout:(fn,delay)=>timer(fn,delay).unref()};
 for(const [name,value] of Object.entries(env)){
  const prior=Object.getOwnPropertyDescriptor(globalThis,name);
  t.after(()=>prior?Object.defineProperty(globalThis,name,prior):delete globalThis[name]);
  Object.defineProperty(globalThis,name,{value,configurable:true});
 }
 if(v1)await import('./dist/shrine/ledger.mjs?village-test');
 else await import('./dist/v2/town/town.mjs?village-test');
 const press=(act,val)=>{
  assert.ok(root.innerHTML.includes('data-act="'+act+'"'+(val?' data-val="'+val+'"':'')),act+' '+(val||''));
  listeners.click({target:{closest:()=>({dataset:{act,val}})}});
 };
 return {root,modal,press,read,change,writes};
}

for(const edition of [1,2])test('V'+edition+' tavern saves a choice once, cancels cleanly and protects a newer autosave',async t=>{
 const {root,modal,press,read,change,writes}=await village(t,edition);
 assert.match(root.innerHTML,/class="retainer[^"]*"><svg [^>]*sigil-coin/);
 press('bag');assert.match(modal.innerHTML,edition===1?/Lightning/:/2 Focus/);
 assert.match(modal.innerHTML,/class="currency"><svg [^>]*sigil-coin[^]*?<\/svg>120 /);
 modal.close();assert.equal(writes.length,0);
 press('hire','smith');
 assert.deepEqual(read().party,['archer','mage']);
 assert.equal(read().silver,72);assert.equal(writes.length,1);
 press('swap','smith');
 assert.match(modal.innerHTML,/Slot 1/);assert.match(modal.innerHTML,/Slot 2/);
 modal.close();assert.deepEqual(read().party,['archer','mage']);assert.equal(writes.length,1);
 press('swap','smith');modal.close('archer');
 assert.deepEqual(read().party,['smith','mage']);assert.equal(writes.length,2);
 press('reorder');assert.deepEqual(read().party,['mage','smith']);assert.equal(writes.length,3);
 press('bench','smith');press('deploy','smith');assert.equal(writes.length,5);
 press('candidate','archer');press('swap','archer');
 change(trade(read(),'buy','tonic'));
 modal.close('mage');
 assert.equal(writes.length,6);assert.deepEqual(read().party,['mage','smith']);
 assert.match(root.innerHTML,/Open bag · 62 silver/);
 press('swap','archer');modal.close('mage');
 assert.deepEqual(read().party,['archer','smith']);assert.equal(writes.length,7);
 assert.equal(read().silver,62);assert.equal(read().bag.tonic,2);
 assert.equal(new Set(writes).size,1);
});
