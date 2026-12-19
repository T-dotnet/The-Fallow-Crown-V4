import test from 'node:test';
import assert from 'node:assert/strict';
import {openCampaign,journal} from './dist/varda/save.mjs';
import {bookmark} from './dist/varda/bookmark.mjs';
import {markup as book} from './dist/varda/book.mjs';
import {markup as atlas} from './dist/varda/atlas.mjs';
import {page} from './dist/varda/hud-pages.mjs';
import {board} from './dist/varda/maps.mjs';
import {rules} from './dist/varda/combat.mjs';
import {autoOrder} from './dist/varda/auto.mjs';
import {chapters,story} from './dist/varda/story.mjs';

const href=html=>[...html.matchAll(/<a\b[^>]*href="([^"]+)"/g)].map(m=>m[1].replaceAll('&amp;','&'));
function campaign(edition){
 const data=new Map(),memory={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 const view=(id,page,back='')=>openCampaign(new URLSearchParams({screen:page,v:edition,battle:id,back}),memory);
 return {memory,view,point:()=>bookmark(edition,0,memory)};
}

for(const v of ['1','2']){
 test('V'+v+' map and chapter previews return to the chosen chapter without starting a fight',()=>{
  const {view,point}=campaign(v);
  for(const {id} of story){
   const ctx=view(id,'atlas');
   const links=href(atlas(ctx));
   assert.ok(links.includes(ctx.link('opening',id)));
   assert.ok(links.includes(ctx.link('opening',id,{back:'atlas'})));
   assert.ok(!links.includes(ctx.link('battle',id)));
   assert.ok(href(book(view(id,'opening'))).includes(ctx.link('battle',id)));
   const chapters=v==='1'?'/crown.html?screen=chapters&chapter='+id:'/v2/acts/#'+id;
   for(const [back,url] of [['atlas',ctx.link('atlas')],['chapters',chapters],['battle',ctx.link('battle')]]){
    const preview=book(view(id,'opening',back));
    assert.match(preview,/vb-spoken/);
    assert.deepEqual([...new Set(href(preview))],[url]);
   }
  }
  for(const {id} of chapters){
   assert.doesNotMatch(book(view(id,'closing','atlas')),/vb-spoken/);
  }
  assert.equal(point(),null);
 });

 for(const id of ['feast','lastkey'])test('V'+v+' '+id+' victory retains its ending through Continue, replays and a manual save',()=>{
  const {view,point,memory}=campaign(v);
  const ctx=view(id,'battle'),b=board(id),game=rules(b,v),log=journal(ctx,game);
  let s=log.restore();
  for(let n=0;!s.result&&n<90;n++){
   const q=autoOrder(s,game,b),out=game.apply(s,q.id,q.tile);
   assert.ok(out.ok,out.reason);
   assert.ok(log.record(q.id,q.tile,out.state,out.events));
   s=out.state;
   if(!n){
    assert.equal(point().href,ctx.link('battle'));
    assert.ok(href(atlas(view(id,'atlas'))).includes(ctx.link('battle')));
    assert.ok(href(page('menu',{state:s},ctx,b,game)).includes(ctx.link('opening',id,{back:'battle'})));
   }
  }
  assert.equal(s.result,'win');
  const result=page('conclusion',{state:s,rewards:log.rewards},ctx,b,game);
  assert.equal(href(result)[0],ctx.link('closing'));
  assert.match(result,/data-ending[^]*class="spoils"/);
  assert.ok(result.includes(id==='lastkey'?'Watch finale':'Watch ending'));
  assert.equal(point().href,ctx.link('closing'));
  assert.ok(ctx.copy('1'));
  assert.equal(ctx.slot('1').ending,id);
  const won=memory.getItem(ctx.key);
  const capture=openCampaign('?v='+v+'&screen=closing&battle='+id+'&capture',memory);
  assert.equal(capture.finishEnding(),false);
  for(const back of ['diary','atlas','chapters']){
   const replay=view(id,'closing',back);
   assert.match(book(replay),/vb-spoken/);
   assert.equal(replay.finishEnding(),false);
   assert.equal(memory.getItem(ctx.key),won);
  }
  const next=view(id,'closing');
  assert.equal(next.finishEnding(),true);
  assert.equal(next.finishEnding(),false);
  assert.deepEqual(next.profile,ctx.profile);
  assert.equal(point().href,'/varda/?v='+v);
  assert.ok(next.load('1'));
  assert.equal(point().href,ctx.link('closing'));
  const stale=view(id,'closing');
  const clean=view(id,'battle'),again=journal(clean,game);
  const start=again.restore(),q=autoOrder(start,game,b),out=game.apply(start,q.id,q.tile);
  assert.ok(again.record(q.id,q.tile,out.state,out.events));
  assert.equal(stale.finishEnding(),false);
  assert.equal(point().href,ctx.link('battle'));
  assert.deepEqual(clean.profile,ctx.profile);
 });
}
