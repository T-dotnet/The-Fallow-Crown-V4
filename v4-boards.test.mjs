import test from 'node:test';
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {campaignBoard,campaignIds} from './dist/v2/acts/boards.mjs';
import {ids as capital} from './dist/varda/maps.mjs';
import {ids as heights,villageIds} from './dist/lantern/maps.mjs';
import {finalIds} from './dist/lantern/finale-maps.mjs';
import {survey} from './dist/lantern/survey.mjs';
import {legend} from './dist/v3/heroic/legend.mjs';
import {profileFor,outline,silhouette} from './dist/v4/scene/profile.mjs';
import {basin} from './dist/v4/scene/diorama.mjs';
import {Group,ShaderMaterial} from './dist/shrine/vendor/three.module.min.js';
import {rgb} from './dist/shrine/forge.mjs';

const boards=[
 {id:'choir'}, {id:'glassfen',encounter:'glassfen'},
 ...campaignIds.map(id=>({id,encounter:'campaign'})),
 ...capital.map(id=>({id,encounter:'varda'})),
 ...[...heights,...villageIds,...finalIds].map(id=>({id,encounter:'lantern'})),
 ...Object.keys(legend).map(id=>({id,encounter:'lantern',heroic:'true'}))
];
const legacy=capital.map(id=>({id,encounter:'varda',terrain:'1'}));

// Each document imports one immutable edition and one camera. Give that
// pair its own module URLs so every survey runs through the real loader.
async function open(t,{id,...data}){
 const dataset={campaign:'true',edition:'v3',illumination:'v4',...data};
 const location=new URL('https://crown.invalid/?v=3&battle='+id);
 for(const [key,value] of Object.entries({document:{documentElement:{dataset}},location})){
  const previous=Object.getOwnPropertyDescriptor(globalThis,key);
  Object.defineProperty(globalThis,key,{value,configurable:true});
  t.after(()=>previous?Object.defineProperty(globalThis,key,previous):delete globalThis[key]);
 }
 const query='?'+new URLSearchParams({id,...data});
 const framing=new URL('./dist/v2/framing.mjs'+query,import.meta.url);
 const edition=new URL('./dist/v2/edition.mjs'+query,import.meta.url);
 const hooks=registerHooks({resolve(spec,context,next){
  if(context.parentURL===framing.href&&spec==='./edition.mjs')return next(edition.href,context);
  return next(spec,context);
 }});
 t.after(()=>hooks.deregister());
 const camera=await import(framing);
 const {board,mapId,chapter}=await import(edition);
 assert.equal(mapId,id);
 assert.equal(Boolean(board.heroic),data.heroic==='true');
 if(data.encounter==='varda')assert.equal(board.revision,data.terrain==='1'?1:2);
 const model=await profileFor(board,dataset);
 assert.deepEqual(camera.model,model);
 if(model){
  assert.equal(model.id,id);
  assert.equal(model.act,data.encounter==='varda'?3:chapter?.act??1);
 }
 return {board,model,camera};
}

function checkShore(model){
 const art={hidden:new Group(),paint:new ShaderMaterial(),illumination:{paintMap:''},u:{}};
 basin(art,model);
 const shore=art.hidden.getObjectByName(model.name+' · Outer shore');
 const table=art.hidden.getObjectByName(model.name+' · Indigo table');
 const {shadows,lightWash}=table.material.uniforms;
 assert.deepEqual(lightWash.value,rgb(['10817b','508ec4','972e38','7244a2','cf9231'][model.act-1]));
 assert.equal(shadows.value.length,12);
 assert.ok(shadows.value.every(Number.isFinite));
 assert.equal(shore.material,art.paint);
 const points=shore.geometry.attributes.position;
 const [cx,cz]=model.centre,[w,d]=model.size;
 let gap=Infinity;
 for(let i=0;i<points.count;i++){
  const dx=Math.abs(points.getX(i)-cx)-w,dz=Math.abs(points.getZ(i)-cz)-d;
  gap=Math.min(gap,Math.max(dx,dz));
 }
 assert.ok(Number.isFinite(gap)&&gap>.28,'Scenery must stay outside the widest bevel');
 shore.geometry.computeBoundingBox();
 const {min,max}=shore.geometry.boundingBox;
 assert.ok(min.y<table.position.y&&max.y>table.position.y);
}

