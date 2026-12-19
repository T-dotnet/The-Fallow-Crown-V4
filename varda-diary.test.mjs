import test from 'node:test';
import assert from 'node:assert/strict';
import {openCampaign} from './dist/varda/save.mjs';
import {chapters,contracts,story} from './dist/varda/story.mjs';
import {markup} from './dist/varda/book.mjs';

const road=story.map(c=>c.id);
function library(edition,wins=[],pending=[]){
 const battles=Object.fromEntries(pending.map(id=>[id,{orders:[['wait',null]],formation:{}}]));
 const record=JSON.stringify({version:1,edition,profile:{varda:wins},battles});
 const storage={
  getItem(key){return key==='fallow.varda.'+edition?record:null},
  setItem(){assert.fail('Viewing films must leave the campaign untouched')}
 };
 return (screen,id,back='')=>openCampaign(new URLSearchParams({v:edition,screen,battle:id,back}),storage);
}
const links=html=>[...html.matchAll(/href="(\/varda\/\?[^"]+)"/g)].map(m=>m[1].replaceAll('&amp;','&'));

for(const edition of ['1','2']){
 test('V'+edition+' diary opens the next district and posted contracts without revealing endings',()=>{
  for(let n=0;n<=road.length;n++){
   const wins=road.slice(0,n),read=library(edition,wins);
   for(const c of chapters){
    const won=wins.includes(c.id);
    const open=won||(c.contract?wins.includes(c.requires):road[n]===c.id);
    const ctx=read('diary',c.id),html=markup(ctx);
    assert.equal(html.includes(c.note),won);
    assert.equal(html.includes(c.tip),open);
    assert.equal((html.match(/vb-film"/g)||[]).length,2);
    assert.equal((html.match(/vb-film" type="button" disabled/g)||[]).length,2-Number(open)-Number(won));
    const films=links(html).filter(url=>url.includes('back=diary'));
    const expected=open?[ctx.link('opening',c.id,{back:'diary'})]:[];
    if(won)expected.push(ctx.link('closing',c.id,{back:'diary'}));
    assert.deepEqual(films,expected);
    if(!open)assert.ok(links(html).includes(ctx.link('atlas',road[n]||road.at(-1))));
    for(const screen of ['opening','closing']){
     const replay=markup(read(screen,c.id,'diary'));
     assert.equal(replay.includes('vb-spoken'),screen==='opening'?open:won);
     assert.deepEqual([...new Set(links(replay))],[ctx.link('diary',c.id)]);
    }
   }
  }
 });

 test('V'+edition+' diary preserves unfinished battles and out-of-order victories without advancing the road',()=>{
  const read=library(edition,['lastkey','toll'],['glass','salvage']);
  for(const c of chapters){
   const html=markup(read('diary',c.id));
   assert.equal(html.includes('data-page-link="opening"'),['feast','glass','lastkey','salvage','toll'].includes(c.id));
   assert.equal(html.includes('data-page-link="closing"'),['lastkey','toll'].includes(c.id));
   assert.ok(!html.includes('screen=battle'));
  }
 });

 test('V'+edition+' campaign films and diary films have independent exits for every chapter',()=>{
  const read=library(edition,chapters.map(c=>c.id));
  for(const c of chapters){
   const ctx=read('diary',c.id);
   for(const phase of ['opening','closing']){
    const replay=markup(read(phase,c.id,'diary'));
    assert.match(replay,/vb-spoken/);
    assert.ok(links(replay).every(url=>url===ctx.link('diary',c.id)));
    assert.match(replay,/aria-live="polite"/);
    assert.match(replay,/data-skip/);
   }
   assert.ok(links(markup(read('opening',c.id))).includes(ctx.link('battle',c.id)));
  }
  const fresh=library(edition);
  for(const c of story)assert.match(markup(fresh('opening',c.id)),/vb-spoken/);
  for(const c of contracts)assert.match(markup(fresh('opening',c.id)),/vb-missing/);
 });
}
