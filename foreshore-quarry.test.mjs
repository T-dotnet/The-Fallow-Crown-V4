import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from './dist/shrine/vendor/three.module.min.js';
import {board,build} from './dist/shrine/foreshore-quarry.mjs';

const cells=new Map(board.cells.map(({id,p})=>[id,p]));
const starts=Object.values(board.spawn);
function distances(from,closed=[]){
 const seen=new Map([[from,0]]);
 for(const [id,n] of seen){
  const [x,y,z]=cells.get(id);
  for(const [next,[a,b,c]] of cells){
   if(Math.abs(x-a)+Math.abs(z-c)!==1||closed.includes(next))continue;
   assert.ok(Math.abs(y-b)<=.7,id+' to '+next+' needs another step');
   if(!seen.has(next))seen.set(next,n+1);
  }
 }
 return seen;
}

test('All 111 landings connect, with both a high trestle and an ice crossing to the wire',()=>{
 const ids=[...starts,...board.controls];
 assert.equal(new Set(ids).size,ids.length);
 assert.equal(cells.size,111);
 assert.equal(cells.size,board.cells.length);
 assert.equal(new Set([...cells.values()].map(([x,,z])=>x+' '+z)).size,cells.size);
 for(const id of [...ids,...board.swing,...board.frost])assert.ok(cells.has(id),id);
 assert.equal(board.frost.length,14);
 assert.equal(new Set(board.frost).size,14);
 const [hook,bell]=board.controls;
 const reach=distances(board.spawn.mara),back=distances(hook);
 assert.equal(reach.size,cells.size);
 assert.equal(reach.get(hook),13);
 assert.equal(back.get(bell),13);
 const bridge=['G4','H4','I4'];
 assert.equal(distances(board.spawn.mara,bridge).get(hook),13);
 assert.equal(distances(hook,bridge).get(bell),17);
 assert.equal(distances(hook,board.frost).get(bell),29);
});

const u={};
for(const name of ['sea','tide','climate','horizon','deepTint','shoalTint','night','focus','flame','beacon','viewport','grain','eye']){
 u[name]={value:new T.Vector3()};
}
const art={solids:new T.Group(),actors:new T.Group(),hidden:new T.Group(),paint:new T.MeshBasicMaterial({side:T.DoubleSide}),u};
const scene=build(art);
const get=name=>art.solids.getObjectByName(name);
const sample=(state={},view=board.view,time=2.4,reduce=false)=>{
 scene.tick(time,view,reduce,state);
 for(const layer of [art.solids,art.hidden]){
  layer.updateMatrixWorld(true);
  layer.traverse(m=>assert.ok(m.matrixWorld.elements.every(Number.isFinite),m.name));
 }
};
const matrix=obj=>obj.matrixWorld.toArray();

test('The chalk sculpture, town and water have finite geometry within the scene budget',()=>{
 let faces=0;
 for(const layer of [art.solids,art.hidden])layer.traverse(obj=>{
  const g=obj.geometry;
  if(!g)return;
  for(const attr of Object.values(g.attributes))assert.ok(attr.array.every(Number.isFinite),obj.name);
  if(obj.isMesh)faces+=(g.index?.count||g.attributes.position.count)/3;
 });
 assert.ok(faces<350000,faces+' faces');
 for(const name of ['The uncounted ward · stone','The uncounted ward · clamp','The masons’ tube','Sela · the frozen race']){
  const g=get(name).geometry;
  g.computeBoundingBox();
  assert.ok(g.boundingBox.getSize(new T.Vector3()).toArray().every(n=>n>.38),name+' has no depth');
 }
});

test('Lantern Gate advances by one stop per stroke and all seven teeth hold on the loss frame',()=>{
 const teeth=Array.from({length:7},(_,i)=>get('Ratchet tooth '+(i+1)));
 const gear=teeth[0].parent,palm=get('Offering hand'),finger=get('Digit 4');
 sample({turn:1});
 const rest=matrix(palm),uncurled=matrix(finger);
 for(let turn=1;turn<=7;turn++){
  sample({turn,action:'boss',progress:.492});
  assert.notDeepEqual(matrix(palm),rest);
  assert.notDeepEqual(matrix(finger),uncurled);
  sample({turn,action:'boss',progress:1});
  assert.ok(Math.abs(gear.rotation.z+turn*2*Math.PI/42)<1e-8);
  assert.equal(teeth.filter(t=>t.position.z<-.06).length,turn);
  const settle=matrix(gear);
  sample(turn===7?{turn,result:'loss'}:{turn:turn+1});
  assert.deepEqual(matrix(gear),settle);
 }
 sample();
 assert.deepEqual(matrix(palm),rest);
});

test('The splice pays out in order, remains attached and resets cleanly',()=>{
 const wire=get('Ivo · return wire'),hook=get('Lantern Gate · last hook');
 sample();
 const start=matrix(hook);
 assert.equal(wire.visible,false);
 sample({action:'interact',targets:[board.controls[0]],progress:.441});
 const portion=wire.geometry.drawRange.count;
 assert.ok(wire.visible&&portion>0&&portion<wire.geometry.attributes.position.count);
 assert.notDeepEqual(matrix(hook),start);
 sample({done:[board.controls[0]]});
 assert.equal(wire.geometry.drawRange.count,wire.geometry.attributes.position.count);
 sample();
 assert.equal(wire.visible,false);
 assert.deepEqual(matrix(hook),start);
});

