import test from 'node:test';
import assert from 'node:assert/strict';
import {statSync} from 'node:fs';
import {preludePlan,preludeView,playPrelude} from './dist/lantern/prelude.mjs';
import {preludes} from './dist/lantern/prelude-lines.mjs';
import {scenePlan,sceneView} from './dist/lantern/cutscene.mjs';
import {byId,acts,ending} from './dist/lantern/story.mjs';
import {survey} from './dist/lantern/survey.mjs';
import {Group,MeshBasicMaterial,Vector3} from './dist/shrine/vendor/three.module.min.js';
import {makeCrown} from './dist/lantern/crown.mjs';
import {answer} from './dist/shrine/foreshore-quarry-answer.mjs';
import {directPrelude} from './dist/lantern/prelude-cast.mjs';

const aspects=[390/844,320/568,1055/979,16/9,844/390];
function camera(view){
 assert.equal(view.look.length,3);
 assert.ok([...view.look,view.span,view.yaw,view.pitch].every(Number.isFinite));
 assert.ok(view.span>.4&&view.pitch>0&&view.pitch<Math.PI/2);
}
function recorded(plan,lines,phase){
 assert.deepEqual(plan.shots.slice(1).map(shot=>[shot.speaker,shot.line]),lines);
 let time=0;
 for(const [i,shot] of plan.shots.entries()){
  assert.equal(shot.index,i);
  assert.equal(shot.start,time);
  time+=shot.duration;
  if(!i)continue;
  assert.equal(shot.clip.url.split('/').at(-1),plan.id+'-'+phase+'-'+i+'.mp3');
  assert.ok(statSync(new URL(shot.clip.url)).size>5000);
  assert.ok(shot.clip.duration>1&&shot.duration>shot.clip.duration);
 }
 assert.equal(plan.duration,time);
}
for(const id of ['quarry','rampart']){
 test(id+' opens with its own voiced act introduction before the chapter exchange',()=>{
  const plan=preludePlan(id),chapter=byId(id);
  assert.equal(plan.filmId,id+'-prelude');
  assert.equal(plan.chapter.subtitle,acts.find(c=>c.act===chapter.act).name);
  assert.ok(plan.duration>=32&&plan.duration<=45);
  recorded(plan,preludes[id],'prelude');
  recorded(scenePlan(id),chapter.opening,'in');
  assert.equal(chapter.opening.length,id==='quarry'?5:7);
 });
 test(id+' cuts are seekable and hold still within a shot under reduced motion',()=>{
  const plan=preludePlan(id),b=survey(id);
  for(const [tile,yaw] of Object.values(plan.marks)){
   assert.ok(b.cell(tile));assert.ok(Number.isFinite(yaw));
  }
  for(const shot of plan.shots)for(const aspect of aspects){
   const frame=(p,reduce=false)=>preludeView(b,plan,shot,p,aspect,reduce);
   const before=frame(.06);
   assert.notDeepEqual(frame(.23),before);
   assert.deepEqual(frame(.06,true),frame(.23,true));
   assert.deepEqual(frame(.82,true),frame(.97,true));
   for(const p of [0,.24,.43,.51,.61,.72,.95,1])camera(frame(p));
   assert.deepEqual(before,frame(.06));
  }
 });
}
test('Petar’s wrist stays in one continuous shot when Tovin finishes his question',()=>{
 const plan=preludePlan('quarry'),b=survey('quarry');
 for(const aspect of aspects)for(const reduce of [true,false]){
  const at=(index,p)=>preludeView(b,plan,plan.shots[index],p,aspect,reduce);
  assert.deepEqual(at(5,1),at(6,0));
 }
});
test('The four knots and the hospital rolls stay above the captions on seek',async()=>{
 const actor=()=>({root:new Group(),neck:new Group(),arms:[{}, {shoulder:new Group()}]});
 for(const id of ['quarry','rampart']){
  const b=survey(id),plan=preludePlan(id),quarry=id==='quarry';
  const art={actors:new Group(),solids:new Group(),paint:new MeshBasicMaterial()};
  const crown=quarry?null:await makeCrown(art,b);
  const cast={units:{mire:actor(),thorn:actor(),extra:actor()},crown};
  const pair=quarry?answer(art,art.actors,[0,0,0],art.paint):null;
  if(pair){
   const [tile,yaw]=plan.marks.Petar;
   pair.petar.position.set(...b.point(tile));pair.petar.rotation.y=yaw;pair.petar.scale.setScalar(1.17);
  }else crown.root.position.set(...b.point(b.spawn.boss));
  const actors={Mara:actor(),Sera:actor(),Sela:actor(),Tovin:pair?.tovin};
  const pose=directPrelude({world:{art,cast},actors,pair,plan});
  const target=quarry?pair.petar.getObjectByName('Four strokes left'):crown.root.getObjectByName('Hospital rolls');
  const sample=(index,p)=>{
   const shot=plan.shots[index],t=shot.start+shot.duration*p+.81;
   if(crown)crown.pose(t);else pair.tick(t,false,false,0);
   pose(shot,p,t,false);
   return target.localToWorld(quarry?new Vector3(0,-.146,0):new Vector3(0,-.26,.102));
  };
  const i=quarry?6:7,p=quarry?.22:.81,point=sample(i,p);
  sample(1,.4);
  assert.deepEqual(sample(i,p),point);
  for(const aspect of aspects){
   const {yaw,pitch,look,span}=preludeView(b,plan,plan.shots[i],p,aspect);
   const d=point.clone().sub(new Vector3(...look));
   const horizontal=d.x*Math.cos(yaw)-d.z*Math.sin(yaw);
   const vertical=d.y*Math.cos(pitch)-(d.x*Math.sin(yaw)+d.z*Math.cos(yaw))*Math.sin(pitch);
   assert.ok(Math.abs(horizontal/span)<.11);
   assert.ok(vertical*aspect/span>.028&&vertical*aspect/span<.25);
  }
  crown?.dispose();
 }
});
test('Village commissions use the local workshop and a distinct voice per line',()=>{
 for(const id of ['kiln','mooring']){
  const b=survey(id);
  assert.equal(b.id,id);
  for(const out of [false,true]){
   const plan=scenePlan(id,out);
   recorded(plan,out?ending[id]:byId(id).opening,out?'out':'in');
   for(const shot of plan.shots)for(const aspect of aspects)for(const p of [.23,.83])
    camera(sceneView(b,plan,shot,p,aspect));
  }
 }
});
test('Only the two act entrances have preludes and disposal never advances the story',async()=>{
 assert.throws(()=>preludePlan('daybreak'),RangeError);
 const calls=[];
 const cleanup=await playPrelude(null,{id:'quarry',step:e=>calls.push(e),ready:()=>calls.push('ready'),go:()=>calls.push('go')});
 cleanup();cleanup();
 assert.deepEqual(calls,['scene','ready']);
});

