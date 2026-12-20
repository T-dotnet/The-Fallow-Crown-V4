import test from 'node:test';
import assert from 'node:assert/strict';
import {battleIds,travel} from './dist/v2/acts/profile.mjs';
import {endingMark} from './dist/v2/acts/progress.mjs';
import {sceneRoute} from './dist/v2/scene/route.mjs';
import {contracts} from './dist/shrine/winter-story.mjs';

// Exercise the actual village actions without opening its WebGL relief.
async function town(t){
 const saved=new Map(),listeners={};
 const location=new URL('https://game.test/v2/town/?battle=ford&back=map&view=paint');
 const body={dataset:{},style:{setProperty(){}}};
 const root={addEventListener(){},querySelector:key=>key==='h1'?root:null,contains:()=>false,focus(){},close(){}};
 const dom={location,document:{body,fonts:{ready:Promise.resolve()},querySelector:()=>root},
  localStorage:{getItem:key=>saved.get(key)??null},
  matchMedia:()=>({matches:false,addEventListener(){}}),
  addEventListener:(key,fn)=>listeners[key]=fn,
  MutationObserver:class{disconnect(){}}
 };
 for(const [name,value] of Object.entries(dom)){
  const prior=Object.getOwnPropertyDescriptor(globalThis,name);
  t.after(()=>prior?Object.defineProperty(globalThis,name,prior):delete globalThis[name]);
  Object.defineProperty(globalThis,name,{value,configurable:true});
 }
 await import('./dist/v2/town/town.mjs');
 function visit(id,contracts=false,back='map'){
  location.search='?battle='+id+'&back='+back+'&view=paint'+(contracts?'&screen=contracts':'');
  listeners.popstate();
 }
 const targets=()=>[...root.innerHTML.matchAll(/class="cut primary" href="([^"]+)"/g)].map(m=>m[1].replaceAll('&amp;','&'));
 return {visit,saved,targets,refresh:key=>listeners.storage({key})};
}

test('A visit to Reedmarket after either early victory still plays the next opening',async t=>{
 const {visit,saved,targets,refresh}=await town(t);
 const wins=[];
 for(const [won,id] of [['glassfen','ford'],['ford','ferry']]){
  wins.push(won);
  saved.set('fallow.v2.victories',JSON.stringify(wins));
  saved.set('fallow.v2.seen',JSON.stringify([...wins,id]));
  const closing=sceneRoute('?battle='+won+'&when=out');
  assert.equal(closing.destination,'/v2/map/?battle='+id+'&from='+won);
  visit(id);
  const [url]=targets();
  assert.equal(url,'/v2/scene/?battle='+id+'&when=in');
  const entry=sceneRoute(new URL(url,location.href).search);
  assert.equal(entry.film.id,id+'-in');
  assert.equal(entry.destination,'/v2/acts/battle.html?battle='+id);
  const key='fallow.v2.orders.'+id;
  saved.set(key,'[["guard",null]]');refresh(key);
  assert.deepEqual(targets(),[entry.destination]);
  saved.delete(key);refresh(key);
  assert.deepEqual(targets(),[url]);
 }
 const marker='fallow.v2.ending';
 saved.set(marker,endingMark('ford'));
 visit('ford',false,'closing');
 assert.deepEqual(targets(),['/v2/scene/?battle=ford&when=out']);
 saved.delete(marker);refresh(marker);
 assert.deepEqual(targets(),['/v2/scene/?battle=ford&when=in']);
 visit('scales',true);
 const fresh=contracts.map(c=>'/v2/scene/?battle='+c.id+'&when=in');
 assert.deepEqual(targets(),fresh);
 for(const [i,{id}] of contracts.entries()){
  const key='fallow.v2.orders.'+id;
  saved.set(key,'[["end",null]]');refresh(key);
  assert.deepEqual(targets(),fresh.with(i,'/v2/acts/battle.html?battle='+id));
  saved.delete(key);refresh(key);
 }
});

test('Fresh entries, replays and damaged orders leave Back and real journal resumes intact',t=>{
 const data=new Map(),prior=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
 Object.defineProperty(globalThis,'localStorage',{value:{getItem:key=>data.get(key)??null},configurable:true});
 t.after(()=>prior?Object.defineProperty(globalThis,'localStorage',prior):delete globalThis.localStorage);
 data.set('fallow.v2.victories',JSON.stringify(battleIds));
 for(const id of battleIds){
  const field=id==='glassfen'?'/v2/glassfen/?journey=1':'/v2/acts/battle.html?battle='+id;
  const key='fallow.v2.orders.'+id;
  for(const raw of ['[]','[null]','[[1]]','[["move",{}]]','{']){
   data.set(key,raw);
   const r=travel(id,'battle');
   assert.equal(r.pending,false);assert.equal(r.back,field);
   assert.equal(r.launch,'/v2/scene/?battle='+id+'&when=in');
  }
  data.set(key,'[["move","F4"]]');
  const r=travel(id,'map');
  assert.equal(r.launch,field);assert.equal(r.pending,true);
  assert.equal(r.back,'/v2/map/?battle='+id);
 }
});
