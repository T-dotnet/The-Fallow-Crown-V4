import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,MeshBasicMaterial,DoubleSide,Raycaster} from './dist/shrine/vendor/three.module.min.js';
import {ids,villageIds} from './dist/lantern/maps.mjs';
import {finalIds} from './dist/lantern/finale-maps.mjs';
import {survey} from './dist/lantern/survey.mjs';
import {encounter} from './dist/lantern/roster.mjs';
import {approachView} from './dist/lantern/approach.mjs';
import {atmosphere} from './dist/lantern/land-air.mjs';
import {filmArt} from './tools/qa/lantern-openings.mjs';
import {makeIslands} from './dist/v3/finale/islands.mjs';

const signatures={
 quarry:'Buckets of the quarry drain',rimeway:'The ice bell',stormlift:'Windward turbine',
 firebird:'Fire of the hooked lamp',kiln:'Wet clay',mooring:'Ferry light',
 rampart:'Harbour chain',seedvault:'Crown mill',daybreak:'White dove · 1'
};
const home={look:[0,1.55,0],pitch:.455,yaw:-.367,span:21};

test('V3 retains the original spillway weather and hides its additions for staged poses',async t=>{
 const board=survey('stormlift'),state=encounter(board),battle=filmArt(),film=filmArt();
 const weather=art=>{
  atmosphere({art,board,k:{sky:'141e37',horizon:'0e283c'},updates:[]});
  t.after(()=>{
   art.stage.traverse(node=>{node.geometry?.dispose();node.material?.dispose()});
  });
  return art.hidden.getObjectByName('Beyond the spillway').material;
 };
 // The landscape can finish loading after the miniature.
 const islands=await makeIslands(battle,board);
 const sky=weather(battle),untouched=weather(film),original=sky.fragmentShader;
 const grain=sky.uniforms.grain;
 islands.update(2,state,home);
 assert.notEqual(sky.fragmentShader,original);
 assert.equal(sky.depthWrite,true);
 assert.equal(untouched.depthWrite,false);
 assert.equal(sky.uniforms.tooling.value,1);
 assert.equal(sky.uniforms.grain,grain);
 assert.equal(untouched.fragmentShader,original);
 assert.equal(untouched.uniforms.tooling,undefined);
 const finish=sky.fragmentShader;
 islands.update(2,state,home,false,null,false);
 assert.equal(islands.root.visible,false);
 assert.equal(sky.uniforms.tooling.value,0);
 islands.update(2,state,home);
 assert.equal(islands.root.visible,true);
 assert.equal(sky.fragmentShader,finish);
 assert.equal(sky.uniforms.tooling.value,1);
});

// Sample the actual triangles after animation. Use independent rays from
// the centre and sides of each cell, not the renderer’s culling boxes.
function clearView(board,islands,state,view,time){
 islands.update(time,state,view);
 const {root}=islands,meshes=[];
 root.updateMatrixWorld(true);
 root.traverseVisible(node=>{if(node.geometry)meshes.push(node)});
 const ray=new Raycaster(),{yaw,pitch}=view,c=Math.cos(yaw),s=Math.sin(yaw);
 ray.near=.001;
 ray.ray.direction.set(s,Math.tan(pitch),c).normalize();
 function check(x,y,z,id){
  ray.ray.origin.set(x,y,z);
  const hit=ray.intersectObjects(meshes,false)[0];
  if(hit)assert.fail(board.id+' '+id+' hidden behind '+hit.object.name+' at yaw '+yaw);
 }
 for(const {x,y,z,id} of board.cells){
  for(const d of [0,.376,-.376])check(x+d*c,y+.021,z-d*s,id);
  check(x,y+2.02,z,id);
 }
 if(board.id==='firebird'){
  for(let x=-6;x<=6;x++)for(const y of [4.1,6.14,8.48])check(x,y,-3,'phoenix');
 }else if(board.spawn.boss){
  const [cx,base,z]=board.point(board.spawn.boss);
  for(let x=-2;x<=2;x++)for(const h of [2.4,4.15])check(cx+x,base+h,z,'Dask');
 }
 return root.children.filter(node=>node.visible).length;
}

function pose(islands,time,state,still=false,clip=null){
 islands.update(time,state,home,still,clip);
 islands.root.updateMatrixWorld(true);
 const matrices=[];
 islands.root.traverseVisible(node=>{
  if(node.geometry)matrices.push(...node.matrixWorld.elements);
 });
 assert.ok(matrices.length&&matrices.every(Number.isFinite));
 return matrices;
}

