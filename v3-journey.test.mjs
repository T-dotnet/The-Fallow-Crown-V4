import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {shells} from './tools/stage-journey.mjs';
import {campaign3,campaignPath,route} from './dist/v3/routes.mjs';
import {sceneRoute} from './dist/v2/scene/route.mjs';
import {travel,battleIds} from './dist/v2/acts/profile.mjs';
import {describe} from './dist/v2/menu/records.mjs';
import {mapRoad} from './dist/v2/map/road.mjs';
import {pathFor} from './dist/prologue/chronicle.mjs';
import {chapters} from './dist/shrine/chronicle.mjs';
import {winterRoute} from './dist/shrine/winter-story.mjs';
import {laterShelf,lanternRoute} from './dist/shrine/later-chapters.mjs';
import {openCampaign} from './dist/varda/save.mjs';

const root=new URL('./dist/',import.meta.url),origin='https://crown.invalid';
const path=x=>new URL(x,origin);
const browse=url=>(globalThis.location=path(url));
const turn=third=>(globalThis.document={documentElement:{dataset:third?{campaign:'true',edition:'v3'}:{}}});
const file=name=>readFileSync(new URL(name,root),'utf8');
const book=()=>{const data=new Map();return {
 getItem:key=>data.get(key)??null,setItem:(key,value)=>data.set(key,String(value)),removeItem:key=>data.delete(key)
}};
const story=[...chapters,...winterRoute];
test('All V3 campaign shells are current and fetch their local scripts and styles under the correct base',()=>{
 const found=new Set();
 for(const {file:name,html} of shells()){
  assert.ok(!found.has(name),name);
  found.add(name);
  assert.equal(file(name),html,'Regenerate '+name+' with node tools/stage-journey.mjs');
  assert.match(html,/<html [^>]+data-edition="v3" data-campaign="true"/);
  const base=new URL(html.match(/<base href="([^"]+)"/)?.[1]||'/'+name,origin);
  const refs=[...html.matchAll(/<(?:script|img|link)\b[^>]*?\s(?:src|href)="([^"]+)"/g),
   ...html.matchAll(/\b(?:from\s*|import\(['"]?)(?:['"])?(\.{0,2}\/[^'"]+\.mjs)['"]/g)];
  assert.ok(refs.length,name);
  for(const [,ref] of refs){
   const url=new URL(ref,base);
   if(url.origin!==origin)continue;
   assert.ok(existsSync(new URL(url.pathname.slice(1),root)),name+' → '+url.pathname);
  }
  for(const [,ref] of html.matchAll(/<a\b[^>]*?\shref="([^"]+)"/g)){
   const address=new URL(ref,base);
   assert.doesNotMatch(address.pathname,/^\/(?:v2|lantern|varda|prologue)\//,name+' → '+ref);
  }
 }
 assert.equal(found.size,15);
 assert.equal(file('v3/index.html'),file('v3/menu/index.html'));
 assert.doesNotMatch(file('v3/index.html'),/The Sunken Choir/);
 assert.doesNotMatch(file('v2/menu/index.html'),/The Sunken Choir/);
 assert.doesNotMatch(file('v3/glassfen/index.html'),/data-campaign="true"/);
});

test('V3 shares a campaign with V2 and leaves classic routes, asset URLs and standalone Glassfen alone',()=>{
 for(const page of ['/v2/menu/','/v2/acts/#ford','/varda/?v=2&screen=town','/lantern/?screen=map&v=2']){
  turn(false);
  assert.equal(campaign3(),false);
  assert.equal(route(page),page);
  turn(true);
  assert.equal(campaign3(),true);
  assert.match(route(page),/^\/v3\//);
  assert.equal(route(route(page)),route(page));
 }
 for(const ref of ['/lantern/?v=1&battle=quarry','/varda/?screen=town&v=1','/prologue/?v=1',
  '/v2/acts/atlas.mjs','/prologue/home.webp','/v2/scene/player.css','/lantern/art/kiln.webp','/v3/glassfen/']){
  assert.equal(route(ref,true),ref);
 }
 assert.equal(campaignPath('/v3/town/'),'/v2/town/');
 assert.equal(route('/v2/glassfen/?journey=1'),'/v3/first/?journey=1');
});

test('New Game passes through the long opening and returns to Glassfen. A diary replay returns to its own page',()=>{
 turn(true);browse('/v3/');
 const prologue=describe({profile:{},victories:[],opening:'prologue'}).href;
 assert.equal(prologue,'/v3/prologue/?v=3');
 const first=pathFor(path(prologue).search);
 assert.equal(first.href,'/v3/scene/?battle=glassfen&when=in');
 assert.equal(sceneRoute(path(first.href).search).destination,'/v3/first/?journey=1');
 assert.equal(pathFor('?v=3&replay=1&edition=complete').href,'/v3/diary/?edition=complete#prologue');
 assert.equal(describe({profile:{},victories:[],opening:'glassfen'}).href,first.href);
});

test('Every early battle opens on its own film and offers an independent opening and closing replay',()=>{
 turn(true);globalThis.localStorage=book();browse('/v3/acts/');
 assert.equal(battleIds.length,18);
 for(const id of battleIds){
  const next=travel(id,'atlas');
  assert.equal(next.launch,'/v3/scene/?battle='+id+'&when=in');
  const first=sceneRoute(path(next.launch).search);
  assert.equal(first.destination,next.battle);
  assert.ok(first.film);
  for(const when of ['in','out']){
   const replay=sceneRoute('?battle='+id+'&when='+when+'&back=diary');
   assert.ok(replay.film);
   assert.equal(replay.destination,'/v3/diary/#'+id+'-'+when);
   assert.equal(sceneRoute('?battle='+id+'&when='+when+'&back=chapters').destination,'/v3/acts/#'+id);
  }
 }
});
test('Every story victory leads to the following V3 map with the correct introduction, including the act boundaries',()=>{
 turn(true);const memory=book();globalThis.localStorage=memory;
 for(const [index,c] of story.entries()){
  memory.setItem('fallow.v2.victories',JSON.stringify(story.slice(0,index+1).map(c=>c.id)));
  const dest=sceneRoute('?when=out&battle='+c.id).destination;
  const next=story[index+1];
  if(!next){assert.equal(dest,'/v3/varda/?v=3');continue}
  assert.equal(dest,'/v3/map/?battle='+next.id+'&from='+c.id);
  browse(dest);
  const map=mapRoad(location.search,memory);
  assert.equal(map.initial.id,next.id);
  assert.equal(map.initial.primary.url,'/v3/scene/?battle='+next.id+'&when=in');
  assert.equal(map.back,'/v3/menu/');
 }
});

test('Map → tavern → jobs → market → bag backtracks to the field without entering the standalone demo',()=>{
 turn(true);globalThis.localStorage=book();
 for(const id of ['glassfen','ford','thresh']){
  browse('/v3/map/?battle='+id+'&back=battle');
  const original=travel(id,'map');
  const visit=href=>{browse(href);return travel()};
  const tavern=visit(original.tavern),jobs=visit(tavern.jobs),shop=visit(jobs.market);
  assert.equal(shop.backRoom,'jobs');
  assert.equal(shop.jobs,shop.back);
  assert.match(shop.jobs,/tab=bag/);
  const bag=visit(shop.jobs);
  assert.equal(bag.backRoom,'tavern');
  assert.equal(visit(bag.back).back,original.map);
  browse(original.map);
  assert.equal(mapRoad(location.search).back,original.battle);
 }
});
test('Later V3 chapter routes retain edition on direct entry, skip and return. V1 keeps its own links',()=>{
 turn(true);const store=book();
 const city=openCampaign('?v=3&screen=atlas&battle=feast',store);
 assert.equal(city.menu,'/v3/menu/');
 for(const screen of ['atlas','opening','battle','closing','diary','jobs','town']){
  const href=path(city.link(screen,'feast'));
  assert.equal(href.pathname,'/v3/varda/');
  assert.equal(href.searchParams.get('v'),'3');
 }
 const final=laterShelf('2',store);
 for(const id of ['quarry','rimeway','stormlift','firebird','rampart','seedvault','daybreak']){
  assert.equal(final.launch(id),'/v3/lantern/?v=3&screen=scene&battle='+id);
  assert.equal(final.preview(id),final.launch(id)+'&replay=1&back=chapters');
  assert.match(lanternRoute('1','scene',id),/^\/lantern\/\?v=1&/);
 }
 // The village requests are absent from the main chapter shelf. Kiln
 // in Chalk Hollow has a different story than the Act I battle of that name.
 for(const id of ['kiln','mooring']){
  assert.equal(final.launch(id),undefined);
  assert.equal(route('/lantern/?v=2&screen=scene&battle='+id+'&back=village'),
   '/v3/lantern/?v=3&screen=scene&battle='+id+'&back=village');
 }
});
