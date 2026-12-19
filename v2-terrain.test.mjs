import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from './dist/shrine/vendor/three.module.min.js';
import {cell,cells,bridges,bells} from './dist/v2/board.mjs';
import {start,apply} from './dist/v2/rules.mjs';
import {build,level} from './dist/v2/terrain.mjs';

const art={
 solids:new T.Group(),actors:new T.Group(),hidden:new T.Group(),
 u:{sea:{value:0},clockTime:{value:0}},
 paint:new T.ShaderMaterial(),
 water:new T.Mesh(new T.PlaneGeometry(90,90),new T.ShaderMaterial())
};
const world=build(art);
const scene=new T.Scene();
scene.add(art.solids,art.actors,art.hidden);
const close=(a,b,tol=.00001)=>assert.ok(Math.abs(a-b)<tol,`${a} vs ${b}`);
const set=(state,clip,reduce=false,time=2.1)=>{
 world.tick(time,{},reduce,state,clip);scene.updateMatrixWorld(true);
};
const pose=group=>{
 const transforms=[];
 group.traverse(mesh=>{transforms.push(mesh.visible,...mesh.matrixWorld.elements)});
 return transforms;
};
set(start());

test('The Sunken Choir builds bounded mobile batches with finite vertex data',()=>{
 let faces=0,draws=0;
 scene.traverse(o=>{
  if(!o.geometry)return;
  draws++;
  const {attributes}=o.geometry;
  if(o.isMesh)faces+=attributes.position.count/3;
  for(const key in attributes){
   const v=attributes[key];
   assert.equal(v.count,attributes.position.count);
   assert.ok(v.array.every(Number.isFinite),o.name+' '+key);
  }
  o.geometry.computeBoundingSphere();
  assert.ok(Number.isFinite(o.geometry.boundingSphere.radius));
 });
 assert.ok(faces<190000);
 assert.ok(draws<86);
 assert.equal(world.mechanisms.length,bells.length+bridges.length);
 assert.ok(art.water.material.transparent&&art.water.material.depthWrite);
});

test('All 115 square centres coincide with the physical stone, wooden planks or sea',()=>{
 set(start());
 const samples=new Map();
 // Bin by triangle centroid bounds and evaluate only cell centres inside
 // the projected triangle. This avoids hundreds of whole-scene ray casts.
 const q=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3();
 const read=o=>{
  if(!o.geometry||!o.visible||!o.isMesh)return;
  const pos=o.geometry.attributes.position;
  for(let i=0;i<pos.count;i+=3){
   a.fromBufferAttribute(pos,i).applyMatrix4(o.matrixWorld);
   b.fromBufferAttribute(pos,i+1).applyMatrix4(o.matrixWorld);
   c.fromBufferAttribute(pos,i+2).applyMatrix4(o.matrixWorld);
   const left=Math.ceil(Math.min(a.x,b.x,c.x)),right=Math.floor(Math.max(a.x,b.x,c.x));
   const top=Math.ceil(Math.min(a.z,b.z,c.z)),bottom=Math.floor(Math.max(a.z,b.z,c.z));
   const det=(b.z-c.z)*(a.x-c.x)+(c.x-b.x)*(a.z-c.z);
   if(Math.abs(det)<.000001)continue;
   for(let x=left;x<=right;x++)for(let z=top;z<=bottom;z++){
    const u=((b.z-c.z)*(x-c.x)+(c.x-b.x)*(z-c.z))/det;
    const v=((c.z-a.z)*(x-c.x)+(a.x-c.x)*(z-c.z))/det;
    if(u<-.00001||v<-.00001||u+v>1.00001)continue;
    const y=u*a.y+v*b.y+(1-u-v)*c.y;
    const id=String.fromCharCode(x+71)+(z+6);
    samples.set(id,Math.max(samples.get(id)??.02,y));
   }
  }
 };
 read(world.court.getObjectByName('Terraces'));
 for(const bridge of world.mechanisms.slice(bells.length))bridge.root.traverse(read);
 assert.equal(cells.length,115);
 for(const tile of cells){
  const y=samples.get(tile.id)??art.u.sea.value;
  assert.ok(Math.abs(y-tile.y)<.012,`${tile.id} surface at ${y} should stand at ${tile.y}`);
 }
});

test('Real enemy bridge destruction and repair are reversible from an arbitrary timeline position',()=>{
 const s=start(),end=apply(s,'end');
 assert.ok(end.ok);assert.ok(end.state.broken.length);
 const broken=end.events.find(e=>e.kind==='break');
 const idx=bridges.indexOf(broken.to);
 const planks=world.mechanisms[bells.length+idx].root;
 set(s);
 const initial=pose(planks);
 set(s,{event:broken,progress:.4});
 const middle=pose(planks);
 assert.notDeepEqual(initial,middle);
 assert.ok(art.water.material.uniforms.bridgeSplash.value.z>0);
 set(end.state);
 assert.ok(planks.children.slice(1).every(m=>!m.visible));
 set(end.state,{event:broken,progress:.4});
 assert.deepEqual(pose(planks),middle);
 set(end.state,{event:{kind:'repair',to:broken.to},progress:1});
 assert.deepEqual(pose(planks),initial);
 assert.deepEqual(s,start());
});

test('A ring turns one capstan and leaves the other idle, including reduced motion',()=>{
 const state=start(),[a,b]=world.mechanisms;
 set(state,null,true);
 const rest=pose(a.root),other=pose(b.root);
 const event={kind:'ring',to:bells[0]};
 set(state,{event,progress:1},true);
 assert.notDeepEqual(pose(a.root),rest);
 assert.deepEqual(pose(b.root),other);
 const rung=pose(a.root);
 set({...state,bells:[bells[0]]},null,true,501.3);
 assert.deepEqual(pose(a.root),rung);
 set(state,null,true);assert.deepEqual(pose(a.root),rest);
});

test('Glassfen tide inundates the sun court without losing a frozen tile',()=>{
 const s=start(),event={kind:'tide',tide:2};
 const curve=Array.from({length:101},(_,i)=>level(s,{event,progress:i/100}));
 for(let i=1;i<curve.length;i++)assert.ok(curve[i]>=curve[i-1]-.00001);
 close(curve[0],.02);close(curve.at(-1),.19);
 assert.ok(curve[0]<cell('G9').y&&curve.at(-1)>cell('G9').y);
 close(level(s,{event,progress:.1},true),.19);
 set({...s,tide:2,ice:{G9:2,D6:1,K7:1}});
 assert.equal(world.ice.bucket.length,3);
 assert.equal(world.ice.bucket.filter(p=>p.visible).length,3);
 close(world.ice.bucket[0].position.y,.19+.023);
 close(world.ice.bucket[1].position.y,cell('D6').y+.023);
 assert.ok(world.birds.every(b=>!b.root.visible));
 set(s);assert.ok(world.ice.bucket.every(p=>!p.visible));
 assert.ok(world.birds.every(b=>b.root.visible));
});

test('Courtyard replay remains deterministic across flood, frost and ambient animation',()=>{
 const s=start(),before=JSON.stringify(s);
 set(s,null,true);
 const calm=pose(scene);
 set(s,null,true,74);
 assert.deepEqual(pose(scene),calm);
 set(s,null,false,2);const active=pose(scene);
 set({...s,bells:[...bells],broken:[...bridges],tide:2},null,false,36);
 set(s,null,false,2);
 assert.deepEqual(pose(scene),active);
 assert.equal(JSON.stringify(s),before);
});
