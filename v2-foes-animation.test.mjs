import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from './dist/shrine/vendor/three.module.min.js';
import {group} from './dist/shrine/forge.mjs';
import {enemy as fen} from './dist/v2/glassfen/foes.mjs';
import {enemy as choir} from './dist/v2/foes.mjs';

const art={actors:group(),paint:new T.MeshBasicMaterial()};
const [warden,sentry,boar]=['mire','extra','thorn'].map(id=>fen(art,id));
const [knight,cantor]=['knight','cantor'].map(id=>choir(art,id));
const point=(part,...p)=>part.localToWorld(new T.Vector3(...p));
const same=(p,q)=>assert.ok(p.distanceTo(q)<1e-6,p.toArray()+' vs '+q.toArray());
const pose=(a,t,kind,extra={},time=2.15)=>{
 a.tick(time,false,{action:'attack',kind,progress:t,distance:1,height:0,...extra});
 a.root.updateMatrixWorld(true);
};
function bottom(root){
 let y=Infinity;
 root.traverseVisible(node=>{
  if(!node.isMesh)return;
  const e=node.matrixWorld.elements,v=node.geometry.attributes.position.array;
  for(let i=0;i<v.length;i+=3)y=Math.min(y,e[1]*v[i]+e[5]*v[i+1]+e[9]*v[i+2]+e[13]);
 });
 return y;
}

test('The long pike thrust keeps a fixed support boot and the lead boot comes down before impact',()=>{
 for(const height of [-.76,-.38,0,.38,.76]){
  const poseAt=t=>pose(warden,t,'cleave',{distance:2,height});
  const [back,lead]=warden.legs;
  poseAt(0);
  const start=point(back.foot),home=point(lead.foot);
  for(let i=0;i<=55;i++){
   poseAt(i/55);same(point(back.foot),start);
  }
  poseAt(.293);assert.ok(point(lead.foot).y>home.y+.095);
  poseAt(.46);
  const land=point(lead.foot);
  assert.ok(Math.abs(land.y-home.y)<1e-5&&land.z>home.z+.4);
  same(new T.Vector3(...warden.contact()),new T.Vector3(.003,.89+height,2));
  poseAt(.57);same(point(lead.foot),land);
  poseAt(1);same(point(lead.foot),home);
 }
});

test('Thornback drops through the shoulders, keeps its two rear hooves down and clears a descending stair',()=>{
 const rear=boar.legs.filter(l=>!l.front),front=boar.legs.filter(l=>l.front);
 pose(boar,0,'slam');
 const rest=rear.map(l=>point(l.foot));
 for(const height of [-.76,0,.76])for(const time of [2.15,3.7]){
  for(const t of [0,.147,.251,.357,.421,.46,.483,.5,.52,.57,.711,.84,1]){
   pose(boar,t,'slam',{height},time);
   rear.forEach((l,i)=>same(point(l.foot),rest[i]));
   assert.ok(bottom(boar.root)>-.003,'floor at '+t+' with rise '+height);
   if(t===.251)assert.ok(front.every(l=>point(l.foot).y>.17));
   if(t===.46)assert.ok(front.every(l=>Math.abs(point(l.foot).y-.074)<1e-6));
  }
 }
});

test('Both bows sight along the slope and use a higher arc for a volley without an early release',()=>{
 for(const a of [sentry,cantor]){
  function slope(kind,height){
   pose(a,.370999,kind,{distance:4,height});
   assert.ok(a.shaft.visible);
   const vector=point(a.shaft,0,0,.788).sub(point(a.shaft)).normalize();
   assert.ok(Math.abs(vector.x)<.04&&vector.z>.8);
   pose(a,.371,kind,{distance:4,height});
   assert.equal(a.shaft.visible,false);
   return vector.y;
  }
  for(const kind of ['fire','volley']){
   const low=slope(kind,-.76),high=slope(kind,.76);
   assert.ok(high>low+.23);
  }
  assert.ok(slope('volley',0)>slope('fire',0)+.22);
 }
});

test('Cantor reaches the actual quiver as the string returns and neither sleeve flips on the draw',()=>{
 pose(cantor,.68,'fire',{distance:4});
 const arm=cantor.limbs[0].arm;
 same(point(arm.end),point(cantor.casework,0,.711,0));
 assert.ok(!cantor.shaft.visible);
 for(const [kind,distance,height,time] of [['fire',1,-1.14,4.1],['volley',4,1.14,2.37]]){
  const joints=cantor.limbs.flatMap(({arm})=>[arm.top,arm.middle,arm.end]);
  let previous;
  for(let i=0;i<=120;i++){
   pose(cantor,i/120,kind,{distance,height},time);
   const current=joints.map(part=>part.getWorldQuaternion(new T.Quaternion()));
   if(previous)current.forEach((q,index)=>{
    assert.ok(q.angleTo(previous[index])<.52,'joint '+index+' at '+i+'/120');
   });
   previous=current;
  }
 }
});

test('The Knight crosses the court over a planted boot and braces before bringing down the glaive',()=>{
 const lead=knight.limbs[1].leg.end;
 const march=travel=>{
  knight.root.position.z=travel;
  pose(knight,travel/2,'move',{action:'move',travel,footing:{points:[[0,0,0],[0,0,1],[0,0,2]],facing:0}});
  return point(lead);
 };
 const fixed=march(.325);
 for(const d of [.38,.44,.55,.674,.71])same(march(d),fixed);
 knight.root.position.z=0;
 pose(knight,0,'slam');
 const home=point(lead);
 pose(knight,.32,'slam');assert.ok(point(lead).y>home.y+.081);
 pose(knight,.46,'slam');const contact=point(lead);
 pose(knight,.595,'slam');same(point(lead),contact);
 pose(knight,1,'slam');same(point(lead),home);
});

test('A side blow drives all five actors away from its source and a clean recovery rejoins idle',()=>{
 for(const a of [warden,sentry,boar,knight,cantor]){
  const hips=a.limbs?a.body:a.rig,head=a.head||a.neck;
  const hurt=(t,hitAngle)=>{
   pose(a,t,'strike',{action:'hurt',hitAngle,damage:8});
   return point(hips).x;
  };
  pose(a,1,'',{action:'idle'});
  const origin=point(head);
  const fromRight=hurt(.18,Math.PI/2),fromLeft=hurt(.18,-Math.PI/2);
  assert.ok(fromLeft>fromRight+.065,a.root.name);
  hurt(1,-Math.PI/2);
  same(point(head),origin);
 }
});

test('The knees, hooves and head settle continuously and remain on the floor after the defeat',()=>{
 for(const a of [warden,sentry,boar,knight,cantor]){
  const nodes=[a.head||a.neck,...(a.legs?.map(l=>l.foot)||a.limbs.map(l=>l.leg.end))];
  let previous;
  for(let i=0;i<=66;i++){
   pose(a,i/66,'strike',{action:'death',damage:9,hitAngle:1.36},3.7);
   const now=nodes.map(n=>point(n));
   if(previous)now.forEach((p,j)=>assert.ok(p.distanceTo(previous[j])<.065,a.root.name+' at '+i+'/66'));
   if(i%6===0)assert.ok(bottom(a.root)>-.006,a.root.name+' at '+i+'/66');
   previous=now;
  }
  pose(a,1,'',{action:'death',dead:true},19);
  nodes.forEach((n,i)=>same(point(n),previous[i]));
  assert.ok(Math.abs(bottom(a.root))<.014);
 }
});
