import test from 'node:test';
import assert from 'node:assert/strict';
import {prefix,travel} from './dist/v2/acts/profile.mjs';
import {mapRoad} from './dist/v2/map/road.mjs';

function install(t,key,value){
 const old=Object.getOwnPropertyDescriptor(globalThis,key);
 t.after(()=>old?Object.defineProperty(globalThis,key,old):delete globalThis[key]);
 Object.defineProperty(globalThis,key,{value,configurable:true});
}
function journey(t){
 const data=new Map([[prefix+'orders.glassfen','[["guard",null]]'],[prefix+'last','glassfen']]);
 const storage={getItem:k=>data.get(k)??null,setItem(){assert.fail('Browsing the village changed a save')}};
 const url=new URL('https://game.test/v2/map/');
 install(t,'location',url);install(t,'localStorage',storage);
 function visit(href){
  url.href=new URL(href,url).href;
  assert.equal(url.origin,'https://game.test');
  return travel();
 }
 return {visit,url,data,storage};
}

for(const id of ['ford','scales'])test('V2 '+id+' keeps each shop and the original map parent through Jobs and the Bag',t=>{
 const {visit,url,data,storage}=journey(t);
 for(const origin of ['chapters','battle']){
  const map='/v2/map/?battle='+id+'&back='+origin+(origin==='battle'?'&return=glassfen':'');
  for(const steps of [['town'],['town','market'],['tavern'],['town','tavern'],
   ...(id==='scales'?[['town','notices'],['town','tavern','notices'],['town','tavern','notices','market']]:[])]){
   visit(map);
   let r=travel(id,'map');
   const visited=[];
   for(const step of steps){
    visited.push(r[step]);
    r=visit(r[step]);
   }
   const jobs=r.jobs;
   r=visit(jobs+'&tab=bag');
   assert.equal(r.back,visited.at(-1));
   r=visit(r.market);
   assert.equal(url.searchParams.get('screen'),'market');
   assert.equal(r.jobs,r.back);
   assert.equal(r.back,jobs+'&tab=bag');
   r=visit(r.back);
   for(const expected of visited.reverse()){
    assert.equal(r.back,expected);
    r=visit(r.back);
   }
   assert.equal(r.back,map);
   visit(r.back);
   const road=mapRoad(url.search,storage);
   assert.equal(road.backTo(id),origin==='battle'?'/v2/glassfen/?journey=1':'/v2/acts/#'+id);
  }
 }
 assert.equal(data.size,2);
});

test('A direct battle visit to the other village returns to the same field, with no arbitrary destinations',t=>{
 const {visit,url}=journey(t);
 const town=visit(travel('ford','battle').town);
 const across=visit(town.otherTown);
 assert.equal(across.north,true);
 const contracts=visit(across.notices);
 const jobs=visit(contracts.jobs);
 assert.equal(jobs.backRoom,'contracts');
 assert.equal(visit(visit(jobs.back).back).back,'/v2/acts/battle.html?battle=ford');
 const bag=visit('/v2/jobs/?battle=ford&back=battle&tab=bag');
 const market=visit(bag.market);
 assert.equal(market.back,'/v2/jobs/?battle=ford&back=battle&tab=bag');
 assert.equal(visit(market.back).back,bag.battle);
 const bad=visit('/v2/jobs/?battle=ford&back=town&path=town.https%3A%2F%2Fbad.test');
 assert.equal(bad.back,'/v2/town/?battle=ford&back=atlas');
 visit(bad.back);
 assert.equal(url.pathname,'/v2/town/');
});

test('V2 town Back, Escape, history and storage refresh preserve the chapter and active field',async t=>{
 const {visit,url,data}=journey(t);
 visit('/v2/town/?battle=scales&back=map&via=battle&return=glassfen&view=paint');
 const history=[url.href],listeners={};
 const element={addEventListener(){},focus(){},contains(){return false},close(){}};
 const root={...element,addEventListener:(k,fn)=>listeners[k]=fn,querySelector:key=>key==='h1'?element:null};
 const anchor=id=>root.innerHTML.match(new RegExp('<a [^>]*id="'+id+'"[^>]*>'))?.[0];
 const click=dataset=>listeners.click({target:{closest:()=>({dataset})},preventDefault(){}});
 const back={click(){assert.match(anchor('back'),/data-screen="back"/);click({screen:'back'})}};
 const body={style:{setProperty(){}},dataset:{}};
 install(t,'document',{body,querySelector:q=>q==='#folio'?root:q==='#back'?back:element});
 install(t,'addEventListener',(name,fn)=>listeners[name]=fn);
 install(t,'matchMedia',()=>({matches:false,addEventListener(){}}));
 install(t,'MutationObserver',class{disconnect(){}});
 install(t,'history',{pushState(a,b,next){url.href=next;history.push(url.href)}});
 await import('./dist/v2/town/town.mjs?returns');
 click({act:'visit',val:'tavern'});click({screen:'contracts'});
 assert.equal(body.dataset.page,'contracts');
 const jobs=anchor('jobs').match(/href="([^"]+)"/)[1];
 assert.match(jobs,/path=town.tavern.contracts/);
 data.set(prefix+'orders.honey','[["guard",null]]');
 listeners.storage({key:prefix+'orders.honey'});
 assert.match(root.innerHTML,/battle=honey">[^]*?Resume/);
 listeners.keydown({key:'Escape',preventDefault(){}});
 assert.equal(body.dataset.page,'tavern');
 visit(history[2]);listeners.popstate();
 assert.equal(body.dataset.page,'contracts');
 back.click();back.click();
 assert.equal(body.dataset.page,'town');
 assert.match(anchor('back'),/href="\/v2\/map\/\?battle=scales&back=battle&return=glassfen"/);
});
