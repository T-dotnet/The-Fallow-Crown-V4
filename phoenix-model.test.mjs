import test from 'node:test';
import assert from 'node:assert/strict';
import {Box3,Group,MeshBasicMaterial,Vector3} from './dist/shrine/vendor/three.module.min.js';
import {FUR,GLOW,METAL,ENAMEL} from './dist/shrine/forge.mjs';
import {makePhoenix} from './dist/lantern/phoenix.mjs';

const art={solids:new Group(),paint:new MeshBasicMaterial()};
const {root,pose}=makePhoenix(art);
const part=name=>root.getObjectByName(name);
function sample(t,state){
 pose(t,state);
 root.updateMatrixWorld(true);
}
const box=node=>new Box3().setFromObject(node,true);
const width=node=>box(node).getSize(new Vector3()).x;
function wingWidth(){
 const span=new Box3();
 for(const side of ['Left','Right'])for(const bone of ['Humerus','Ulna','Wrist','Primaries'])
  span.union(box(part(side+' '+bone)));
 return span.getSize(new Vector3()).x;
}
const vertex=(node,x=0,y=0,z=0)=>new Vector3(x,y,z).applyMatrix4(node.matrixWorld);
const close=(a,b,e=1e-5)=>assert.ok(Math.abs(a-b)<e,a+' ≠ '+b);

// Project the actual faces from the elevated opening camera. A thin
// edge-on wing can still pass a bounding-box test. Count occupied pixels
// beyond either shoulder to catch that regression without WebGL.
function silhouette(yaw,pitch){
 const W=280,H=200,scale=21,pixels=new Uint8Array(W*H);
 const view=new Vector3(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch));
 const right=new Vector3(Math.cos(yaw),0,-Math.sin(yaw)),up=view.cross(right);
 const corners=[new Vector3(),new Vector3(),new Vector3()];
 root.traverseVisible(node=>{
  if(!node.isMesh)return;
  const p=node.geometry.attributes.position;
  for(let j=0;j<p.count;j+=3){
   for(let k=0;k<3;k++){
    const v=corners[k].fromBufferAttribute(p,j+k).applyMatrix4(node.matrixWorld);
    v.y-=2;
    v.set(W/2+v.dot(right)*scale,H/2-v.dot(up)*scale,0);
   }
   const [a,b,c]=corners;
   const x0=Math.ceil(Math.min(a.x,b.x,c.x)),x1=Math.floor(Math.max(a.x,b.x,c.x));
   const y0=Math.ceil(Math.min(a.y,b.y,c.y)),y1=Math.floor(Math.max(a.y,b.y,c.y));
   const ax=a.x-c.x,ay=a.y-c.y,bx=b.x-c.x,by=b.y-c.y,det=ax*by-bx*ay;
   if(!det)continue;
   for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
    const u=((x-c.x)*by-(y-c.y)*bx)/det,v=(ax*(y-c.y)-ay*(x-c.x))/det;
    if(u>=0&&v>=0&&u+v<=1)pixels[y*W+x]=1;
   }
  }
 });
 const counts=[0,0,0];
 for(let j=0;j<pixels.length;j++)if(pixels[j]){
  const x=j%W-W/2;
  counts[x<-2*scale?0:x>2*scale?2:1]++;
 }
 return counts;
}

test('The perched firebird balances on its talons, faces +Z and fans both wings at the opening angle',()=>{
 sample(0);
 assert.equal(root.parent,art.solids);
 const rest=box(root);
 assert.ok(wingWidth()>3&&wingWidth()<4);
 assert.ok(rest.max.y>4.91&&rest.max.y<5.19);
 assert.ok(vertex(part('Lower beak')).z>0);
 assert.ok(vertex(part('Tail')).z<0);
 for(const s of ['Left','Right'])close(box(part(s+' talons')).min.y,0,.001);
 sample(.2,{spread:1});
 assert.ok(wingWidth()>9.8&&wingWidth()<10.6);
 const [left,core,right]=silhouette(-.367,.69);
 assert.ok(left>1020&&right>1020&&core>2000,JSON.stringify({left,core,right}));
});

test('The extended crest, almond eyes and split train remain readable above the armour',()=>{
 sample(.2,{spread:1});
 const skull=part('Head'),train=part('Silken streamers');
 assert.ok(vertex(skull).y-vertex(part('Neck')).y>1.2);
 assert.ok(width(part('Heart of the gate'))<1.86);
 assert.ok(box(part('Flame diadem')).min.z<vertex(skull).z-1.25);
 assert.ok(box(part('Lower beak')).max.z<vertex(skull).z+.72);
 assert.ok(width(part('Sun eyes'))>4*box(part('Sun eyes')).getSize(new Vector3()).y);
 assert.ok(width(train)>5.2&&box(train).min.y>0);
 const back=box(train).min.z;
 sample(.9,{flight:1});
 assert.ok(width(train)>7&&box(train).min.z<back-1.9);
});

