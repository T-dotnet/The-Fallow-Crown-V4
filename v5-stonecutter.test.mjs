import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,MeshBasicMaterial,DoubleSide,Box3,Matrix4,Vector3} from './dist/shrine/vendor/three.module.min.js';
import {answer} from './dist/shrine/foreshore-quarry-answer.mjs';
import {stonecutter} from './dist/v5/film/mason.mjs';
import {breathe} from './dist/v5/film/camera.mjs';
import {scenePlan} from './dist/lantern/cutscene.mjs';
import {preludePlan,preludeView} from './dist/lantern/prelude.mjs';
import {epiloguePlan} from './dist/lantern/epilogue.mjs';
import {buildEpilogue} from './dist/lantern/epilogue-stage.mjs';
import {directScene} from './dist/lantern/film-actors.mjs';
import {impact,filmCues} from './dist/lantern/film-score.mjs';
import {survey} from './dist/lantern/survey.mjs';

function artwork(){
 const art={actors:new Group(),solids:new Group(),paint:new MeshBasicMaterial({side:DoubleSide}),stage:new Group()};
 art.stage.add(art.actors,art.solids);
 return art;
}

test('Petar looks up, points and relaxes his grip in a repeatable, continuous arc',()=>{
 const art=artwork(),pair=answer(art,art.actors,[0,0,0],art.paint,stonecutter);
 const {petar,mallet}=pair,plan=scenePlan('firebird'),shot=plan.shots[1];
 const hand=petar.getObjectByName('Stonecutter · chalk'),[index,middle]=hand.children;
 const face=petar.getObjectByName('Petar · stonecutter');
 const pose=(p,reduce=false)=>{
  pair.tick(shot.start+p*shot.duration+.81,reduce,false,0,{plan,shot,p});
  return [face,hand,index,middle,mallet].flatMap(o=>[...o.position.toArray(),...o.quaternion.toArray()]);
 };
 const rest=pose(0),start=face.rotation.x,low=hand.position.y;
 const point=pose(.37);
 assert.ok(face.rotation.x<start-.1&&hand.position.y>low+.22);
 assert.ok(index.children[0].rotation.x>middle.children[0].rotation.x+.4);
 assert.deepEqual(rest,pose(0));
 let last;
 for(let i=0;i<=Math.ceil(60*shot.duration);i++){
  pose(i/Math.ceil(60*shot.duration));
  const tip=index.children[0].children[0].localToWorld(new Vector3(0,.02,0));
  const head=mallet.localToWorld(new Vector3(0,.417,0));
  if(last){
   assert.ok(tip.distanceTo(last.tip)<.016,'fingertip jump at frame '+i);
   assert.ok(head.distanceTo(last.head)<.005,'mallet jump at frame '+i);
   assert.ok(last.hand.angleTo(hand.quaternion)<.075,'wrist jump at frame '+i);
  }
  last={tip,head,hand:hand.quaternion.clone()};
 }
 assert.deepEqual(point,pose(.37));
 assert.deepEqual(pose(.17,true),pose(.92,true));
 assert.deepEqual(point,pose(.37));
});

test('The insert of the four knots continues through the change of speaker in V5',()=>{
 const plan=preludePlan('quarry'),b=survey('quarry');
 for(const aspect of [390/844,16/9,844/390]){
  function view(i,p){
   const shot=plan.shots[i],local=p*shot.duration;
   return breathe(preludeView(b,plan,shot,p,aspect),{shot,time:shot.start+local+.81,local});
  }
  assert.deepEqual(view(5,1),view(6,0));
  assert.ok(view(5,.64).span>view(6,.28).span);
 }
});

test('The steel face hits Little Hen on the recorded toll and lifts clear on both sides',()=>{
 const art=artwork(),pair=answer(art,art.actors,[0,0,0],art.paint,stonecutter);
 const plan=scenePlan('firebird',true),shot=plan.shots[6],b=survey(plan.id);
 pair.petar.scale.setScalar(1.17);pair.petar.position.set(...b.point('G10'));pair.petar.rotation.y=Math.PI/2;
 const actors={Mara:{arms:[{},{shoulder:new Group()}]},Tovin:pair.tovin};
 const direct=directScene({world:{art,cast:{}},actors,pair,plan});
 const shield=art.stage.getObjectByName('Little Hen · answering bell');
 const cue=filmCues(plan).find(c=>c.key==='toll'&&c.hit>=shot.start);
 assert.equal(cue.hit,shot.start+impact*shot.duration);
 const sample=p=>{
  const time=shot.start+p*shot.duration+.81;
  pair.tick(time,false,false,0,{plan,shot,p});
  direct(shot,p,time,false);
  art.stage.updateMatrixWorld(true);
 };
 function gap(seconds){
  sample(impact+seconds/shot.duration);
  const inverse=new Matrix4().copy(pair.mallet.matrixWorld).invert(),q=new Vector3();
  let nearest=Infinity;
  shield.traverse(o=>{
   if(!o.isMesh)return;
   const local=new Matrix4().multiplyMatrices(inverse,o.matrixWorld);
   const v=o.geometry.attributes.position;
   for(let i=0;i<v.count;i++){
    q.fromBufferAttribute(v,i).applyMatrix4(local);
    if(Math.abs(q.x)<.04&&Math.abs(q.y-.417)<.04)nearest=Math.min(nearest,q.z-.153);
   }
  });
  return nearest;
 }
 const at=gap(0);
 assert.ok(Math.abs(at)<.001,'gap at the rim '+at);
 assert.ok(gap(-1/60)>.02&&gap(1/60)>.02);
 let before;
 const joints=pair.petar.children.filter(o=>['Seven knots','Work shirt','Petar · stone hammer'].includes(o.name));
 for(let i=0;i<=shot.duration*60;i++){
  sample(i/(shot.duration*60));
  if(before)joints.forEach((o,j)=>assert.ok(o.quaternion.angleTo(before[j])<.13,o.name+' jump at '+i));
  before=joints.map(o=>o.quaternion.clone());
 }
 assert.equal(gap(0),at);
});

