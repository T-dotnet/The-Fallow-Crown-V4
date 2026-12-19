// Run node tools/qa/lantern-openings.mjs to pose every opening without a
// browser. Pass chapter IDs to check a subset, e.g. firebird rampart.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {Group,Vector3,MeshBasicMaterial} from '../../dist/shrine/vendor/three.module.min.js';
import {chapters,contracts} from '../../dist/lantern/story.mjs';
import {scenePlan,sceneView} from '../../dist/lantern/cutscene.mjs';
import {preludePlan,preludeView} from '../../dist/lantern/prelude.mjs';
import {directPrelude} from '../../dist/lantern/prelude-cast.mjs';
import {buildFilmStage} from '../../dist/lantern/film-stage.mjs';

export function filmArt(){
 const u={};
 for(const name of ['horizon','flame','deepTint','shoalTint','energy','spell','wake'])u[name]={value:new Vector3()};
 for(const name of ['focus','night','veil','climate','beacon','sea','tide','grain'])u[name]={value:0};
 const art={actors:new Group(),solids:new Group(),hidden:new Group(),stage:new Group(),paint:new MeshBasicMaterial(),u,draw(){}};
 art.stage.add(art.actors,art.solids,art.hidden);
 return art;
}

const inserts={
 'quarry-prelude':[0,'The cutting floor'],
 'quarry-in':[3,'Quarry · the lifting shear'],
 'stormlift-in':[5,'Stormlift · the long saddle'],
 'seedvault-in':[4,'Rose of the granary · 1']
};
async function check(plan){
 const art=filmArt(),id=plan.filmId??plan.id+'-in',viewAt=plan.filmId?preludeView:sceneView;
 const profile={travellers:['torch','guard'],fielded:['guard','torch']};
 const film=await buildFilmStage(art,plan,profile,undefined,plan.filmId?directPrelude:undefined);
 function sample(shot,p,ratio){
  const view=viewAt(film.board,plan,shot,p,ratio,false),time=shot.start+p*shot.duration+.81;
  assert.ok([...view.look,view.span,view.yaw,view.pitch].every(Number.isFinite),id+' view');
  film.draw({shot,p,time,reduce:false,view});
  art.stage.updateMatrixWorld(true);
  const cast=[];
  art.actors.traverseVisible(node=>{
   if(node.isMesh)cast.push(...node.matrixWorld.elements);
  });
  assert.ok(cast.length&&cast.every(Number.isFinite),id+' cast');
  if(inserts[id]?.[0]===shot.index){
   const name=inserts[id][1];
   assert.equal(art.stage.getObjectByName(name)?.visible,true,name+' in '+id);
  }
  return {view,cast};
 }
 try{
  const shot=plan.shots[0],a=sample(shot,.16,16/9),b=sample(shot,.78,16/9);
  assert.notDeepEqual(a.view,b.view,id+' opening camera');
  assert.notDeepEqual(a.cast,b.cast,id+' opening performance');
  for(const cut of plan.shots)sample(cut,.76,390/844);
  console.log(id+' · '+plan.shots.length+' shots · '+plan.duration.toFixed(1)+' s');
 }finally{film.dispose()}
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const ids=process.argv.slice(2);
 for(const id of ids.length?ids:[...chapters,...contracts].map(c=>c.id)){
  if(['quarry','rampart'].includes(id))await check(preludePlan(id));
  await check(scenePlan(id));
 }
}
