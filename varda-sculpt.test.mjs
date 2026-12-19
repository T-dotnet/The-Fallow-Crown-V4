import test from 'node:test';
import assert from 'node:assert/strict';
import {Ray,Vector3,Group,MeshBasicMaterial} from './dist/shrine/vendor/three.module.min.js';
import {ENEMY,SKIN} from './dist/shrine/forge.mjs';
import {animate} from './dist/shrine/motion.mjs';
import {player} from './dist/varda/film-cast.mjs';

const widths={torch:.94,marshal:1.078,scribe:.916,baker:1.018,council:1.025,surveyor:.975,veyra:1};
const firstMesh=group=>group.children.find(child=>child.isMesh);
const close=(a,b)=>Math.abs(a-b)<1e-6;
function faceCheck(head,id){
 const {position:p,normal:n,uv,surface}=head.geometry.attributes;
 const grid=id==='veyra'?.32:.256;
 const landmarks=new Set();
 let count=0,tip=0;
 for(let i=0;i<p.count;i++){
  if(surface.getX(i)!==ENEMY)continue;
  count++;
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
  assert.ok(close(.5+x/widths[id]/grid,uv.getX(i))&&close(y/grid,uv.getY(i)),id+' portrait registration');
  assert.ok(close(Math.hypot(n.getX(i),n.getY(i),n.getZ(i)),1));
  tip=Math.max(tip,z);
  if(Math.abs(x)<.012&&Math.abs(y-(id==='veyra'?.055:.052))<.004)landmarks.add('lip');
  if(Math.abs(Math.abs(x)/widths[id]-.036)<.006&&Math.abs(y-(id==='veyra'?.137:.106))<.004)
   landmarks.add(x<0?'left':'right');
  if(id==='veyra'&&Math.abs(x-.053)<.005&&Math.abs(y-.089)<.005)landmarks.add('scar');
 }
 assert.ok(count>8100,id+' facial facets');
 assert.equal(landmarks.size,id==='veyra'?4:3,id+' missing a landmark');
 return tip.toFixed(5);
}

// Cast a ray from each vertex at the bottom of the moving neck into the
// triangles of the fixed throat. One exit keeps this seam inside the torso.
function seamCheck(face,joint,torso){
 const ring=new Map(),triangles=[];
 const read=(o,i)=>new Vector3().fromBufferAttribute(o.geometry.attributes.position,i).multiply(o.scale);
 const {position,surface}=face.geometry.attributes;
 let low=0;
 for(let i=0;i<surface.count;i++)if(surface.getX(i)===SKIN)low=Math.min(low,position.getY(i));
 for(let i=0;i<surface.count;i++)if(surface.getX(i)===SKIN&&position.getY(i)===low){
  const v=read(face,i);ring.set(v.toArray().join(','),v);
 }
 const tags=torso.geometry.attributes.surface;
 for(let i=0;i<tags.count;i+=3)if(tags.getX(i)===SKIN)
  triangles.push([read(torso,i),read(torso,i+1),read(torso,i+2)]);
 assert.ok(ring.size>40&&triangles.length>250);
 const ray=new Ray(new Vector3(),new Vector3(.96,.0017,.13).normalize()),hit=new Vector3();
 return label=>{
  joint.updateMatrix();
  for(const v of ring.values()){
   ray.origin.copy(v).applyMatrix4(joint.matrix);
   let crossings=0;
   for(const tri of triangles)if(ray.intersectTriangle(...tri,false,hit))crossings++;
   assert.equal(crossings,1,label+' exposed the jaw seam');
  }
 };
}

test('Varda portraits hold their painted landmarks through the ward, speech and mounted charge',async()=>{
 const profiles=new Set();
 for(const id of Object.keys(widths)){
  const art={actors:new Group(),paint:new MeshBasicMaterial()};
  const a=await player(art,id),rider=id==='veyra';
  const head=rider?a.root.getObjectByName('Scar and amber eyes'):firstMesh(a.neck);
  const joint=head.parent,torso=rider?a.root.getObjectByName('Blue lamellar and keys of office'):firstMesh(a.torso);
  profiles.add(faceCheck(head,id));
  let calls=0,triangles=0;
  a.root.traverse(o=>{
   if(!o.isMesh)return;
   calls++;triangles+=o.geometry.attributes.position.count/3;
   for(const v of Object.values(o.geometry.attributes))assert.ok(v.array.every(Number.isFinite),id+' invalid vertex');
  });
  assert.ok(calls<=(rider?43:18)&&triangles<(rider?75000:32000),id+' exceeded the rig budget');
  if(id==='torch'||id==='marshal'){
   assert.ok(head.geometry.attributes.uv.array.some(x=>x>2));
   assert.ok(a.cape.geometry.attributes.uv.array.some(x=>x>2));
  }
  const check=seamCheck(head,joint,torso);
  if(rider){
   for(const action of ['boss','win'])for(const progress of [0,.32,.5,.94]){
    a.tick(2.15,false,{action,progress,result:action==='win'?'win':''});check(id+' '+action);
   }
   for(const verb of ['turn','nod','watch','lower']){
    a.perform({caption:{speaker:'Veyra'}},verb,.64,1.7);check(id+' '+verb);
   }
  }else{
   for(const [kind,t] of [['move',.29],['strike',.42],['guard',.5],['ember',.37],['defeat',.83]]){
    animate(a,2.7,{actor:a.id,kind,guard:'parry'},t);check(id+' '+kind);
   }
   for(const s of [-1,1]){
    joint.rotation.set(.32*s,.63*s,.08,'YXZ');check(id+' turn');
   }
  }
 }
 assert.equal(profiles.size,7,'the six citizens and their captain have different profiles');
});
