import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,MeshBasicMaterial,Vector3} from './dist/shrine/vendor/three.module.min.js';
import {Forge,rng,STONE,METAL,GLAZE,MOSAIC} from './dist/shrine/forge.mjs';
import {crag,local} from './dist/shrine/road-craft.mjs';
import {ledge,ribbon} from './dist/shrine/road-inlay.mjs';
import {buildRoad} from './dist/shrine/road-islands.mjs';
import {roadBoard} from './dist/shrine/road-board.mjs';
import {ford} from './dist/shrine/road-ford.mjs';

test('The inlaid rails clear the tile centre and the river beds stay below the walking surface',()=>{
 const m=new Forge(),k={sun:'f5ba66',shade:'1b4755',accent:'7ddccc'};
 for(let i=0;i<4;i++)ribbon(m,local([0,0,0],i*Math.PI/2),k);
 for(let i=0;i<m.tags.length;i++){
  const [x,y,z]=m.pos.slice(i*3,i*3+3),edge=Math.max(Math.abs(x),Math.abs(z));
  assert.ok(edge>=.36&&edge<.5&&y<.025);
  assert.ok(m.tags[i]===GLAZE||m.tags[i]===METAL);
 }
 const old=rng(369),next=rng(369);
 for(let i=0;i<32;i++){
  const rock=new Forge(),args=[[0,-.097,0],.49,.42,.677,'675d45',i%2];
  crag(new Forge(),old,...args);
  ledge(rock,next,...args);
  assert.ok(rock.tags.every(t=>t===STONE));
  assert.ok(rock.pos.every((v,j)=>Number.isFinite(v)&&(j%3!==1||v<-.06)));
 }
 assert.equal(next(),old(),'changing the rock cut must not reshuffle the trees or bridge');
});

test('Ford keeps its icon fixed as the paddle wheel turns and fits the original scene budget',()=>{
 const art={solids:new Group(),actors:new Group(),paint:new MeshBasicMaterial(),
  u:{flame:{value:new Vector3()},beacon:{value:0},sea:{value:.032}}};
 const {tick}=buildRoad(art,roadBoard('ford'),ford);
 let draws=0,triangles=0,hub;
 for(const mesh of [...art.solids.children,...art.actors.children]){
  const attrs=mesh.geometry.attributes;
  draws++;
  triangles+=attrs.position.count/3;
  for(const a of Object.values(attrs))assert.ok(a.array.every(Number.isFinite));
  for(let i=0;i<attrs.surface.count;i++)if(attrs.surface.getX(i)===MOSAIC){
   hub=mesh;
   const u=attrs.uv.getX(i),v=attrs.uv.getY(i);
   assert.ok(u>0&&u<1&&v>0&&v<1);
  }
 }
 assert.ok(draws<=14&&triangles<=94777);
 assert.ok(hub&&hub.parent===art.solids);
 const wheel=art.actors.children.find(o=>o.geometry.attributes.surface.array.includes(METAL));
 const frame=(time,reduce=false)=>{
  tick(time,{look:[0,0,0],span:12,yaw:-.37,pitch:.62},reduce,{turn:1});
  assert.equal(hub.rotation.z,0);
  assert.equal(wheel.visible,hub.visible);
  return wheel.rotation.z;
 };
 const initial=frame(1);
 assert.notEqual(frame(4),initial);
 assert.equal(frame(1),initial);
 assert.equal(frame(1,true),frame(4,true));
});
