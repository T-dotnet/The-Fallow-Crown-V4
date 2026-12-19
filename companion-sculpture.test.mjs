import test from 'node:test';
import assert from 'node:assert/strict';
import {recruit} from './dist/shrine/companions.mjs';
import {SKIN,GLAZE,ENEMY,CLOTH} from './dist/shrine/forge.mjs';
import {Vector3,Mesh,MeshBasicMaterial,Raycaster,DoubleSide} from './dist/shrine/vendor/three.module.min.js';

const near=(x,y)=>Math.abs(x-y)<1e-6;
const ids=['archer','mage','healer','guard','smith','scout'];
const widths=[1.04,.98,1.025,1.15,1.174,1.037];

test('The six painted faces keep their eye, lip and nose landmarks across the denser sculpt',()=>{
 for(const [index,id] of ids.entries()){
  const actor=recruit(id,{}),head=actor.neck.children[0];
  const {surface,uv,position:p,normal}=head.geometry.attributes;
  let face=0,firstLock=-1,bun=0;
  const front=new Map();
  for(let i=0;i<surface.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i),u=uv.getX(i);
   if(surface.getX(i)===GLAZE&&u>=4){
    if(firstLock<0)firstLock=i;
    if(Math.abs(x)<.047&&z>.006&&z<.056)bun=Math.max(bun,y);
   }
   if(surface.getX(i)!==ENEMY)continue;
   face++;
   assert.ok(near(u,.5+x/.256)&&near(uv.getY(i),y/.256),id+' portrait registration');
   assert.ok(near(Math.hypot(normal.getX(i),normal.getY(i),normal.getZ(i)),1));
   const h=Math.round(y*1000);
   if(!front.has(h))front.set(h,[]);
   front.get(h).push([x,z]);
  }
  assert.ok(face/3>(id==='smith'?1700:4000),id);
  const nose=front.get(75),eyes=front.get(114);
  assert.ok(nose.some(([x,z])=>near(x,0)&&z>.113));
  assert.ok(front.get(46).some(([x,z])=>near(x,0)&&z>.088));
  for(const s of [-1,1]){
   const centre=s*.034*widths[index];
   assert.ok(eyes.some(([x,z])=>Math.abs(x-centre)<.0045&&z<.086),id+' eye socket');
  }
  // A pair of adjacent panels on the first swept curl share a softened
  // normal across their common edge. The centreline and hair UVs stay put.
  assert.ok(firstLock>=0);
  const read=(attr,i)=>new Vector3().fromBufferAttribute(attr,firstLock+i);
  assert.ok(read(p,1).equals(read(p,6)));
  assert.ok(read(normal,1).dot(read(normal,6))>.78,id+' hair edge');
  if(id==='mage')assert.ok(bun>.246,'Sela’s swept locks cover the crown above the comb');
  if(id==='scout'){
   const hood=new Mesh(head.geometry,new MeshBasicMaterial({side:DoubleSide}));
   for(const side of [-1,1])for(const z of [-.006,0,.006]){
    const ray=new Raycaster(new Vector3(side*.26,.136,z),new Vector3(-side,0,0));
    const first=ray.intersectObject(hood)[0];
    assert.equal(surface.getX(3*first.faceIndex),CLOTH,'Zora’s temple locks stay inside her hood');
   }
   hood.material.dispose();
  }

  const shirt=actor.torso.children.find(o=>o.isMesh);
  const {position:q,surface:tag,pigment:c}=shirt.geometry.attributes;
  const joint=actor.neck.position.y;
  let sides=0,high=0,deep=0,lit=0;
  for(let i=0;i<tag.count;i++)if(tag.getX(i)===SKIN&&q.getY(i)>.37){
   if(q.getY(i)>joint+.059)high++;
   if(Math.abs(q.getX(i))>.03)sides++;
   if(q.getZ(i)>.027&&near(q.getX(i),0)){
    if(near(q.getY(i),joint))deep=c.getX(i);
    if(near(q.getY(i),joint-.019))lit=c.getX(i);
   }
  }
  assert.ok(high>0&&sides>80,id+' nape reaches inside the skull');
  assert.ok(deep>0&&lit>deep*1.12,id+' cast shadow follows the jaw');
 }
});
