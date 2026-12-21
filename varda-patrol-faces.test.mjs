import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,MeshBasicMaterial,DoubleSide,Raycaster,Vector3,Box3} from './dist/shrine/vendor/three.module.min.js';
import {Forge,FUR,GLOW,METAL,SKIN} from './dist/shrine/forge.mjs';
import {ids} from './dist/varda/maps.mjs';
import {headpiece} from './dist/varda/cast-helms.mjs';
import {levy} from './dist/varda/cast-patrol.mjs';
import {veyra} from './dist/varda/cast-veyra.mjs';

const paint=new MeshBasicMaterial({side:DoubleSide});
function points(mesh,tag,side){
 const {position,surface}=mesh.geometry.attributes;
 const result=[];
 for(let i=0;i<position.count;i++){
  if(surface.getX(i)===tag&&position.getX(i)*side>0)
   result.push(new Vector3().fromBufferAttribute(position,i));
 }
 return result;
}

test('The watch can see through every visor and both styles of barred glass',()=>{
 const ray=new Raycaster();
 for(const id of ids)for(const cap of [false,true]){
  const m=new Forge();
  headpiece(m,id,['913119','33142a','fad577'],cap);
  const helm=m.bake(null,paint),{surface}=helm.geometry.attributes;
  for(const side of [-1,1]){
   const label=id+' '+(cap?'archer':'officer')+' eye '+side;
   const socket=points(helm,SKIN,side);
   const glint=points(helm,GLOW,side);
   assert.ok(glint.length&&socket.length>100,label);
   const centre=new Box3().setFromPoints(glint).getCenter(new Vector3());
   assert.ok(new Box3().setFromPoints(socket).expandByScalar(.003).containsPoint(centre),label);
   // A ray aimed just below the catchlight must first meet that same
   // eye. Look almost straight on and down from above the near cheek.
   const target=centre.clone().add(new Vector3(.003,-.003,-.001));
   for(const [yaw,pitch] of [[0,.05],[.49,.45]]){
    const view=new Vector3(side*Math.sin(yaw),Math.tan(pitch),Math.cos(yaw)).normalize();
    ray.ray.origin.copy(target).addScaledVector(view,1.2);
    ray.ray.direction.copy(view).negate();
    const [hit]=ray.intersectObject(helm,false);
    assert.ok(hit&&hit.point.distanceTo(target)<.003,label+' covered at '+yaw);
    assert.ok([SKIN,GLOW].includes(surface.getX(hit.face.a)),label);
   }
  }
 }
});

test('Veyra’s jaw meets the fixed throat softly and clears the gold piping when she bows',()=>{
 const a=veyra({actors:new Group(),paint});
 const head=a.root.getObjectByName('Scar and amber eyes');
 const coat=a.root.getObjectByName('Blue lamellar and keys of office');
 const ray=new Raycaster();
 a.tick(1.27,false,{});
 a.root.updateMatrixWorld(true);
 ray.ray.direction.set(0,0,-1).transformDirection(head.matrixWorld);
 for(const x of [-.008,0,.008]){
  let last,joined=false;
  for(let i=0;i<25;i++){
   ray.ray.origin.set(x,-i*.001,.26).applyMatrix4(head.matrixWorld);
   const [hit]=ray.intersectObjects([head,coat],false);
   assert.ok(hit);
   const normal=hit.normal.transformDirection(hit.object.matrixWorld);
   if(hit.object===coat){
    assert.ok(last&&last.dot(normal)>.9,'the neck should inherit the light under the chin');
    joined=true;
    break;
   }
   last=normal;
  }
  assert.ok(joined);
 }
 // Gather the front of the narrow inner collar, excluding the broad
 // mantle behind it. Cast up from below so an overlap cannot be missed.
 const rim=new Map(),{position,surface}=coat.geometry.attributes;
 for(let i=0;i<position.count;i++){
  if(surface.getX(i)!==METAL)continue;
  const p=new Vector3().fromBufferAttribute(position,i);
  if(p.y>.523&&Math.abs(p.x)<.04&&p.z>.06&&Math.hypot(p.x,p.z-.015)<.072)
   rim.set(p.toArray().join(','),p);
 }
 assert.ok(rim.size>=12);
 for(const [action,progress] of [['boss',.47],['win',.94]]){
  a.tick(1.27,false,{action,progress,result:action==='win'?'win':''});
  a.root.updateMatrixWorld(true);
  ray.ray.direction.set(0,1,0).transformDirection(coat.matrixWorld);
  for(const p of rim.values()){
   ray.ray.origin.copy(p).applyMatrix4(coat.matrixWorld).addScaledVector(ray.ray.direction,-.08);
   const [hit]=ray.intersectObject(head,false);
   assert.ok(hit&&hit.distance>.081,'the gilt edge must clear her chin in '+action);
  }
 }
});

test('The two spiral-horned rams have horizontal pupils and the seven hounds have round pupils',()=>{
 for(const id of ids.filter(id=>id!=='lastkey')){
  const a=levy({actors:new Group(),paint},{id},{id:'thorn',name:id});
  const ram=id==='cistern'||id==='salvage';
  for(const side of [-1,1]){
   const pupil=points(a.eyes,FUR,side);
   assert.ok(pupil.length&&points(a.eyes,GLOW,side).length,id);
   const {x,y,z}=new Box3().setFromPoints(pupil).getSize(new Vector3());
   const aspect=Math.hypot(x,z)/y;
   assert.ok(ram?aspect>2:aspect>.72&&aspect<1.3,id+' pupil aspect '+aspect);
  }
 }
});
