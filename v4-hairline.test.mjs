import test from 'node:test';
import assert from 'node:assert/strict';
import {DoubleSide,Mesh,MeshBasicMaterial,Raycaster,Vector3} from './dist/shrine/vendor/three.module.min.js';
import {CLOTH,ENEMY} from './dist/shrine/forge.mjs';
import {recruit} from './dist/varda/cast.mjs';
import {direct} from './dist/v2/glassfen/foes-craft.mjs';
import {fitCompanion} from './dist/v4/scene/companions.mjs';

function fittedHead(id){
 const art={paint:new MeshBasicMaterial({side:DoubleSide})};
 const actor=recruit(id,art);
 fitCompanion(art,actor);
 return new Mesh(direct(actor.neck).geometry,art.paint);
}

function visibleSurface(head,at,yaw,pitch){
 const dir=new Vector3(Math.sin(yaw),Math.tan(pitch),Math.cos(yaw)).normalize();
 const origin=at.clone().addScaledVector(dir,.4);
 const [hit]=new Raycaster(origin,dir.negate()).intersectObject(head);
 assert.ok(hit,'The sight line should intersect the head');
 return head.geometry.attributes.surface.getX(hit.face.a);
}

test('Ivo’s hair stays beneath the felt above the turned brim',()=>{
 const head=fittedHead('archer');
 const felt=new Vector3(.04,.211,.095);
 for(const yaw of [.58,.83,1.1])assert.equal(visibleSurface(head,felt,yaw,.21),CLOTH);
});

// Pupil centres on the unposed heads. Sight lines to the far eye pass
// under a forelock or pendant as the camera turns around the character.
for(const [id,name,eyeX] of [['archer','Ivo',.03536],['mage','Sela',.03332],['scout','Zora',.03526]]){
 test(name+' keeps both eyes visible in V4 three-quarter close-ups',()=>{
  const head=fittedHead(id);
  for(const side of [-1,1]){
   const pupil=new Vector3(side*eyeX,.114,.082);
   for(const yaw of [-.72,-.58,0,.58,.72])for(const pitch of [.21,.31]){
    assert.equal(visibleSurface(head,pupil,yaw,pitch),ENEMY,
     `Eye ${side} obscured at yaw ${yaw}, pitch ${pitch}`);
   }
  }
 });
}
