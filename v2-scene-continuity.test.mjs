import test from 'node:test';
import assert from 'node:assert/strict';
import {chapters} from './dist/shrine/chronicle.mjs';
import {winterRoute,contracts} from './dist/shrine/winter-story.mjs';
import {reelById} from './dist/shrine/cinema-catalog.mjs';
import {sceneRoute} from './dist/v2/scene/route.mjs';
import {mapRoad} from './dist/v2/map/road.mjs';
import {prefix,travel,freshCompany} from './dist/v2/acts/profile.mjs';
import {journal} from './dist/v2/acts/progress.mjs';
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

test('Only V4 campaign openings promise a battle when skipped',async t=>{
 const p=screen(t);
 for(const [version,query,exit] of [
  [4,'when=in','Skip to battle'],[4,'when=in&back=diary','Skip'],
  [4,'when=in&back=chapters','Skip'],[4,'when=out','Skip'],
  [3,'when=in','Skip'],[2,'when=in','Skip']
 ]){
  document.documentElement={dataset:{campaign:String(version>=3),illumination:version===4?'v4':''}};
  const search='?battle=ford&'+query;
  await p.visit('/v'+version+'/scene/'+search);
  assert.ok(p.dialog.innerHTML.includes('data-film="exit" title="'+exit+'" aria-label="'+exit+'"><span>'+exit+'</span>'));
  await p.tap('exit');
  assert.equal(p.destinations.at(-1),sceneRoute(search).destination);
 }
});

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

// Use a final resolved order to exercise the real save, slot, travel and
// cinema paths without rendering a battle. Other parties can be deployed.
function record(store,id,result){
 const log=journal(id,{start:()=>({active:'mara'})},store,{company:true});
 return log.record('guard',null,{...log.restore(),result});
}
for(const v of [2,3]){
 test('V'+v+' · victory detours return to the earned film and finishing it releases Continue',async t=>{
  const p=screen(t),base='/v'+v;
  document.documentElement={dataset:{campaign:String(v===3)}};
  const enter=href=>{
   const u=new URL(href,'https://game.test');
   location.pathname=u.pathname;location.search=u.search;
   return travel();
  };
  for(const id of ['glassfen','bell','thresh','honey']){
   const index=story.findIndex(c=>c.id===id);
   const wins=(index<0?story:story.slice(0,index)).map(c=>c.id);
   assert.ok(replaceCampaign({victories:wins,profile:freshCompany(wins)},p.store));
   assert.ok(record(p.store,id,'win'));
   const pending=base+'/scene/?battle='+id+'&when=out';
   const slot=snapshot(p.store),state=describe(slot);
   assert.equal(state.href,pending);
   assert.equal(state.dest.id,id);
   assert.equal(state.complete,false);
   assert.equal(slot.ending,id);
   assert.ok(replaceCampaign(slot,p.store));
   assert.deepEqual(snapshot(p.store),slot);
   const reward=travel(id,'closing');
   const village=enter(reward.town);
   assert.equal(village.back,pending);
   const jobs=enter(village.jobs);
   assert.equal(jobs.back,village.town);
   assert.equal(enter(jobs.back).back,pending);
   assert.equal(enter(reward.jobs).back,pending);
   assert.equal(enter(travel(id,'battle').town).back,reward.battle,'deliberate replay has its own return');
   const marker=()=>mapRoad('?battle='+id,p.store).initial.primary;
   assert.equal(marker().label,'Watch ending');
   assert.equal(marker().url,pending);
   assert.equal(mapRoad('?battle='+id+'&back=battle',p.store).initial.primary.url,reward.battle);
   const selected=mapRoad('?battle=ford',p.store).initial;
   assert.equal(selected.id,'ford');
   assert.equal(selected.primary.url,base+'/scene/?battle=ford&when=in');
   assert.equal(describe(snapshot(p.store)).href,pending);
   await p.visit(pending);
   assert.equal(p.dialog.dataset.filmId,id+'-out');
   assert.equal(describe(snapshot(p.store)).href,pending);
   if(id==='glassfen')for(const shot of reelById(id+'-out').shots)await p.tap('next');
   else await p.tap('exit');
   assert.equal(p.destinations.at(-1),sceneRoute('?battle='+id+'&when=out').destination);
   const {ending,...rest}=slot;
   assert.deepEqual(snapshot(p.store),rest);
   assert.equal(marker().label,'Replay');
   if(id==='thresh')assert.equal(describe(snapshot(p.store)).complete,true);
   assert.equal(enter(reward.jobs).back,reward.map,'a spent ending does not launch the battle again');
  }
 });
}
test('Diary and chapter replays leave a pending film untouched. A newer deployment takes over Continue',async t=>{
 const p=screen(t);
 assert.ok(record(p.store,'ford'));
 assert.ok(record(p.store,'glassfen','win'));
 const slot=snapshot(p.store),film='/v2/scene/?battle=glassfen&when=out';
 assert.equal(describe(slot).href,film,'the victory is newer than existing orders');
 for(const back of ['diary','chapters']){
  await p.visit(film+'&back='+back);
  await p.tap('exit');
  assert.deepEqual(snapshot(p.store),slot);
 }
 await p.visit(film);
 p.events.pagehide();await flush();
 assert.equal(describe(snapshot(p.store)).href,film);
 assert.ok(replaceCampaign(slot,p.store));
 p.events.pageshow({persisted:true});await flush();
 await p.tap('exit');
 assert.equal(p.destinations.at(-1),'/v2/menu/');
 assert.deepEqual(snapshot(p.store),slot);
 assert.ok(record(p.store,'ferry'));
 assert.equal(describe(snapshot(p.store)).href,field('ferry'));
 assert.equal(snapshot(p.store).ending,undefined);
 assert.deepEqual(snapshot(p.store)['orders.ford'],slot['orders.ford']);
});
test('A second victory gets its own closing. Invalid, older or failed saves cannot manufacture one',async t=>{
 const p=screen(t);
 assert.ok(record(p.store,'glassfen','win'));
 await p.visit(describe(snapshot(p.store)).href);
 assert.ok(record(p.store,'glassfen','win'));
 await p.tap('exit');
 assert.equal(p.destinations.at(-1),'/v2/menu/');
 assert.equal(snapshot(p.store).ending,'glassfen');
 const legacy={victories:['glassfen']};
 assert.ok(replaceCampaign(legacy,p.store));
 assert.deepEqual(snapshot(p.store),legacy);
 assert.equal(describe(legacy).href,'/v2/map/?battle=ford');
 assert.equal(describe({...legacy,ending:'thresh'}).href,describe(legacy).href);
 assert.equal(describe({...legacy,ending:'glassfen','orders.glassfen':[['guard',null]]}).href,field('glassfen'));
 const full={...p.store,setItem(k,v){
  if(k===prefix+'ending')throw Error('Quota exceeded');
  p.store.setItem(k,v);
 }};
 assert.equal(record(full,'ford','win'),false);
 assert.deepEqual(snapshot(p.store),legacy);
 assert.ok(record(p.store,'ford','loss'));
 assert.equal(snapshot(p.store).ending,undefined);
});