test('Joint attachments stay seated through liftoff, wrist flexion, diving and impact',()=>{
 for(let i=0;i<=30;i++){
  const flight=i/30;
  sample(i/18,{flight,spread:Math.sin(i*.52)**2,dive:Math.sin(i*.12)**4,hit:i===15?1:0});
  for(const side of ['Left','Right']){
   const humerus=part(side+' Humerus'),ulna=part(side+' Ulna'),hand=part(side+' Wrist');
   close(vertex(humerus,.916).distanceTo(vertex(ulna)),0);
   close(vertex(ulna,1.104).distanceTo(vertex(hand)),0);
   close(vertex(hand).distanceTo(vertex(part(side+' Primaries'))),0);
   close(vertex(part(side+' shin'),0,-.472).distanceTo(vertex(part(side+' foot'))),0);
   assert.ok(box(part(side+' talons')).min.y>=-.001);
  }
 }
 sample(.306,{flight:1});
 const high=box(part('Right Primaries')).max.y;
 sample(.984,{flight:1});
 assert.ok(high-box(part('Right Primaries')).min.y>6);
 sample(.3,{flight:1,beat:0});
 assert.ok(wingWidth()>10&&box(part('Golden streamer')).min.z<-4.7);
 sample(.3,{flight:1,dive:.5});
 assert.ok(wingWidth()<8);
 assert.ok(box(part('Right talons')).max.z<-.8);
 sample(.3,{flight:1,dive:1});
 assert.ok(box(part('Right talons')).min.z>1);
 sample(1.2,{fall:1});
 assert.ok(box(root).min.y>-.001&&box(root).max.y<3.5);
 assert.equal(part('Sun eyes').visible,false);
});

test('Torn wings do not change their mate, the beak opens, the eye blinks and replay is deterministic',()=>{
 const snapshots=()=>{
  const data=[];
  root.traverse(n=>data.push([n.visible,n.geometry?.uuid,...n.matrixWorld.elements]));
  return data;
 };
 sample(.382,{spread:1});
 const normal=snapshots(),beak=part('Lower beak').rotation.x;
 const left=part('Left Primaries'),right=part('Right Primaries'),full=right.geometry;
 assert.equal(left.geometry,full);
 sample(.382,{spread:1,brokenLeft:true});
 assert.notEqual(left.geometry,full);
 assert.equal(right.geometry,full);
 assert.ok(box(left).min.x>-4&&box(right).max.x>4.9);
 sample(.382,{spread:1,brokenRight:true,cry:1,phase:2});
 assert.equal(left.geometry,full);
 assert.notEqual(right.geometry,full);
 assert.ok(part('Lower beak').rotation.x>beak+.39);
 sample(3.789);
 assert.ok(part('Sun eyes').scale.y<.08);
 root.position.set(3,2,-5);root.rotation.set(.32,.9,-.26);
 const world=root.quaternion.clone();
 sample(7.34,{flight:1,hit:1,fall:.5,cry:.3});
 assert.deepEqual(root.position.toArray(),[3,2,-5]);
 close(root.quaternion.angleTo(world),0);
 root.position.set(0,0,0);root.rotation.set(0,0,0);
 sample(.382,{spread:1});
 assert.deepEqual(snapshots(),normal);
});

test('Shared painted geometry remains finite and within the mobile boss budget',()=>{
 let batches=0,faces=0;
 const surfaces=new Set(),meshes=new Set();
 for(const brokenLeft of [false,true]){
  sample(0,{brokenLeft});
  root.traverse(n=>{
   if(!n.isMesh)return;
   assert.equal(n.material,art.paint);
   meshes.add(n.geometry);
   if(!brokenLeft){batches++;faces+=n.geometry.attributes.position.count/3}
  });
 }
 assert.ok(batches<=29&&faces<=60000,{batches,faces});
 const a=new Vector3(),b=new Vector3(),c=new Vector3();
 for(const geometry of meshes){
  const {position,normal,surface}=geometry.attributes;
  for(const attr of Object.values(geometry.attributes)){
   assert.equal(attr.count,position.count);
   assert.ok(attr.array.every(Number.isFinite));
  }
  for(const mode of surface.array)surfaces.add(mode);
  for(let j=0;j<normal.count;j++)close(a.fromBufferAttribute(normal,j).length(),1);
  for(let i=0;i<position.count;i+=3){
   a.fromBufferAttribute(position,i);b.fromBufferAttribute(position,i+1);c.fromBufferAttribute(position,i+2);
   assert.ok(b.sub(a).cross(c.sub(a)).lengthSq()>1e-20);
  }
 }
 for(const mat of [FUR,GLOW,METAL,ENAMEL])assert.ok(surfaces.has(mat));
});
