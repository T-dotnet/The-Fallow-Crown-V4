import test from 'node:test';
import assert from 'node:assert/strict';
import {Ray,Vector3} from './dist/shrine/vendor/three.module.min.js';
import {Forge,FACE,CLOTH,BROCADE,METAL} from './dist/shrine/forge.mjs';
import {fieldWrap} from './dist/shrine/mara-wrap.mjs';
import {soldier} from './dist/shrine/figures.mjs';
import {animate} from './dist/shrine/motion.mjs';

const scarf=new Forge();
fieldWrap(scarf);
const triangles=Array.from({length:scarf.pos.length/9},(_,i)=>
 [0,3,6].map(j=>new Vector3().fromArray(scarf.pos,9*i+j)));

test('The diagonal return and embroidery share a single cut with no inverted folds',()=>{
 assert.deepEqual(new Set(scarf.tags),new Set([CLOTH,BROCADE,METAL]));
 const n=new Vector3(),side=new Vector3(),across=new Vector3();
 for(const [i,[a,b,c]] of triangles.entries()){
  const area=side.subVectors(b,a).cross(across.subVectors(c,a));
  assert.ok(area.lengthSq()>1e-20);
  for(let j=0;j<3;j++){
   n.fromArray(scarf.norm,i*9+j*3);
   assert.ok(Math.abs(n.length()-1)<1e-6&&n.dot(area)>0);
  }
 }
});

test('The scarf clears the painted chin through combat, portrait turns and a deep bow',()=>{
 const a=soldier('mara',{});
 const head=a.neck.children.find(o=>o.isMesh),torso=a.torso.children.find(o=>o.isMesh);
 const {position:p,surface}=head.geometry.attributes;
 const chin=new Map();
 for(let i=0;i<p.count;i++)if(surface.getX(i)===FACE&&p.getY(i)<.019){
  const v=new Vector3().fromBufferAttribute(p,i).multiply(head.scale);
  chin.set(v.toArray().join(','),v);
 }
 assert.ok(chin.size>20);
 const rim=triangles.filter(tri=>tri.some(v=>v.y>.38));
 const ray=new Ray(new Vector3(),new Vector3(0,-1,0)),hit=new Vector3();
 function check(label){
  a.neck.updateMatrix();
  let low=Infinity;
  for(const v of chin.values()){
   ray.origin.copy(v).applyMatrix4(a.neck.matrix).divide(torso.scale);
   const y=ray.origin.y;
   ray.origin.y+=.2;
   for(const tri of rim)if(ray.intersectTriangle(...tri,false,hit))low=Math.min(low,y-hit.y);
  }
  assert.ok(Number.isFinite(low)&&low>.001,label+' chin clearance '+low);
 }
 for(const [kind,t] of [['strike',.46],['jump',.37],['bash',.49],['dodge',.52],['defeat',.92]]){
  for(const height of [-1.4,1.4]){
   animate(a,t,{actor:'mara',kind},t,{height});
   check(kind);
  }
 }
 for(const angles of [[-.49,.8,.13],[.38,-.72,.1],[.41,.94,.06],[.44,-.92,-.1]]){
  a.neck.rotation.set(...angles,'YXZ');
  check('turn '+angles.join(','));
 }
});
