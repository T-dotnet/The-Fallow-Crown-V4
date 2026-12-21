import test from 'node:test';
import assert from 'node:assert/strict';
import {DoubleSide,Group,MeshBasicMaterial,Raycaster,Vector3} from './dist/shrine/vendor/three.module.min.js';
import {GLOW,ENAMEL} from './dist/shrine/forge.mjs';
import {colossus} from './dist/shrine/thresher-rig.mjs';
import {makeHarvest} from './dist/shrine/harvest.mjs';

const rig=colossus({actors:new Group(),paint:new MeshBasicMaterial({side:DoubleSide})});
const head=rig.root.getObjectByName('falcon'),jaw=head.getObjectByName('mandible');
const {position,surface,pigment}=head.geometry.attributes;
const vertex=(i,p=position)=>new Vector3().fromBufferAttribute(p,i);

test('the falcon stays within its original two moving pieces and triangle budget',()=>{
 const pieces=[];
 head.traverse(o=>{if(o.isMesh)pieces.push(o)});
 assert.equal(pieces.length,2);
 assert.equal(head.material,jaw.material);
 let triangles=0;
 for(const mesh of pieces){
  const {position:p,normal}=mesh.geometry.attributes;
  triangles+=p.count/3;
  for(let i=0;i<p.count;i+=3){
   const a=vertex(i,p),b=vertex(i+1,p),c=vertex(i+2,p);
   assert.ok(b.sub(a).cross(c.sub(a)).length()>1e-7,mesh.name+' collapsed face '+i/3);
   for(let k=i;k<i+3;k++)assert.ok(Math.abs(vertex(k,normal).length()-1)<1e-5);
  }
 }
 assert.ok(triangles<=3554+80,triangles+' triangles in the boss and each Harvest call');
});

// Cast from each camera direction toward the actual front surface. A
// glowing iris buried under the brow would still have all its vertices.
function firstAt(p,out){
 const origin=head.localToWorld(p.clone().addScaledVector(out,3));
 const direction=head.localToWorld(p.clone()).sub(origin).normalize();
 return new Raycaster(origin,direction).intersectObject(head,true)[0];
}
test('each shutter shows a dark pupil and a lit iris from the front, above and in profile',()=>{
 rig.update();
 head.updateWorldMatrix(true,true);
 for(const side of [-1,1]){
  const lights=[];
  for(let i=0;i<position.count;i+=3){
   if(surface.getX(i)!==GLOW||side*position.getX(i)<0)continue;
   lights.push(vertex(i).add(vertex(i+1)).add(vertex(i+2)).divideScalar(3));
  }
  assert.ok(lights.length>0);
  const centre=lights.reduce((v,p)=>v.add(p),new Vector3()).divideScalar(lights.length);
  assert.ok(side*centre.x>.22&&centre.z>.6);
  for(const [yaw,pitch] of [[0,.21],[0,.73],[side*.49,.39],[side*1.26,.26]]){
   const out=new Vector3(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch));
   const pupil=firstAt(centre,out).face.a;
   assert.equal(surface.getX(pupil),ENAMEL);
   assert.ok(vertex(pupil,pigment).length()<.23);
   const sample=lights.filter((_,i)=>i%3===0);
   const visible=sample.filter(p=>surface.getX(firstAt(p,out).face.a)===GLOW);
   assert.ok(visible.length>sample.length*.55,'iris obscured at '+[yaw,pitch]);
  }
 }
});

test('the jaw opens under the hooked bill during Winnowing Wind and disappears with the wheel',()=>{
 const bill=[];
 for(let i=0;i<position.count;i++)if(position.getZ(i)>.95)bill.push(vertex(i));
 const tip=bill.reduce((a,b)=>a.y<b.y?a:b),bend=bill.reduce((a,b)=>a.z>b.z?a:b);
 assert.ok(tip.y<-.54&&bend.y-tip.y>.16&&bend.z-tip.z>.15);
 function bite(t,reduce=false){
  rig.update({event:{kind:'toll'},t,reduce});
  head.updateWorldMatrix(true,true);
  return firstAt(new Vector3(0,-.31,.85),new Vector3(1,0,0))?.object;
 }
 assert.equal(bite(0),jaw);
 assert.equal(bite(.29),undefined);
 assert.equal(bite(.29,true),jaw);
 assert.equal(bite(1),jaw);
 rig.update({parts:{halo:{hp:0,max:8}}});
 assert.equal(head.visible,false);
});

test('Harvest lights the moving ruby above the combat target and saves its flash for the blade',()=>{
 const u={night:{value:0},hit:{value:0},energy:{value:new Vector3()},spell:{value:new Vector3()}};
 const art={actors:new Group(),hidden:new Group(),paint:head.material,u};
 const board={point:id=>id==='G8'?[2,0,4]:[0,0,1]};
 const spell=makeHarvest(art,board,{mara:{sword:new Group()}});
 const e={kind:'harvest',from:'G8',damage:[{id:'guard',at:'H2',amount:3}]};
 const draw=t=>spell.update({},e,t,t*5.4,false,{yaw:.17,pitch:.16});
 rig.update();
 const target=head.worldToLocal(new Vector3(...rig.anchor('halo')));
 let peak=0;
 for(const t of [.142,.221,.274]){
  draw(t);
  const falcon=spell.root.getObjectByName('falcon');
  const crest=falcon.worldToLocal(u.spell.value.clone());
  assert.ok(crest.y-target.y>.33);
  let mounted=false;
  for(let i=0;i<position.count;i++){
   if(surface.getX(i)===ENAMEL&&pigment.getX(i)>.5&&vertex(i).distanceTo(crest)<1e-5)mounted=true;
  }
  assert.ok(mounted,'the flare has left the enamel');
  peak=Math.max(peak,u.energy.value.length());
 }
 draw(.46);
 const blade=spell.root.getObjectByName('sickle').worldToLocal(u.spell.value.clone());
 assert.ok(blade.distanceTo(new Vector3(0,0,.462))<1e-5);
 assert.ok(peak>0&&u.energy.value.length()>2*peak);
});
