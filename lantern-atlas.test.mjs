import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {route,markup} from './dist/lantern/atlas.mjs';
import {paintingFor} from './dist/lantern/atlas-paint.mjs';
import {goldLeaf} from './dist/lantern/atlas-ink.mjs';
import {acts,chapters} from './dist/lantern/story.mjs';

const anchors=html=>Array.from(html.matchAll(/data-anchor="([^"]+)"/g),m=>m[1]);
const links=html=>Array.from(html.matchAll(/data-page-link="([^"]+)"/g),m=>m[1]);
test('Close-up gilding is a separate, non-interactive sheet for each original painting',()=>{
 const paintings=acts.map(({act})=>{
  const list=chapters.filter(c=>c.act===act);
  const regular=paintingFor(act,list),practice=paintingFor(act,list,[list.at(-1).id]);
  const svg=goldLeaf(regular.act);
  assert.equal(svg,goldLeaf(practice.act));
  assert.notDeepEqual(regular.tide,practice.tide);
  assert.match(svg,/viewBox="0 0 1672 941"/);
  assert.match(svg,/aria-hidden="true"/);
  assert.match(svg,/pointer-events:none/);
  assert.doesNotMatch(svg,/NaN|undefined|Infinity|<(?:image|script|animate|text)\b|href=/);
  assert.match(svg,/<path d="M/);
  return svg;
 });
 assert.notEqual(paintings[0],paintings[1]);
});

for(const {act,numeral,name} of acts){
 const list=chapters.filter(c=>c.act===act),ids=list.map(c=>c.id);
 test('Act '+numeral+' reveals the next painted district and only plays its arrival on a fresh victory',()=>{
  for(let i=0;i<=list.length;i++){
   const cleared=ids.slice(0,i);
   const profile=Object.freeze({cleared:Object.freeze([...cleared,'feast'])});
   const chapter=ids[i]||ids.at(-1);
   const road=route({act,profile,from:ids[i-1],chapter,edition:1});
   assert.equal(road.departed,i&&i<list.length?ids[i-1]:'');
   assert.equal(route({act,profile,chapter}).departed,'');
   const html=markup(road),revealed=ids.slice(0,i+1);
   assert.deepEqual(anchors(html),[...revealed,'town']);
   assert.equal(html.match(/aria-current="location"/g)?.length,1);
   assert.ok(html.includes('<h2>'+name+'</h2>'));
   assert.ok(html.includes('Act '+numeral+' · '+i+' of '+list.length+' victories'));
   assert.equal(links(html).includes('ending'),i===list.length);
   assert.equal(html.includes('aria-label="Replay battle"'),i===list.length);
   assert.equal(html.includes('aria-label="Enter battle"'),i!==list.length);
   const sheet=paintingFor(act,list,road.isolated);
   assert.equal(Boolean(sheet.tide[i]),i<list.length-1);
   assert.equal(sheet.rose,false);
   assert.ok(existsSync(new URL(sheet.src)));
   assert.deepEqual(sheet.sites,[ids[0],'town',...ids.slice(1)]);
   assert.equal(sheet.lifts.length,list.length-1);
   assert.equal(sheet.roads.length,list.length);
   assert.equal(sheet.seals.length,sheet.sites.length);
   for(const [index,id] of sheet.sites.entries()){
    const [x,y]=sheet.coords[id];
    assert.ok(x>.05&&x<.95&&y>sheet.seals[index][1]/941&&y<.94,id);
   }
  }
 });

 test('Act '+numeral+' keeps bookmarked and ongoing battles accessible without opening their intervening roads',()=>{
  const profile=Object.freeze({cleared:Object.freeze(['glassfen']),battle:Object.freeze({id:ids.at(-1)})});
  const road=route({act,chapter:ids[0],profile,edition:2}),html=markup(road);
  assert.deepEqual(road.isolated,[ids.at(-1)]);
  assert.deepEqual(anchors(html),[ids[0],ids.at(-1),'town']);
  assert.equal(road.frontier.id,ids[0]);
  assert.ok(links(html).includes('resume'));
  const current=route({act,profile,edition:2});
  assert.equal(current.current.id,ids.at(-1));
  assert.match(markup(current),/aria-label="Resume battle"/);
  const practice=route({act,chapter:ids.at(-1),profile:{cleared:[]},edition:1});
  assert.deepEqual(practice.isolated,road.isolated);
  assert.ok(!!paintingFor(act,list,practice.isolated).tide[0]);
  assert.doesNotMatch(markup(practice),/Watch ending|Replay battle|Resume battle/);
  assert.equal(practice.departed,'');
 });

 for(const edition of [1,2])test('Act '+numeral+' V'+edition+' uses campaign controls, gems and the correct edition shortcuts',()=>{
  const road=route({act,edition,profile:{cleared:chapters.map(c=>c.id)},back:'battle'});
  for(const chapter of list){
   const html=markup(road,chapter);
   const header=html.match(/<header[^]*?<\/header>/)[0];
   const sidebar=html.match(/<div class="map-links">[^]*?<\/div>/)[0];
   const menu=html.match(/<dialog[^]*?<\/dialog>/)[0];
   const footer=html.match(/<footer[^]*?<\/footer>/)[0];
   assert.match(header,/aria-label="Return to battle"/);
   assert.match(header,/aria-label="8 gems · Fit gems"/);
   assert.doesNotMatch(header,/sigil-coin/);
   assert.match(footer,/sigil-replay[^]*?<\/svg>.*Replay/);
   assert.equal(links(header).includes('save'),edition===1);
   assert.equal(links(sidebar).includes('chapters'),edition===1);
   assert.ok(links(sidebar).includes(act===4?'nextAct':'previousAct'));
   for(const page of ['chapters','diary','save','load','menu','scene','ending','previousAct'])assert.ok(links(menu).includes(page),page);
   assert.equal(links(menu).includes('nextAct'),act===4);
   assert.deepEqual(links(footer),['village','battle']);
   assert.ok(links(header).includes('gems'));
   assert.ok(links(menu).includes('prelude'));
   assert.match(footer,act===4?/Chalk Hollow/:/Ferry Steps/);
   assert.ok(footer.includes(chapter.title)&&footer.includes(chapter.goal));
   assert.match(footer,/<span class="sup">Battle [IV]+ · [^·<]+<\/span>/);
   assert.doesNotMatch(html,/undefined|NaN/);
  }
 });
}

test('Lantern Gate keeps the master painting when zoomed, with no mismatched close-up',()=>{
 const list=chapters.filter(c=>c.act===4);
 assert.ok(!paintingFor(4,list).panels.some(p=>p.key==='firebird'));
});
