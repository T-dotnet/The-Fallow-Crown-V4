import test from 'node:test';
import assert from 'node:assert/strict';
import {statSync} from 'node:fs';
import {Group,MeshBasicMaterial,Vector3,Box3,Raycaster,DoubleSide} from './dist/shrine/vendor/three.module.min.js';
import {epilogue,epiloguePlan,epilogueView,epiloguePainting,lastLeaf} from './dist/lantern/epilogue.mjs';
import {buildEpilogue} from './dist/lantern/epilogue-stage.mjs';
import {scenePlan,sceneView} from './dist/lantern/cutscene.mjs';
import {directScene} from './dist/lantern/film-actors.mjs';
import {impact,filmCues} from './dist/lantern/film-score.mjs';
import {survey} from './dist/lantern/survey.mjs';
import {answer} from './dist/shrine/foreshore-quarry-answer.mjs';
import {campaignArt} from './dist/shrine/campaign-art.mjs';

test('The final illustrated scenes use Cinema on the game domain and local originals offline',()=>{
 for(const key of ['orchard','witness','cistern','reedmarket']){
  const game='https://fallow-crown-glassfen-tactics.lagpostadi.chatgpt.site/lantern/epilogue.mjs';
  const plate='atlas-'+key+'.webp';
  assert.equal(campaignArt(key,game),'https://fallow-crown-cinema.lagpostadi.chatgpt.site/atlas/'+plate);
  assert.equal(campaignArt(key,'https://localhost/game/lantern/epilogue.mjs'),'https://localhost/game/shrine/art/'+plate);
 }
});

