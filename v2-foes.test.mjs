import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from './dist/shrine/vendor/three.module.min.js';
import {enemy} from './dist/v2/foes.mjs';
import {MOSAIC} from './dist/shrine/forge.mjs';

const make=kind=>enemy({paint:new T.MeshBasicMaterial()},kind);
const point=m=>m.getWorldPosition(new T.Vector3());
const bladeTip=a=>a.blade.localToWorld(new T.Vector3(0,-1.273,0));
const height=a=>new T.Box3().setFromObject(a.root,true).max.y;
function inspect(a){
 let tris=0,count=0;
 a.root.traverse(m=>{
  if(!m.isMesh)return;
  count++;
  const g=m.geometry,attr=g.attributes;
  tris+=(g.index?.count||attr.position.count)/3;
  for(const key of Object.keys(attr)){
   const buffer=attr[key];
   assert.ok(buffer.array.every(Number.isFinite),m.name+' valid '+key+' stream');
   assert.equal(buffer.count,attr.position.count,m.name+' complete '+key+' stream');
  }
 });
 return {tris,count};
}
function sample(a,time,action,progress,kind='',reduced=false){
 a.tick(time,reduced,{action,progress,kind,steps:2,dead:action==='death'&&progress>=1});
 a.root.updateMatrixWorld(true);
 return a;
}
function snapshot(a){
 const all=[];
 a.root.traverse(m=>all.push(...m.matrixWorld.elements,Number(m.visible)));
 return all;
}

test('Two articulated temple silhouettes with finite geometry and a mapped shield inlay',async()=>{
 const knight=make('knight'),cantor=make('cantor');
 await Promise.all([knight.ready,cantor.ready]);
 assert.equal(knight.root.parent,null);assert.equal(cantor.root.parent,null);
 assert.ok(height(knight)>1.9&&height(knight)<2.33);
 assert.ok(height(cantor)>1.28&&height(cantor)<1.53);
 for(const a of [knight,cantor]){
  const {count,tris}=inspect(a);
  assert.ok(count<34&&tris<25000,`${tris} triangles in ${count} parts`);
 }
 const {uv,surface}=knight.shield.geometry.attributes;
 const coords=[];
 for(let i=0;i<surface.count;i++)if(surface.getX(i)===MOSAIC)coords.push([uv.getX(i),uv.getY(i)]);
 assert.ok(coords.length>=24);
 for(const axis of [0,1]){
  const range=coords.map(v=>v[axis]);
  assert.ok(Math.max(...range)-Math.min(...range)>.95);
  assert.ok(Math.max(...range)<1.0001&&Math.min(...range)>-.0001);
 }
});

test('Each bell shatters its own wax seal and a restart restores both seals',()=>{
 const a=make('knight');
 const seals=bells=>{
  a.tick(0,false,{bells});
  return a.seals.map(disk=>disk.visible);
 };
 assert.deepEqual(seals(['D4']),[false,true]);
 assert.deepEqual(seals(['J4']),[true,false]);
 assert.deepEqual(seals(['J4','D4']),[false,false]);
 assert.deepEqual(seals([]),[true,true]);
});

test('Two-link limbs retain joint lengths, ground clearance and a firm grip until death',()=>{
 for(const kind of ['knight','cantor']){
  const a=make(kind),scale=a.rig.scale.y;
  for(const act of ['move','attack','spell','hurt','guard','stun','win','death']){
   for(const p of [0,.15,.33,.417,.46,.54,.67,.855,1]){
    sample(a,p+1,act,p,act==='attack'?'slam':'cleave');
    let low=Infinity;
    a.root.traverseVisible(mesh=>{
     if(!mesh.isMesh)return;
     const e=mesh.matrixWorld.elements,q=mesh.geometry.attributes.position.array;
     for(let i=0;i<q.length;i+=3)low=Math.min(low,e[1]*q[i]+e[5]*q[i+1]+e[9]*q[i+2]+e[13]);
    });
    assert.ok(low>-.006,kind+' '+act+' at '+p+' lowest surface '+low);
    if(act!=='death'){
     assert.ok(point(a.limbs[0].arm.end).distanceTo(point(a.blade||a.shaft))<1e-5);
     assert.ok(point(a.limbs[1].arm.end).distanceTo(point(a.shield||a.stave))<1e-5);
     const grip=m=>m.getWorldQuaternion(new T.Quaternion());
     if(a.blade)assert.ok(grip(a.limbs[0].arm.end).angleTo(grip(a.blade))<1e-5);
     assert.ok(grip(a.limbs[1].arm.end).angleTo(grip(a.shield||a.stave))<1e-5);
    }
    for(const limb of a.limbs)for(const chain of [limb.arm,limb.leg]){
     const upper=point(chain.top).distanceTo(point(chain.middle));
     const lower=point(chain.middle).distanceTo(point(chain.end));
     assert.ok(Math.abs(upper-chain.a*scale)<1e-6);
     assert.ok(Math.abs(lower-chain.b*scale)<1e-6);
    }
   }
  }
  assert.ok(height(a)<.8*scale,'fallen body lies flat');
 }
});

