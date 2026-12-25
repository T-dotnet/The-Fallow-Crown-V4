import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {illuminatedPages} from './tools/stage-v4.mjs';
import {campaign3,route,saveEdition,fieldDiary,chronicleReturn} from './dist/v3/routes.mjs';
import {describe,snapshot} from './dist/v2/menu/records.mjs';
import {travel,battleIds} from './dist/v2/acts/profile.mjs';
import {pathFor} from './dist/prologue/chronicle.mjs';
import {sceneRoute} from './dist/v2/scene/route.mjs';
import {openCampaign} from './dist/varda/save.mjs';
import {laterShelf} from './dist/shrine/later-chapters.mjs';
import {choice,links} from './dist/v3/heroic/choice.mjs';
import {contents} from './dist/shrine/diary-render.mjs';
import {returnLink,returnInHistory} from './dist/v3/summons/catalogue.mjs';
import {chapterPainting} from './dist/shrine/campaign-art.mjs';
import {chapters} from './dist/shrine/chronicle.mjs';
import {northernChapters} from './dist/shrine/winter-story.mjs';
import {chapters as cityChapters} from './dist/varda/story.mjs';
import {chapters as lateChapters,contracts} from './dist/lantern/story.mjs';
import {district} from './dist/varda/loading.mjs';
import {paintedPortrait} from './dist/shrine/portraits.mjs';
import {headshot} from './dist/varda/town-faces.mjs';
import {turnStrip,actor} from './dist/v3/command/field.mjs';

const dist=new URL('./dist/',import.meta.url);
const read=file=>readFileSync(new URL(file,dist),'utf8');
const url=href=>new URL(href,'https://crown.invalid/');
function visit(t){
 const data=new Map(),dataset={edition:'v3',campaign:'true',illumination:'v4'};
 const env={document:{documentElement:{dataset}},location:url('/v4/'),
  localStorage:{getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k)}};
 for(const [key,value] of Object.entries(env)){
  const old=Object.getOwnPropertyDescriptor(globalThis,key);
  Object.defineProperty(globalThis,key,{value,writable:true,configurable:true});
  t.after(()=>old?Object.defineProperty(globalThis,key,old):delete globalThis[key]);
 }
 return dataset;
}

test('V4 starts with Gentle focus and cycles its own modes without changing V3 preferences',async t=>{
 visit(t);
 const {readLens,nextLens,storeLens}=await import('./dist/v3/lens/settings.mjs?v4');
 localStorage.setItem('fallow.v3.lens','action');
 localStorage.setItem('fallow.v4.lens','action');
 for(const mode of ['gentle','action','sharp','low']){
  assert.equal(readLens(),mode);
  assert.ok(storeLens(nextLens(mode)));
 }
 assert.equal(readLens(),'gentle');
 assert.equal(localStorage.getItem('fallow.v3.lens'),'action');
});

