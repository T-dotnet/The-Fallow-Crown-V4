import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Box3,Vector3} from './dist/shrine/vendor/three.module.min.js';
import {MOSAIC,METAL,GLOW} from './dist/shrine/forge.mjs';
import {FUR,HORN,BROCADE,ENAMEL,LEATHER,SCALE,STEEL} from './dist/shrine/materials.mjs';
import {thornback} from './dist/shrine/thorn.mjs';

const mesh=joint=>joint.children.find(n=>n.isMesh);
const limits=a=>new Box3().setFromObject(a.root,true);
const v=(node,...p)=>node.localToWorld(new Vector3(...p));

test('The Thornback’s chased brass, woven harness, ivory and twin icons ride the original seventeen joints',()=>{
 const a=thornback({});
 let count=0,triangles=0,icons=[0,0],badNormals=0;
 const finishes=new Set();
 a.root.traverse(o=>{
  if(!o.isMesh)return;
  count++;
  const {position:p,surface:s,normal:n,uv,pigment}=o.geometry.attributes;
  triangles+=p.count/3;
  for(const attr of [p,s,n,uv,pigment]){
   assert.equal(attr.count,p.count);
   assert.ok(attr.array.every(Number.isFinite));
  }
  for(let i=0;i<p.count;i++){
   finishes.add(s.getX(i));
   if(Math.hypot(n.getX(i),n.getY(i),n.getZ(i))<.8)badNormals++;
   if(s.getX(i)===MOSAIC){
    icons[Number(p.getX(i)>0)]++;
    assert.ok(uv.getX(i)>=0&&uv.getX(i)<=1&&uv.getY(i)>=0&&uv.getY(i)<=1);
   }
  }
 });
 assert.equal(badNormals,0);
 assert.ok(icons.every(n=>n>30));
 assert.equal(count,17);
 assert.ok(triangles<=22000,'triangle budget '+triangles);
 for(const tag of [FUR,HORN,BROCADE,ENAMEL,LEATHER,STEEL,SCALE,METAL,GLOW])assert.ok(finishes.has(tag));
 const box=limits(a);
 assert.ok(Math.max(box.max.x,-box.min.x)<.45);
 assert.ok(box.max.y<1.125&&box.max.z<.7&&box.min.z>-.75);
});

test('The head keeps its charge contact, the lower tusks open with the jaw and the eyes blink independently',()=>{
 const a=thornback({});
 const tip=new Vector3(0,.383,-.009),p=mesh(a.neck).geometry.attributes.position;
 const ref=new Vector3();
 let nearest=Infinity;
 for(let i=0;i<p.count;i++)nearest=Math.min(nearest,ref.fromBufferAttribute(p,i).distanceTo(tip));
 assert.ok(nearest<1e-6,'charge point missed');
 const tusks=mesh(a.jaw).geometry.attributes;
 let left=false,right=false;
 for(let i=0;i<tusks.position.count;i++)if(tusks.surface.getX(i)===HORN){
  left ||= tusks.position.getX(i)<-.237;
  right ||= tusks.position.getX(i)>.237;
 }
 assert.ok(left&&right);
 a.animate(1.7);
 const closed=a.neck.worldToLocal(v(a.jaw,.208,.208,.122));
 a.animate(1.7,{actor:'thorn',kind:'charge'},.46);
 const open=a.neck.worldToLocal(v(a.jaw,.208,.208,.122));
 assert.ok(open.y<closed.y-.042);
 const driven=v(a.neck,...tip.toArray());
 a.animate(1.7,{attacker:'thorn',kind:'parry'},.46);
 assert.ok(v(a.neck,...tip.toArray()).z<driven.z);
 a.animate(4.92);
 assert.equal(a.eyes.visible,false);
 a.animate(5.11);
 assert.equal(a.eyes.visible,true);
});

test('A live Thornback keeps its split hooves grounded and the shell settles on the stone after a fall',()=>{
 const a=thornback({});
 for(const t of [0,.16,.35,.63,.94,1]){
  a.animate(3.2+t,{actor:'thorn',kind:'enemy-move'},t,{travel:t*3});
  a.root.updateMatrixWorld(true);
  const height=Math.min(...a.legs.map(l=>new Box3().setFromObject(l.foot,true).min.y));
  assert.ok(Math.abs(height)<.004,'hoof clearance '+height);
 }
 const death={kind:'strike',hits:['thorn'],defeated:['thorn']};
 for(const t of [.53,.627,.76,.884,1]){
  a.animate(1.613,death,t);
  assert.ok(Math.abs(limits(a).min.y)<.002);
 }
 assert.equal(a.eyes.visible,false);
 a.animate(0);
 assert.equal(a.eyes.visible,true);
 assert.ok(Math.abs(limits(a).min.y)<.002);
});

test('The articulated brush clears the raised lip north of H2 at both turn-two headings',()=>{
 const a=thornback({}),tail=mesh(a.tail),p=tail.geometry.attributes.position;
 const v=new Vector3();
 for(const yaw of [0,-.62]){
  a.root.rotation.y=yaw;
  let overhang=0;
  for(let i=0;i<36;i++){
   a.animate(.31*i);
   a.root.updateMatrixWorld(true);
   for(let j=0;j<p.count;j++){
    v.fromBufferAttribute(p,j).applyMatrix4(tail.matrixWorld);
    if(v.z>=-.5)continue;
    overhang++;
    assert.ok(v.y>.39,'the H1 step cuts through the tail');
   }
  }
  assert.ok(overhang>0);
 }
});
