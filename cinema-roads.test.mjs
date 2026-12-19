import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as fen from './dist/shrine/glassfen-board.mjs';
import {roadBoard,roadIds} from './dist/shrine/road-board.mjs';
import {winterBoard} from './dist/shrine/winter-boards.mjs';
import {roadFilms} from './dist/shrine/cinema-roads.mjs';
import {reelById} from './dist/shrine/cinema-catalog.mjs';
import {cameraAt} from './dist/shrine/cinema-stage.mjs';
import {axes} from './dist/shrine/director.mjs';
import {dot,sub} from './dist/shrine/forge.mjs';

const boardFor=id=>id==='glassfen'?fen:roadIds.includes(id)?roadBoard(id):winterBoard(id);
const actors=['mara','archer','guard','mage','healer','smith','scout','mire','extra','thorn'];
const onscreen={Mara:'mara',Ivo:'archer',Ana:'healer',Tovin:'guard',Captain:'mire','Fen Warden':'mire'};
const gestures=['watch','turn','reach','nod','lower','bow','guard','warn','draw','scar'];

test('road casts use the real crossings and leave Mara at the battle entrance',()=>{
 for(const [id,film] of Object.entries(roadFilms)){
  const board=boardFor(id),marks={...film.cast};
  for(const [index,shot] of film.shots.entries()){
   const label=id+' shot '+index;
   const here={...marks,...shot.cast},occupied=new Set();
   for(const actor of [...Object.keys(here),...Object.keys(shot.act??{}),...(shot.hide??[])]){
    assert.ok(actors.includes(actor)&&film.cast[actor],label+' missing '+actor);
   }
   for(const [actor,[tile,yaw]] of Object.entries(here)){
    assert.ok(board.cell(tile)&&Number.isFinite(yaw),label+' bad mark for '+actor);
    assert.ok(!occupied.has(tile),label+' two actors on '+tile);
    occupied.add(tile);
    const action=shot.act?.[actor];
    if(Array.isArray(action)){
     const [kind,dest]=action;
     assert.equal(kind,'walk',label);
     assert.ok(board.cell(tile).links.includes(dest),label+' cannot walk '+tile+' to '+dest);
     marks[actor]=[dest,board.aim(tile,dest)];
    }else if(action)assert.ok(gestures.includes(action),label+' unknown gesture '+action);
   }
   for(const [at] of [shot.from,shot.to??shot.from]){
    if(Array.isArray(at))continue;
    if(at==='dispatch')assert.equal(id,'mill',label);
    else if(here[at])assert.ok(!shot.hide?.includes(at),label+' hides its subject '+at);
    else assert.ok(board.cell(at)||at==='home'||at==='goal',label+' unknown anchor '+at);
   }
  }
  assert.equal(marks.mara[0],board.home,id);
  for(const [actor,tile] of Object.entries(board.spawns??{})){
   if(marks[actor])assert.equal(marks[actor][0],tile,id+' '+actor);
  }
 }
});

test('every speaking cast member gets a shot on their own line',()=>{
 for(const id of Object.keys(roadFilms)){
  const {shots,cast}=reelById(id+'-in');
  for(const speaker of new Set(shots.map(s=>s.caption?.speaker))){
   const actor=onscreen[speaker];
   if(!actor)continue;
   assert.ok(cast[actor],id+' missing '+speaker);
   assert.ok(shots.some(s=>s.caption?.speaker===speaker&&
    (s.from[0]===actor||s.to?.[0]===actor)),id+' never shows '+speaker);
  }
 }
});

// Both crossing shots start on the west bank. An ordinary portrait crop
// used to pan all the way off Mara before the Warden entered the frame.
test('the first crossings keep Mara in frame on a phone and in landscape',()=>{
 for(const [id,index] of [['glassfen',0],['ford',-1]]){
  const board=boardFor(id),reel=reelById(id+'-in'),shot=reel.shots.at(index);
  const at=key=>Array.isArray(key)?key:board.point(key==='mara'?board.home:key);
  for(const [width,height] of [[320,568],[844,390],[1280,720]]){
   const view=cameraAt(shot,1,width/height,at,height<506);
   const {right}=axes(view.yaw,view.pitch);
   const x=.5+dot(right,sub(board.point(board.home),view.look))/view.span;
   assert.ok(x>.055&&x<.945,id+' at '+width+'×'+height+' has Mara outside the frame');
  }
 }
});