test('The V4 campaign uses current entry pages and shared assets with local document destinations',()=>{
 const pages=[...illuminatedPages()];
 assert.equal(pages.length,15);
 const cover=read('v4/index.html');
 // The map opens from Chapters, and the summons from the diary.
 assert.doesNotMatch(cover,/World Map|v4\/summons\//);
 pages.push({file:'v4/index.html',html:cover},{file:'v4/menu/index.html',html:cover});
 for(const {file,html} of pages){
  assert.equal(read(file),html,'Regenerate '+file+' with node tools/stage-v4.mjs');
  assert.match(html,/<html\b[^>]+data-illumination="v4"/);
  assert.equal(html.includes('data-campaign="true"'),file!=='v4/glassfen/index.html',file);
  assert.match(html,/href="\/v4\/icon.css"/);
  const base=url(html.match(/<base href="([^"]+)"/)?.[1]||file);
  for(const [,tag,ref] of html.matchAll(/<(a|script|link|img)\b[^>]*?\s(?:href|src)="([^"]+)"/g)){
   const {origin,pathname}=new URL(ref,base);
   if(origin!==base.origin)continue;
   if(tag==='a')assert.doesNotMatch(pathname,/^\/(?:v2|v3|varda|lantern|prologue)\//,file+' → '+ref);
   const path=pathname.slice(1)+(pathname.endsWith('/')?'index.html':'');
   assert.ok(existsSync(new URL(path,dist)),file+' → '+pathname);
  }
 }
});

test('One saved prologue opens in each edition without migrating the slot or rewriting classic links',t=>{
 const dataset=visit(t);
 localStorage.setItem('fallow.v2.profile','{}');
 localStorage.setItem('fallow.v2.opening','prologue');
 assert.equal(saveEdition(2),'Version 4a · Shares saves with V2 and V3');
 assert.equal(describe(snapshot()).href,'/v4/prologue/?v=3');
 assert.equal(pathFor('?v=3').href,'/v4/scene/?battle=glassfen&when=in');
 assert.equal(pathFor('?v=3&replay=1').href,'/v4/diary/#prologue');
 assert.equal(route('/v2/glassfen/?journey=1'),'/v4/first/?journey=1');
 assert.equal(route('/v2/'),'/v4/choir/');
 for(const ref of ['/v2/map/map.css','/v3/lens/lens.css','/lantern/?v=1','/v4/menu/'])assert.equal(route(ref),ref);
 delete dataset.illumination;
 assert.equal(describe(snapshot()).href,'/v3/prologue/?v=3');
 delete dataset.campaign;
 assert.equal(campaign3(),false);
 assert.equal(describe(snapshot()).href,'/prologue/?v=2');
});

test('Early battles, previews and village detours return to the selected V4 encounter',t=>{
 visit(t);
 for(const id of battleIds){
  location.href=url('/v4/map/?battle='+id+'&back=battle');
  const path=travel(id,'map');
  assert.equal(path.launch,'/v4/scene/?battle='+id+'&when=in');
  assert.equal(sceneRoute(url(path.launch).search).destination,path.battle);
  assert.match(path.battle,/^\/v4\//);
  assert.equal(sceneRoute('?battle='+id+'&back=chapters').destination,'/v4/acts/#'+id);
  const enter=href=>{location.href=url(href);return travel()};
  const inn=enter(path.tavern),jobs=enter(inn.jobs),market=enter(jobs.market);
  assert.equal(jobs.backRoom,'tavern');
  assert.equal(market.backRoom,'jobs');
  assert.equal(enter(enter(market.back).back).back,path.map);
 }
 assert.equal(sceneRoute('?battle=thresh&when=out').destination,'/v4/varda/?v=3');
});

test('Varda, the late campaign, Heroic challenges and diary returns stay in V4',t=>{
 visit(t);
 const city=openCampaign('?v=3&screen=atlas&battle=feast',localStorage);
 assert.equal(city.menu,'/v4/menu/');
 for(const screen of ['atlas','town','opening','battle','closing','jobs','save','diary'])
  assert.equal(url(city.link(screen,'feast')).pathname,'/v4/varda/');
 const shelf=laterShelf('2',localStorage);
 for(const id of ['quarry','rimeway','stormlift','daybreak']){
  assert.equal(shelf.launch(id),'/v4/lantern/?v=3&screen=scene&battle='+id);
  assert.deepEqual(links(choice(id,{}),'chapters'),{});
  const won=choice(id,{cleared:[id],heroic:{cleared:[id]}});
  for(const href of Object.values(links(won,'chapters')))assert.match(href,/^\/v4\/lantern\/\?v=3&/);
 }
 for(const act of [3,4,5]){
  const chapter=url(fieldDiary(act,true)),area=act===3?'varda':'lantern';
  assert.equal(chapter.pathname,'/v4/'+area+'/');
  assert.equal(chronicleReturn(area,chapter.searchParams).href,'/v4/diary/?edition=complete#act-'+act);
 }
});

test('Gallery links remember the edition, the caller and the selected Heroic reward',t=>{
 visit(t);
 assert.match(contents([],false,true),/href="\/v4\/summons\/\?back=diary&amp;edition=complete"/);
 assert.deepEqual(returnLink(''),{href:'/v4/menu/',label:'Version 4a menu'});
 assert.equal(returnLink('?back=diary&edition=complete').href,'/v4/diary/?edition=complete');
 const q='?back=relics&from=quarry&panel=heroic&reward=rimeway';
 const ref=returnLink(q).href,gallery=url('/v4/summons/'+q);
 assert.equal(ref,'/v4/lantern/?v=3&screen=relics&battle=quarry&panel=heroic&reward=rimeway');
 assert.equal(returnInHistory(gallery,url(ref).href,2),true);
 assert.equal(returnInHistory(gallery,url('/v3/lantern/').href,2),false);
});

const encounters=[...chapters,...northernChapters,...cityChapters,...lateChapters,...contracts,{id:'choir'}];
test('V4 gives every battle and contract its own local painting, including the two kilns',t=>{
 visit(t);
 const paths=encounters.map(chapterPainting);
 assert.equal(new Set(paths).size,encounters.length);
 for(const chapter of encounters){
  const name=chapter.contract&&chapter.id==='kiln'?'broken-kiln':chapter.id;
  assert.equal(chapterPainting(chapter),'/v4/art/'+name+'.webp');
 }
 assert.deepEqual(paths.filter(path=>!existsSync(new URL(path.slice(1),dist))),[]);
 const panels=new Map();
 for(const path of paths){
  const bytes=readFileSync(new URL(path.slice(1),dist));
  assert.equal(bytes.toString('ascii',0,4),'RIFF',path);
  assert.equal(bytes.toString('ascii',8,12),'WEBP',path);
  assert.equal(bytes.readUInt32LE(4)+8,bytes.length,path);
  const digest=createHash('sha256').update(bytes).digest('hex');
  assert.ok(!panels.has(digest),path+' duplicates '+panels.get(digest));
  panels.set(digest,path);
 }
});

test('V4 uses the district paintings and keeps unknown IDs and earlier editions on their fallbacks',t=>{
 const data=visit(t);
 for(const chapter of cityChapters)assert.equal(district(chapter).image,chapterPainting(chapter));
 for(const id of ['missing','../cover','broken-kiln'])assert.equal(chapterPainting({id}),'');
 const glassfen=chapterPainting({id:'glassfen'});
 for(const page of ['first','glassfen'])assert.ok(read('v4/'+page+'/index.html').includes("plate.href='"+glassfen+"'"));
 // Custom property URLs resolve against the stylesheet using the value.
 const curtain=read('v4/icon.css').match(/--district:\s*url\(['"]?([^'")]*glassfen\.webp)/);
 assert.ok(curtain,'Glassfen paints its opening curtain');
 assert.equal(new URL(curtain[1],url('/shrine/arrival.css')).pathname,glassfen);
 delete data.illumination;
 for(const edition of ['v3','v2','v1']){
  data.edition=edition;
  if(edition!=='v3')delete data.campaign;
  for(const chapter of encounters)assert.equal(chapterPainting(chapter),'');
  assert.match(district({id:'salvage'}).image,/atlas-feast\.webp$/);
 }
});

test('Only the valley and Vesna prologue panels switch to V4 artwork, keeping shot times intact',async t=>{
 const data=visit(t);
 const {sequence}=await import('./dist/prologue/chronicle.mjs?painted');
 delete data.illumination;
 const {sequence:original}=await import('./dist/prologue/chronicle.mjs');
 const art={valley:'/v4/art/valley.webp',vesna:'/v4/art/promise.webp'};
 assert.deepEqual(sequence,original.map(shot=>({...shot,file:art[shot.id]||shot.file})));
 for(const file of Object.values(art))assert.ok(existsSync(new URL(file.slice(1),dist)));
});

test('V4 keeps all nine portraits consistent across dialogue, equipment and both campaign turn displays',async t=>{
 const data=visit(t);
 const {companions,likeness}=await import('./dist/lantern/companions.mjs?v4');
 const roster=[{name:'Mara',id:'mara',recruit:'mara'},...companions];
 assert.equal(roster.length,9);
 for(const {name,id,recruit} of roster){
  const url='/v4/art/'+recruit+'.webp';
  assert.ok(existsSync(new URL(url.slice(1),dist)));
  for(const code of [name,id,recruit])assert.equal(paintedPortrait(code),url);
  assert.equal(headshot(recruit),url);
  assert.equal(likeness(id),url);
  const u={name,id,recruit,side:'hero',hp:5,max:8,at:'B3'};
  const strip=()=>turnStrip({timeline:[id],units:[u]},()=>'original');
  assert.ok(strip().includes(url));
  assert.ok(actor(u,'original').includes(url));
  u.side='enemy';
  assert.ok(strip().includes('original'));
 }
 for(const edition of ['v3','v2','v1']){
  delete data.illumination;
  data.edition=edition;
  if(edition!=='v3')delete data.campaign;
  for(const {id,recruit} of roster){
   assert.equal(paintedPortrait(id),'');
   assert.ok(!headshot(recruit).includes('/v4/'));
  }
  assert.ok(actor({id:'mara',name:'Mara',side:'hero',hp:5,max:8,at:'B3'},'original').includes('/shrine/art/combat-mara.webp'));
 }
});

test('Standalone Glassfen changes the three heroes in turn order and the active locket only for V4',async t=>{
 const data=visit(t);
 delete data.campaign;
 data.encounter='glassfen';
 const {freshCompany}=await import('./dist/v2/acts/profile.mjs');
 const {rules}=await import('./dist/v2/edition.mjs');
 const {commandRow,initiative}=await import('./dist/v3/glassfen/hud.mjs');
 const state=rules.start(freshCompany());
 const line=initiative(state);
 for(const id of ['mara','archer','mage'])assert.ok(line.includes('/v4/art/'+id+'.webp'));
 assert.ok(line.includes('diary/glassfen-mire.webp'));
 assert.ok(commandRow({state,mode:''}).includes('/v4/art/mara.webp'));
 delete data.illumination;
 assert.ok(!initiative(state).includes('/v4/'));
 assert.ok(commandRow({state,mode:''}).includes('../shrine/art/mara.webp'));
});
