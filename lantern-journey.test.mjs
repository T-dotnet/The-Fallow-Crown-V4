import test from 'node:test';
import assert from 'node:assert/strict';
import {entry,mainRoad,afterFilm} from './dist/lantern/journey.mjs';
import {byId,chapters,contracts} from './dist/lantern/story.mjs';

test('the first battle in either act opens the prologue, then the scene exactly once',()=>{
 for(const first of ['quarry','rampart']){
  const at={page:'prelude',battle:first};
  assert.deepEqual(entry('scene',first),at);
  const [screen,id,q]=afterFilm('prelude',first);
  assert.deepEqual(entry(screen,id,q),{page:'scene',battle:first});
  assert.deepEqual(afterFilm(screen,id),['battle',first]);
  for(const flag of ['capture','replay'])assert.equal(entry('scene',id,{[flag]:true}).page,'scene');
  for(const c of [...chapters,...contracts].filter(c=>c.act===byId(first).act)){
   assert.deepEqual(entry('prelude',c.id),at);
   if(c.id!==first)assert.deepEqual(entry('scene',c.id),{page:'scene',battle:c.id});
  }
 }
});

test('a commission can be replayed without losing its own act or advancing the pursuit',()=>{
 for(const {id,act} of contracts){
  const campaign=chapters.filter(c=>c.act===act).map(c=>c.id);
  assert.equal(mainRoad(id),campaign[0]);
  assert.equal(mainRoad(id,{cleared:[campaign[0],id]}),campaign[1]);
  assert.equal(mainRoad(id,{cleared:campaign}),campaign.at(-1));
  assert.deepEqual(afterFilm('ending',id,{},[id,campaign[2]]),['village',campaign[2]]);
  for(const battle of campaign)assert.equal(mainRoad(battle,{},campaign),battle);
  assert.deepEqual(entry('village',campaign[0]),{page:'village',battle:campaign[0]});
  assert.deepEqual(afterFilm('scene',id),['battle',id]);
 }
});

test('the pursuit stays on the numbered road and legacy atlas links still land on a map',()=>{
 for(const {id,next} of chapters){
  if(id==='daybreak'){
   assert.deepEqual(afterFilm('ending',id),['epilogue','daybreak']);
   assert.deepEqual(afterFilm('epilogue',id),['map','daybreak',{from:id}]);
  }else assert.deepEqual(afterFilm('ending',id),['map',next||id,{from:id}]);
  for(const old of ['atlas','unknown',''])assert.deepEqual(entry(old,id),{page:'map',battle:id});
 }
});

test('all nine fresh direct starts play one opening before combat, including village requests',()=>{
 for(const {id,number} of [...chapters,...contracts]){
  const launch=entry('battle',id);
  assert.equal(launch.page,number===1?'prelude':'scene',id);
  let page=launch;
  if(page.page==='prelude'){
   const [key,target,flags]=afterFilm(page.page,id);
   page=entry(key,target,flags);
  }
  assert.deepEqual(page,{page:'scene',battle:id});
  const [key,target]=afterFilm(page.page,id);
  const field={page:'battle',battle:id};
  assert.deepEqual(entry(key,target,{arrived:true}),field);
  for(const flag of ['capture','held','arrived']){
   assert.deepEqual(entry('battle',id,{[flag]:true}),field,id+' · '+flag);
  }
  assert.deepEqual(entry('scene',id,{replay:true}),page);
 }
});

test('victory routes pass through the village, gear and Jeweller without losing the ending',async()=>{
 const {preparePath}=await import('./dist/lantern/journey.mjs');
 for(const {id} of [...chapters,...contracts]){
  const first=new URLSearchParams({back:'ending',via:'diary',returnBattle:id});
  const town=preparePath('map','village',first);
  assert.deepEqual(town,{back:'map',via:'ending',returnBattle:id});
  const jobs=preparePath('village','jobs',new URLSearchParams({...town,panel:'shop'}));
  const gems=preparePath('jobs','gems',new URLSearchParams(jobs));
  assert.deepEqual(gems,{back:'jobs',via:'village',origin:'map',source:'ending',panel:'shop',returnBattle:id});
  assert.deepEqual(preparePath('gems','back',new URLSearchParams(gems)),jobs);
  assert.deepEqual(preparePath('map','back',first),{});
 }
 const bad=new URLSearchParams({back:'ending',returnBattle:'unknown'});
 assert.deepEqual(preparePath('map','village',bad),{back:'map',via:'ending'});
});
