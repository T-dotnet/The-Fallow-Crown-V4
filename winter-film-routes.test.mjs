import test from 'node:test';
import assert from 'node:assert/strict';
import {winterRoute,northernChapters} from './dist/shrine/winter-story.mjs';
import {chapters} from './dist/shrine/chronicle.mjs';
import {chapters as lantern} from './dist/lantern/story.mjs';
import {sceneRoute} from './dist/v2/scene/route.mjs';
import {mapRoad} from './dist/v2/map/road.mjs';
import {reelById} from './dist/shrine/cinema-catalog.mjs';
import {winterBoard} from './dist/shrine/winter-boards.mjs';
import * as granary from './dist/shrine/thresher-board.mjs';
import {cameraAt} from './dist/shrine/cinema-stage.mjs';
import {axes} from './dist/shrine/director.mjs';
import {dot,sub,shift} from './dist/shrine/forge.mjs';

const battle=id=>id==='glassfen'?'/v2/glassfen/?journey=1':'/v2/acts/battle.html?battle='+id;
const opening=id=>'/v2/scene/?battle='+id+'&when=in';
const route=url=>sceneRoute(new URL(url,'https://game.test').search);
function device(t,env){
 for(const [name,value] of Object.entries(env)){
  const old=Object.getOwnPropertyDescriptor(globalThis,name);
  t.after(()=>old?Object.defineProperty(globalThis,name,old):delete globalThis[name]);
  Object.defineProperty(globalThis,name,{value,configurable:true});
 }
}

test('V2 Act II openings, endings and both diary editions keep their own destinations',()=>{
 const victories=['bell',...northernChapters.map(c=>c.id)];
 const storage={getItem:key=>key==='fallow.v2.victories'?JSON.stringify(victories):null};
 for(const c of northernChapters){
  const {id}=c,entry=mapRoad('?battle='+id,storage).initial;
  assert.equal(entry.primary.url,opening(id));
  const start=route(entry.primary.url),end=sceneRoute('?battle='+id+'&when=out');
  assert.equal(start.film?.id,id+'-in');
  assert.equal(start.lines,c.opening);
  assert.equal(start.destination,battle(id));
  assert.equal(end.film?.id,id+'-out');
  assert.equal(end.lines,c.closing);
  const next=winterRoute[winterRoute.indexOf(c)+1];
  assert.equal(end.destination,c.contract?'/v2/acts/#'+id:next?'/v2/map/?battle='+next.id+'&from='+id:'/varda/?v=2');
  for(const when of ['in','out'])for(const complete of [true,false]){
   const replay=sceneRoute('?battle='+id+'&when='+when+'&back=diary'+(complete?'&edition=complete':''));
   assert.equal(replay.diary,true);
   assert.equal(replay.destination,'/v2/diary/'+(complete?'?edition=complete':'')+'#'+id+'-'+when);
  }
 }
});

test('V2 Act I plays every victory film, then reveals the next battle or returns to its Diary page',()=>{
 const story=[...chapters,...winterRoute];
 for(const [i,c] of chapters.entries()){
  const start=route(opening(c.id)),end=sceneRoute('?battle='+c.id+'&when=out');
  assert.equal(start.film.id,c.id+'-in');
  assert.equal(start.destination,battle(c.id));
  assert.equal(end.film?.id,c.id+'-out');
  assert.equal(end.lines,c.closing);
  assert.equal(end.destination,'/v2/map/?battle='+story[i+1].id+'&from='+c.id);
  for(const complete of [true,false]){
   const replay=sceneRoute('?battle='+c.id+'&when=out&back=diary'+(complete?'&edition=complete':''));
   assert.equal(replay.film,end.film);
   assert.equal(replay.destination,'/v2/diary/'+(complete?'?edition=complete':'')+'#'+c.id+'-out');
  }
 }
});

