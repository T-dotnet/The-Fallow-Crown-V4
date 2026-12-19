import test from 'node:test';
import assert from 'node:assert/strict';
import {soldier} from './dist/shrine/figures.mjs';
import {animate} from './dist/shrine/motion.mjs';
import {wearJob} from './dist/shrine/vesture.mjs';
import {FACE,GLAZE,SKIN,LEATHER,STEEL,METAL} from './dist/shrine/forge.mjs';
import {Ray,Vector3} from './dist/shrine/vendor/three.module.min.js';

const mesh=joint=>joint.children.find(child=>child.isMesh);
function vertices(object,filter){
 const {position,surface}=object.geometry.attributes,points=[];
 for(let i=0;i<position.count;i++){
  const p=new Vector3().fromBufferAttribute(position,i);
  if(filter(p,surface.getX(i)))points.push(p.multiply(object.scale));
 }
 return points;
}

test('Mara keeps the painted eyes, lips and scar in the original portrait space',()=>{
 const a=soldier('mara',{}),head=mesh(a.neck);
 const {position,normal,surface,uv,pigment}=head.geometry.attributes;
 const marks=new Set(),browns=new Set();
 for(let i=0;i<position.count;i++){
  const tag=surface.getX(i);
  const n=new Vector3().fromBufferAttribute(normal,i);
  assert.ok(Math.abs(n.length()-1)<1e-5);
  if(tag===GLAZE)browns.add(pigment.getX(i));
  if(tag!==FACE)continue;
  const p=new Vector3().fromBufferAttribute(position,i);
  assert.ok(p.y>=0,'the frontal projection ends above the underside of the jaw');
  const key=Math.abs(p.x)<.026&&Math.abs(p.y-.044)<.005?'lips':
   Math.abs(p.x+.038)<.007&&Math.abs(p.y-.141)<.013?'scar':
   Math.abs(Math.abs(p.x)-.034)<.007&&Math.abs(p.y-.117)<.004?(p.x>0?'right':'left'):'';
  if(!key)continue;
  marks.add(key);
  assert.ok(Math.abs(uv.getX(i)*1254-632-p.x*4430)<.01,key);
  assert.ok(Math.abs((1-uv.getY(i))*1254-1124+p.y*4580)<.25,key);
 }
 assert.equal(marks.size,4);
 assert.ok(browns.size>120,'the sweep and bun carry painted colour across each curl');
 // A tight turn in a sweep can fold an entire hair lock inside out.
 // Verify both fingers as the geometry of one hand is mirrored.
 const side=new Vector3(),along=new Vector3(),n=new Vector3(),q=new Vector3();
 for(const object of [head,...a.arms.map(arm=>mesh(arm.hand))]){
  const {position:p,normal}=object.geometry.attributes;
  for(let i=0;i<p.count;i+=3){
   q.fromBufferAttribute(p,i);
   side.fromBufferAttribute(p,i+1).sub(q);
   along.fromBufferAttribute(p,i+2).sub(q);
   n.fromBufferAttribute(normal,i).add(q.fromBufferAttribute(normal,i+1)).add(q.fromBufferAttribute(normal,i+2));
   assert.ok(side.cross(along).dot(n)>0,'no folded or zero-area triangles');
  }
 }
 let parts=0,triangles=0;
 a.root.traverse(o=>{if(o.isMesh){parts++;triangles+=o.geometry.attributes.position.count/3}});
 assert.ok(parts<=21&&triangles<40000,'the armour, hands and portrait stay in the original batches');
});

// The lower edge of the rotating jaw must be embedded in the stationary
// throat even when the collar no longer hides it. Use actual triangles,
// including the different chest scales in the job wardrobe.
function neckCheck(a){
 const points=vertices(mesh(a.torso),(_,tag)=>tag===SKIN);
 const triangles=[];
 for(let i=0;i<points.length;i+=3)triangles.push(points.slice(i,i+3));
 const lower=vertices(mesh(a.neck),(p,tag)=>tag===SKIN&&p.y<-.032);
 const rim=[...new Map(lower.map(p=>[p.toArray().join(','),p])).values()];
 assert.ok(rim.length>=28);
 const ray=new Ray(new Vector3(),new Vector3(.918,.002871,.1437).normalize());
 const hit=new Vector3();
 return label=>{
  for(const p of rim){
   ray.origin.copy(p).applyMatrix4(a.neck.matrix);
   let count=0;
   for(const tri of triangles)if(ray.intersectTriangle(...tri,false,hit))count++;
   assert.equal(count,1,label+' exposed the pivot under the jaw');
  }
 };
}
function wristCheck({elbow,hand,sign}){
 const fingers=vertices(mesh(hand),(_,tag)=>tag===LEATHER);
 const plates=vertices(mesh(hand),(_,tag)=>tag===METAL||tag===STEEL);
 const cuff=vertices(mesh(elbow),v=>v.y<-.17);
 const end=Math.min(...cuff.map(v=>v.y));
 const width=Math.min(...cuff.filter(v=>v.y===end).map(v=>Math.hypot(v.x,v.z)).filter(r=>r>.001));
 assert.ok(end>hand.position.y+.02&&end<hand.position.y+.03);
 assert.ok(Number.isFinite(width));
 assert.ok(plates.every(p=>Math.hypot(p.x,p.z)>(sign>0?.023:.021)));
 const point=new Vector3();
 return label=>assert.ok(fingers.some(p=>{
  point.copy(p).applyMatrix4(hand.matrix);
  return point.y>end&&point.y<end+.022&&Math.hypot(point.x,point.z)<width;
 }),label+' detached the glove from the bracer');
}
for(const job of ['warden','founder'])test(job+' keeps jaw, neck and gloves joined through turns, attacks and falls',()=>{
 const a=soldier('mara',{});
 wearJob(a,{},job);
 const check=[neckCheck(a),...a.arms.map(wristCheck)];
 const poses=[['idle',2],['strike',.18],['strike',.43],['strike',.66],['bash',.47],
  ['ember',.47],['jump',.32],['parry',.42],['defeat',.85],['defeat',1],['fitting',0]];
 for(const [kind,t] of poses){
  if(kind==='fitting')a.fitting={job,weapon:'sword',shield:'sun'};
  animate(a,t,kind==='idle'||a.fitting?null:{actor:'mara',kind},t);
  a.root.updateMatrixWorld(true);
  for(const fn of check)fn(kind+' at '+t);
 }
 for(const [pitch,look,roll] of [[-.49,.8,.13],[.38,-.72,.1]]){
  a.neck.rotation.set(pitch,look,roll,'YXZ');
  a.neck.updateMatrix();
  check[0]('portrait turn');
 }
});
