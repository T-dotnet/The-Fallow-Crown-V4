import test from 'node:test';
import assert from 'node:assert/strict';
import {chapters} from './dist/shrine/chronicle.mjs';
import {winterRoute,contracts} from './dist/shrine/winter-story.mjs';
import {reelById} from './dist/shrine/cinema-catalog.mjs';
import {sceneRoute} from './dist/v2/scene/route.mjs';
import {mapRoad} from './dist/v2/map/road.mjs';
import {prefix,travel,freshCompany} from './dist/v2/acts/profile.mjs';
import {describe,snapshot,replaceCampaign} from './dist/v2/menu/records.mjs';

const story=[...chapters,...winterRoute];
const all=[...story,...contracts];
const field=id=>id==='glassfen'?'/v2/glassfen/?journey=1':'/v2/acts/battle.html?battle='+id;
const flush=()=>new Promise(resolve=>setImmediate(resolve));

// Use the real cinema controller with a manual clock and no GPU. Replacing
// the DOM is intentional here: pagehide removes the actual film dialog.
function screen(t){
 const events={},data=new Map(),destinations=[];
 let dialog;
 const node=()=>({
  events:{},dataset:{},style:{setProperty(){}},classList:{add(){},toggle(){}},
  addEventListener(key,fn){this.events[key]=fn},querySelector:at,
  setAttribute(key,value){this[key]=value},removeAttribute(key){delete this[key]},
  showModal(){this.open=true},close(){this.open=false},remove(){},focus(){}
 });
 const nodes=new Map();
 function at(q){
  if(q==='dialog[open]')return dialog?.open?dialog:null;
  if(!nodes.has(q))nodes.set(q,node());
  return nodes.get(q);
 }
 const store={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};
 const env={location:{search:'',replace:href=>destinations.push(href)},localStorage:store,
  document:{...node(),body:{append:el=>{dialog=el}},createElement:node},
  window:{addEventListener:(k,fn)=>events[k]=fn},addEventListener:(k,fn)=>events[k]=fn,
  requestAnimationFrame:()=>1,cancelAnimationFrame(){},matchMedia:()=>({matches:false})};
 for(const [key,value] of Object.entries(env)){
  const prior=Object.getOwnPropertyDescriptor(globalThis,key);
  Object.defineProperty(globalThis,key,{value,configurable:true});
  t.after(()=>prior?Object.defineProperty(globalThis,key,prior):delete globalThis[key]);
 }
 t.after(()=>{if(dialog?.open)events.pagehide()});
 return {events,store,destinations,at,get dialog(){return dialog},
  async visit(href){
   env.location.search=new URL(href,'https://game.test').search;
   await import('./dist/v2/scene/player.mjs?case='+encodeURIComponent(t.name+href));
   await flush();
  },
  async tap(film){
   dialog.events.click({target:{closest:()=>({dataset:{film}})}});
   await flush();
  }
 };
}

test('Every V2 victory handoff and contract plays its next opening before entering the field',async t=>{
 const p=screen(t),wins=[];
 let next='/v2/map/?battle=glassfen';
 for(const [index,c] of all.entries()){
  const {id}=c;
  p.store.setItem(prefix+'victories',JSON.stringify(wins));
  const address=c.contract?'/v2/map/?battle='+id:next;
  const target=mapRoad(new URL(address,'https://game.test').search,p.store).initial;
  assert.equal(target.id,id);
  assert.equal(target.primary.url,travel(id,'atlas').launch);
  assert.equal(target.primary.url,'/v2/scene/?battle='+id+'&when=in');
  await p.visit(target.primary.url);
  const reel=reelById(id+'-in');
  assert.equal(p.dialog.dataset.filmId,reel.id);
  for(const shot of reel.shots){
   assert.equal(p.destinations.length,2*index);
   assert.equal(p.dialog.dataset.shot,String(shot.index));
   if(shot.caption)assert.equal(p.at('blockquote').textContent,shot.caption.line);
   await p.tap('next');
  }
  assert.equal(p.destinations.at(-1),field(id));
  p.store.setItem(prefix+'orders.'+id,'[["guard",null]]');
  assert.equal(travel(id,'atlas').launch,field(id));
  assert.equal(mapRoad('?battle='+id,p.store).initial.primary.url,field(id));
  assert.equal(describe(snapshot(p.store)).href,field(id));
  p.store.removeItem(prefix+'orders.'+id);
  wins.push(id);
  p.store.setItem(prefix+'victories',JSON.stringify(wins));
  const closing='?battle='+id+'&when=out';
  await p.visit('/v2/scene/'+closing);
  assert.equal(p.dialog.dataset.filmId,id+'-out');
  await p.tap('exit');
  next=p.destinations.at(-1);
  assert.equal(next,sceneRoute(closing).destination);
  if(c.contract)assert.equal(next,'/v2/acts/#'+id);
  else if(id==='thresh')assert.equal(next,'/varda/?v=2');
 }
});

for(const [id,back] of [['ford',''],['thresh','chapters'],['honey','diary']]){
 test('Restoring an interrupted V2 '+id+' film reopens the scene until the player skips or finishes',async t=>{
  const p=screen(t);
  await p.visit('/v2/scene/?battle='+id+'&when=in&back='+back);
  const first=p.dialog;
  assert.equal(p.at('#cover a').href,back==='diary'?'/v2/diary/#'+id+'-in':'/v2/acts/#'+id);
  p.events.pageshow({persisted:false});
  assert.equal(p.dialog,first);
  await p.tap('next');
  p.events.pagehide();
  await flush();
  assert.equal(first.open,false);
  p.events.pageshow({persisted:true});
  await flush();
  assert.notEqual(p.dialog,first);
  assert.equal(p.dialog.dataset.filmId,id+'-in');
  assert.equal(p.dialog.dataset.shot,'0');
  assert.deepEqual(p.destinations,[]);
  await p.tap('exit');
  assert.deepEqual(p.destinations,[back?p.at('#cover a').href:field(id)]);
 });
}

test('Restoring Glassfen cannot finish a checkpoint loaded in another tab',async t=>{
 const p=screen(t),save={profile:freshCompany(),victories:[],opening:'prologue'};
 assert.ok(replaceCampaign(save,p.store));
 await p.visit('/v2/scene/?battle=glassfen&when=in');
 assert.equal(p.store.getItem(prefix+'opening'),'glassfen');
 p.events.pagehide();
 await flush();
 assert.ok(replaceCampaign(save,p.store));
 p.events.pageshow({persisted:true});
 await flush();
 await p.tap('exit');
 assert.equal(p.store.getItem(prefix+'opening'),'prologue');
 assert.deepEqual(p.destinations,['/v2/menu/']);
});