test('V2 legacy wins and pending orders uncover only their own scenes, independently of V1',async t=>{
 const v1='fallow-crown:diary:v1',v2='fallow.v2.diary';
 const data=new Map([[v1,'{"visited":["thresh"],"victories":["thresh"]}'],
  ['fallow.v2.orders.gorge','[["end",null]]'],['fallow.v2.victories','["saltroad","mill"]']]);
 const old=new Map(data);
 device(t,{localStorage:{getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)}});
 const {currentBook,diaryStore,unlockedPages}=await import('./dist/v2/diary/progress.mjs');
 const book=diaryStore(),opened=unlockedPages(book.discoveries(currentBook()));
 assert.deepEqual([...opened].filter(key=>/-(in|out)$/.test(key)).sort(),
  ['gorge-in','mill-in','mill-out','saltroad-in','saltroad-out']);
 book.toggleBookmark('saltroad-out');
 assert.deepEqual(JSON.parse(data.get(v2)).pinned,['saltroad-out']);
 data.delete(v2);
 assert.deepEqual(data,old);
});

test('Act II dialogue uses real stage marks and keeps its close-ups above the phone captions',()=>{
 for(const {id} of northernChapters)for(const phase of ['in','out']){
  const reel=reelById(id+'-'+phase),board=id==='thresh'?granary:winterBoard(id);
  const cast={...reel.cast};
  function mark(tile){
   if(Array.isArray(tile))return tile;
   const key=tile==='home'?board.home:tile==='goal'?(board.goal??board.seats?.heart):tile;
   assert.ok(board.cell(key),reel.id+' · '+tile);
   return board.point(key);
  }
  for(const shot of reel.shots){
   const here={...cast,...shot.cast},subject=shot.from[0];
   for(const [tile] of Object.values(here))mark(tile);
   for(const [actor,action] of Object.entries(shot.act??{}))if(action[0]==='walk'){
    mark(action[1]);cast[actor]=[action[1],action[2]];
   }
   if(!shot.caption||subject!==shot.to?.[0]||!here[subject]||shot.hide?.includes(subject))continue;
   const feet=mark(here[subject][0]);
   for(const [w,h] of [[320,568],[390,844],[844,390]])for(const t of [0,.53,1]){
    const view=cameraAt(shot,t,w/h,()=>feet,h<506);
    const {right,up}=axes(view.yaw,view.pitch),face=sub(shift(feet,0,1.21),view.look);
    const x=.5+dot(face,right)/view.span,y=.5-dot(face,up)*w/h/view.span;
    assert.ok(x>.12&&x<.88&&y>.07&&y<.76,reel.id+' · shot '+shot.index+' at '+w+'×'+h);
   }
  }
 }
});

