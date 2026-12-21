import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,Mesh,MeshBasicMaterial,DoubleSide,Vector3,Raycaster} from './dist/shrine/vendor/three.module.min.js';
import {ENEMY,SKIN} from './dist/shrine/forge.mjs';
import {answer} from './dist/shrine/foreshore-quarry-answer.mjs';
import {resident} from './dist/varda/film-residents.mjs';

// Compare the underside of the turning jaw with the collar-side ring
// of skin. A different body supplies the skeleton for each speaker.
function seam(mesh,pivot){
 const {position:p,pigment:c,surface:s}=mesh.geometry.attributes;
 const total=new Vector3(),sample=new Vector3();
 let count=0;
 for(let i=0;i<p.count;i++){
  if(s.getX(i)!==SKIN||Math.abs(p.getY(i)-pivot)>.009)continue;
  if(Math.abs(p.getZ(i))>.032)continue;
  total.add(sample.fromBufferAttribute(c,i));count++;
 }
 assert.ok(count>10,mesh.name+' missing neck seam');
 return total.divideScalar(count);
}

// The front and back share an edge running from either temple down to
// the angle of the jaw. Test the actual vertex colours on both sides.
function temples(mesh,id){
 const {position:p,pigment:c,surface:s}=mesh.geometry.attributes;
 const edges=new Map();
 for(let i=0;i<p.count;i++){
  if(p.getZ(i)>.017||p.getY(i)<.035||p.getY(i)>.16)continue;
  const tag=s.getX(i);
  if(tag!==ENEMY&&tag!==SKIN)continue;
  const key=[p.getX(i),p.getY(i),p.getZ(i)].join(',');
  const edge=edges.get(key)||{};
  edge[tag]=i;
  edges.set(key,edge);
 }
 const shared=[...edges.values()].filter(e=>ENEMY in e&&SKIN in e);
 assert.ok(shared.length>20,id+' temple landmarks');
 for(const edge of shared){
  const a=new Vector3().fromBufferAttribute(c,edge[ENEMY]);
  const b=new Vector3().fromBufferAttribute(c,edge[SKIN]);
  assert.ok(a.distanceTo(b)<.001,id+' temple colour');
 }
}

test('The speaking portraits keep the eyes and lips clear of hair and the collar inside the jaw shadow',()=>{
 const paint=new MeshBasicMaterial({side:DoubleSide});
 const widths={petar:1,scribe:.916,baker:1.018,council:1.025,surveyor:.975};
 for(const [id,width] of Object.entries(widths)){
  const art={actors:new Group(),paint},mason=id==='petar';
  const actor=mason?answer(art,art.actors,[0,0,0],paint).petar:resident(id,art);
  const head=mason?actor.getObjectByName('Petar · stonecutter'):actor.neck.children.find(m=>m.isMesh);
  const body=mason?head.parent:actor.torso.children.find(m=>m.isMesh);
  const neck=mason?head.position.y:actor.neck.position.y;
  assert.ok(seam(head,0).distanceTo(seam(body,neck))<.09,id+' neck colour');
  temples(head,id);
  const mesh=new Mesh(head.geometry,paint),{surface}=head.geometry.attributes;
  const sight=(x,y,turn=0)=>{
   const view=new Vector3(Math.sin(turn),.04,Math.cos(turn)).normalize();
   const origin=new Vector3(x,y,.09).addScaledVector(view,.5);
   const [hit]=new Raycaster(origin,view.negate()).intersectObject(mesh,false);
   assert.ok(hit&&surface.getX(hit.face.a)===ENEMY,id+' obscured at '+[x,y,turn]);
   return hit.point.z;
  };
  const lip=mason?.046:.051,eye=mason?.114:.106;
  for(const side of [-1,1])for(const turn of [-.57,0,.57]){
   sight(side*width*(mason?.038:.035),eye,turn);
   sight(side*.01,lip,turn);
  }
  // The meeting line of the lips is recessed on the actual mesh.
  const crease=sight(0,lip);
  assert.ok(Math.min(sight(0,lip-.005),sight(0,lip+.005))>crease+.002,id+' lip relief');
 }
});
