import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,Mesh,ShaderMaterial} from './dist/shrine/vendor/three.module.min.js';
import {paintSource} from './dist/shrine/lacquer.mjs';
import {soldier} from './dist/shrine/figures.mjs';
import {dressSentry} from './dist/shrine/sentry.mjs';
import {CLOTH,METAL} from './dist/shrine/forge.mjs';
import {courtFinish} from './dist/varda/land-finish.mjs';
import * as fen from './dist/v2/glassfen/board.mjs';
import {makeAtmosphere} from './dist/v3/weather-environment.mjs';

function studio(finish){
 const u={};
 for(const [name,value] of Object.entries({detailTier:1,sea:.032,veil:.03,night:.12,grain:null,horizon:null}))u[name]={value};
 const paint=new ShaderMaterial({fragmentShader:paintSource(finish),uniforms:u});
 return {paint,u,actors:new Group(),solids:new Group(),hidden:new Group()};
}

test('The Ridge Sentry alone receives filtered cape coverage in the original mixed cloth and metal batch',()=>{
 const art=studio(),rig=dressSentry(soldier('extra',art),art);
 const {material,geometry}=rig.cape;
 assert.equal(material.defines.SENTRY_GAUZE,1);
 assert.equal(art.paint.defines.SENTRY_GAUZE,undefined);
 assert.equal(material.fragmentShader,art.paint.fragmentShader);
 assert.deepEqual(new Set(geometry.attributes.surface.array),new Set([CLOTH,METAL]));
 assert.ok(material.transparent&&material.depthTest&&!material.depthWrite&&material.forceSinglePass);
 const shader=material.fragmentShader;
 const lace=shader.match(/#ifdef SENTRY_GAUZE([\s\S]+?)#endif/)[1];
 assert.equal(lace.match(/fibre\(restPoint\./g).length,2);
 assert.match(lace,/abs\(mode-4\.\).*:1\.;/);
 assert.match(shader,/reflection>\.5\?1\.:relief/);
 const tick=makeAtmosphere(art,fen);
 tick({weatherVersion:1,round:3},2.315,{span:21},false);
 assert.equal(material.uniforms.sheetLight,art.paint.uniforms.sheetLight);
 assert.equal(material.defines.SENTRY_GAUZE,1);
 assert.equal(material.fragmentShader,art.paint.fragmentShader);
});

test('Early and late coats and faces inherit the same sky without losing their own maps or recompiling each round',()=>{
 for(const finish of ['',courtFinish]){
  const art=studio(finish),{paint,actors,solids,u}=art;
  const copy=uniforms=>new ShaderMaterial({fragmentShader:paint.fragmentShader,uniforms:{...paint.uniforms,...uniforms}});
  const vesture={value:{}},enemyMap={value:{}};
  const coat=copy({vesture}),face=copy({enemyMap}),wood=copy({});
  const independent=new ShaderMaterial();
  const hidden=new Group();hidden.visible=false;
  hidden.add(new Mesh(undefined,face));
  actors.add(hidden,new Mesh(undefined,coat),new Mesh(undefined,[coat,paint,independent]));
  solids.add(new Mesh(undefined,wood));
  const tick=makeAtmosphere(art,fen);
  const frame=(sky,reduce=false,weatherVersion=1)=>{
   u.night.value=.12;u.veil.value=.03;
   tick({weatherVersion,round:1,sky},2.315,{span:21},reduce);
  };
  frame('storm',false,0);
  for(const mat of [paint,coat,face,wood])assert.equal(mat.version,0);
  frame('storm');
  assert.equal(coat.uniforms.vesture,vesture);
  assert.equal(face.uniforms.enemyMap,enemyMap);
  assert.equal(independent.version,0);
  assert.equal(independent.uniforms.season,undefined);
  const {season,sheetLight}=paint.uniforms;
  assert.ok(sheetLight.value>.9);
  for(const [sky,vector] of [['storm',[1,0,0,1]],['rain',[1,0,0,0]],['heat',[0,0,1,0]],['snow',[0,1,0,0]],['clear',[0,0,0,0]]]){
   frame(sky,true);
   assert.equal(sheetLight.value,0);
   assert.deepEqual(season.value.toArray(),vector);
   for(const mat of [paint,coat,face,wood]){
    assert.equal(mat.version,1);
    assert.equal(mat.uniforms.sheetLight,sheetLight);
    assert.equal(mat.uniforms.season,season);
    assert.equal(mat.uniforms.night,u.night);
    assert.equal(mat.fragmentShader.match(/uniform vec4 season;/g).length,1);
   }
  }
 }
});
