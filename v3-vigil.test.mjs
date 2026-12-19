import test from 'node:test';
import assert from 'node:assert/strict';
import {DoubleSide,Group,MeshBasicMaterial,Raycaster,Vector3} from './dist/shrine/vendor/three.module.min.js';
import {METAL,ENAMEL} from './dist/shrine/forge.mjs';
import {enemy} from './dist/v2/glassfen/foes.mjs';
import {vigil} from './dist/v3/glassfen/vigil.mjs';

function meshes(actor){
 const map=new Map();
 actor.root.traverse(o=>{if(o.isMesh)map.set(o,o.geometry)});
 return map;
}
function pose(a,action,progress,height=0,reduce=false){
 a.tick(2.18,reduce,{action,progress,height,distance:a.id==='extra'?4:1.3,steps:2});
 a.root.updateMatrixWorld(true);
}
function performance(a){
 return [['idle',1],['move',.375],['attack',.24],['attack',.37099,-.38],['attack',.371,-.38],
  ['attack',.46,.38],['stun',.63],['hurt',.37],['death',.44],['death',1],['idle',1,0,true]].map(args=>{
  pose(a,...args);
  return [...a.contact(),...a.contact('guard'),...a.contact('head'),a.nocked?.visible,
   ...a.legs.flatMap(leg=>leg.foot.matrixWorld.elements)];
 });
}
function checkFace(a,parts){
 pose(a,'idle',1);
 const head=a.neck.children.find(o=>o.isMesh);
 function clear(obj,p,yaw,pitch){
  const eye=obj.localToWorld(new Vector3(...p));
  const dir=new Vector3(Math.sin(yaw),Math.tan(pitch),Math.cos(yaw)).transformDirection(obj.matrixWorld);
  assert.equal(new Raycaster(eye,dir).intersectObjects(parts).length,0,a.id+' obscured');
 }
 for(const s of [-1,1])for(const yaw of [-.71,0,.71])for(const pitch of [0,.46]){
  clear(head,a.id==='thorn'?[s*.132,.036,.257]:[s*.036,.099,.133],yaw,pitch);
  if(a.guard)clear(a.guard,[.013,s*.076+.112,.079],yaw+.16,pitch);
 }
}
function inspect(piece){
 const {position,normal,surface}=piece.geometry.attributes;
 for(const v of Object.values(piece.geometry.attributes))assert.ok(v.array.every(Number.isFinite));
 assert.ok(surface.array.every(x=>x===METAL||x===ENAMEL));
 const a=new Vector3(),b=new Vector3(),c=new Vector3(),n=new Vector3();
 for(let j=0;j<position.count;j+=3){
  a.fromBufferAttribute(position,j);
  b.fromBufferAttribute(position,j+1).sub(a);
  c.fromBufferAttribute(position,j+2).sub(a);
  n.fromBufferAttribute(normal,j);
  assert.ok(b.cross(c).dot(n)>1e-9&&Math.abs(n.length()-1)<.00001,piece.name);
 }
 return position.count/3;
}
function checkFall(a,parts){
 // The Sentry rolls the drawn bow through its lowest point before the
 // forearm lands. A test of the final settled frame alone misses it.
 for(let i=0;i<=64;i++){
  pose(a,'death',i/64);
  for(const mesh of parts){
   const v=mesh.geometry.attributes.position.array,e=mesh.matrixWorld.elements;
   let low=Infinity;
   for(let j=0;j<v.length;j+=3)low=Math.min(low,e[1]*v[j]+e[5]*v[j+1]+e[9]*v[j+2]+e[13]);
   assert.ok(low>=0,mesh.name+' clips floor at '+i+'/64');
  }
 }
}

for(const mobile of [true,false])test('V3 Glassfen watch · moving fittings and clear sightlines on '+(mobile?'mobile':'desktop'),()=>{
 const art={actors:new Group(),paint:new MeshBasicMaterial({side:DoubleSide}),
  gl:{domElement:{clientWidth:mobile?844:1440,clientHeight:mobile?390:900}}};
 const units=Object.fromEntries(['mire','extra','thorn'].map(id=>[id,enemy(art,id)]));
 const old=Object.values(units).map(a=>[a,meshes(a),performance(a)]);
 units.mara={id:'mara'};
 assert.equal(vigil(art,units),units);
 vigil(art,units);
 assert.deepEqual(units.mara,{id:'mara'});
 let sum=0;
 for(const [a,original,samples] of old){
  const current=meshes(a),parts=[...current.keys()].filter(o=>!original.has(o));
  assert.equal(parts.length,a.id==='mire'?3:2);
  assert.ok(current.size<=22);
  for(const [o,g] of original)assert.equal(current.get(o),g);
  const hosts=[a.neck.children.find(o=>o.isMesh),a.guard,a.sword,a.body?.children.find(o=>o.isMesh)];
  for(const piece of parts){
   assert.ok(hosts.includes(piece.parent));
   assert.equal(piece.material,art.paint);
   sum+=inspect(piece);
  }
  assert.deepEqual(performance(a),samples);
  checkFace(a,parts);
  checkFall(a,parts);
 }
 assert.ok(sum<(mobile?3000:6500),sum+' triangles');
});
