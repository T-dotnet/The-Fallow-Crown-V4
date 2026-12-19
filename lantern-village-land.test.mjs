import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,Vector3,Box3,Triangle,ShaderMaterial} from './dist/shrine/vendor/three.module.min.js';
import {survey} from './dist/lantern/survey.mjs';
import {rules} from './dist/lantern/combat.mjs';
import {buildLand} from './dist/lantern/land.mjs';
import {makeFoes,poseFoe} from './dist/lantern/foes.mjs';

const open={look:[0,1.8,0],yaw:-.367,pitch:.502,span:18};
const clip=(to,progress=.5,kind='use')=>({event:{kind,order:kind,to},progress});
const groupState=root=>{
 const state=[];
 root.traverse(o=>state.push([o.name,o.visible,...o.matrixWorld.elements]));
 return state;
};

// Check triangles, including the lower half of each staircase and the
// workers' ledges, against the narrow occupied centre of every square.
function clearance(root,b){
 const targets=b.cells.map(t=>[t.id,new Box3(new Vector3(t.x-.211,t.y+.25,t.z-.211),
  new Vector3(t.x+.211,t.y+2.12,t.z+.211))]);
 const tri=new Triangle(),box=new Box3();
 root.traverseVisible(o=>{
  if(!o.isMesh)return;
  o.geometry.computeBoundingBox();
  box.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld);
  const near=targets.filter(([,c])=>box.intersectsBox(c));
  if(!near.length)return;
  const p=o.geometry.attributes.position;
  for(let i=0;i<p.count;i+=3){
   tri.a.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);
   tri.b.fromBufferAttribute(p,i+1).applyMatrix4(o.matrixWorld);
   tri.c.fromBufferAttribute(p,i+2).applyMatrix4(o.matrixWorld);
   box.makeEmpty().expandByPoint(tri.a).expandByPoint(tri.b).expandByPoint(tri.c);
   for(const [q,c] of near)if(c.intersectsBox(box)&&c.intersectsTriangle(tri))assert.fail(o.name+' on '+q);
  }
 });
}

for(const [id,main,types] of [
 ['kiln','Chalk Hollow · the kiln',['mason','sentinel','wolf']],
 ['mooring','Ferry Steps · the last ferry',['duelist','kite','eel']]
])test(id+' · animated landscape, enemy rigs, hiding and save playback',async()=>{
 const u={};
 for(const key of ['horizon','flame','deepTint','shoalTint'])u[key]={value:new Vector3()};
 for(const key of ['climate','beacon','sea','night','grain'])u[key]={value:0};
 const art={solids:new Group(),hidden:new Group(),actors:new Group(),paint:new ShaderMaterial(),u};
 const b=survey(id),s=rules(b).start(),actors=await makeFoes(art,b,s);
 assert.deepEqual(Object.values(actors).map(model=>model.type),types);
 for(const model of Object.values(actors)){
  poseFoe(model,.45,{attack:.52});model.root.updateMatrixWorld(true);
  assert.ok(model.contact().every(Number.isFinite));
 }
 const land=await buildLand(art,b),root=land.root,get=n=>root.getObjectByName(n);
 function render(state={},action=null,still=false,time=2.3,view=open){
  land.update(time,{...s,...state},view,still,action);
  root.updateMatrixWorld(true);
 }
 render();
 let draws=0,tris=0;
 root.traverse(o=>{
  if(!o.geometry)return;
  draws++;tris+=o.geometry.attributes.position.count/3;
  for(const a of Object.values(o.geometry.attributes))assert.ok(a.array.every(Number.isFinite),o.name);
 });
 assert.ok(draws<24&&tris<50_000,draws+' meshes, '+tris+' triangles');
 assert.ok(Math.abs(new Box3().setFromObject(root,true).max.y-b.vista[1])<.22);
 const initial=groupState(root);
 clearance(root,b);
 for(const pitch of [.423,.694]){
  render({},null,false,1,{...open,pitch});assert.ok(get(main).visible);
  render({},null,false,1,{...open,pitch,yaw:Math.PI});assert.ok(!get(main).visible);
 }
 const end={bells:b.controls,tide:2};
 if(id==='kiln'){
  const worker=get('Apprentice · C6'),stone=get('Fallen lintel · C6'),cowl=get('Kiln · rising cowl');
  render({bells:['C6']},clip('C6'));
  assert.ok(worker.visible&&worker.scale.y<1);
  render({bells:['C6']});assert.ok(!worker.visible&&!stone.visible);
  render({buried:['C6']},clip('C6',.37,'surge'));
  const falling=stone.position.y;
  render({buried:['C6']});
  assert.ok(stone.visible&&!worker.visible&&stone.position.y<falling);
  const raised=cowl.position.y;
  render({buried:['C6'],bells:['C2','K5','G2']});
  assert.ok(worker.visible&&!stone.visible&&cowl.position.y>raised);
 }else{
  const cart=get('Cart · K8'),queue=get('Family · K3'),boat=get(main);
  const z=queue.position.z;
  render({bells:['K8']},clip('K8'));
  assert.ok(cart.position.z<b.point('K8')[2]&&cart.position.z>b.point('K3')[2]);
  render({bells:['K8']});
  assert.equal(cart.position.z,b.point('K3')[2]);assert.equal(queue.position.z,z);
  render({bells:['K8','K3']},clip('K3',.82));
  assert.ok(queue.position.z<z&&cart.position.z<queue.position.z);
  render({bells:['K8','K3']});
  const ahead=cart.position.z,deckOffset=cart.position.y-boat.position.y;
  render(end);
  assert.ok(cart.position.z<ahead&&queue.position.z<b.point('G1')[2]);
  assert.ok(!get('The last mooring').visible&&!get('Gangway · K3').visible);
  assert.ok(Math.abs(cart.position.y-boat.position.y-deckOffset)<1e-6);
  assert.equal(get('River lilies').position.y,b.seaLevels[2]);
 }
 render(end,null,true,2);
 const still=groupState(root);
 render(end,clip(b.goal),true,33);
 assert.deepEqual(groupState(root),still);
 assert.ok(!art.hidden.getObjectByName('Wind · '+id).visible);
 render();assert.deepEqual(groupState(root),initial);
});
