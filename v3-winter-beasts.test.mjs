import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DoubleSide,MeshBasicMaterial,Raycaster,Vector3} from './dist/shrine/vendor/three.module.min.js';
import {GLOW,LEATHER,ENAMEL,rgb} from './dist/shrine/forge.mjs';
import {enemy} from './dist/v2/glassfen/foes.mjs';
import {winterBeast} from './dist/shrine/winter-beasts.mjs';
import {winterCompanies} from './dist/shrine/winter-foes.mjs';

function firstSurface(a,mesh,point,offset){
 const target=mesh.localToWorld(point.clone());
 const origin=mesh.localToWorld(point.clone().add(offset));
 return new Raycaster(origin,target.sub(origin).normalize()).intersectObject(a.root)[0];
}

test('The Act II frontlets and both pupils read through a charge on the battle rig',t=>{
 const document=globalThis.document;
 globalThis.document={documentElement:{dataset:{edition:'v3'}}};
 t.after(()=>{if(document===undefined)delete globalThis.document;else globalThis.document=document});
 const art={paint:new MeshBasicMaterial({side:DoubleSide})};
 for(const [id,palette] of Object.entries(winterCompanies)){
  const a=enemy(art,'thorn');
  winterBeast(a,id,palette);
  const head=a.neck.children.find(m=>m.isMesh&&m!==a.eyes);
  let triangles=0,draws=0;
  a.root.traverse(m=>{if(m.isMesh){draws++;triangles+=m.geometry.attributes.position.count/3}});
  assert.equal(draws,17,id);
  assert.ok(triangles<=18000,id+' has '+triangles+' triangles');
  const {surface,pigment,position}=head.geometry.attributes;
  const eyes=a.eyes.geometry.attributes;
  // The emissive material is only a catchlight. The natural gradient
  // in the iris must survive at both sides of the head, even in shade.
  for(const s of [-1,1]){
   const tones=new Set();
   let size=0,glint=0;
   for(let i=0;i<eyes.surface.count;i++)if(eyes.position.getX(i)*s>0){
    size++;
    const tag=eyes.surface.getX(i);
    if(tag===ENAMEL)tones.add(new Vector3().fromBufferAttribute(eyes.pigment,i).length().toFixed(4));
    if(tag===GLOW)glint++;
   }
   assert.ok(tones.size>=8,id+' iris hues');
   assert.ok(glint>0&&glint<size*.16,id+' catchlight');
  }
  // The wolf carries a narrow vertical stone and the boar wears a rosette.
  if(id==='weir'||id==='orchard'){
   const gem=new Vector3();
   for(let i=0;i<surface.count;i++)if(surface.getX(i)===GLOW){
    const v=new Vector3().fromBufferAttribute(position,i).sub(new Vector3(0,.133,.164));
    gem.x=Math.max(gem.x,Math.abs(v.x));
    gem.y=Math.max(gem.y,Math.abs(v.y*.73-v.z*.684));
   }
   assert.ok(id==='weir'?gem.y>gem.x*1.4:gem.y<gem.x*1.25,id+' frontlet profile');
  }
  for(const progress of [0,.46,1]){
   a.tick(1.23,false,{action:'attack',kind:'charge',progress,distance:1});
   a.root.updateMatrixWorld(true);
   const hit=firstSurface(a,head,new Vector3(0,.133,.164),new Vector3(0,.684,.73));
   assert.equal(hit?.object.name,head.name,id+' frontlet');
   assert.equal(surface.getX(hit.face.a),GLOW,id+' covered sun');
   const hue=new Vector3().fromBufferAttribute(pigment,hit.face.a);
   assert.ok(hue.distanceTo(new Vector3(...rgb(palette.lamp)))<1e-6,id+' unit colour');
   for(const s of [-1,1]){
    const pupil=new Vector3();
    let count=0;
    for(let i=0;i<eyes.surface.count;i++)if(eyes.surface.getX(i)===LEATHER&&eyes.position.getX(i)*s>0){
     pupil.add(new Vector3().fromBufferAttribute(eyes.position,i));count++;
    }
    assert.ok(count);
    const seen=firstSurface(a,a.eyes,pupil.divideScalar(count),new Vector3(.78*s,.19,1));
    assert.equal(seen?.object.name,a.eyes.name,id+' pupil at '+progress);
   }
  }
 }
});
