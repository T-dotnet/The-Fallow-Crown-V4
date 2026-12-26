import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import vm from 'node:vm';
import {Group,ShaderMaterial} from './dist/shrine/vendor/three.module.min.js';
import {makeFoes} from './dist/lantern/foes.mjs';
import {bodies,body} from './dist/dungeon/bodies/index.mjs';
import {carve} from './dist/v4/diorama/lantern/carve.mjs';
import {isPainted,isV4} from './dist/v3/routes.mjs';

const site='https://example.test/a/b/';
function compass(file){
 const seen=[],real=new URL(site+'game/'+file);
 real.assign=v=>seen.push(v);real.replace=v=>seen.push(v);real.reload=()=>{};
 const window={location:real},context={window,URL,URLSearchParams,seen,console,
  document:{referrer:'',documentElement:{dataset:{}},querySelectorAll:()=>[],addEventListener(){}},
  history:{state:null,pushState(){},replaceState(){}},addEventListener(){},localStorage:{getItem:()=>null}};
 Object.assign(window,context);
 vm.runInNewContext(readFileSync('dist/v4/diorama/campaign/compass.js','utf8'),context);
 return {place:window.__place,to(href){seen.length=0;window.__place.assign(href);return seen[0].slice(site.length)}};
}

test('the packaged campaign finds a file for every address the game asks for',()=>{
 const {place,to}=compass('map.html');
 assert.equal(place.pathname,'/v3/map/');
 for(const [href,file] of [
  ['/v3/menu/','menu.html'],['/v2/prologue/','prologue.html'],['/v3/map/?act=2','map.html?act=2'],
  ['/v4/first/','first.html'],['/v2/','choir.html'],
  ['/v3/acts/battle.html?battle=bell','act.html?battle=bell'],['/v3/acts/','chapters.html'],
  ['/v3/varda/?screen=battle&battle=gate','ward.html?screen=battle&battle=gate'],
  ['/v3/varda/?screen=map','varda.html?screen=map'],
  ['/v3/lantern/?screen=battle&battle=quarry','works.html?screen=battle&battle=quarry'],
  ['/v3/lantern/?screen=battle&battle=firebird','phoenix.html?screen=battle&battle=firebird'],
  ['/v3/lantern/?screen=battle&battle=firebird&heroic=1','works.html?screen=battle&battle=firebird&heroic=1'],
  ['/v4/dungeon/','dungeon.html'],['/v4/dungeon/?screen=battle','dungeon.html?screen=battle']
 ])assert.equal(to(href),'game/'+file,href);
 assert.match(to('/v3/jobs/'),/^game\/company\.html\?room=/);
 assert.match(to('/v3/lantern/?screen=gems'),/^game\/company\.html\?.*tab=gems/);
});

test('a gallery visit stays in its own village, including the later service pages',()=>{
 const varda=compass('varda.html?study=1&battle=feast&screen=town');
 assert.equal(varda.place.study,true);
 for(const screen of ['town','market','tavern','workshop','contracts']){
  assert.equal(varda.to('/v3/varda/?screen='+screen+'&battle=feast'),
   'game/varda.html?screen='+screen+'&battle=feast&study=1');
 }
 for(const battle of ['quarry','mooring']){
  const port=compass('lantern.html?study=1&battle='+battle+'&screen=village');
  assert.equal(port.to('/v3/lantern/?screen=village&battle='+battle),
   'game/lantern.html?screen=village&battle='+battle+'&study=1');
  assert.equal(port.to('/v3/map/'),'game/gallery.html');
 }
 const river=compass('village.html?region=1&study=1');
 assert.equal(river.to('/v4/town/?region=2'),'game/village.html?region=2&study=1');
 assert.equal(river.to('/v4/town/'),'game/village.html?study=1');
});

