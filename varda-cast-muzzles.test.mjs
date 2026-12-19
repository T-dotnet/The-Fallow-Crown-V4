import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,MeshBasicMaterial,DoubleSide,Vector3,Raycaster} from './dist/shrine/vendor/three.module.min.js';
import {FUR,METAL} from './dist/shrine/forge.mjs';
import {direct} from './dist/v2/glassfen/foes-craft.mjs';
import {levy} from './dist/varda/cast-patrol.mjs';
import {ids} from './dist/varda/maps.mjs';

function sample(a,time,pose={}){
 a.tick(time,false,pose);
 a.root.updateMatrixWorld(true);
}

function inspect(mesh){
 const {position,normal}=mesh.geometry.attributes;
 const a=new Vector3(),b=new Vector3(),c=new Vector3(),n=new Vector3();
 for(let i=0;i<position.count;i+=3){
  a.fromBufferAttribute(position,i);
  const area=b.fromBufferAttribute(position,i+1).sub(a).cross(c.fromBufferAttribute(position,i+2).sub(a));
  assert.ok(area.lengthSq()>1e-20);
  for(let j=i;j<i+3;j++){
   n.fromBufferAttribute(normal,j);
   assert.ok(Math.abs(n.length()-1)<1e-5);
   assert.ok(n.dot(area)>0,'the return at the ear or the horn cannot fold through itself');
  }
 }
}

function device(skull){
 const {position:p,surface}=skull.geometry.attributes;
 const cuts=[];
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
  // Gilt above the pitched enamel field, clear of its outer bevel.
  if(surface.getX(i)===METAL&&Math.abs(x)<.07&&y>.121&&y<.243&&z+.693*y>.3139)
   cuts.push([x,y,z].map(v=>v.toFixed(4)).join(','));
 }
 assert.ok(cuts.length>=9);
 return cuts.join('/');
}

function pupils(a){
 const {position:p,surface}=a.eyes.geometry.attributes;
 const ray=new Raycaster();
 for(const side of [-1,1]){
  let i=0;
  while(i<p.count&&(surface.getX(i)!==FUR||side*p.getX(i)<0))i++;
  assert.ok(i<p.count);
  const point=new Vector3().fromBufferAttribute(p,i).applyMatrix4(a.eyes.matrixWorld);
  // Look down over the spiral horn or along the brow on the near side.
  for(const yaw of [0,.68,1.42])for(const pitch of [.04,.68]){
   const view=new Vector3(side*Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch));
   view.transformDirection(a.neck.matrixWorld);
   ray.ray.origin.copy(point).addScaledVector(view,1.2);
   ray.ray.direction.copy(view).negate();
   const [hit]=ray.intersectObjects([direct(a.neck),direct(a.jaw),a.eyes],false);
   assert.equal(hit?.object===a.eyes,true,a.root.name+' covered pupil at '+yaw+', '+pitch);
  }
 }
}

test('Every district animal has a distinct enamel crest, an unobstructed gaze and the original striking point',()=>{
 const marks=new Set();
 for(const id of ids.filter(id=>id!=='lastkey')){
  const art={actors:new Group(),paint:new MeshBasicMaterial({side:DoubleSide})};
  const a=levy(art,{id},{id:'thorn',name:id});
  const skull=direct(a.neck);
  for(const mesh of [skull,a.eyes,direct(a.jaw)])inspect(mesh);
  marks.add(device(skull));
  sample(a,1.27);
  pupils(a);
  const resting=a.jaw.rotation.x;
  sample(a,4.92);assert.equal(a.eyes.visible,false);
  sample(a,1.27,{action:'attack',kind:'charge',progress:.46,distance:1});
  assert.ok(a.eyes.visible&&a.jaw.rotation.x>resting+.3);
  pupils(a);
  const tip=new Vector3(...a.contact()),p=skull.geometry.attributes.position;
  const v=new Vector3();
  let hits=0;
  for(let i=0;i<p.count;i++)if(v.fromBufferAttribute(p,i).applyMatrix4(skull.matrixWorld).distanceTo(tip)<1e-6)hits++;
  assert.ok(hits>=2,id+' crest must meet the contact point');
  sample(a,1.27);assert.equal(a.jaw.rotation.x,resting);
 }
 assert.equal(marks.size,9);
});
