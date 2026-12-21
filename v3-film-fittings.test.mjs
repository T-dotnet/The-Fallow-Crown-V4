import test from 'node:test';
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {Group,MeshBasicMaterial,Box3,Vector3} from './dist/shrine/vendor/three.module.min.js';
import {recruit} from './dist/shrine/companions.mjs';
import {createCompanion} from './dist/v2/recruits.mjs';
import {makeCast} from './dist/shrine/cinema-cast.mjs';
import {reelById} from './dist/shrine/cinema-catalog.mjs';
import {company,scenePlan} from './dist/lantern/cutscene.mjs';
import {directScene} from './dist/lantern/film-actors.mjs';
import {impact} from './dist/lantern/film-score.mjs';
import {survey} from './dist/lantern/survey.mjs';

function screen(t){
 const old=globalThis.document,dataset={edition:'v3'};
 globalThis.document={documentElement:{dataset}};
 t.after(()=>{if(old===undefined)delete globalThis.document;else globalThis.document=old});
 return dataset;
}
function paint(){
 const stage=new Group(),actors=new Group();
 stage.add(actors);
 return {stage,actors,paint:new MeshBasicMaterial()};
}
const mesh=joint=>joint.children.find(o=>o.isMesh);
function fittings(a){
 const parts=[mesh(a.neck),mesh(a.torso),...a.arms.map(o=>mesh(o.shoulder)),a.sword,a.guard].filter(Boolean);
 return parts.map(o=>o.geometry.attributes.position.count);
}

test('V3 early close-ups use the battle fittings on the same joints and at film scale',async t=>{
 screen(t);
 for(const [id,film] of [['guard','glassfen-out'],['healer','scales-out']]){
  const {crew}=await makeCast(paint(),reelById(film),{});
  const actor=crew[id],base=recruit(id,paint()),battle=createCompanion(id,paint());
  assert.deepEqual(actor.root.scale,base.root.scale);
  assert.deepEqual(fittings(actor),fittings(battle));
  assert.ok(fittings(actor)[0]>fittings(base)[0]);
  for(const name of ['position','uv','surface']){
   const head=mesh(actor.neck).geometry.attributes[name].array;
   assert.ok(mesh(battle.neck).geometry.attributes[name].array.every((v,i)=>head[i]===v),film+' '+name);
  }
 }
});

test('Earlier editions skip the extra modules and an interrupted V3 fitting keeps the original kit',async t=>{
 const screenData=screen(t),requests=[];
 const hook=registerHooks({resolve(specifier,context,next){
  if(context.parentURL?.endsWith('/cinema-cast.mjs?fallback')&&/^\.\.\/v2\/(ana|tovin)\.mjs$/.test(specifier)){
   requests.push(specifier);
   throw Error('Optional fittings are offline');
  }
  return next(specifier,context);
 }});
 t.after(()=>hook.deregister());
 const {makeCast:build}=await import('./dist/shrine/cinema-cast.mjs?fallback');
 for(const [edition,id,film] of [['v1','guard','glassfen-out'],['v2','healer','scales-out'],['v3','guard','glassfen-out']]){
  screenData.edition=edition;
  const {crew}=await build(paint(),reelById(film),{});
  assert.deepEqual(fittings(crew[id]),fittings(recruit(id,paint())));
  assert.equal(requests.length,edition==='v3'?1:0);
 }
});

test('Tovin wears Little Hen when present and the fitted shield still meets the mallet',async t=>{
 screen(t);
 const dressed=fittings(createCompanion('guard',paint())),plain=fittings(recruit('guard',paint()));
 for(const [id,ending] of [['quarry',true],['quarry',false],['seedvault',false],['firebird',true]]){
  const art=paint(),plan=scenePlan(id,ending),board=survey(id);
  const mara={root:new Group(),arms:[{},{shoulder:new Group()}]};
  let cast;
  const perform=await company({art,cast:{heroes:{mara}}},board,plan,stage=>{
   cast=stage;
   if(id==='firebird')return directScene(stage);
  });
  const {actors,pair}=cast;
  if(id==='quarry'&&ending){
   assert.equal(pair.tovin.root.visible,false);
   assert.deepEqual(fittings(pair.tovin),plain);
   continue;
  }
  assert.deepEqual(fittings(actors.Tovin),dressed);
  assert.equal(actors.Tovin.root.scale.x,1);
  assert.equal(actors.Tovin.sword.visible,false);
  if(id!=='firebird')continue;
  const shield=art.stage.getObjectByName('Little Hen · answering bell'),shot=plan.shots[6];
  assert.equal(shield.geometry,actors.Tovin.guard.geometry);
  perform(shot,impact,shot.start+shot.duration*impact+.81,false);
  art.stage.updateMatrixWorld(true);
  const head=pair.mallet.localToWorld(new Vector3(0,.417,0));
  const gap=new Box3().setFromObject(shield,true).distanceToPoint(head);
  assert.ok(gap>.09&&gap<.15,'strike gap '+gap);
 }
});