test('every patrol of Acts IV and V is finished once, at a bounded weight',async()=>{
 for(const id of ['quarry','rimeway','stormlift']){
  const art={actors:new Group(),paint:new ShaderMaterial({uniforms:{clockTime:{value:0}}})};
  const foes=await makeFoes(art,{id},{units:['mire','extra','thorn'].map(id=>({id,side:'enemy'}))});
  for(const a of Object.values(foes)){
   const count=()=>{let n=0;a.root.traverse(o=>{if(o.isMesh){assert.ok(o.geometry.attributes.position.array.every(Number.isFinite),a.type);n+=o.geometry.attributes.position.count/3}});return n};
   const before=count();carve(a);const after=count();
   assert.ok(after>=before,a.type);
   assert.ok(after<9e4,a.type+' '+after);
  }
 }
});

test('every creature under the river takes the same finish',()=>{
 for(const type of Object.keys(bodies)){
  const paint=new ShaderMaterial({uniforms:{clockTime:{value:0}}}),actor=carve(Object.assign(body({actors:new Group(),paint},type),{type}));
  let n=0;actor.root.traverse(o=>{if(o.isMesh){assert.ok(o.geometry.attributes.position.array.every(Number.isFinite),type);n+=o.geometry.attributes.position.count/3}});
  assert.ok(n<9e4,type+' '+n);
 }
});

test('the packaged films take the V4 paint and keep their V3 addresses',t=>{
 const had=globalThis.document;t.after(()=>{globalThis.document=had});
 const page=dataset=>{globalThis.document={documentElement:{dataset}};return [isPainted(),isV4()]};
 assert.deepEqual(page({paint:'v4'}),[true,false]);
 assert.deepEqual(page({illumination:'v4'}),[true,true]);
 assert.deepEqual(page({edition:'v3'}),[false,false]);
 const packager=readFileSync('tools/stage-diorama.mjs','utf8');
 assert.match(packager,/\['prologue','scene','varda','lantern'\]\.includes\(name\)/);
 assert.match(packager,/data-paint="v4"/);
});

test('the packaged films borrow the giants, lords and firebird of the dioramas',()=>{
 const stage=readFileSync(new URL('./tools/stage-diorama.mjs',import.meta.url),'utf8');
 const table=stage.slice(stage.indexOf('const own={'),stage.indexOf('// The replacements build on the originals'));
 const swaps=[...table.matchAll(/'(\/[^']+\.mjs)':'([^']+)'/g)];
 assert.ok(swaps.length>=11);
 for(const [,from,to] of swaps){
  assert.ok(existsSync(new URL('./dist'+from,import.meta.url)),from);
  assert.ok(existsSync(new URL('./dist/v4/diorama/'+to,import.meta.url)),to);
 }
 for(const name of ['colossus','thresher-rig'])assert.ok(swaps.some(([,from])=>from==='/shrine/'+name+'.mjs'),name);
 for(const name of ['cast','foes','bird-actor','phoenix'])assert.ok(swaps.some(([,from])=>from==='/lantern/'+name+'.mjs'),name);
});

test('Version 5 packs the dungeon and finds it from the title',()=>{
 const stage=readFileSync(new URL('./tools/stage-diorama.mjs',import.meta.url),'utf8');
 assert.match(stage,/dungeon:V\+'dungeon\/index\.html'/);
 assert.equal(compass('dungeon.html').place.pathname,'/v4/dungeon/');
 // The title is V4's cover, under this edition's name.
 assert.match(stage,/menu:'\/v4\/menu\/index\.html'/);
 const title=readFileSync(new URL('./dist/v4/menu/index.html',import.meta.url),'utf8');
 assert.match(title,/folio-number" aria-label="Version 5"/);
 for(const id of ['new','save','load','chapters','settings','guide'])assert.ok(title.includes('id="'+id+'"'),id);
 assert.doesNotMatch(title,/id="map"|World Map|v4\/summons\//);
 // Modules left out of the other pages must exist under the names given.
 const names=stage.match(/const below=\[(.*?)\]/)[1].match(/[\w/]+/g);
 assert.equal(names.length,5);
 // The chapter list needs the run and the plan of each floor.
 for(const name of ['run','generator','bestiary','shelf'])assert.ok(!names.includes(name),name);
 for(const name of names)assert.ok(existsSync(new URL('./dist/dungeon/'+name+'.mjs',import.meta.url)),name);
});