test('Petar strikes Little Hen once, then clears the swinging rim and leaves the wheel stopped',()=>{
 const {mallet}=scene.call.party,chain=scene.call.chain;
 const sparks=art.hidden.getObjectByName('Petar · first note');
 const tooth=get('Ratchet tooth 1');
 const contact=progress=>{
  sample({action:'win',turn:6,progress,done:board.controls});
  const head=mallet.localToWorld(new T.Vector3(0,.417,0));
  const rim=chain.localToWorld(new T.Vector3(-.637,-2.015,0));
  return head.distanceTo(rim);
 };
 assert.ok(contact(.212)>.77&&!sparks.visible);
 assert.ok(contact(.463)<.107&&sparks.visible);
 const strike=matrix(mallet);
 assert.ok(contact(.541)>.3&&sparks.visible);
 for(let i=54;i<=100;i+=2)assert.ok(contact(i/100)>.163,'unintended second strike at '+i);
 assert.equal(sparks.visible,false);
 const stopped=matrix(tooth);
 sample({turn:6,result:'win',done:board.controls});
 assert.deepEqual(matrix(tooth),stopped);
 contact(.463);assert.deepEqual(matrix(mallet),strike);
 sample({turn:6,action:'win',progress:.463},board.view,1,true);
 assert.equal(sparks.visible,false);
 const still=matrix(mallet);
 sample({turn:6,action:'win',progress:.463},board.view,89,true);
 assert.deepEqual(matrix(mallet),still);
});

test('The quarry opens a reverse cutaway and keeps every landing clear from the tactical camera',()=>{
 const validate=(view,ids)=>{
  sample({},view);
  const {yaw,pitch}=view,c=Math.cos(pitch);
  const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(c*Math.sin(yaw),Math.sin(pitch),c*Math.cos(yaw)),.001,26);
  const surfaces=[];
  art.solids.traverseVisible(o=>{if(o.isMesh)surfaces.push(o)});
  for(const id of ids){
   const [x,y,z]=cells.get(id);
   ray.ray.origin.set(x,y+.11,z);
   const hit=ray.intersectObjects(surfaces,false)[0];
   assert.ok(!hit,id+' covered by '+hit?.object?.name);
  }
 };
 const critical=[...starts,...board.controls];
 validate(board.view,cells.keys());
 validate(board.scenic,critical);
 assert.ok(scene.statue.visible&&scene.call.stand.visible);
 const reverse={...board.view,yaw:board.view.yaw+Math.PI};
 validate(reverse,critical);
 assert.ok(!scene.statue.visible&&!scene.call.stand.visible);
 sample({done:board.controls},reverse);
 assert.equal(get('Ivo · return wire').visible,false);
 sample({}, {...board.detail,yaw:reverse.yaw});
 assert.ok(scene.statue.visible&&scene.call.stand.visible);
});

test('A complete swing clears the scaffold, and a close orbit always keeps both wings',()=>{
 const hand=get('Offering hand').parent;
 const finger=get('Digit 4');
 assert.ok(finger.parent===hand);
 // The scaffold ends at x = -3.568 in the monument's own coordinates.
 const inverse=new T.Matrix4(),local=new T.Matrix4(),v=new T.Vector3();
 for(let i=0;i<=16;i++){
  const view={...board.detail,yaw:i*Math.PI/8,pitch:.6,span:21};
  sample({action:'boss',progress:i/16},view,1.6+i*.11);
  assert.ok(scene.statue.visible&&get('Western wing').visible&&get('Eastern wing').visible);
  inverse.copy(scene.statue.matrixWorld).invert();
  for(const digit of hand.children){
   local.multiplyMatrices(inverse,digit.matrixWorld);
   const p=digit.geometry.attributes.position;
   let right=-Infinity;
   for(let j=0;j<p.count;j++)right=Math.max(right,v.fromBufferAttribute(p,j).applyMatrix4(local).x);
   assert.ok(right< -3.568,digit.name+' reached the timber at '+i+'/16');
  }
 }
});

test('The wide shot keeps the top of the wheel and every playable square inside the 16:9 frame',()=>{
 const {yaw,pitch,span,look}=board.scenic;
 sample({},board.scenic);
 const up=new T.Vector3(-Math.sin(yaw)*Math.sin(pitch),Math.cos(pitch),-Math.cos(yaw)*Math.sin(pitch));
 const origin=new T.Vector3(...look).dot(up),height=span*9/16;
 const project=p=>.5-(p.dot(up)-origin)/height;
 const point=new T.Vector3();
 for(const [id,p] of cells)assert.ok(project(point.fromArray(p))<.91,id+' below the movement layer');
 let top=1;
 scene.statue.traverseVisible(obj=>{
  if(!obj.geometry)return;
  const p=obj.geometry.attributes.position;
  for(let i=0;i<p.count;i++){
   point.fromBufferAttribute(p,i).applyMatrix4(obj.matrixWorld);
   top=Math.min(top,project(point));
  }
 });
 assert.ok(top>.089,'the ratchet crest overlaps the turn counter');
});

test('After the answer, the river keeps rising without moving a single landing',()=>{
 const wheel=get('Forty-two catches'),glass=get('The thaw · stranded glass');
 const finish=progress=>sample({action:'win',turn:6,progress,done:board.controls});
 finish(.463);
 const wheelAtImpact=matrix(wheel),start=u.sea.value;
 const iceDeck=matrix(scene.roads.vaults);
 finish(.821);
 assert.ok(u.sea.value>start);
 const tide=u.sea.value;
 finish(1);
 assert.ok(u.sea.value>tide);
 assert.equal(glass.position.y,u.sea.value);
 assert.deepEqual(matrix(scene.roads.vaults),iceDeck);
 assert.deepEqual(matrix(wheel),wheelAtImpact);
 const finalLevel=u.sea.value;
 sample({turn:6,result:'win',done:board.controls});
 assert.equal(u.sea.value,finalLevel);
 sample({turn:1});
 assert.equal(u.sea.value,0);
});