test('Mara is clear of Petar’s hammer throughout both quarry reverse shots',()=>{
 const b=survey('quarry'),plan=preludePlan('quarry');
 const art={actors:new Group(),solids:new Group(),paint:new MeshBasicMaterial()};
 const pair=answer(art,art.actors,[0,0,0],art.paint);
 const [tile,yaw]=plan.marks.Petar;
 pair.petar.position.set(...b.point(tile));pair.petar.rotation.y=yaw;pair.petar.scale.setScalar(1.17);
 const [x,,z]=b.point(plan.marks.Mara[0]);
 for(const index of [2,7])for(const p of [0,.25,.5,.75,1]){
  const shot=plan.shots[index],t=shot.start+shot.duration*p;
  pair.tick(t,false,false,0);
  const beat=Math.sin(Math.PI*p);
  pair.mallet.rotation.z=-.98-beat*.053;pair.mallet.rotation.x=.66+.07*beat;
  pair.petar.updateMatrixWorld(true);
  for(const ratio of [390/844,16/9]){
   const {yaw}=preludeView(b,plan,shot,p,ratio);
   const v=new Vector3(),right=new Vector3(Math.cos(yaw),0,-Math.sin(yaw));
   let nearest=Infinity;
   pair.mallet.traverse(node=>{
    const a=node.geometry?.attributes.position;
    for(let i=0;i<a?.count;i++){
     v.fromBufferAttribute(a,i).applyMatrix4(node.matrixWorld);
     v.x-=x;v.z-=z;
     nearest=Math.min(nearest,Math.abs(v.dot(right)));
    }
   });
   assert.ok(Number.isFinite(nearest)&&nearest>.24,'shot '+index+' clearance '+nearest);
  }
 }
});
