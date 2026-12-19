// Run with node tools/qa/varda-openings.mjs for the full Three.js stage check.
// This samples real geometry and camera motion without creating a WebGL context.
import assert from 'node:assert/strict';
import * as T from '../../dist/shrine/vendor/three.module.min.js';
import {makeCast} from '../../dist/shrine/cinema-cast.mjs';
import {cameraAt} from '../../dist/shrine/cinema-stage.mjs';
import {vardaStage} from '../../dist/varda/film-stage.mjs';
import {chapters} from '../../dist/varda/story.mjs';
import {reel} from '../../dist/varda/films.mjs';

// Both editions use this stage. Exercise the real scenery and the moving
// cast, including the first silent shot before the captions start.
async function opening(chapter){
 const keys='horizon deepTint shoalTint flame beacon eye spell energy wake tide sea night climate veil grain atlas clockTime focus hit viewport';
 const u=Object.fromEntries(keys.split(' ').map(k=>[k,{value:new T.Vector3()}]));
 u.viewport.value.set(1280,720);
 const art={u,solids:new T.Group(),actors:new T.Group(),hidden:new T.Group(),paint:new T.MeshBasicMaterial()};
 const movie=reel(chapter,'in'),{board,island}=await vardaStage(art,movie);
 const cast=await makeCast(art,movie,board,{});
 assert.equal(board.id,chapter.id);
 assert.deepEqual(Object.keys(cast.crew).sort(),Object.keys(movie.cast).sort());
 function sample(shot,t,ratio){
  u.viewport.value.set(ratio<1?390:1280,ratio<1?844:720);
  const time=shot.start+t*shot.duration+2.18;
  const poses=cast.update(shot,t,time);
  const view=cameraAt(shot,t,ratio,k=>poses[k]?.pos??island.anchors[k]??cast.mark(k));
  island.tick(time,view,false,{},shot,t);
  art.actors.updateMatrixWorld(true);
  const figures=[];
  art.actors.traverseVisible(node=>{if(node.isMesh)figures.push(...node.matrixWorld.elements)});
  assert.ok(figures.length>0&&figures.every(Number.isFinite),movie.id+' cast');
  const camera=[...view.look,view.yaw,view.pitch,view.span];
  assert.ok(camera.every(Number.isFinite),movie.id+' camera');
  return {camera,figures};
 }
 const first=movie.shots[0],a=sample(first,.12,16/9),b=sample(first,.73,16/9);
 assert.notDeepEqual(a.camera,b.camera,chapter.id+' camera should move during the entrance');
 assert.notDeepEqual(a.figures,b.figures,chapter.id+' cast should move during the entrance');
 for(const shot of movie.shots)sample(shot,.52,390/844);
 console.log(movie.id+' · '+movie.shots.length+' camera cuts · '+movie.duration+' s');
}

for(const chapter of chapters)await opening(chapter);