test('The glaive descends on the next tile at the combat impact and sweeps across the lane',()=>{
 const a=make('knight');
 const tip=(kind,t)=>bladeTip(sample(a,2,'attack',t,kind));
 const ready=tip('slam',.32),slam=tip('slam',.46);
 assert.ok(ready.y>2&&slam.y<.073);
 assert.ok(Math.abs(slam.x)<.102&&slam.z>.6&&slam.z<1.5);
 const left=tip('cleave',.28),right=tip('cleave',.58);
 assert.ok(left.x<-.96&&right.x>.39);
 assert.ok(tip('cleave',.46).y>.36);
});

test('The glaive shaft passes outside the visor, chest and icon during both attacks',()=>{
 const a=make('knight');
 const pointAlong=new T.Vector3(),nearest=new T.Vector3();
 for(const kind of ['slam','cleave'])for(let i=0;i<=30;i++){
  sample(a,2,'attack',i/30,kind);
  const butt=a.blade.localToWorld(new T.Vector3(0,1.188,0));
  const shaft=new T.Line3(bladeTip(a),butt);
  const head=a.head.localToWorld(new T.Vector3(0,.198,.01));
  const chest=a.body.localToWorld(new T.Vector3(0,.37,.017));
  for(const [center,radius] of [[head,.248],[chest,.273]]){
   shaft.closestPointToPoint(center,true,nearest);
   assert.ok(center.distanceTo(nearest)>radius,kind+' at '+i+'/30');
  }
  // The convex shield face bends around the arm in its local XZ plane.
  const toShield=a.shield.matrixWorld.clone().invert();
  for(let j=0;j<=50;j++){
   const {x,y,z}=shaft.at(j/50,pointAlong).applyMatrix4(toShield);
   if(Math.abs(x)<.372&&Math.abs(y)<.704)assert.ok(Math.abs(z-.182+.43*x*x)>.082);
  }
 }
});

test('The two halves of the drawn string meet the nock and release at the projectile cue',()=>{
 const a=make('cantor');
 sample(a,1,'attack',.35,'fire');
 assert.ok(a.shaft.visible);
 for(const [i,string] of a.strings.entries()){
  const nock=string.localToWorld(new T.Vector3(0,.5,0));
  const tip=string.localToWorld(new T.Vector3(0,-.5,0));
  const hook=a.stave.localToWorld(new T.Vector3(0,i===0?-.548:.548,-.106));
  assert.ok(tip.distanceTo(hook)<1e-6);
  assert.ok(nock.distanceTo(point(a.shaft))<1e-6);
 }
 assert.ok(point(a.stave).z>point(a.shaft).z+.36);
 sample(a,1,'attack',.373,'volley');assert.equal(a.shaft.visible,false);
 sample(a,1,'idle',1);assert.equal(a.shaft.visible,true);
});

test('Scrubbing and reduced motion are deterministic, with distinct Cantor idle phases',()=>{
 for(const key of ['knight','cantor']){
  const a=make(key);
  const mid=snapshot(sample(a,1.3,'hurt',.25));
  sample(a,26,'death',1);
  assert.deepEqual(snapshot(sample(a,1.3,'hurt',.25)),mid);
  const still=snapshot(sample(a,1,'idle',0,'',true));
  assert.deepEqual(snapshot(sample(a,72,'idle',1,'',true)),still);
  assert.notDeepEqual(snapshot(sample(a,1,'stun',1)),snapshot(sample(a,1,'idle',1)));
 }
 const c=make('cantor');c.id='east';
 const east=snapshot(sample(c,1,'idle',0));
 c.id='west';assert.notDeepEqual(snapshot(sample(c,1,'idle',0)),east);
});
