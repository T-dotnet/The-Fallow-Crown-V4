import test from 'node:test';
import assert from 'node:assert/strict';
import {story} from './dist/varda/story.mjs';
import {revealed} from './dist/varda/fog.mjs';
import {markup} from './dist/varda/book.mjs';
import {openCampaign,journal} from './dist/varda/save.mjs';
import {board} from './dist/varda/maps.mjs';
import {rules} from './dist/varda/combat.mjs';
import {autoOrder} from './dist/varda/auto.mjs';

const road=story.map(c=>c.id);
const markers=html=>Array.from(html.matchAll(/class="vb-pin" data-choose="(\w+)"/g),m=>m[1]);
function memory(){
 const data=new Map();
 return {getItem:key=>data.get(key)??null,setItem:(k,v)=>data.set(k,v)};
}

test('The clouds part in story order, independently of contracts and practice victories',()=>{
 const ctx=openCampaign('?v=2&screen=atlas',memory());
 for(let i=0;i<=road.length;i++){
  const wins=[...road.slice(0,i),'courier','salvage','toll'];
  const expected=road.slice(0,i+1);
  const state={...ctx,wins};
  assert.deepEqual(revealed(state),expected);
  const page=markup(state);
  assert.deepEqual(markers(page),expected);
  assert.equal(page.includes('data-overview'),expected.length<road.length);
  assert.equal(page.includes('class="vb-clouds"'),expected.length<road.length);
 }
 assert.deepEqual(revealed({wins:['lastkey','feast'],pending:['glass']}),['feast','witness','glass','lastkey']);
});

for(const edition of ['1','2']){
 test('V'+edition+' atlas allows every deep link without uncovering the intervening road or writing a save',()=>{
  const storage=memory(),query='?screen=atlas&v='+edition;
  for(const id of road){
   const ctx=openCampaign(query+'&battle='+id,storage);
   const page=markup(ctx);
   assert.deepEqual(markers(page),[...new Set(['feast',id])]);
   assert.ok(page.includes('href="'+ctx.link('battle',id).replaceAll('&','&amp;')+'"'));
   assert.match(page,/data-overview aria-expanded="false"/);
   assert.equal(storage.getItem(ctx.key),null);
  }
 });

 test('V'+edition+' victory opens Council Steps on returning to the city, keeping the other edition dark',()=>{
  const storage=memory(),query='?v='+edition+'&screen=atlas';
  const ctx=openCampaign(query,storage);
  const field=board(ctx.id),game=rules(field,edition),save=journal(ctx,game);
  let state=save.restore();
  for(let i=0;i<90&&!state.result;i++){
   const order=autoOrder(state,game,field);
   assert.ok(order);
   const result=game.apply(state,order.id,order.tile);
   assert.ok(result.ok);
   state=result.state;
   assert.ok(save.record(order.id,order.tile,state,result.events));
  }
  assert.equal(state.result,'win');
  const after=openCampaign(query,storage);
  assert.equal(after.id,'witness');
  assert.deepEqual(markers(markup(after)),['feast','witness']);
  assert.deepEqual(markers(markup(openCampaign('?v='+(edition==='1'?2:1),storage))),['feast']);
  const ending=markup(openCampaign('?v='+edition+'&screen=closing&battle=feast',storage));
  assert.ok(ending.includes('href="'+ctx.link('opening','witness').replaceAll('&','&amp;')+'"'));
 });
}
