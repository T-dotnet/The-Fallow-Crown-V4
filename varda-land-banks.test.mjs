import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,MeshBasicMaterial,Box3,Ray,Vector3} from './dist/shrine/vendor/three.module.min.js';
import {board} from './dist/varda/maps.mjs';
import {buildLand} from './dist/varda/land.mjs';

const districts=[
 ['toll',/^(The penny ash|Exchange of twelve pennies)$/,30,'Punched copper sign'],
 ['courier',/^(Weavers’ lane|Courier postern)$/,26,'Dyed linen'],
 ['salvage',/^(Pitch shed|The stranded cutter)$/,29],
 ['hospice',/^(The sisters’ apricot|Cypress close)$/,48],
 ['glass',/^Winter pines$/,34],
 ['cistern',/^Pressure house ·/,31,'Float · B5']
];
// A ray from the centre of every square catches broad overhangs on the
// return orbit. Test the actual triangles only when the bounds overlap.
function checkView(landmark,tiles,view){
 const ray=new Ray();
 const {yaw,pitch}=view;
 ray.direction.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch));
 const a=new Vector3(),b=new Vector3(),c=new Vector3(),hit=new Vector3();
 landmark.traverseVisible(o=>{
  if(!o.geometry)return;
  const bounds=new Box3().setFromObject(o),vertices=o.geometry.attributes.position;
  for(const tile of tiles){
   ray.origin.set(tile.x,tile.y+.083,tile.z);
   if(!ray.intersectsBox(bounds))continue;
   for(let i=0;i<vertices.count;i+=3){
    a.fromBufferAttribute(vertices,i).applyMatrix4(o.matrixWorld);
    b.fromBufferAttribute(vertices,i+1).applyMatrix4(o.matrixWorld);
    c.fromBufferAttribute(vertices,i+2).applyMatrix4(o.matrixWorld);
    if(ray.intersectTriangle(a,b,c,false,hit))assert.fail(o.name+' obscures '+tile.id);
   }
  }
 });
}

for(const [id,match,budget,moving] of districts)test(id+' · tidal banks clear the patrol on both surveys',async()=>{
 for(const old of [false,true]){
  const map=board(id,old);
  const u=Object.fromEntries(['climate','horizon','deepTint','shoalTint','flame','beacon','grain']
   .map(key=>[key,{value:new Vector3()}]));
  u.sea={value:map.seaLevels[0]};
  const art={u,paint:new MeshBasicMaterial(),solids:new Group(),hidden:new Group()};
  const land=await buildLand(art,map);
  const fronts=land.root.children.filter(o=>match.test(o.name));
  const view={yaw:-.367,look:[0,1.84,0],pitch:.502,span:18};
  const draw=(time,still=false,bells=[])=>{
   land.update(time,{bells,broken:[]},view,still);
   land.root.updateMatrixWorld(true);
  };
  draw(1.47);
  let triangles=0,meshes=0;
  land.root.traverse(o=>{
   if(!o.geometry)return;
   meshes++;
   triangles+=o.geometry.attributes.position.count/3;
   assert.ok(Number.isFinite(o.geometry.boundingSphere.radius),o.name);
  });
  assert.ok(triangles<70000,id+' triangles '+triangles);
  assert.ok(meshes<=budget,id+' meshes '+meshes);
  assert.equal(fronts.length,id==='courier'?3:2);
  const skyline=land.root.children.filter(o=>['Hospital chapel','Half-built keel','Keel crane'].includes(o.name));
  assert.equal(skyline.length,id==='hospice'?2:id==='salvage'?3:0);
  fronts.push(...skyline);
  const hidden=new Set();
  for(const pitch of [.423,.455,.502,.69])for(let i=0;i<12;i++){
   view.pitch=pitch;view.yaw=-.367+i*Math.PI/6;
   draw(1.47);
   for(const o of fronts){
    if(!i)assert.ok(o.visible,o.name+' opening');
    if(!o.visible)hidden.add(o);
    else checkView(o,map.cells,view);
   }
  }
  // The low postern sits under the roof walk and can remain in view
  // on every turn. The tall banks must cut away on the opposite orbit.
  for(const o of fronts)if(new Box3().setFromObject(o).max.y>2)
   assert.ok(hidden.has(o),o.name+' must cut away when facing the viewer');
  view.yaw=-.367;
  if(id==='hospice'){
   const curtains=skyline.map(o=>o.getObjectByName('Cloister linen · '+Math.sign(o.position.x)));
   const angles=()=>curtains.map(o=>o.rotation.x);
   draw(.61);const wind=angles();
   draw(4.31);assert.notDeepEqual(angles(),wind);
   draw(.61);assert.deepEqual(angles(),wind);
   draw(1,true);const still=angles();
   draw(22,true);assert.deepEqual(angles(),still);
  }
  const edges=art.hidden.getObjectByName('River margins');
  for(const level of map.seaLevels){
   u.sea.value=level;
   draw(1.47);
   assert.equal(edges.position.y,level);
  }
  if(!moving)continue;
  const attachment=land.root.getObjectByName(moving);
  const snapshot=()=>[...attachment.matrixWorld.elements];
  const before=snapshot();
  draw(3.54,false,map.controls);
  assert.notDeepEqual(snapshot(),before);
  draw(1,true);const fixed=snapshot();
  draw(43,true);assert.deepEqual(snapshot(),fixed);
  draw(1.47);assert.deepEqual(snapshot(),before);
 }
});