test('At school Petar puts the hammer away and his hair still meets the height mark',t=>{
 const old=globalThis.document;
 t.after(()=>{if(old===undefined)delete globalThis.document;else globalThis.document=old});
 globalThis.document={documentElement:{dataset:{cinema:'v5'}}};
 const art=artwork(),stage=buildEpilogue(art),plan=epiloguePlan();
 const get=name=>art.stage.getObjectByName(name);
 function frame(index,p){
  const shot=plan.shots[index];
  stage.update(shot,p,shot.start+shot.duration*p+.81,false);
  art.stage.updateMatrixWorld(true);
  return get('Petar · right hand').position.y;
 }
 const rest=frame(18,0);
 assert.equal(get('Petar · stone hammer').visible,false);
 assert.ok(frame(18,.4)>rest+.15);
 frame(20,.73);
 const hair=new Box3().setFromObject(get('Petar · stonecutter'),true);
 const edge=get('Teacher’s knife').localToWorld(new Vector3(.343,0,0));
 assert.ok(Math.abs(edge.y-hair.max.y)<.005);
 assert.equal(frame(18,0),rest);
});

test('After Petar points, the diorama firebird’s crown stays in frame on launch and recovery',async t=>{
 const old=globalThis.document;
 const {registerHooks}=await import('node:module');
 const {sceneView}=await import('./dist/lantern/cutscene.mjs');
 const {filmArt}=await import('./tools/qa/lantern-openings.mjs');
 const {filmState}=await import('./dist/lantern/film-stage.mjs');
 const hooks=registerHooks({resolve(file,context,next){
  if(file==='./phoenix.mjs'&&context.parentURL.endsWith('/lantern/bird-actor.mjs?takeoff'))
   file=new URL('./dist/v4/diorama/phoenix/phoenix.mjs',import.meta.url).href;
  return next(file,context);
 }});
 t.after(()=>{hooks.deregister();if(old===undefined)delete globalThis.document;else globalThis.document=old});
 const {makeBird}=await import('./dist/lantern/bird-actor.mjs?takeoff');
 globalThis.document={documentElement:{dataset:{cinema:'v5',edition:'v3'}}};
 const plan=scenePlan('firebird'),b=survey(plan.id),state=filmState(b,plan,null);
 const bird=makeBird(filmArt(),b),spread={actor:'boss',kind:'launch',hits:[],from:b.spawn.boss};
 const dive={actor:'boss',kind:'dive',hits:[],to:'H6',tiles:['G5','H5','I5','G6','H6','I6']};
 t.after(()=>bird.dispose());
 const crest=['Sun wheel','Flame diadem'].map(name=>bird.root.getObjectByName(name));
 const v=new Vector3();
 const moves=[[1,spread,.57,[.58,.62,.68,.72,.76,.81,.9,1]],[2,dive,.51,[.51,.7,.83,.88,.918,.96,1]]];
 for(const [index,event,begin,points] of moves)for(const p of points){
  const shot=plan.shots[index];
  const local=p*shot.duration,time=shot.start+local+.81;
  bird.update(state,event,(p-begin)/(1-begin),time,false,sceneView(b,plan,shot,p,16/9));
  bird.root.updateMatrixWorld(true);
  for(const ratio of [390/844,16/9,844/390]){
   const view=breathe(sceneView(b,plan,shot,p,ratio),{time,local,shot});
   const {span,yaw,pitch}=view,origin=new Vector3(...view.look);
   const up=new Vector3(-Math.sin(yaw)*Math.sin(pitch),Math.cos(pitch),-Math.cos(yaw)*Math.sin(pitch));
   const side=new Vector3(Math.cos(yaw),0,-Math.sin(yaw));
   let margin=1;
   for(const node of crest){
    const points=node.geometry.attributes.position;
    for(let i=0;i<points.count;i++){
     v.fromBufferAttribute(points,i).applyMatrix4(node.matrixWorld).sub(origin);
     margin=Math.min(margin,.5-Math.abs(v.dot(side)/span),.5-v.dot(up)*ratio/span);
    }
   }
   assert.ok(margin>.052,'clearance '+margin+' at '+p+' on aspect '+ratio);
  }
 }
});
