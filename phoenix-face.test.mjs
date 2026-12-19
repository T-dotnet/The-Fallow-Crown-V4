import test from 'node:test';
import assert from 'node:assert/strict';
import {DoubleSide,Group,MeshBasicMaterial,Raycaster,Vector3} from './dist/shrine/vendor/three.module.min.js';
import {makePhoenix} from './dist/lantern/phoenix.mjs';

const {root,pose}=makePhoenix({solids:new Group(),paint:new MeshBasicMaterial({side:DoubleSide})});
const part=name=>root.getObjectByName(name);
const skull=part('Head'),mask=part('Falcon mask'),eyes=part('Sun eyes'),jaw=part('Lower beak');
function sample(time,state){
 pose(time,state);
 root.updateMatrixWorld(true);
}

// Cast through the actual visible surfaces in the head's moving frame.
// A correct material hidden behind a brow, lid or bill would fail this.
function sampleFace(x,y,z,yaw=0){
 const view=new Vector3(Math.sin(yaw),0,Math.cos(yaw));
 const origin=new Vector3(x,y,z).addScaledVector(view,3).applyMatrix4(skull.matrixWorld);
 const dir=view.negate().transformDirection(skull.matrixWorld);
 const [hit]=new Raycaster(origin,dir).intersectObjects(skull.children.filter(mesh=>mesh.visible),false);
 assert.ok(hit,'missed the face');
 const {pigment}=hit.object.geometry.attributes;
 return {mesh:hit.object,rgb:new Vector3().fromBufferAttribute(pigment,hit.face.a)};
}

test('The pupil and amber iris remain visible in front, three-quarter and profile views',()=>{
 sample(.335);
 for(const s of [-1,1])for(const yaw of [0,.72,1.53]){
  const pupil=sampleFace(s*.353,.053,.439,s*yaw);
  const amber=sampleFace(s*.396,.057,.395,s*yaw);
  assert.equal(pupil.mesh,eyes);
  assert.equal(amber.mesh,eyes);
  assert.ok(pupil.rgb.length()<.16);
  const {x:r,y:g,z:b}=amber.rgb;
  assert.ok(r>g&&g>.36&&b<.2);
 }
});

test('Lids sweep over the cornea without a second strip of iris appearing underneath',()=>{
 const aperture=()=>{
  let line='';
  for(let j=0;j<19;j++)line+=sampleFace(.353,-.04+.01*j,.439,.72).mesh===eyes?'o':'x';
  return line;
 };
 sample(.335);assert.match(aperture(),/^x+o{9,11}x+$/);
 sample(1.178);assert.match(aperture(),/^x+o{6,8}x+$/);
 sample(3.756);assert.match(aperture(),/^x+o{2,5}x+$/);
 sample(3.789);assert.equal(eyes.visible,false);
 sample(3.789,{cry:1});assert.equal(eyes.visible,true);
});

test('The hooked tip turns back behind the ridge and the moving jaw exposes a dark mouth',()=>{
 sample(.335);
 const p=mask.geometry.attributes.position;
 let nose=-Infinity,tip=Infinity;
 for(let i=0;i<p.count;i++){
  nose=Math.max(nose,p.getZ(i));
  if(p.getY(i)<-.388&&p.getZ(i)>.72)tip=Math.min(tip,p.getZ(i));
 }
 assert.ok(nose>.92&&tip>.79&&tip<nose-.09);
 sample(.335,{cry:1});
 for(const x of [-.103,.103]){
  const inside=sampleFace(x,-.191,.49);
  assert.equal(inside.mesh,jaw);
  assert.ok(inside.rgb.length()<.25);
 }
});

test('Lids and jaw reuse their original buffers and restore exactly after interruption',()=>{
 sample(.335);
 const attrs=[mask.geometry.attributes.position,mask.geometry.attributes.normal,jaw.geometry.attributes.position];
 const rest=attrs.map(a=>a.array.slice());
 sample(3.746,{hit:.39,cry:.62});
 for(let i=0;i<attrs.length;i++){
  const attr=attrs[i];
  assert.ok(attr.updateRanges.length===1);
  const [{start,count}]=attr.updateRanges;
  assert.ok(count>0&&count<attr.array.length*.1);
  assert.equal(start+count,attr.array.length);
  assert.ok(attr.array.every(Number.isFinite));
  assert.ok(attr.array.subarray(start).some((v,j)=>v!==rest[i][j+start]));
 }
 sample(3.789,{fall:1});
 sample(.335);
 for(let i=0;i<attrs.length;i++)assert.deepEqual(attrs[i].array,rest[i]);
});
