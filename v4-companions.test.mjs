import test from 'node:test';
import assert from 'node:assert/strict';
import {recruit} from './dist/varda/cast.mjs';
import {ENEMY,METAL,SKIN} from './dist/shrine/forge.mjs';
import {direct} from './dist/v2/glassfen/foes-craft.mjs';
import {fitCompanion} from './dist/v4/scene/companions.mjs';
import {DoubleSide,Mesh,MeshBasicMaterial,Raycaster,Vector3} from './dist/shrine/vendor/three.module.min.js';
import {createCompanion} from './dist/v2/recruits.mjs';

test('Lida’s V4 braids leave each stud visible through the earlobe',()=>{
 const art={paint:new MeshBasicMaterial({side:DoubleSide})};
 const actor=recruit('torch',art);
 fitCompanion(art,actor);
 const head=new Mesh(direct(actor.neck).geometry,art.paint);
 const tags=head.geometry.attributes.surface;
 for(const side of [-1,1]){
  const ray=new Raycaster(new Vector3(.2*side,.072,.009),new Vector3(-side,0,0));
  const hits=ray.intersectObject(head,false).slice(0,3);
  assert.deepEqual(hits.map(h=>tags.getX(h.face.a)),[METAL,SKIN,METAL]);
 }
});

test('Tovin’s moustache leaves both corners of his mouth visible in three-quarter views',()=>{
 const art={paint:new MeshBasicMaterial({side:DoubleSide})};
 const actor=createCompanion('guard',art);
 fitCompanion(art,actor);
 const head=new Mesh(direct(actor.neck).geometry,art.paint);
 for(const s of [-1,1]){
  const dir=new Vector3(Math.sin(s*.59),.06,Math.cos(.59)).normalize();
  const origin=new Vector3(s*.009,.044,.092).addScaledVector(dir,.4);
  const [hit]=new Raycaster(origin,dir.negate()).intersectObject(head);
  assert.equal(head.geometry.attributes.surface.getX(hit.face.a),ENEMY);
 }
});

function face(head){
 const {surface,position,uv,normal,pigment}=head.geometry.attributes;
 const rows=[];
 for(let i=0;i<surface.count;i++){
  const type=surface.getX(i);
  if(type!==ENEMY&&type!==SKIN)continue;
  rows.push(type,position.getX(i),position.getY(i),position.getZ(i),uv.getX(i),uv.getY(i),
   normal.getX(i),normal.getY(i),normal.getZ(i),pigment.getX(i),pigment.getY(i),pigment.getZ(i));
 }
 return new Float32Array(rows);
}

test('V4 companion fittings retain each moving face, painted UVs, weapon and draw count',t=>{
 const previous=globalThis.document;
 globalThis.document={documentElement:{dataset:{edition:'v3',illumination:'v4'}}};
 t.after(()=>previous?globalThis.document=previous:delete globalThis.document);
 const art={};
 for(const id of ['archer','mage','guard','healer','smith','scout','torch','marshal']){
  const actor=recruit(id,art),head=direct(actor.neck),coat=direct(actor.torso);
  const count=()=>actor.root.getObjectsByProperty('isMesh',true).length;
  const before=count(),drawing=face(head),weapon=actor.sword.geometry;
  const first=head.geometry.attributes.position.count;
  assert.ok(drawing.length>0);
  fitCompanion(art,actor);
  const final=head.geometry.attributes.position;
  assert.notEqual(final.count,first,id);
  assert.ok(final.count<first+18000,id);
  assert.deepEqual(face(head),drawing,id);
  for(const mesh of [head,coat])for(const a of Object.values(mesh.geometry.attributes)){
   assert.equal(a.count,mesh.geometry.attributes.position.count,id);
   assert.ok(a.array.every(Number.isFinite),id);
  }
  fitCompanion(art,actor);
  assert.equal(head.geometry.attributes.position,final,id);
  assert.equal(actor.sword.geometry,weapon,id);
  assert.equal(count(),before,id);
 }
});