const aspects=[390/844,320/568,1055/979,16/9,844/390];
function artwork(){
 const art={actors:new Group(),solids:new Group(),paint:new MeshBasicMaterial({side:DoubleSide}),stage:new Group()};
 art.stage.add(art.actors,art.solids);return art;
}
function framed({look,span,yaw,pitch},point,aspect){
 const {x,y,z}=point.clone().sub(new Vector3(...look));
 const u=.5+(x*Math.cos(yaw)-z*Math.sin(yaw))/span;
 const v=.5-(y*Math.cos(pitch)-(x*Math.sin(yaw)+z*Math.cos(yaw))*Math.sin(pitch))*aspect/span;
 assert.ok(u>.17&&u<.83&&v>.179&&v<.55,'Subject at '+u+', '+v+' in '+aspect);
}
test('The last account follows the dam, uses the campaign voices and never advances on disposal',async()=>{
 const plan=epiloguePlan(),paintings=new Set(),calls=[];
 assert.equal(plan.filmId,'daybreak-epilogue');
 assert.deepEqual(plan.shots.slice(1).map(s=>[s.speaker,s.line]),lastLeaf);
 assert.equal(plan.shots.at(-1).line,'The flower stayed.');
 assert.match(scenePlan('daybreak',true).shots.at(-1).line,/Start in the quarry/);
 assert.equal(plan.shots.length,22);
 let elapsed=0,bytes=0;
 for(const shot of plan.shots){
  assert.equal(shot.start,elapsed);elapsed+=shot.duration;
  const {backgroundImage}=epiloguePainting(shot);
  assert.match(backgroundImage,/atlas-.*\.webp/);
  paintings.add(backgroundImage);
  assert.ok(statSync(new URL(backgroundImage.split('"')[1])).size>5000);
  assert.match(epiloguePainting(shot,{navigator:{connection:{saveData:true}}}).backgroundImage,/^radial-gradient/);
  for(const aspect of aspects){
   const view=(p,reduce)=>epilogueView(null,plan,shot,p,aspect,reduce);
   for(const p of [0,.28,.59,.78,1]){
    const {look,span,yaw,pitch}=view(p);
    assert.ok([...look,span,yaw,pitch].every(Number.isFinite));
    assert.ok(span>0&&pitch>0&&pitch<Math.PI/2);
   }
   assert.deepEqual(view(.17,true),view(.39,true));
   assert.deepEqual(view(.67,true),view(.92,true));
   assert.notDeepEqual(view(.67),view(.92));
  }
  if(!shot.index)continue;
  assert.equal(shot.clip.url.split('/').at(-1),'daybreak-epilogue-'+shot.index+'.mp3');
  bytes+=statSync(new URL(shot.clip.url)).size;
  assert.ok(shot.duration>shot.clip.duration&&shot.duration>=shot.line.length/18);
 }
 assert.equal(paintings.size,4);assert.equal(elapsed,plan.duration);
 assert.ok(plan.duration>90&&plan.duration<110&&bytes<1000000);
 const abandon=await epilogue({step:k=>calls.push(k),ready:()=>calls.push('ready'),go:()=>calls.push('go')});
 abandon();abandon();assert.deepEqual(calls,['scene','ready']);
});
test('The marked door, signature and yellow flower survive rewinding and reduced motion',()=>{
 const art=artwork(),stage=buildEpilogue(art),plan=epiloguePlan();
 const get=name=>art.stage.getObjectByName(name);
 function sample(i,p=.9,reduce=false){
  const shot=plan.shots[i];
  stage.update(shot,p,shot.start+shot.duration*p,reduce);
  art.stage.updateMatrixWorld(true);
  return shot;
 }
 const mark=get('One more line'),knife=get('Teacher’s knife'),flower=get('The yellow flower');
 const tooth=get('The seventh tooth'),quill=get('Mara’s signature · quill');
 for(const shot of plan.shots){
  sample(shot.index,.41);
  art.stage.traverseVisible(o=>assert.ok(o.matrixWorld.elements.every(Number.isFinite),o.name));
 }
 sample(7,.76);
 const point=quill.getWorldPosition(new Vector3());
 const grip=quill.localToWorld(new Vector3(.059,.085,0));
 const hand=get('Mara’s pen hand');
 assert.ok(hand.getWorldPosition(new Vector3()).distanceTo(grip)<.003);
 for(const aspect of aspects)framed(epilogueView(null,plan,plan.shots[7],.76,aspect),point,aspect);
 sample(8,.1);assert.equal(tooth.visible,true);
 sample(8,.95);assert.equal(tooth.visible,false);
 sample(14);assert.equal(flower.visible,false);
 sample(15);assert.equal(flower.visible,true);
 // Check the whole lift as well as the final height. A straight line
 // between the two correct grip positions would cross Petar's face.
 const face=get('Petar · stonecutter');
 for(let n=0;n<21;n++){
  sample(20,n*.022);
  for(const z of [-.017,0,.017]){
   const base=knife.localToWorld(new Vector3(0,0,z));
   const tip=knife.localToWorld(new Vector3(.343,0,z));
   const sight=new Raycaster(base,tip.sub(base).normalize(),0,.343);
   assert.equal(sight.intersectObject(face,false).length,0);
  }
 }
 assert.equal(mark.visible,false);
 const cut=(p,reduce=false)=>{
  const shot=sample(20,p,reduce);
  const blade=knife.localToWorld(new Vector3(.343,0,0));
  const head=new Box3().setFromObject(get('Petar · stonecutter'),true);
  assert.ok(mark.visible);assert.ok(Math.abs(blade.y-head.max.y)<.005);
  assert.ok(blade.distanceTo(mark.localToWorld(new Vector3(.087,0,0)))<.003);
  for(const aspect of aspects)framed(epilogueView(null,plan,shot,p,aspect,reduce),blade,aspect);
  return blade;
 };
 const middle=cut(.73),end=cut(.94);
 assert.ok(end.x>middle.x);assert.deepEqual(cut(.21,true),cut(.86,true));
 sample(21);assert.equal(flower.visible,true);assert.equal(knife.visible,false);
 for(const aspect of aspects)framed(epilogueView(null,plan,plan.shots[21],.9,aspect),flower.getWorldPosition(new Vector3()),aspect);
 sample(2);assert.equal(mark.visible,false);assert.equal(flower.visible,false);
 assert.deepEqual(cut(.73),middle);
});
test('The mallet reaches Little Hen at the scheduled bell stroke and the shield swings away',()=>{
 const art=artwork(),b=survey('firebird'),pair=answer(art,art.actors,[0,0,0],art.paint);
 pair.petar.scale.setScalar(1.17);pair.petar.position.set(...b.point('G10'));pair.petar.rotation.y=Math.PI/2;
 const actors={Mara:{arms:[{}, {shoulder:new Group()}]},Tovin:pair.tovin};
 const plan=scenePlan('firebird',true),pose=directScene({world:{art,cast:{}},actors,pair,plan});
 const shield=art.stage.getObjectByName('Little Hen · answering bell');
 const shot=plan.shots[6],at=shot.start+shot.duration*impact;
 assert.deepEqual(filmCues(plan).filter(c=>c.hit===at).map(c=>c.key),['bash','toll']);
 function sample(p){
  const t=shot.start+shot.duration*p+.81;
  pair.tick(t,false,false,0);pose(shot,p,t,false);art.stage.updateMatrixWorld(true);
  const head=pair.mallet.localToWorld(new Vector3(0,.417,0)),box=new Box3().setFromObject(shield,true);
  return {head,gap:box.distanceToPoint(head),x:box.min.x};
 }
 const before=sample(impact-.09),strike=sample(impact),after=sample(impact+.026);
 assert.ok(before.gap>.42&&strike.gap>.09&&strike.gap<.15);
 assert.ok(after.x>strike.x&&after.gap>strike.gap);
 for(const aspect of aspects)framed(sceneView(b,plan,shot,impact,aspect),strike.head,aspect);
 assert.deepEqual(sample(impact),strike);
});