function checkCorners(board,model){
 assert.ok(model.name?.length&&model.size.every(n=>Number.isFinite(n)&&n>0));
 const rim=outline(0,0,model);
 assert.ok(rim.length>=3&&rim.flat().every(Number.isFinite));
 assert.ok(board.cells.length>0);
 for(const cell of board.cells)for(const dx of [-.5,.5])for(const dz of [-.5,.5]){
  const x=cell.x+dx,z=cell.z+dz;
  for(const [i,[a,,b]] of rim.entries()){
   const [c,,d]=rim[(i+1)%rim.length];
   const side=(u,v)=>(c-a)*(v-b)-(d-b)*(u-a);
   assert.ok(side(x,z)*side(...model.centre)>0,cell.id+' corner '+[x,z]+' crosses the rim');
  }
 }
}

function checkOrbit(board,model,{frameCourt,homeAngle,screenPoint}){
 for(const [w,h,top,bottom,left,right] of [[1440,900,112,194,84,66],[390,844,153,205,7,7],[844,390,60,108,72,55]]){
  for(const tilt of [0,1])for(let turn=0;turn<16;turn++){
   const yaw=homeAngle+turn*Math.PI/8;
   const v=frameCourt(w,h,{yaw,zoom:1,x:0,z:0,tilt},{top,bottom,left,right});
   const height=silhouette(model,Math.cos(yaw),Math.sin(yaw),Math.cos(v.pitch),Math.sin(v.pitch));
   assert.ok(Number.isFinite(height)&&Number.isFinite(v.span)&&v.span>0);
   for(const cell of board.cells){
    const [x,y]=screenPoint(cell.p,v,w,h);
    assert.ok(x>left&&x<w-right&&y>top&&y<h-bottom,
     cell.id+' crosses the controls at '+w+'×'+h+' on turn '+turn);
   }
  }
 }
}

for(const spec of [...boards,...legacy]){
 const label=[spec.encounter,spec.id,spec.terrain&&'legacy',spec.heroic&&'Heroic'].filter(Boolean).join(' ');
 test('V4 '+label+' contains the full tiles and keeps each landing visible on rotation',async t=>{
  const {board,model,camera}=await open(t,spec);
  checkCorners(board,model);
  checkShore(model);
  checkOrbit(board,model,camera);
 });
}

for(const campaign of ['true','false']){
 test('Glassfen '+(campaign==='true'?'campaign':'standalone')+' fits its phone tray and keeps adjacent squares selectable',async t=>{
  const {board,model,camera}=await open(t,{id:'glassfen',encounter:'glassfen',campaign});
  const {frameCourt,homeAngle,screenPoint,readSquare}=camera;
  const rim=outline(.28,-.69,model);
  for(const [w,h,top,bottom] of [[360,800,158,187],[390,844,161,191],[430,932,188,225]]){
   const left=7,right=7;
   for(let k=0;k<16;k++){
    const v=frameCourt(w,h,{x:0,z:0,yaw:homeAngle+k*Math.PI/8,zoom:1,tilt:1},{top,bottom,left,right});
    const project=p=>screenPoint(p,v,w,h);
    const edge=rim.map(project);
    for(const [x,y] of edge){
     assert.ok(x>=left-.01&&x<=w-right+.01&&y>top&&y<h-bottom);
    }
    if(!k){
     assert.ok(Math.min(...edge.map(([x])=>x))<=left+1,'use the available width');
     assert.ok(w*Math.sin(v.pitch)/v.span>=16,'allow space between rows');
    }
    // On Ivo’s turn the C7 flag floats over nearby movement options.
    for(const id of ['C7','C6','D6','C5']){
     const c=board.cell(id);
     const [x,y]=project([c.x,c.y+.047,c.z]).map(Math.round);
     assert.equal(readSquare(project,x,y,.032,null,['C7','C6','D6','C5'],'C7'),id);
    }
   }
  }
 });
}

test('The V4 summons gallery uses the quarry survey without a display board',async t=>{
 const {model}=await open(t,{id:'quarry',encounter:'lantern',gallery:'summons'});
 assert.equal(model,null);
});

test('V4 distinguishes districts that reuse a campaign ID and Heroic versions of the same battle',async()=>{
 const lantern={encounter:'lantern'};
 for(const id of villageIds.filter(id=>campaignIds.includes(id))){
  const early=await profileFor(campaignBoard(id),{encounter:'campaign'});
  assert.notEqual(early.name,(await profileFor(survey(id),lantern)).name,id);
 }
 for(const id of Object.keys(legend)){
  const normal=await profileFor(survey(id),lantern);
  const heroic=await profileFor(survey(id,true),lantern);
  assert.notEqual(normal.name,heroic.name,id);
 }
});
