import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {arrival} from './dist/shrine/arrival.mjs';
import {begin} from './dist/varda/loading.mjs';
import {makeLoading} from './dist/lantern/loading.mjs';
import {chapters,acts} from './dist/lantern/story.mjs';

function shell({saveData=false,preference=false}={}){
 let elements={};
 const assets=[],play={};
 const querySelector=name=>elements[name]??={
  hidden:name==='#rescue',firstElementChild:{style:{}},attributes:{},querySelector,
  style:{setProperty(key,value){this[key]=value}},
  setAttribute(key,value){this.attributes[key]=value},
  prepend(image){image.isConnected=true;this.plate=image}
 };
 const root={dataset:{},classList:new Set(),querySelector,assets,play,
  set innerHTML(html){elements={};this.markup=html},
  ownerDocument:{
   getElementById:id=>id==='play'?play:null,
   defaultView:{navigator:{connection:{saveData}},
    matchMedia:q=>({matches:preference&&q==='(prefers-reduced-data: reduce)'})},
   createElement(tag){
    assert.equal(tag,'img');
    return {style:{},set src(url){assets.push(url)},remove(){this.isConnected=false}};
   }
  },prepend(image){image.isConnected=true;this.plate=image}
 };
 return root;
}

test('Both editions use seven dedicated battle paintings at native scale and position each phone crop',()=>{
 const focus=[36,76,40,50,39,71,50];
 for(const edition of [1,'2']){
  const plates=new Set();
  for(const [i,c] of chapters.entries()){
   const root=shell(),get=root.querySelector;
   const controller=makeLoading(root,{edition,id:c.id,reduce:true});
   const act=acts.find(a=>a.act===c.act);
   assert.ok(root.classList.has('battle-arrival'));
   assert.match(root.markup,/role="status"/);
   assert.equal(root.dataset.edition,String(edition));
   assert.equal(root.dataset.reduce,'true');
   assert.equal(get('small').innerHTML,'Act '+act.numeral+' <b>✦</b> '+act.name);
   assert.equal(get('h1').textContent,c.title);
   assert.equal(get('#loading').textContent,c.subtitle);
   const frame=get('.arrival-detail');
   const [x,y]=frame.style['--crop'].split(' ');
   assert.equal(x,'50%');
   assert.ok(parseInt(y)>=30&&parseInt(y)<=55);
   assert.equal(frame.style['--portrait-crop'],focus[i]+'% '+y);
   assert.equal(frame.style['--detail'],1);
   const url=new URL('./dist/lantern/art/'+c.id+'.webp',import.meta.url);
   plates.add(url.href);
   assert.ok(existsSync(url));
   assert.deepEqual(root.assets,[url.href]);
   assert.equal(frame.plate.fetchPriority,'high');
   assert.equal(frame.plate.decoding,'async');
   frame.plate.onerror();
   assert.equal(frame.plate.isConnected,false);
   controller.finish();
   assert.equal(root.hidden,true);
   assert.equal(get('#progress').firstElementChild.style.width,'100%');
   controller.error('Lost context');
   assert.equal(root.hidden,false);
   assert.equal(root.play.inert,true);
   assert.equal(get('#rescue').hidden,false);
   assert.equal(get('a').href,'/lantern/?v='+edition+'&screen=map&battle='+c.id);
   assert.equal(typeof get('button').onclick,'function');
   controller.step('ready');controller.finish();
   assert.equal(get('#loading').textContent,'Lost context');
   assert.equal(root.hidden,false);
  }
  assert.equal(plates.size,7);
 }
});
test('Only completed phases advance the line and stale controllers cannot close a new arrival',()=>{
 const root=shell(),get=root.querySelector;
 const load=makeLoading(root,{edition:2,id:'unknown'});
 assert.equal(get('h1').textContent,chapters[0].title);
 const bar=get('#progress');
 for(const [i,event] of ['entry',1,'scene',3,'cast',5,'ready'].entries()){
  load.step(event);load.step('entry');load.step(12);load.step('unknown');
  assert.equal(bar.attributes['aria-valuenow'],i+1);
  assert.equal(bar.attributes['aria-valuemax'],7);
 }
 assert.equal(get('#loading').textContent,'Ready');
 makeLoading(root,{edition:1,id:'seedvault'});
 load.finish();load.error('Earlier context lost');
 assert.equal(root.hidden,false);
 assert.equal(get('#progress').attributes['aria-valuenow'],1);
 assert.equal(get('#rescue').hidden,true);
});
test('Data saving keeps the frame and drops the artwork request throughout all five acts',()=>{
 for(const preference of [{saveData:true},{preference:true}])for(const mount of [
  root=>arrival(root,'glassfen'),root=>arrival(root,'thresh'),root=>arrival(root,'choir'),
  root=>begin(root,new URLSearchParams('v=1&screen=battle&battle=feast')),
  root=>makeLoading(root,{edition:1,id:'firebird'}),root=>makeLoading(root,{edition:2,id:'daybreak'})
 ]){
  const root=shell(preference);
  mount(root);
  assert.equal(root.dataset.saver,'');
  assert.deepEqual(root.assets,[]);
  assert.equal(root.querySelector('#progress').attributes['aria-valuenow'],1);
  assert.ok(root.querySelector('#loading').textContent);
 }
});
