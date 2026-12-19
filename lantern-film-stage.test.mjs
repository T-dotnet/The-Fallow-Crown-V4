import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3} from './dist/shrine/vendor/three.module.min.js';
import {filmArt as paint} from './tools/qa/lantern-openings.mjs';
import {company} from './dist/v2/company.mjs';
import {animate} from './dist/shrine/motion.mjs';
import {chapters,contracts} from './dist/lantern/story.mjs';
import {survey} from './dist/lantern/survey.mjs';
import {scenePlan,sceneView} from './dist/lantern/cutscene.mjs';
import {preludePlan,preludeView} from './dist/lantern/prelude.mjs';
import {filmState,buildFilmStage} from './dist/lantern/film-stage.mjs';
import {openingAction} from './dist/lantern/film-opening.mjs';

const party={travellers:['torch','guard'],fielded:['guard','torch']};
const aspects=[390/844,1,900/585,16/9,844/390];

// Project a joint as the orthographic game camera would. Keep it clear
// of the top controls and lower caption on both phone orientations.
function inFrame(point,b,plan,shot,p){
 for(const aspect of aspects){
  const {look,span,yaw,pitch}=sceneView(b,plan,shot,p,aspect,false);
  const [x,y,z]=look.map((v,i)=>point[i]-v);
  const across=.5+(x*Math.cos(yaw)-z*Math.sin(yaw))/span;
  const down=.5-(y*Math.cos(pitch)-(x*Math.sin(yaw)+z*Math.cos(yaw))*Math.sin(pitch))*aspect/span;
  assert.ok(across>.14&&across<.86&&down>.12&&down<.69,
   [plan.id,shot.index,p,aspect,across,down].join(' '));
 }
}

test('All nine late battle intros and both act prologues move with a fixed story cast',()=>{
 const plans=[...chapters,...contracts].map(({id})=>scenePlan(id));
 plans.push(preludePlan('quarry'),preludePlan('rampart'));
 assert.equal(plans.length,11);
 const original=structuredClone(party);
 for(const plan of plans){
  const b=survey(plan.id),state=filmState(b,plan,party),shot=plan.shots[0];
  assert.deepEqual(state.units.filter(u=>u.side==='hero').map(u=>u.id),['mara','ivo','sela']);
  assert.deepEqual(state.intents,[]);
  assert.ok(shot.duration>2.7);
  for(const aspect of aspects){
   const at=(p,reduce=false)=>(plan.filmId?preludeView:sceneView)(b,plan,shot,p,aspect,reduce);
   assert.ok(Math.abs(at(.08).yaw-at(.92).yaw)>.19);
   assert.notEqual(at(.08).span,at(.92).span);
   assert.deepEqual(at(.09,true),at(.91,true));
  }
 }
 assert.deepEqual(party,original);
});

test('The aqueduct, the copper coil and the hammer travel with their wielders and seek exactly',()=>{
 for(const [id,index,name,key,y] of [
  ['quarry',2,'The old aqueduct','mara',0],
  ['stormlift',1,'Ivo’s copper coil','ivo',-.081],
  ['daybreak',8,'Mara’s foundation hammer','mara',.307]
 ]){
  const b=survey(id),plan=scenePlan(id),state=filmState(b,plan,party),art=paint();
  const leads=company(art,{units:state.units.filter(u=>u.id===key).map(u=>({...u,loadout:null}))});
  const pose=openingAction(art,b,{mara:{},...leads}),actor=leads[key],unit=state.units.find(u=>u.id===key);
  const prop=actor.root.getObjectByName(name),shot=plan.shots[index];
  actor.root.position.set(...b.point(unit.at));actor.root.rotation.y=unit.face;
  const at=p=>{
   animate(actor,shot.start+shot.duration*p+.81,null,1,{perform:pose(shot,p,false)});
   return prop.localToWorld(new Vector3(0,y,0)).toArray();
  };
  const start=at(.08),point=at(.74);
  assert.equal(prop.visible,true);
  assert.notDeepEqual(point,start);
  inFrame(point,b,plan,shot,.74);
  at(.15);
  assert.deepEqual(at(.74),point);
 }
});

test('The two knocks and the answer are staged on the ice, the third knock in the kiln',()=>{
 for(const [id,index,tile,p] of [['rimeway',1,'B2',.65],['rimeway',3,'L3',.66],['kiln',1,'C6',.81]]){
  const b=survey(id),plan=scenePlan(id),shot=plan.shots[index],art=paint();
  const pose=openingAction(art,b,{mara:{}}),ring=art.actors.getObjectByName('Answer · '+tile);
  pose(shot,.6,false);assert.equal(ring.visible,false);
  pose(shot,p,false);assert.equal(ring.visible,true);
  inFrame(ring.position.toArray(),b,plan,shot,p);
  pose(shot,p,true);assert.equal(ring.visible,false);
 }
});

test('The real Phoenix stage banks into the camera and dives without changing a battle',async()=>{
 const plan=scenePlan('firebird'),art=paint(),steps=[];
 const world=await buildFilmStage(art,plan,party,key=>steps.push(key));
 const {state,board,cast}=world,before=structuredClone(state);
 const at=(index,p,reduce=false)=>{
  const shot=plan.shots[index],time=shot.start+p*shot.duration+.81;
  world.draw({shot,p,time,reduce,view:sceneView(board,plan,shot,p,aspects[0],reduce)});
  const head=cast.bird.anchor('boss');
  if(!reduce)inFrame(head,board,plan,shot,p);
  return head;
 };
 try{
  assert.deepEqual(steps,['cast','effects']);
  const head=art.solids.getObjectByName('Lantern Gate · the phoenix and her brood').getObjectByName('Head');
  for(const p of [0,.16,.35,.72,1]){
   at(0,p);
   const shot=plan.shots[0],{yaw,pitch}=sceneView(board,plan,shot,p,900/585);
   // The highest feather sweeps back from the beak. Check the actual
   // mesh silhouette, since a visible joint alone can hide a clipped crest.
   const up=new Vector3(-Math.sin(yaw)*Math.sin(pitch),Math.cos(pitch),-Math.cos(yaw)*Math.sin(pitch));
   const point=new Vector3(),tip=new Vector3();
   head.updateWorldMatrix(true,true);
   head.traverseVisible(node=>{
    if(!node.isMesh)return;
    const position=node.geometry.attributes.position;
    for(let i=0;i<position.count;i++){
     point.fromBufferAttribute(position,i).applyMatrix4(node.matrixWorld);
     if(point.dot(up)>tip.dot(up))tip.copy(point);
    }
   });
   inFrame(tip.toArray(),board,plan,shot,p);
  }
  const base=at(1,.59),bank=at(1,.78),high=at(1,.9),low=at(2,.8);
  assert.ok(high[1]-base[1]>2);
  assert.ok(Math.abs(bank[0]-base[0])>2);
  assert.ok(high[1]-low[1]>5);
  at(2,.92);
  assert.deepEqual(at(1,.78),bank);
  assert.deepEqual(at(1,.61,true),at(1,.93,true));
  assert.deepEqual(state,before);
 }finally{world.dispose()}
});
