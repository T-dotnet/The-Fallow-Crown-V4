import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from './dist/shrine/vendor/three.module.min.js';
import {GLOW} from './dist/shrine/forge.mjs';
import {makeCast} from './dist/shrine/cinema-cast.mjs';
import {cameraAt} from './dist/shrine/cinema-stage.mjs';
import {vardaStage} from './dist/varda/film-stage.mjs';

function studio(){
 const keys='horizon deepTint shoalTint flame beacon eye spell energy wake tide sea night climate veil grain atlas clockTime focus hit viewport';
 const u=Object.fromEntries(keys.split(' ').map(k=>[k,{value:new T.Vector3()}]));
 u.viewport.value.set(1280,720);
 return {u,solids:new T.Group(),actors:new T.Group(),hidden:new T.Group(),paint:new T.MeshBasicMaterial()};
}

test('the mounted captain, roof signal and quarry windows can be sampled in any order',async()=>{
 const landmark='Chapel of the living sovereign';
 const art=studio(),reel={act:3,battle:'lastkey',phase:'out',
  cast:{mara:['H9',3],veyra:['I4',0],scribe:['F10',.33],torch:['J10',-.2]},
  shots:[
   {index:0,from:['veyra',2.18,4.2,.32,.2],act:{mara:'reach',scribe:'warn',veyra:'nod',torch:['walk','J9']}},
   {index:1,event:'release',from:['quarry',0,3.2,-.24,.16],to:['quarry',.7,16.8,-.34,.25],fit:.8},
   {index:2,event:'signal',landmark,from:[landmark,2.749,3.69,-.766,.128]}
  ]};
 const {board,island}=await vardaStage(art,reel);
 const cast=await makeCast(art,reel,board,{job:'missing'});
 const bridge=art.solids.getObjectByName('Granary Bridge').parent;
 const district=art.solids.getObjectByName('East · the lamp district');
 const {surface,pigment}=district.geometry.attributes;
 const windows=Array.from({length:surface.count},(_,i)=>i).filter(i=>surface.getX(i)===GLOW);
 const crest=cast.crew.veyra.root.getObjectByName('Carmine crest');
 const medic=art.actors.getObjectByName('Ana · the last sheet');
 const cloth=medic.getObjectByName('The ward signal').geometry.attributes.position;
 assert.equal(cast.crew.scribe.speaker,'Sera');
 assert.equal(cast.crew.torch.speaker,'Lida');
 assert.ok(windows.length&&crest);
 function frame(index,t){
  const shot=reel.shots[index],time=4*(index+t);
  const poses=cast.update(shot,t,time);
  const view=cameraAt(shot,t,16/9,k=>poses[k]?.pos??island.anchors[k]??cast.mark(k));
  island.tick(time,view,false,{},shot,t);
  art.actors.updateMatrixWorld(true);
  assert.equal(bridge.visible,index!==1);
  assert.equal(district.parent.parent.visible,index===1);
  assert.equal(medic.visible,index===2);
  for(const a of Object.values(cast.crew))assert.equal(a.root.visible,index!==1);
  assert.ok(view.look.every(Number.isFinite));
  if(index===2)return cloth.array.slice();
  if(index===1)return windows.map(i=>pigment.getX(i));
  return [crest,cast.crew.scribe.neck,cast.crew.torch.root].flatMap(o=>o.matrixWorld.toArray());
 }
 const captain=frame(0,.41),folded=frame(2,0),raised=frame(2,.73);
 const dark=frame(1,0),rising=frame(1,.23),lit=frame(1,1);
 assert.ok(captain.every(Number.isFinite));
 assert.ok(raised.every(Number.isFinite));
 assert.notDeepEqual(raised,folded);
 assert.deepEqual(frame(2,.73),raised);
 assert.notDeepEqual(dark,rising);
 assert.notDeepEqual(rising,lit);
 assert.deepEqual(frame(1,.23),rising);
 assert.deepEqual(frame(0,.41),captain);
 assert.deepEqual(frame(1,0),dark);
});
