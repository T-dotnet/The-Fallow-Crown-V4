import test from 'node:test';
import assert from 'node:assert/strict';
import {soldier} from './dist/shrine/figures.mjs';
import {animate} from './dist/shrine/motion.mjs';
import {wearJob} from './dist/shrine/vesture.mjs';
import {ENAMEL,METAL} from './dist/shrine/forge.mjs';
import {Box3,Ray,Vector3} from './dist/shrine/vendor/three.module.min.js';

function edition(id,fn){
 const old=globalThis.document;
 try{
  globalThis.document={documentElement:{dataset:{edition:id}}};
  return fn();
 }finally{
  if(old)globalThis.document=old;
  else delete globalThis.document;
 }
}
const mesh=joint=>joint.children.find(o=>o.isMesh);
const make=id=>edition(id,()=>soldier('mara',{}));
const old=make('v2'),mara=make('v3'),torso=mesh(mara.torso);
const before=mesh(old.torso).geometry.attributes.position.array;
const {position,normal,surface}=torso.geometry.attributes;
const changed=(x,i)=>x!==before[i];
const first=Math.floor(position.array.findIndex(changed)/9)*3;
const end=(Math.floor(position.array.findLastIndex(changed)/9)+1)*3;
const point=(i,p=position)=>new Vector3().fromBufferAttribute(p,i);
const triangle=(i,p)=>[point(i,p),point(i+1,p),point(i+2,p)];

test('The fitted V3 clasps reuse the original torso batch, memory and job sockets',()=>{
 const list=a=>{const meshes=[];a.root.traverse(o=>{if(o.isMesh)meshes.push(o)});return meshes};
 const a=list(mara),b=list(old);
 assert.equal(a.length,b.length);
 assert.equal(end-first,2*169*3);
 for(const [i,o] of a.entries()){
  assert.deepEqual(o.scale,b[i].scale);
  const prev=b[i].geometry.attributes;
  for(const [key,{array}] of Object.entries(o.geometry.attributes)){
   const oldArray=prev[key].array;
   assert.equal(array.byteLength,oldArray.byteLength);
   if(o!==torso)assert.deepEqual(array,oldArray,key);
   else{
    const stride=prev[key].itemSize;
    assert.deepEqual(array.subarray(0,first*stride),oldArray.subarray(0,first*stride));
    assert.deepEqual(array.subarray(end*stride),oldArray.subarray(end*stride));
   }
  }
 }
 const original=mesh(make('v1').torso).geometry.attributes.position.array;
 assert.deepEqual(original,before);
 edition('v3',()=>{
  const dressed=make('v3');
  wearJob(dressed,{},'founder');
  assert.notEqual(mesh(dressed.torso).geometry.attributes.position.count,position.count);
  wearJob(dressed,{},'warden');
  assert.deepEqual(mesh(dressed.torso).geometry.attributes.position.array,position.array);
 });
});

test('Both bronze cups penetrate the cloth while their enamel, jewels and gold rims clear it',()=>{
 const surrounding=[];
 for(let i=0;i<first;i+=3){
  const tri=triangle(i);
  if(tri.some(v=>v.y>.26)&&tri.some(v=>v.z>.06))surrounding.push(tri);
 }
 const ray=new Ray(new Vector3(),new Vector3(0,0,-1)),hit=new Vector3();
 for(const sign of [-1,1]){
  const points=new Map();
  for(let i=first;i<end;i+=3){
   const [a,b,c]=triangle(i);
   if(Math.sign(a.x)!==sign)continue;
   for(const p of [a,b,c])points.set(p.toArray().join(','),p);
   const n=point(i,normal);
   assert.ok(b.clone().sub(a).cross(c.clone().sub(a)).dot(n)>1e-10);
   assert.ok([METAL,ENAMEL].includes(surface.getX(i)));
  }
  const back=Math.min(...Array.from(points.values(),p=>p.z));
  let embedded=0;
  for(const p of points.values()){
   ray.origin.set(p.x,p.y,1);
   let cloth=-Infinity;
   for(const tri of surrounding)if(ray.intersectTriangle(...tri,false,hit))cloth=Math.max(cloth,hit.z);
   assert.ok(Number.isFinite(cloth));
   if(p.z===back){assert.ok(cloth-p.z>.001);embedded++}
   else assert.ok(p.z-cloth>.001);
  }
  assert.equal(embedded,16,'the entire back of the setting is sewn in');
 }
});

test('The two pins stay clear of the moving shoulder plates',()=>{
 const ray=new Ray(),hit=new Vector3();
 function crosses(a,b){
  for(let i=0;i<3;i++){
   ray.origin.copy(a[i]);
   ray.direction.subVectors(a[(i+1)%3],a[i]);
   if(ray.intersectTriangle(...b,false,hit)&&hit.distanceToSquared(a[i])<=ray.direction.lengthSq())return true;
  }
  return false;
 }
 const pins=[];
 for(let i=first;i<end;i+=3){
  const tri=triangle(i).map(v=>v.multiply(torso.scale));
  pins.push({tri,box:new Box3().setFromPoints(tri)});
 }
 for(const [kind,t] of [['idle',.68],['strike',.18],['bash',.35],['ember',.47],['parry',.50],['defeat',1]]){
  animate(mara,t,kind==='idle'?null:{actor:'mara',kind},t);
  mara.root.updateMatrixWorld(true);
  for(const {shoulder,sign} of mara.arms){
   const armor=mesh(shoulder),p=armor.geometry.attributes.position;
   const local=mara.torso.matrixWorld.clone().invert().multiply(armor.matrixWorld);
   const nearby=pins.filter(({tri})=>Math.sign(tri[0].x)===sign);
   const bounds=new Box3().setFromPoints(nearby.flatMap(v=>v.tri));
   for(let i=0;i<p.count;i+=3){
    const part=triangle(i,p).map(v=>v.applyMatrix4(local));
    const box=new Box3().setFromPoints(part);
    if(!box.intersectsBox(bounds))continue;
    for(const pin of nearby)if(pin.box.intersectsBox(box))
     assert.ok(!crosses(part,pin.tri)&&!crosses(pin.tri,part),kind+' clips the '+sign+' clasp');
   }
  }
 }
});
