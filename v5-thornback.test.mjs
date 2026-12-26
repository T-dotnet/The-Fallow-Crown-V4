import test from 'node:test';
import assert from 'node:assert/strict';
import {DoubleSide,Group,MeshBasicMaterial,Raycaster,Vector3} from './dist/shrine/vendor/three.module.min.js';
import {enemy} from './dist/v2/glassfen/foes.mjs';
import {direct} from './dist/v2/glassfen/foes-craft.mjs';
import {vigil} from './dist/v3/glassfen/vigil.mjs';
import {vestFoes} from './dist/v4/scene/foes.mjs';
import {paintFigure} from './dist/v4/scene/figures.mjs';
import {carveThornback} from './dist/v4/diorama/realm/thornback.mjs';
import {fitBeast} from './dist/v4/diorama/realm/beast-motion.mjs';
import {detail} from './dist/v4/diorama/figures.mjs';

function glassfen(width){
 const paint=new MeshBasicMaterial({side:DoubleSide});
 paint.uniforms={pigments:{value:1}};
 const art={actors:new Group(),paint,gl:{domElement:{clientWidth:width,clientHeight:844}}};
 const units={thorn:enemy(art,'thorn'),mire:enemy(art,'mire')};
 vigil(art,units);
 vestFoes(art,units,{units:[{id:'thorn',side:'enemy',name:'Thornback'}]});
 paintFigure(units.thorn.root);
 return units.thorn;
}
function weight(node){
 let triangles=0,meshes=0;
 node.traverse(o=>{
  if(!o.isMesh)return;
  const {position,surface}=o.geometry.attributes;
  assert.equal(position.count,surface.count);
  assert.ok(surface.array.every(x=>x>=128&&x<256));
  for(const {array} of Object.values(o.geometry.attributes))assert.ok(array.every(Number.isFinite));
  triangles+=position.count/3;
  meshes++;
 });
 return {triangles,meshes};
}

for(const width of [390,1440])test('Thornback keeps the gaze, snout and strike legible at '+width+'px',()=>{
 const a=glassfen(width),old=weight(a.neck);
 const jaw=direct(a.jaw),head=direct(a.neck),eyes=a.eyes;
 carveThornback(a,width===390);
 fitBeast(a,'Thornback');
 const now=weight(a.neck);
 assert.equal(direct(a.jaw),jaw);
 assert.equal(direct(a.neck),head);
 assert.equal(a.eyes,eyes);
 assert.equal(now.meshes,3);
 if(width===390)assert.ok(now.triangles<=old.triangles);
 const vertex=new Vector3(),tip=new Vector3(0,.383,-.009);
 let reach=0,gap=Infinity;
 const p=head.geometry.attributes.position;
 for(let i=0;i<p.count;i++){
  vertex.fromBufferAttribute(p,i);
  gap=Math.min(gap,vertex.distanceTo(tip));
  reach=Math.max(reach,vertex.z);
 }
 assert.ok(gap<.002);
 assert.ok(reach>.4&&reach<.46);
 for(const [action,progress] of [['idle',1],['move',.53],['attack',.24],['attack',.46]]){
  a.tick(2,false,{action,progress,steps:3});
  a.root.updateMatrixWorld(true);
  assert.ok(tip.clone().applyMatrix4(a.neck.matrixWorld).distanceTo(new Vector3(...a.contact()))<1e-6);
  for(const side of [-1,1])for(const [yaw,pitch] of [[0,.18],[.42,.25],[.76,.26],[1.22,.46]]){
   const origin=a.neck.localToWorld(new Vector3(side*.152,.056,.183));
   const dir=new Vector3(side*Math.sin(yaw),Math.tan(pitch),Math.cos(yaw)).transformDirection(a.neck.matrixWorld);
   const ray=new Raycaster(origin.addScaledVector(dir,1),dir.negate());
   const first=ray.intersectObjects([head,jaw,eyes],false)[0];
   assert.ok(first?.object===eyes,action+' view '+yaw+' '+pitch);
  }
 }
 a.tick(4.92,false);
 assert.ok(!eyes.visible);
 a.tick(5.13,false);
 assert.ok(eyes.visible);
});

test('The opening circlet leaves the other campaign heads and film props alone',()=>{
 for(const [side,name] of [['foe','Thornback'],['enemy','Briar Hound']]){
  const a=glassfen(390),before=a.neck.name,film=a.tick;
  detail({thorn:a},{units:[{id:'thorn',side,name}]});
  assert.equal(a.neck.name,before);
  if(side==='foe')assert.equal(a.tick,film);
 }
});
