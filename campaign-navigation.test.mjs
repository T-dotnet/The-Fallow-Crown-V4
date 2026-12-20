import test from 'node:test';
import assert from 'node:assert/strict';
import {createVault,freshBook,hubTrail,hubUrl,playUrl} from './dist/shrine/vault.mjs';
import {laterShelf} from './dist/shrine/later-chapters.mjs';
import {freshCompany,travel,saveProfile} from './dist/v2/acts/profile.mjs';
import {replaceCampaign} from './dist/v2/menu/records.mjs';
import {mapRoad} from './dist/v2/map/road.mjs';
import {openCampaign} from './dist/varda/save.mjs';
import {campaignBookmarks} from './dist/varda/bookmark.mjs';
import {markup} from './dist/varda/atlas.mjs';
import {mount as records} from './dist/varda/records.mjs';
import {keyFor} from './dist/lantern/progress.mjs';

// Drive both real title menus, chapter selectors and the classic hub. Hold
// the font load open to exercise the controls before the final artwork.
function game(t,path='/crown.html?capture&view=paint',overrides={}){
 let time=100;
 t.mock.method(Date,'now',()=>++time);
 const nodes=new Map(),data=new Map(),events={};
 const location=new URL(path,'https://game.test');
 location.assign=location.replace=href=>location.next=href;
 const visit=(_,title,url)=>location.href=url;
 const storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};
 function element(){return {
  dataset:{},style:{setProperty(){}},children:[],classList:{toggle(){},remove(){},contains(){return false}},
  getBoundingClientRect:()=>({top:0,bottom:72}),
  querySelector(q){if(q==='span')return this.label??={}},querySelectorAll:()=>[],
  setAttribute(){},removeAttribute(){},addEventListener(){},after(){},
  append(n){this.children.push(n);n.parentElement=this},prepend(n){this.children.unshift(n)},
  replaceChildren(...list){this.children=list},insertAdjacentHTML(){},
  async decode(){},getContext(){return {fillRect(){},createRadialGradient:()=>({addColorStop(){}})}},
  showModal(){this.open=true},close(){this.open=false}
 }}
 const get=k=>{if(!nodes.has(k))nodes.set(k,element());return nodes.get(k)};
 get('.world-foot').getBoundingClientRect=()=>({top:756,bottom:844});
 const document={body:element(),fonts:{ready:new Promise(()=>{})},addEventListener(){},querySelector:get,
  querySelectorAll:q=>q==='.enter'?[get(q)]:[],createElement:element};
 const env={document,location,innerWidth:390,innerHeight:844,localStorage:storage,history:{pushState:visit,replaceState:visit},window:element(),
  addEventListener:(key,f)=>events[key]=f,Image:element,cancelAnimationFrame(){},matchMedia:()=>({matches:false,addEventListener(){}}),
  Path2D:class{moveTo(){}lineTo(){}},setTimeout(){},clearTimeout(){},...overrides};
 env.window.addEventListener=(key,fn)=>events['window:'+key]=fn;
 for(const [key,value] of Object.entries(env)){
  const old=Object.getOwnPropertyDescriptor(globalThis,key);
  t.after(()=>old?Object.defineProperty(globalThis,key,old):delete globalThis[key]);
  Object.defineProperty(globalThis,key,{value,configurable:true});
 }
 const open=script=>import('./dist/'+script+'.mjs?navigation='+encodeURIComponent(t.name));
 const late=(edition,active,extra={})=>storage.setItem(keyFor(edition),JSON.stringify({
  version:1,edition,active,profile:{cleared:[]},battles:{},updated:Date.now(),...extra
 }));
 return {get,open,late,storage,data,events};
}
for(const v of [1,2]){
 test('V'+v+' title opens the latest map, chapter, Continue, manual save and load',async t=>{
  const {get,open,late,data}=game(t,v===1?undefined:'/v2/menu/');
  data.set(v===1?'fallow-crown:diary:v1':'fallow.v2.diary',JSON.stringify({prologue:true}));
  late(v,'seedvault',{screen:'village',battles:{seedvault:{formation:{},orders:[['guard',null]]}}});
  const before=new Map(data),href=screen=>'/lantern/?v='+v+'&screen='+screen+'&battle=seedvault'+(screen==='village'?'':'&back=title');
  await open(v===1?'shrine/ledger':'v2/menu/menu');
  if(v===1){
   const {command}=window.ledger;
   command('resume');assert.equal(location.next,href('village'));
   command('go','map');assert.equal(location.next,href('map'));
   command('go','save');assert.equal(location.next,href('save'));
   command('go','load');assert.match(get('#folio').innerHTML,/data-act="load-lantern"/);
   command('load-lantern');assert.equal(location.next,href('load'));
   command('back');command('go','chapters');assert.equal(document.body.dataset.chapter,'seedvault');
  }else{
   assert.equal(get('#start').href,href('village'));
   assert.equal(get('#map').href,href('map'));
   assert.equal(get('#chapters').href,'/v2/acts/#seedvault');
   get('#save').onclick();assert.equal(location.next,href('save'));
   get('#load').onclick();get('.leaves').children[0].onclick();assert.equal(location.next,href('load'));
  }
  assert.deepEqual(data,before);
 });
 test('V'+v+' pending films survive the chapter launch and keep practice separate',t=>{
  const {storage,late}=game(t),base='/lantern/?v='+v+'&screen=';
  for(const screen of ['ending','epilogue','scene','prelude']){
   const id=screen==='prelude'?'rampart':'daybreak';
   late(v,id,{screen,profile:{cleared:['daybreak']},ending:screen==='ending'?id:''});
   const shelf=laterShelf(v,storage);
   assert.ok(shelf.pending(id));
   assert.equal(shelf.launch(id),base+screen+'&battle='+id+(screen==='scene'?'&arrived=1':''));
   assert.equal(shelf.preview(id),base+'scene&battle='+id+'&replay=1&back=chapters');
  }
 });
 test('V'+v+' Act III returns from the village and from the atlas to the selected chapter',t=>{
  const {storage}=game(t);
  const city=openCampaign('?v='+v+'&screen=atlas&battle=dye&back=chapters',storage);
  const base='/varda/?v='+v+'&screen=';
  for(const page of ['town','jobs','tavern','save','load'])
   assert.equal(city.link(page),base+page+'&battle=dye&back=atlas&from=chapters');
  assert.equal(city.link('atlas','feast'),base+'atlas&battle=feast&back=chapters');
  const chapter=v===1?'/crown.html?screen=chapters&amp;chapter=dye':'/v2/acts/#dye';
  assert.ok(markup(city).includes('href="'+chapter+'" class="map-link seal back"'));
 });
 test('V'+v+' Varda manual copies retain the chosen district without moving the autosave',t=>{
  const {storage,get}=game(t,'/varda/?v='+v+'&screen=load&back=title');
  const held=openCampaign('?v='+v+'&screen=battle&battle=feast',storage);
  assert.ok(held.writeBattle({formation:held.profile,orders:[['guard',null]]}));
  const saving=openCampaign('?v='+v+'&screen=save&battle=dye&back=atlas',storage);
  assert.ok(saving.copy('1',saving.id));
  assert.equal(held.slot('1').active,'dye');
  const title=openCampaign(location.search,storage),root=get('#folio');
  records(root,saving);
  assert.match(root.innerHTML,/class="sigil sigil-save"/);
  records(root,title);
  assert.match(root.innerHTML,/class="sigil sigil-load"/);
  assert.match(root.innerHTML,/class="sigil sigil-play".*Resume autosave/s);
  assert.match(root.innerHTML,/Resume autosave/);
  assert.ok(root.innerHTML.includes('/varda/?v='+v+'&amp;screen=battle&amp;battle=feast'));
  assert.ok(root.innerHTML.includes('Indigo Tide'));
  assert.ok(title.load('1'));
  assert.deepEqual(title.deployed,['feast']);
  assert.equal(title.active,'dye');
 });
 test('V'+v+' loading a manual copy refuses a stale confirmation',async t=>{
  const {open,storage,get,data}=game(t,v===1?undefined:'/v2/menu/');
  const vault=createVault(storage),current={profile:freshCompany(),victories:[]};
  const slot=()=>v===1?vault.put({...freshBook(),where:'town'},'1'):
   storage.setItem('fallow.v2.slot.1',JSON.stringify({...current,updated:Date.now()}));
  if(v===1)vault.put(freshBook());else replaceCampaign(current,storage);
  slot();await open(v===1?'shrine/ledger':'v2/menu/menu');
  if(v===1){window.ledger.command('go','load');window.ledger.command('load','1')}
  else{get('#load').onclick();get('.leaves').children[1].onclick()}
  const dialog=get('#question');assert.ok(dialog.open);slot();
  const before=new Map(data);dialog.returnValue='yes';dialog.onclose();
  assert.equal(location.next,undefined);assert.deepEqual(data,before);
 });
}
test('V1 refreshes an open chapter list when a later act changes in another tab',async t=>{
 const {get,open,late,events}=game(t,'/crown.html?capture&screen=chapters&chapter=quarry');
 await open('shrine/ledger');
 assert.match(get('#folio').innerHTML,/Enter battle/);
 late(1,'quarry',{screen:'scene'});
 events['window:storage']({key:keyFor(1)});
 assert.match(get('#folio').innerHTML,/Resume/);
 window.ledger.command('chapter-play');
 assert.equal(location.next,'/lantern/?v=1&screen=scene&battle=quarry&arrived=1');
});
test('V1 retains the original battlefield across a new pin, the inn and a fitting',async t=>{
 const {open,storage,get}=game(t,'/crown.html?capture&view=paint&screen=map&chapter=glassfen&back=battle');
 const vault=createVault(storage),book=freshBook();book.profile.cleared=['glassfen'];vault.put(book);
 await open('shrine/ledger');
 const {command}=window.ledger;
 command('site','ford');command('site','town');command('site','tavern');command('jobs');
 const q=new URL(location.next,location.href).searchParams;
 assert.equal(hubUrl(q.get('back'),q.get('from'),null,hubTrail(q)),'./crown.html?screen=tavern&chapter=ford&via=map&return=glassfen');
 command('back');command('back');assert.match(get('#folio').innerHTML,/Back to battle/);
 command('back');assert.equal(location.next,playUrl('glassfen'));
 command('go','chapters');command('chapter-map','1');command('back');
 assert.equal(document.body.dataset.page,'chapters');
 command('chapter-map','3');assert.equal(location.next,'/varda/?v=1&screen=atlas&battle=feast&back=chapters');
});
test('V2 map, village, equipment, village and map preserve the original destination',t=>{
 const {storage,late}=game(t);
 const visit=href=>{location.href=new URL(href,location).href;return travel()};
 for(const [source,dest] of [['battle','/v2/glassfen/?journey=1'],['chapters','/v2/acts/#ford']]){
  visit('/v2/map/?battle=glassfen&back='+source);
  const road=mapRoad(location.search,storage);
  visit(road.address('ford'));
  const town=visit(travel('ford','map').town);
  const fitting=visit(town.jobs);
  const returned=visit(fitting.back);
  visit(returned.back);
  assert.equal(mapRoad(location.search,storage).backTo('ford'),dest);
 }
 late(2,'quarry');assert.ok(campaignBookmarks(2,0,storage).latest);
 assert.ok(saveProfile(freshCompany(),null,storage));assert.equal(campaignBookmarks(2,0,storage).latest,null);
});
test('V2 exposes painted doors before GPU setup and cancels an abandoned village load',async t=>{
 const frames=[];
 const {get}=game(t,'/v2/town/?battle=glassfen',{
  requestAnimationFrame:run=>frames.push(run),MutationObserver:class{disconnect(){}}
 });
 let contexts=0;
 get('#realm').getContext=()=>{contexts++;return null};
 const {showVillage}=await import('./dist/v2/town/scene.mjs?doors');
 const {dataset}=document.body;
 const first=showVillage('town',false);
 assert.equal(dataset.ready,'true');assert.equal(dataset.view,'paint');assert.equal(contexts,0);
 await showVillage('contracts',true);
 while(frames.length)frames.shift()();
 await first;
 assert.equal(contexts,0);assert.equal(dataset.village,'loafbridge');
 const next=showVillage('town',true);
 while(frames.length)frames.shift()();
 await next;
 assert.equal(contexts,1);assert.equal(dataset.ready,'true');assert.equal(dataset.view,'paint');
});
test('V2 chapter navigation separates the late Kiln contract from Act I and exposes both late villages',async t=>{
 const {get,open,late,events}=game(t,'/v2/acts/#kiln');
 late(2,'kiln',{profile:{cleared:['kiln']}});
 await open('v2/acts/atlas');
 assert.equal(get('.enter').label.textContent,'Enter battle');
 assert.ok(get('#late-town').hidden);
 for(const id of ['quarry','rampart']){
  location.hash=id;events.hashchange();
  assert.equal(get('#late-town').hidden,false);
  for(const [key,page] of [['#late-town','village'],['#late-jobs','jobs']])
   assert.equal(get(key).href,'/lantern/?v=2&screen='+page+'&battle='+id+'&back=chapters');
 }
});
