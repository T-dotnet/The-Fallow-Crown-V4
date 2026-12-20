import test from 'node:test';
import assert from 'node:assert/strict';
import {openCampaign,journal} from './dist/varda/save.mjs';
import {townRoutes} from './dist/varda/town-routes.mjs';
import {markup as book} from './dist/varda/book.mjs';
import {markup as atlas} from './dist/varda/atlas.mjs';
import {mount as records} from './dist/varda/records.mjs';
import {page} from './dist/varda/hud-pages.mjs';
import {icon} from './dist/shrine/icons.mjs';
import {story,chapters} from './dist/varda/story.mjs';
import {board} from './dist/varda/maps.mjs';
import {rules} from './dist/varda/combat.mjs';
import {autoOrder} from './dist/varda/auto.mjs';

const url=href=>new URL(href,'https://game.test');
const links=html=>[...html.matchAll(/<a\b[^>]*href="([^"]+)"/g)].map(m=>m[1].replaceAll('&amp;','&'));
const door=(html,screen)=>links(html).find(href=>url(href).searchParams.get('screen')===screen);
const entry=html=>html.match(/<a href="([^"]+)"[^>]*data-page-link="battle"/)?.[1]?.replaceAll('&amp;','&');

function campaign(edition){
 const data=new Map(),storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 const open=href=>openCampaign(url(href).search,storage);
 const field=id=>open('/varda/?v='+edition+'&screen=battle&battle='+id);
 const visit=href=>townRoutes(open(href),url(href).search);
 const snapshot=()=>storage.getItem('fallow.varda.'+edition);
 return {field,open,visit,snapshot};
}

function archive(href,ctx){
 const env={location:globalThis.location,document:globalThis.document};
 try{
  globalThis.location=url(href);
  globalThis.document={addEventListener(){}};
  const root={querySelector(){},addEventListener(){}};
  records(root,ctx);
  return links(root.innerHTML)[0];
 }finally{
  for(const [key,value] of Object.entries(env))if(value===undefined)delete globalThis[key];else globalThis[key]=value;
 }
}

for(const edition of ['1','2'])test('Varda V'+edition+' returns from victory services to the ending and opens the next district before combat',()=>{
 const {field,open,visit,snapshot}=campaign(edition);
 for(const [index,c] of chapters.entries()){
  const ctx=field(c.id),game=board(ctx.id),api=rules(game,edition),log=journal(ctx,api);
  const scene=open(ctx.link('opening'));
  assert.ok(book(scene).includes('vb-spoken'),c.id);
  assert.equal(door(book(scene),'battle'),ctx.link('battle'));
  assert.equal(entry(atlas(open(ctx.link('atlas')))),ctx.link('opening'));
  let state=log.restore();
  const detour=door(page('menu',{state},ctx,game,api),'town');
  assert.equal(visit(detour).returnHref,ctx.link('battle'));
  for(let turn=0;turn<90&&!state.result;turn++){
   const order=autoOrder(state,api,game),next=api.apply(state,order.id,order.tile);
   assert.ok(next.ok&&log.record(order.id,order.tile,next.state,next.events));
   state=next.state;
   if(turn===2){
    assert.equal(entry(atlas(open(ctx.link('atlas')))),ctx.link('battle'));
    assert.equal(visit(door(page('menu',{state},ctx,game,api),'jobs')).returnHref,ctx.link('battle'));
   }
  }
  assert.equal(state.result,'win',c.id);
  const result=page('conclusion',{state,rewards:log.rewards},ctx,game,api);
  const primary=result.split('<details')[0];
  if(c.id==='glass')assert.ok(primary.includes(icon('deluge')));
  if(c.id==='lastkey')assert.ok(primary.includes(icon('veyrahour')));
  assert.ok(!primary.includes('sigil-info'));
  const menu=page('menu',{state},ctx,game,api),finished=snapshot();
  const ending=ctx.link('closing');
  assert.equal(links(result)[0],ending);
  assert.equal(door(result,'opening'),ctx.link('opening'));
  for(const name of ['workshop','town','jobs']){
   const href=door(result,name),outside=visit(href);
   assert.equal(outside.returnHref,ending,c.id+' '+name);
   assert.equal(visit(outside.link('market')).returnHref,href.split('#')[0]);
   assert.equal(visit(door(menu,name)).returnHref,ending);
  }
  for(const name of ['save','load']){
   const href=door(menu,name);
   assert.equal(archive(href,open(href)),ending);
  }
  const closing=open(ending),departure=book(closing);
  assert.equal(snapshot(),finished);
  assert.equal(closing.finishEnding(),true);
  assert.notEqual(visit(door(result,'town')).returnHref,ending);
  if(story[index+1]){
   const district=open(door(departure.slice(departure.indexOf('class="vb-depart"')),'atlas'));
   assert.equal(district.id,story[index+1].id);
   assert.equal(entry(atlas(district)),district.link('opening'));
  }
  assert.equal(field(c.id).screen,'battle','Documented field shortcuts remain playable');
 }
});