// Combat can deliver a hit, a launch or a use order together with its
// already-advanced frame. Avoid a one-frame jump at either end of it.
function transition(board,state){
 const after=structuredClone(state);
 let event;
 if(board.id==='firebird'){
  after.airborne=true;
  event={kind:'launch'};
 }else if(board.id==='daybreak'){
  after.breached=true;
  event={kind:'breach'};
 }else if(board.id==='rampart'){
  const guard=after.units.find(u=>u.id==='left');
  event={kind:'strike',hits:[{id:guard.id,hp:0,damage:guard.hp}]};
  guard.hp=0;
 }else{
  const to=({kiln:board.goal,mooring:board.cargo?.[0]?.[1],stormlift:board.relays?.[1]})[board.id]??board.controls[0];
  after.bells.push(to);
  event={kind:({quarry:'fracture',stormlift:'charge'})[board.id]??'use',order:'use',to};
 }
 return {after,event};
}

for(const id of [...ids,...villageIds,...finalIds]){
 test('V3 '+id+' has its own moving shore with clear sightlines and reversible poses',async t=>{
  const art={solids:new Group(),paint:new MeshBasicMaterial({side:DoubleSide})};
  const board=survey(id),state=encounter(board),original=structuredClone(state);
  const islands=await makeIslands(art,board),{root}=islands;
  t.after(()=>{
   root.traverse(node=>node.geometry?.dispose());
   art.paint.dispose();
  });
  assert.equal(art.solids.children.length,1);
  assert.equal(root.parent,art.solids);
  assert.ok(root.children.length>=5);
  assert.ok(root.getObjectByName(signatures[id]));
  let vertices=0,meshes=0;
  root.traverse(node=>{
   if(!node.isMesh)return;
   assert.equal(node.material,art.paint);
   const attrs=node.geometry.attributes;
   assert.equal(attrs.position.count%3,0);
   for(const [key,attr] of Object.entries(attrs)){
    assert.equal(attr.count,attrs.position.count);
    assert.ok(attr.array.every(Number.isFinite),node.name+' '+key);
   }
   vertices+=attrs.position.count;meshes++;
  });
  assert.ok(vertices>12000&&vertices<=63000,id+' adds '+vertices/3+' triangles');
  assert.ok(meshes<=26,id+' adds '+meshes+' meshes');
  const atRest=pose(islands,2.1,state);
  assert.notDeepEqual(pose(islands,3.8,state),atRest);
  const done={...state,result:'win',breached:true,airborne:true,bells:[...board.controls],
   units:state.units.map(u=>u.side==='enemy'?{...u,hp:0}:u)};
  assert.notDeepEqual(pose(islands,2.1,done),atRest);
  assert.deepEqual(pose(islands,2.1,state),atRest);
  assert.deepEqual(pose(islands,1.6,state,true),pose(islands,9.3,state,true));
  const {after,event}=transition(board,state),end=pose(islands,2.1,after);
  const during=p=>pose(islands,2.1,after,false,{event,progress:p});
  assert.deepEqual(during(0),atRest,'pose before the order');
  const mid=during(.48);
  assert.notDeepEqual(mid,atRest);
  assert.notDeepEqual(mid,end);
  assert.deepEqual(during(1),end,'pose after the order');
  assert.deepEqual(during(.48),mid,'seeking through the order');
  for(const pitch of [.423,.455,.69]){
   const seen=clearView(board,islands,state,{...home,pitch},2.315);
   assert.equal(seen,root.children.length,'full shore at the opening angle');
  }
  let cut=false;
  for(const [i,yaw] of [0,Math.PI/2,Math.PI,-Math.PI/2,.83,-2.36].entries()){
   const view={look:board.point(board.home),yaw,pitch:i%2?.478:.72,span:i%2?4.7:23};
   const visible=clearView(board,islands,i%2?state:done,view,1.18+i);
   cut ||= visible<root.children.length;
  }
  assert.ok(cut,'the near bank cuts away when the camera turns');
  for(const [ratio,p] of [[.476,.16],[1.621,.63]]){
   clearView(board,islands,state,approachView(board,state,home,ratio,p),2.86*p);
  }
  assert.deepEqual(pose(islands,2.1,state),atRest,'the shore returns when the camera returns');
  assert.deepEqual(state,original,'no changes to rules, party or progress');
 });
}
