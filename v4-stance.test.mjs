import test from 'node:test';
import assert from 'node:assert/strict';
import {Box3,Vector3} from './dist/shrine/vendor/three.module.min.js';
import {animate,companionBase} from './dist/shrine/motion.mjs';
import {wearJob} from './dist/shrine/vesture.mjs';
import {company} from './dist/v2/company.mjs';
import {createCompanion} from './dist/v2/recruits.mjs';
import {perform} from './dist/v2/performance.mjs';
import {fitStance} from './dist/v4/scene/stance.mjs';
import {enemy} from './dist/v2/glassfen/foes.mjs';
import {thornback} from './dist/shrine/thorn.mjs';

const position=node=>node.getWorldPosition(new Vector3());
const cloth=node=>node.children.find(child=>child.isMesh);
function pose(actor,kind,t,height=0){
 animate(actor,2.17,kind?{actor:actor.id,kind}:null,t,{perform,height,distance:1});
 actor.root.updateMatrixWorld(true);
}

test('V4 fits each figure once and retains grounded boots and independent grips',()=>{
 const cast=company({});
 for(const actor of Object.values(cast)){
  const {elbow,hand}=actor.arms[1],{shin,foot}=actor.legs[1];
  const before=companionBase(actor,0),weaponScale=actor.sword.scale.clone();
  const lengths=[elbow,hand,shin,foot].map(j=>j.position.y);
  const greave=cloth(shin),original=greave.geometry.attributes.position.array.slice();
  fitStance(actor);
  const fitted=greave.geometry.attributes.position.array.slice();
  assert.notDeepEqual(fitted,original);
  fitStance(actor);
  assert.deepEqual(greave.geometry.attributes.position.array,fitted);
  assert.deepEqual([elbow,hand,shin,foot].map(j=>j.position.y),lengths.map((n,i)=>n*[1.099,1.085,1.102,1.082][i]));
  assert.deepEqual(actor.sword.scale,weaponScale);
  const after=companionBase(actor,0);
  assert.ok(after.hand.y<before.hand.y&&after.left.y<before.left.y);
  pose(actor,null,1);
  for(const leg of actor.legs)assert.ok(Math.abs(new Box3().setFromObject(leg.foot,true).min.y)<.003);
  assert.ok(position(actor.sword).distanceTo(position(hand))<1e-6);
 }
});

test('New sleeves are tailored after a job change without lengthening the skeleton again',()=>{
 const {mara}=company({}),{elbow}=mara.arms[0];
 fitStance(mara);
 const anchor=elbow.position.clone(),shape=cloth(elbow).geometry.attributes.position.array.slice();
 wearJob(mara,{},'saint');
 fitStance(mara);
 assert.equal(cloth(elbow).scale.y,1.081);
 wearJob(mara,{},'warden');
 fitStance(mara);
 assert.deepEqual(cloth(elbow).geometry.attributes.position.array,shape);
 assert.deepEqual(elbow.position,anchor);
});

test('V4 shoulders follow the action on seek while the nock and the shield retain their contact points',()=>{
 const {mara,ivo,sela}=company({});
 for(const [actor,kind] of [[mara,'parry'],[ivo,'arrow'],[sela,'lightning']]){
  fitStance(actor);
  const shoulder=actor.arms[1].shoulder;
  pose(actor,kind,.3);
  const mark=shoulder.position.clone();
  pose(actor,kind,.91);
  assert.ok(shoulder.position.distanceTo(mark)>.001);
  pose(actor,kind,.3);
  assert.deepEqual(shoulder.position,mark);
 }
 for(const y of [-.38,0,.38]){
  pose(mara,'parry',.46,y);
  const boss=mara.guard.localToWorld(new Vector3(0,0,.136));
  assert.ok(boss.distanceTo(new Vector3(-.037,.89+.22*y,.596))<.004);
 }
 pose(ivo,'arrow',.34499);
 assert.ok(ivo.nocked.visible);
 const nock=position(ivo.nocked);
 for(const node of [ivo.arms[0].hand,...ivo.strings])assert.ok(position(node).distanceTo(nock)<1e-6);
 pose(ivo,'arrow',.345);
 assert.equal(ivo.nocked.visible,false);
});

test('V4 gives the later companions and the human patrols the same long limbs, and leaves the beasts alone',()=>{
 for(const id of ['guard','healer','smith','scout']){
  const actor=createCompanion(id,{}),{shin}=actor.arms&&actor.legs[0],length=shin.position.y;
  fitStance(actor);
  assert.equal(shin.position.y,length*1.102,id);
  pose(actor,null,1);
  for(const leg of actor.legs)assert.ok(Math.abs(new Box3().setFromObject(leg.foot,true).min.y)<.003,id);
 }
 for(const id of ['mire','extra']){
  const actor=enemy({},id),{shin}=actor.legs[0],length=shin.position.y;
  fitStance(actor);
  assert.equal(shin.position.y,length*1.102,id);
  for(const action of ['idle','move','attack','guard','hurt','death'])for(const progress of [0,.46,1]){
   actor.tick(2.1,false,{action,progress,distance:2,steps:2});
   actor.root.updateMatrixWorld(true);
   const floor=Math.min(...actor.legs.map(l=>new Box3().setFromObject(l.foot,true).min.y));
   assert.ok(floor>-.003&&floor<.02,id+' '+action+' '+floor);
  }
 }
 const beast=thornback({});
 fitStance(beast);
 assert.equal(beast.moveShoulders,undefined);
});

test('V4 narrows the others towards Mara once, and leaves her carving as it was',()=>{
 const {mara}=company({}),guard=createCompanion('guard',{});
 const coat=actor=>actor.torso.children.find(o=>o.isMesh);
 const hat=actor=>actor.neck.children.find(o=>o.isMesh);
 const top=mesh=>{mesh.geometry.computeBoundingBox();return mesh.geometry.boundingBox.max.y*mesh.scale.y};
 const measure=actor=>[coat(actor).scale.x,coat(actor).scale.y,top(hat(actor)),actor.neck.position.y];
 const before={mara:measure(mara),guard:measure(guard)};
 fitStance(mara);fitStance(guard);
 assert.deepEqual(measure(mara),before.mara);
 const fitted=measure(guard);
 assert.ok(fitted[0]<before.guard[0]*.9);
 assert.equal(fitted[1],before.guard[1]);
 assert.ok(fitted[2]<before.guard[2]*.9);
 assert.equal(fitted[3],before.guard[3]);
 fitStance(guard);
 assert.deepEqual(measure(guard),fitted);
});
