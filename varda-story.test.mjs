import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {chapters,contracts,story} from './dist/varda/story.mjs';
import {places,scenery,engraving} from './dist/varda/book-art.mjs';
import {markup} from './dist/varda/book.mjs';
import {markup as world} from './dist/varda/atlas.mjs';
import {board,ids} from './dist/varda/maps.mjs';
import {openCampaign} from './dist/varda/save.mjs';

const order=['feast','witness','dye','cistern','glass','hospice','lastkey'];

test('The Varda road, tavern notices and diary all describe the surveyed tactical boards',()=>{
 assert.deepEqual(story.map(c=>c.id),order);
 assert.deepEqual(contracts.map(c=>[c.id,c.requires]),[['courier','feast'],['salvage','dye'],['toll','glass']]);
 assert.deepEqual(chapters.map(c=>c.id),ids);
 for(const c of chapters){
  const survey=board(c.id);
  assert.equal(c.act,3);
  assert.equal(c.contract,survey.contract);
  assert.ok(c.title&&c.location&&c.brief&&c.tip&&c.note);
  assert.deepEqual(new Set(c.tip.match(/\b[A-Z]\d+\b/g)),new Set(survey.goals),c.id+' field notes');
  for(const lines of [c.opening,c.closing]){
   assert.ok(lines.length>=3);
   assert.ok(lines.every(({speaker,line})=>speaker&&line?.trim()&&line.length<145),c.id);
  }
  assert.ok(places[c.id].point.every(n=>n>0&&n<100));
  assert.doesNotMatch(engraving(c.id),/undefined/);
  for(const closing of [false,true]){
   const [url]=scenery(c.id,closing);
   assert.ok(existsSync(new URL('./dist'+url,import.meta.url)),url);
  }
 }
});

test('The bridge keeps Veyra’s spoken exchange, protects both patients and ends with the lit quarry',()=>{
 const finale=story.at(-1);
 assert.deepEqual(finale.opening.slice(0,2),[
  {speaker:'Veyra',line:'No one crosses the bridge.'},
  {speaker:'Mara',line:'The water’s reached the beds.'}
 ]);
 assert.match(finale.brief,/both patients/);
 const lines=finale.closing.map(s=>s.line);
 assert.match(lines[0],/yield/);
 assert.ok(lines.includes('Open the chalk basin.'));
 assert.match(lines.at(-1),/windows in broad daylight/);
});

for(const edition of ['1','2'])test('Edition '+edition+' keeps progress and routes isolated through previews, replays and the diary',()=>{
 const storage={getItem(){return null},setItem(){assert.fail('Reading the book must leave saves untouched')}};
 for(const c of chapters){
  const ctx=openCampaign('?v='+edition+'&screen=atlas&battle='+c.id,storage);
  const view=(screen,changes={})=> (screen==='atlas'?world:markup)({...ctx,screen,...changes});
  const full={wins:chapters.map(item=>item.id)};
  const after=view('atlas',full),before=view('atlas');
  assert.match(after,/Replay battle/);
  assert.ok(after.includes(c.brief));
  assert.ok(after.includes('data-page-link="closing"'));
  assert.ok(!before.includes('data-page-link="closing"'));
  assert.equal(before.includes('data-page-link="battle"'),!c.contract);
  assert.match(view('atlas',{...full,pending:[c.id]}),/Resume battle/);
  assert.ok(!view('diary').includes(c.note));
  assert.ok(view('diary',full).includes(c.note));
  assert.ok(!view('closing').includes('vb-spoken'));
  assert.ok(view('opening',full).includes('vb-spoken'));
  const close=view('closing',full);
  assert.ok(close.includes('vb-spoken'));
  if(c.id==='lastkey'){
   assert.ok(close.includes('href="/lantern/?v='+edition+'&amp;screen=map&amp;battle=quarry&amp;back=chapters"'));
   assert.match(close,/Act IV · Sunstone Quarry/);
   assert.doesNotMatch(view('closing',{...full,back:'diary'}),/\/lantern\//);
  }
  const next=story[story.indexOf(c)+1];
  const destination=c.contract?ctx.link('contracts',c.id):next?ctx.link('atlas',next.id,{from:c.id}):ctx.link('atlas',c.id);
  assert.ok(close.includes('href="'+destination.replaceAll('&','&amp;')+'"'),c.id);
  for(const [,url]of (after+close+view('diary',full)).matchAll(/href="(\/varda\/\?[^"]+)"/g)){
   const link=new URL(url.replaceAll('&amp;','&'),'https://example.test');
   assert.equal(link.searchParams.get('v'),edition);
   assert.ok(ids.includes(link.searchParams.get('battle')));
  }
 }
});