// The chapter list has two launch links for the tall and wide layouts.
// Drive its real event handlers and keep all writes to the campaign forbidden.
test('V2 mobile and desktop Chapter Select links distinguish preview, launch, replay and resume',async t=>{
 const bySelector=new Map(),events={},data=new Map();
 const node=()=>({dataset:{},style:{},classList:{toggle(){}},addEventListener(){},setAttribute(){},
  replaceChildren(...nodes){this.children=nodes},showModal(){this.open=true},close(){this.open=false},
  querySelector(){return this.label??={}}});
 const links=[node(),node()];
 const querySelector=q=>{if(!bySelector.has(q))bySelector.set(q,node());return bySelector.get(q)};
 const location=new URL('https://game.test/v2/acts/#scales');
 device(t,{location,Image:nodeImage,addEventListener:(key,f)=>events[key]=f,
  localStorage:{getItem:key=>data.get(key)??null,setItem:()=>assert.fail('Chapter selection wrote to storage')},
  document:{querySelector,querySelectorAll:q=>q==='.enter'?links:[],createElement:node}});
 function nodeImage(){return node()}
 await import('./dist/v2/acts/atlas.mjs');
 for(const {id} of [...chapters,...northernChapters]){
  location.hash=id;
  for(const label of ['Enter battle','Replay battle','Resume']){
   if(label==='Replay battle')data.set('fallow.v2.victories',JSON.stringify([id]));
   if(label==='Resume')data.set('fallow.v2.orders.'+id,JSON.stringify([['end',null]]));
   events.hashchange();
   for(const link of links){
    assert.equal(link.label.textContent,label);
    assert.equal(link.href,label==='Resume'?battle(id):opening(id));
   }
   querySelector('#read').onclick();
   const preview=route(querySelector('.watch').href);
   assert.equal(preview.preview,true);
   assert.equal(preview.destination,'/v2/acts/#'+id);
   querySelector('#close').onclick();
  }
  data.clear();
 }
 for(const {id,act,goal} of lantern){
  location.hash=id;
  for(const label of ['Enter battle','Replay battle','Resume']){
   const pending=label==='Resume';
   data.set('fallow.lantern.2',JSON.stringify({edition:2,version:1,
    profile:{cleared:label==='Replay battle'?[id]:[]},battles:{[id]:{orders:pending?[['guard',null]]:[]}}}));
   events.storage({key:'fallow.lantern.2'});
   assert.equal(querySelector('#objective').textContent,goal);
   for(const link of links){
    assert.equal(link.label.textContent,label);
    assert.equal(link.href,'/lantern/?v=2&screen='+(pending?'battle':'scene')+'&battle='+id);
   }
   for(const [q,page] of [['#map','map'],['[data-act="'+act+'"]','map'],['#jobs','relics'],['#village','gems']]){
    assert.equal(querySelector(q).href,'/lantern/?v=2&screen='+page+'&battle='+id+'&back=chapters');
   }
   querySelector('#read').onclick();
   assert.equal(querySelector('.watch').href,'/lantern/?v=2&screen=scene&battle='+id+'&replay=1&back=chapters');
   assert.ok(querySelector('.plate').style.backgroundImage.includes('/lantern/art/'+id+'.webp'));
   assert.notEqual(querySelector('.plate').style.backgroundSize,'180% auto');
   querySelector('#close').onclick();
  }
 }
});

test('V2 victory advances through the closing scene, defeat and failed saves retain an in-place retry',async t=>{
 const node=()=>({dataset:{},classList:{toggle(){}},addEventListener(){},setAttribute(){},showModal(){},append(){},insertAdjacentHTML(){}});
 const paper=node();
 let focused='';
 paper.querySelector=selector=>{
  assert.equal(selector,'[data-primary]');
  const primary=paper.innerHTML.match(/<(?:a|button)\b[^>]*\bdata-primary\b[^>]*>/g);
  assert.equal(primary?.length,1);
  return {setAttribute(name){assert.equal(name,'autofocus')},focus({preventScroll}){
   assert.ok(preventScroll);
   focused=primary[0];
  }};
 };
 device(t,{location:new URL('https://game.test'+battle('thresh')),
  document:{documentElement:{dataset:{encounter:'campaign'}},querySelector:q=>q==='#paper'?paper:node(),createElement:node}});
 const {createHud}=await import('./dist/v2/hud.mjs');
 const {rules}=await import('./dist/v2/edition.mjs');
 const hud=createHud(()=>{}),state=rules.start();
 for(const [result,warning] of [['win',''],['loss',''],['win','Saving paused']]){
  focused='';
  hud.overlay('conclusion',{state:{...state,result},saveWarning:warning});
  assert.match(focused,result==='win'?/data-ending/:/data-do="restart"/);
  const links=Array.from(paper.innerHTML.matchAll(/href="([^"]+)"/g),m=>m[1].replaceAll('&amp;','&'));
  assert.equal(links.includes('/v2/scene/?battle=thresh&when=out'),result==='win');
  assert.equal(links.includes(opening('thresh')),result==='win'&&!warning);
  assert.equal(paper.innerHTML.includes('data-do="restart"'),result!=='win'||!!warning);
  if(result==='win')assert.ok(!links.includes('/varda/?v=2')&&!links.includes('/v2/map/?battle=thresh&back=battle'));
 }
});
