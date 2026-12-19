import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {entry,begin,district} from './dist/varda/loading.mjs';
import {chapters} from './dist/varda/story.mjs';

function shell(){
 const elements={};
 const querySelector=id=>elements[id]??={
  style:{},hidden:true,firstElementChild:{style:{}},attributes:{},querySelector,
  setAttribute(key,value){this.attributes[key]=value}
 };
 const assets=[];
 return {dataset:{},querySelector,assets,
  ownerDocument:{getElementById(){},createElement(tag){
   assert.equal(tag,'img');
   return {style:{},set src(value){assets.push(value)},remove(){this.isConnected=false}};
  }},
  prepend(image){this.plate=image;image.isConnected=true}
 };
}
const ctx=(edition,chapter,screen='battle')=>({edition,chapter,screen,
 menu:edition==='1'?'/crown.html?screen=title':'/v2/menu/',link:page=>'/varda/?v='+edition+'&screen='+page+'&battle='+chapter.id});

test('Each Varda battle shows one high-priority plate and the same inscription in both editions',()=>{
 const locations={courier:'witness',salvage:'feast',toll:'lastkey'};
 for(const chapter of chapters){
  const {crop,image}=district(chapter);
  assert.ok(existsSync(new URL('./dist'+image,import.meta.url)),image);
  assert.equal(image,'/shrine/art/atlas-'+(locations[chapter.id]||chapter.id)+'.webp');
  assert.match(crop,/^[\d.]+% [\d.]+%$/);
  for(const v of ['1','2']){
   const load=shell();
   begin(load,new URLSearchParams({screen:'battle',v,battle:chapter.id}));
   assert.equal(load.querySelector('h1').textContent,chapter.title);
   entry(load,ctx(v,chapter));
   assert.deepEqual(load.assets,[image]);
   assert.equal(load.plate.fetchPriority,'high');
   assert.equal(load.plate.decoding,'async');
   assert.equal(load.plate.style.objectPosition,crop);
   assert.equal(load.dataset.edition,v);
   if(chapter.contract)assert.equal(load.querySelector('small').innerHTML,'Act III <b>✦</b> Tavern contract');
   assert.equal(load.querySelector('#loading').textContent,chapter.location);
  }
 }
});
test('Varda uses the shared battle arrival and keeps the Act I inscription, frame and gold rule',()=>{
 const html=readFileSync(new URL('./dist/varda/index.html',import.meta.url),'utf8');
 assert.match(html,/href="\.\.\/shrine\/arrival\.css"/);
 assert.match(html,/<small>Act III <b>✦<\/b> A Queen for an Hour<\/small>/);
 assert.match(html,/<p id="loading" role="status">/);
 assert.doesNotMatch(html,/arrival-seal/);
 const style=readFileSync(new URL('./dist/shrine/arrival.css',import.meta.url),'utf8');
 assert.match(style,/clamp\(32px,8vmin,89px\)/);
 assert.match(style,/max-aspect-ratio:1\/1/);
 assert.match(style,/width:70vw/);
 assert.match(style,/inset:max\(9px,2vmin\)/);
 // hud.css loads after this sheet and limits generic #load images to 25vw.
 assert.match(style,/:is\(#load,#veil\)\.battle-arrival \.battle-paint\{[^}]*max-width:none/);
});
test('Missing paint can fall back to the local city once and never starts work after entry',()=>{
 const chapter=chapters.find(c=>c.id==='dye');
 const load=shell();
 const status=entry(load,ctx('1',chapter));
 load.plate.onerror();
 assert.deepEqual(load.assets,['/shrine/art/atlas-dye.webp','/varda/varda.webp']);
 load.plate.onerror();
 assert.equal(load.plate.isConnected,false);
 status.step('cast');
 assert.equal(load.querySelector('#loading').textContent,'Kindling the lamps');
 for(const hidden of [true,false]){
  const late=shell();
  entry(late,ctx('2',chapter));
  if(hidden)late.hidden=true;else late.plate.remove();
  late.plate.onerror();
  assert.equal(late.assets.length,1);
 }
});
test('A direct link waits for a valid saved battle, and non-battle routes request no extra painting',()=>{
 const active=chapters.find(c=>c.id==='dye');
 const load=shell();
 begin(load,new URLSearchParams('screen=battle&v=1&battle=missing'));
 assert.equal(load.assets.length,0);
 entry(load,ctx('1',active));
 assert.equal(load.querySelector('h1').textContent,'Indigo Tide');
 for(const screen of ['atlas','opening','jobs','workshop','save','load','diary']){
  const other=shell(),c=ctx('2',active,screen);
  begin(other,new URLSearchParams({screen,battle:active.id}));
  const status=entry(other,c);
  status.step('scene');
  assert.equal(other.assets.length,0);
  assert.equal(other.querySelector('#progress').hidden,true);
  status.fail('Offline');
  assert.equal(other.querySelector('a').href,c.menu);
 }
});
test('The gold line advances only at completed stages. A context loss restores the atlas escape',()=>{
 const load=shell(),c=ctx('2',chapters[0]),{step,fail}=entry(load,c);
 const bar=load.querySelector('#progress');
 const stages=['entry','hud','scene','paint','cast','effects','ready'];
 for(const [i,id] of stages.entries()){
  step(id);
  step('unrelated');step('entry');
  assert.equal(bar.attributes['aria-valuenow'],i+1);
  assert.equal(bar.attributes['aria-valuemax'],stages.length);
  assert.equal(bar.hidden,false);
 }
 assert.equal(bar.firstElementChild.style.width,'100%');
 load.hidden=true;
 fail('Graphics unavailable.');
 step('ready');
 assert.equal(load.hidden,false);
 assert.equal(bar.hidden,true);
 assert.equal(load.querySelector('#loading').textContent,'Graphics unavailable.');
 assert.equal(load.querySelector('#rescue').hidden,false);
 assert.equal(load.querySelector('a').href,c.link('atlas'));
});
test('Rendering milestones follow actual texture, cast and light setup',()=>{
 const source=readFileSync(new URL('./dist/varda/scene.mjs',import.meta.url),'utf8');
 const stages=['await makePaint(canvas,courtFinish)',"step('paint')",'cast(art,board,state)',"step('cast')",'court.ready',"step('effects')"];
 let previous=-1;
 for(const id of stages){
  const found=source.indexOf(id);
  assert.ok(found>previous,id);previous=found;
 }
});
