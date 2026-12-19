import test from 'node:test';
import assert from 'node:assert/strict';
import {openCampaign,journal} from './dist/varda/save.mjs';
import {bookmark} from './dist/varda/bookmark.mjs';
import {markup as atlas} from './dist/varda/atlas.mjs';
import {markup as book} from './dist/varda/book.mjs';
import {page} from './dist/varda/hud-pages.mjs';
import {rules} from './dist/varda/combat.mjs';
import {autoOrder} from './dist/varda/auto.mjs';
import {board} from './dist/varda/maps.mjs';

function road(edition){
 const data=new Map(),memory={getItem:key=>data.get(key)??null,setItem:(key,value)=>data.set(key,value)};
 const open=(screen,id)=>openCampaign('?v='+edition+'&screen='+screen+'&battle='+id,memory);
 function field(id){
  const ctx=open('battle',id),b=board(id),r=rules(b,edition),log=journal(ctx,r);
  let state=log.restore();
  assert.equal(log.warning,'');
  function command(order,tile){
   const q=r.apply(state,order,tile);
   assert.ok(q.ok,order+' '+q.reason);
   assert.ok(log.record(order,tile,q.state,q.events));
   state=q.state;
  }
  function win(){
   for(let step=0;step<90&&!state.result;step++){
    const o=autoOrder(state,r,b);
    command(o.id,o.tile);
   }
   assert.equal(state.result,'win');
  }
  return {ctx,command,win,get state(){return state},move:()=>command('move',r.targets(state,'move')[0])};
 }
 return {open,field,memory};
}
const href=url=>'href="'+url.replaceAll('&','&amp;')+'"';
function launch(ctx,screen){
 const button=atlas(ctx).match(/<a [^>]*data-page-link="battle"[^>]*>/)?.[0];
 assert.ok(button?.includes(href(ctx.link(screen))),button);
}

for(const edition of ['1','2']){
 test('Varda V'+edition+' · first visit, after-win visit and Play again all show the opening',()=>{
  const {open,field,memory}=road(edition);
  launch(open('atlas','feast'),'opening');
  const next=field('witness');
  if(edition==='1')next.command('select','sela');
  next.move();next.command('undo');
  const first=field('feast');
  first.win();
  const victory=page('conclusion',{state:first.state},first.ctx);
  assert.ok(victory.includes(href(first.ctx.link('opening'))));
  assert.doesNotMatch(victory,/data-do="restart"/);
  assert.match(page('conclusion',{state:first.state,saveWarning:'Storage full'},first.ctx),/data-do="restart"/);
  assert.match(page('conclusion',{state:{...first.state,result:'loss'}},first.ctx),/data-do="restart"/);
  const ending=open('closing','feast');
  assert.ok(book(ending).includes(href(ending.link('atlas','witness',{from:'feast'}))));
  assert.ok(ending.finishEnding());
  const stored=memory.getItem(ending.key);
  launch(open('atlas','feast'),'opening');
  launch(open('atlas','courier'),'opening');
  launch(open('atlas','witness'),'opening');
  const scene=open('opening','witness');
  assert.ok(book(scene).includes(href(scene.link('battle'))));
  assert.deepEqual(field('witness').state,next.state);
  assert.equal(memory.getItem(ending.key),stored);
 });

 test('Varda V'+edition+' · selection and undone movement retain the formation, manual slot and Continue',()=>{
  const {open,field,memory}=road(edition),g=field('glass'),ctx=g.ctx;
  if(edition==='1'){
   g.command('select','ivo');g.command('select','sela');
   launch(open('atlas','glass'),'opening');
  }
  for(let i=0;i<2;i++){
   g.move();
   launch(open('atlas','glass'),'battle');
   g.command('undo');
   launch(open('atlas','glass'),'opening');
  }
  assert.deepEqual(ctx.deployed,['glass']);
  assert.deepEqual(ctx.pending,[]);
  assert.match(atlas(open('atlas','feast')),/data-choose="glass"/);
  assert.match(book(open('diary','glass')),/data-page-link="opening"/);
  assert.equal(bookmark(edition,0,memory).href,ctx.link('battle'));
  const selection=g.state,orders=ctx.record.orders;
  assert.ok(ctx.copy('1'));
  g.command('guard');
  launch(open('atlas','glass'),'battle');
  assert.ok(ctx.load('1'));
  assert.deepEqual(ctx.slot('1').battles.glass.orders,orders);
  assert.deepEqual(ctx.deployed,['glass']);
  assert.deepEqual(ctx.pending,[]);
  assert.deepEqual(field('glass').state,selection);
 });

 test('Varda V'+edition+' · an opening cannot reset an order made in another tab',()=>{
  const {open,field,memory}=road(edition),initial=field('witness');
  if(edition==='1')initial.command('select','sela');
  initial.move();initial.command('undo');
  const scene=open('opening','witness');
  const live=field('witness');
  live.move();
  const latest=memory.getItem(scene.key);
  assert.ok(book(scene).includes(href(scene.link('battle'))));
  assert.equal(scene.finishEnding(),false);
  assert.deepEqual(field('witness').state,live.state);
  assert.equal(memory.getItem(scene.key),latest);
  launch(open('atlas','witness'),'battle');
  live.command('undo');live.command('end');
  launch(open('atlas','witness'),'battle');
 });
}
