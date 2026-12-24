import test from 'node:test';
import assert from 'node:assert/strict';
import {village} from './dist/lantern/village.mjs';
import {compose,doorway,useRelief} from './dist/lantern/village-view.mjs';
import {seal} from './dist/lantern/village-gold.mjs';

test('V4 Ferry Steps keeps its own painted village plate by default',()=>{
 assert.equal(village(5).painting,'ferry-steps');
 assert.equal(village(4).painting,'chalk-hollow');
 assert.equal(useRelief(5,'v3','v4',null),false);
 assert.equal(useRelief(5,'v3','v4','paint'),false);
 assert.equal(useRelief(5,'v3','v4','relief'),true);
 assert.equal(useRelief(4,'v3','v4',null),true);
 assert.equal(useRelief(5,'v3',undefined,null),true);
});
import {byId} from './dist/lantern/story.mjs';
import {offers,purseFor} from './dist/lantern/economy.mjs';
import {mountTreasury} from './dist/lantern/reliquary.mjs';
import {mountGems} from './dist/lantern/gems.mjs';

test('each village offers five doors and the local request in the correct act',()=>{
 for(const [act,name,contract] of [[4,'Chalk Hollow','kiln'],[5,'Ferry Steps','mooring']]){
  const {name:town,sites,request}=village(act);
  assert.equal(town,name);
  assert.equal(request,contract);
  assert.equal(byId(request).act,act);
  assert.ok(byId(request).contract);
  assert.ok(purseFor(request)>purseFor(request,true));
  assert.deepEqual(sites.map(s=>s.id),['inn','shop','requests','gems','relics']);
  assert.equal(new Set(sites.map(s=>seal(s.id))).size,5);
  for(const {x,y,id} of sites)assert.equal(doorway(sites,x,y),id);
  assert.equal(doorway(sites,.5,.8),undefined);
  assert.equal(doorway(sites,.5,.046),undefined);
  const {goods,crew}=offers({},act);
  assert.equal(crew.filter(c=>c.local).length,2);
  assert.equal(new Set(goods.map(g=>seal(g.id,g.mark))).size,goods.length);
 }
});

test('the gilded sign, chapel and market are tappable in the source paintings',()=>{
 const hollow=village(4),steps=village(5);
 for(const [t,x,y,place] of [[hollow,520,269,'requests'],[steps,512,259,'requests'],
  [hollow,943,321,'relics'],[steps,328,333,'shop'],[steps,140,334,'inn'],[hollow,719,334,'gems']]){
  assert.equal(doorway(t.sites,x/1050,y/591),place);
 }
});

test('the panorama fills every edge through pan, resize and zoom',()=>{
 const ratio=1672/941;
 for(const [w,h] of [[320,568],[568,267],[390,844],[844,390],[1024,768],[1440,900],[2300,860]]){
  for(const [u,v,z] of [[-1,.5,1],[1.7,-3,2.4],[.5,.5,1],[.82,.81,1.5]]){
   const p=compose(w,h,ratio,z,u,v);
   assert.ok(p.x<=1e-6&&p.y<=1e-6);
   assert.ok(p.x+p.width>=w-1e-6&&p.y+p.height>=h-1e-6);
   assert.ok(Math.abs(p.width/p.height-ratio)<1e-6);
   assert.ok(p.z>=1&&p.z<=2.25);
   const q=compose(w,h,ratio,p.z,p.u,p.v);
   assert.ok(Math.abs(q.x-p.x)+Math.abs(q.y-p.y)<1e-6);
  }
 }
});

test('the Reliquary goes back to the village only when entered through that door',()=>{
 for(const returnTo of ['village','map','battle']){
  let click;
  const nodes={};
  const stage={querySelector:()=>nodes,addEventListener:(_,fn)=>{click=fn},contains:()=>true};
  const root={querySelector:()=>stage},calls=[];
  mountTreasury(root,{profile:{cleared:[]},id:'quarry',edition:1,returnTo,go:(...a)=>calls.push(a)});
  assert.ok(root.innerHTML.includes(returnTo==='village'?'Village':'Map'));
  click({target:{closest:()=>({dataset:{rq:'map'}})}});
  assert.deepEqual(calls,[[returnTo==='village'?'back':'map','quarry']]);
 }
});

test('the Jeweller names the actual return destination without changing sockets',()=>{
 for(const [returnTo,label] of [['village','Village'],['relics','Relics'],['map','Map'],['battle','Resume']]){
  const dialog={setAttribute(){},querySelector:()=>({querySelector:()=>({})}),addEventListener(){},showModal(){}};
  const root={ownerDocument:{createElement:()=>dialog},append(){}};
  mountGems(root,{returnTo,suspended:true,onChange:()=>assert.fail('Unexpected trade')});
  assert.ok(dialog.innerHTML.includes('>'+label+'</button>'));
 }
});
