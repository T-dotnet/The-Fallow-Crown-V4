import test from 'node:test';
import assert from 'node:assert/strict';
import {bulk,catalogue,provisions,quote} from './dist/shrine/exchange.mjs';
import {freshPurse,supplies,trade} from './dist/shrine/provisions.mjs';
import {supplyText} from './dist/v2/acts/kit.mjs';
import {exchange} from './dist/varda/gear.mjs';
import {offers,buy,sell} from './dist/lantern/economy.mjs';

const ids=rows=>rows.map(r=>r.item.id);
const lock=p=>Object.freeze({...p,bag:Object.freeze({...p.bag})});
const limit=Number.MAX_SAFE_INTEGER;

test('The two campaign editions keep their actual supply effects and unlimited stack sizes',()=>{
 const p=lock(freshPurse());
 const original=provisions(p),focus=provisions(p,supplies,supplyText);
 assert.deepEqual(ids(catalogue(original)),['tonic','salt','balm']);
 assert.match(original.items[1].description,/Lightning/);
 assert.match(focus.items[1].description,/2 Focus/);
 assert.equal(quote(original.items[1],p.silver).max,7);
 assert.equal(quote(original.items[0],p.silver,'sell').max,1);
 assert.deepEqual(p,freshPurse());
});

for(const [city,step] of [['the road',trade],['Varda',exchange]]){
 test('Buying and selling full lots match individual trades on '+city,()=>{
  const p=lock({...freshPurse(),...(step===exchange?{roster:['torch','marshal'],party:['torch']}:{}),job:'warden'});
  for(const item of supplies){
   let next=p;
   for(const mode of ['buy','sell']){
    const goods=provisions(next).items.find(i=>i.id===item.id);
    const q=quote(goods,next.silver,mode),n=q.max;
    const lot=quote(goods,next.silver,mode,n);
    let calls=0;
    const order=bulk(next,mode,item.id,n,(...args)=>{calls++;return step(...args)});
    assert.equal(calls,1);
    assert.equal(order.ok,true);
    assert.equal(order.next.silver,lot.after);
    assert.equal(order.next.bag[item.id],lot.carried);
    assert.ok(order.message.includes(n+' × '+item.name));
    let expected=next;
    for(let i=0;i<n;i++){
     const single=step(expected,mode,item.id);
     expected=single.next??single;
    }
    assert.deepEqual(order.next,expected);
    assert.notEqual(order.next.bag,next.bag);
    next=lock(order.next);
   }
   assert.equal(next.bag[item.id],0);
   assert.equal(p.bag[item.id],1);
  }
  assert.equal(p.silver,100);
 });
}

test('Incomplete, invalid and refused orders retain the entire original profile',()=>{
 const p=lock(freshPurse());
 for(const [mode,id,quantity] of [
  ['buy','salt',8],['sell','tonic',2],['buy','tonic',0],['sell','balm',-1],
  ['buy','tonic',1.2],['sell','tonic','1'],['buy','tonic',NaN],['buy','tonic',Infinity],
  ['hire','smith',1],['buy','constructor',1],['exchange','balm',1]]){
  const result=bulk(p,mode,id,quantity);
  assert.equal(result.ok,false);
  assert.equal(result.next,p);
  assert.ok(result.reason);
 }
 const rejected=bulk(p,'sell','tonic',1,()=>({next:p,note:'Shop closed.'}));
 assert.equal(rejected.next,p);
 assert.equal(rejected.reason,'Shop closed.');
 const stale=bulk(p,'buy','tonic',3,()=>({...p,silver:91,bag:{...p.bag,tonic:2}}));
 assert.equal(stale.next,p);
 assert.equal(stale.ok,false);
});

test('Large bags take a single quote and never overrun a save integer',()=>{
 const p=lock({...freshPurse(),silver:limit});
 const max=Math.floor(limit/8);
 const batch=bulk(p,'buy','balm',max);
 assert.equal(batch.next.bag.balm,max+1);
 assert.equal(batch.next.silver,7);
 assert.equal(bulk(p,'buy','balm',max+1).next,p);
 assert.equal(bulk(p,'sell','salt',1).next,p);
 const full=lock({...p,bag:{...p.bag,salt:limit-2}});
 assert.equal(bulk(full,'buy','salt',3).next,full);
 assert.equal(bulk(full,'buy','salt',2).next.bag.salt,limit);
});

test('Later goods are bounded by the real local counter, ownership and resale offer',()=>{
 let p={silver:100,goods:{}};
 const stock=offers(p,4);
 assert.deepEqual(catalogue(stock).map(r=>[r.mark,r.q.max]),[['flask',2],['grip',1]]);
 const flask=quote(stock.goods[0],p.silver,'buy',2);
 for(let i=0;i<2;i++)p=buy(p,'flask',4).next;
 assert.equal(p.silver,flask.after);
 assert.equal(p.goods.flask,flask.carried);
 assert.equal(quote(offers(p,4).goods[0],p.silver,'buy').ok,false);
 p=buy(p,'grip',4).next;
 const wharf=offers(p,5);
 const remote=wharf.goods.find(g=>g.id==='grip');
 assert.equal(quote(remote,p.silver,'buy').price,null);
 assert.match(quote(remote,p.silver,'buy').reason,/only buys/);
 assert.deepEqual(ids(catalogue(wharf,{filter:'ready'})),['lens','boots']);
 assert.deepEqual(ids(catalogue(wharf,{mode:'sell',filter:'owned'})),['flask','grip']);
 const selling=quote(remote,p.silver,'sell');
 assert.equal(selling.max,1);
 assert.equal(selling.after,sell(p,'grip').next.silver);
 assert.equal(quote(remote,p.silver,'sell',2).ok,false);
});

test('The illustrated list filters large catalogues and keeps the displayed quote until review',()=>{
 const items=Array.from({length:115},(_,i)=>({
  id:String(i),name:'Bottle '+i,description:i===10?'Storm remedy':'Tonic',price:1+i,
  owned:i%3,mark:'tonic',sale:1,limit:8
 }));
 const snapshot={items,silver:7};
 const ready=catalogue(snapshot,{filter:'ready'});
 assert.equal(ready.length,7);
 assert.equal(catalogue(snapshot,{filter:'owned'}).length,76);
 assert.deepEqual(ids(catalogue(snapshot,{search:'  STORM '})),['10']);
 assert.deepEqual(catalogue(snapshot,{search:'no match'}),[]);
 items[0].price=85;
 assert.equal(ready[0].item.price,1);
 assert.equal(catalogue(snapshot,{filter:'ready'}).length,6);
});

test('Limits, sold-out counts, price and explicit equipment locks all explain a blocked trade',()=>{
 const item={name:'Gilt belt',price:17,sale:5,owned:1,limit:5,stock:2};
 assert.equal(quote(item,70).max,2);
 assert.equal(quote(item,25).max,1);
 assert.equal(quote(item,12).reason,'Need 5 more silver.');
 assert.equal(quote({...item,stock:0},100).reason,'Sold out.');
 assert.equal(quote({...item,owned:0},12,'sell').reason,'None to sell.');
 assert.equal(quote({...item,sellReason:'Unequip it first.'},12,'sell').reason,'Unequip it first.');
 assert.equal(quote({...item,buyReason:'Finish the request first.'},70,'buy').ok,false);
 assert.equal(quote(item,70,'buy',3).after,null);
 assert.equal(quote(item,70,'sell',1).after,75);
});
