import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,MeshBasicMaterial,Vector3} from './dist/shrine/vendor/three.module.min.js';
import {board,ids} from './dist/lantern/maps.mjs';
import {finalBoard,finalIds} from './dist/lantern/finale-maps.mjs';
import {rules} from './dist/lantern/combat.mjs';
import {spoils} from './dist/lantern/honours.mjs';
import {makeEchoes} from './dist/lantern/echoes.mjs';

const cleared=spoils.map(p=>p.id);
const wide={look:[0,1.5,0],span:18,pitch:.683,yaw:-.368};
const fixture=(gate=board('quarry'))=>{
 const paint=new MeshBasicMaterial();
 paint.uniforms={detailTier:{value:1}};
 const art={paint,solids:new Group(),hidden:new Group()};
 const echoes=makeEchoes(art,gate);
 const model=rules(gate),s=model.start({cleared});
 const action=order=>{
  const result=model.apply(s,order);
  assert.equal(result.ok,true);
  const e=result.events[0];
  assert.equal(e.kind,'summon');
  assert.equal(e.order,order);
  assert.ok(!e.frame.calls.includes(order));
  return e;
 };
 const frame=(e,t,reduce=false,ratio=1.771,time=t)=>{
  const view=reduce?wide:echoes.camera(s,e,t,ratio,wide)||wide;
  echoes.update(s,e,t,time,reduce,view);
  art.solids.updateMatrixWorld(true);
  return view;
 };
 const streams=()=>art.hidden.children[0].children;
 return {art,echoes,gate,s,action,frame,streams};
};

const meshes=root=>{
 const out=[];
 root.traverseVisible(n=>{if(n.isMesh)out.push(n)});
 return out;
};
const snapshot=streams=>streams().map(({geometry:g})=>
 Object.values(g.attributes).map(a=>a.array.slice(0,a.itemSize*g.drawRange.count)));

function screen({look,span,yaw,pitch},ratio){
 const x=new Vector3(Math.cos(yaw),0,-Math.sin(yaw));
 const y=new Vector3(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),
  Math.cos(yaw)*Math.cos(pitch)).cross(x);
 const target=new Vector3(...look);
 return p=>{
  p.sub(target);
  return Math.max(Math.abs(p.dot(x)),Math.abs(p.dot(y))*ratio)*2/span;
 };
}

test('A call alone wakes its model. Skips, replay and map disposal are independent of the shared paint',()=>{
 const {art,echoes,s,action,frame,streams}=fixture();
 const ordinary={kind:'strike',order:'summon'};
 assert.equal(echoes.camera(s,ordinary,.3,1,wide),null);
 frame(null,0);frame(ordinary,.4);
 const bird=action('summon'),guard=action('bastion');
 echoes.camera(s,bird,.4,1,wide);
 assert.equal(art.solids.children[0].children.length,0);
 assert.equal(streams().length,0);
 frame(guard,.368);
 assert.equal(art.solids.getObjectByName('Phoenix'),undefined);
 assert.equal(meshes(art.solids).length,4);
 frame(bird,.328);
 const phoenix=art.solids.getObjectByName('Phoenix');
 assert.ok(phoenix.getObjectByName('Silken streamers'));
 assert.equal(meshes(art.solids).length,27);
 const data=snapshot(streams);
 frame(guard,.447);
 frame(bird,.328,false,1.771,999);
 assert.equal(art.solids.getObjectByName('Phoenix'),phoenix);
 assert.deepEqual(snapshot(streams),data);
 frame(null,0);
 assert.equal(meshes(art.solids).length,0);
 assert.ok(streams().every(m=>!m.visible&&m.geometry.drawRange.count===0));
 frame(guard,.596);frame(guard,1);
 assert.equal(meshes(art.solids).length,0);
 let shared=0,disposed=0;
 art.paint.addEventListener('dispose',()=>shared++);
 phoenix.getObjectByName('Falcon mask').geometry.addEventListener('dispose',()=>disposed++);
 echoes.dispose();echoes.dispose();
 assert.equal(shared,0);assert.equal(disposed,1);
 assert.equal(art.hidden.children.length+art.solids.children.length,0);
});

test('The painted signatures fit phone and desktop framing. Every arm, sill, crest and hull stays finite',()=>{
 const {art,action,frame,streams,echoes}=fixture(board('firebird'));
 const draws={summon:27,bastion:4,harbour:2,river:4};
 const p=new Vector3();
 for(const {order} of spoils){
  const e=action(order);
  for(const ratio of [.49,1.77,2.168]){
   const view=frame(e,.316,false,ratio);
   const project=screen(view,ratio);
   const nodes=meshes(art.solids);
   assert.equal(nodes.length,draws[order]);
   for(const node of nodes){
    assert.equal(node.material,art.paint);
    const {position,normal}=node.geometry.attributes;
    assert.ok(normal.array.every(Number.isFinite));
    let extent=0;
    for(let j=0;j<position.count;j+=3)
     extent=Math.max(extent,project(p.fromBufferAttribute(position,j).applyMatrix4(node.matrixWorld)));
    assert.ok(extent<.977,node.name+' clipped at '+ratio);
   }
  }
  const source=streams().map(m=>m.geometry.attributes.position);
  for(const t of [.02,.187,.371,.442,.537,.598,.687,.787,.962]){
   frame(e,t);
   const count=streams()[1].geometry.drawRange.count;
   for(const [j,{geometry:g}] of streams().entries()){
    assert.equal(g.attributes.position,source[j]);
    const n=g.drawRange.count;
    assert.ok(n<source[j].count-18,order+' exceeds stream budget');
    assert.equal(n%3,0);
    for(const attr of Object.values(g.attributes))
     assert.ok(attr.array.subarray(0,n*attr.itemSize).every(Number.isFinite));
   }
   art.paint.uniforms.detailTier.value=0;
   frame(e,t,true);
   if(t===.598)assert.ok(streams()[1].geometry.drawRange.count<count,order);
   art.paint.uniforms.detailTier.value=1;
  }
 }
 echoes.dispose();
});

test('All seven fields frame the action targets of the original combat event, including a forced revival relocation',()=>{
 for(const b of [...ids.map(board),...finalIds.map(finalBoard)]){
  const {action,s,echoes}=fixture(b);
  const ivo=s.units.find(u=>u.id==='ivo');
  ivo.hp=0;ivo.at=s.units.find(u=>u.id==='sela').at;
  for(const {order} of spoils){
   const e=action(order);
   const sites=[...e.tiles];
   if(order==='summon'){
    const saved=e.hits.find(h=>h.id==='ivo');
    assert.ok(saved.damage<0);
    assert.notEqual(saved.at,ivo.at);
    sites.push(saved.at);
   }
   for(const ratio of [.49,1,2.168]){
    const view=echoes.camera(s,e,.636,ratio,wide);
    const project=screen(view,ratio);
    for(const q of sites){
     const at=new Vector3(...b.point(q));
     assert.ok(project(at.clone())<1,b.id+' · '+q);
     at.y+=1.74;
     assert.ok(project(at)<1,b.id+' · '+q);
    }
   }
  }
  echoes.dispose();
 }
});

test('The ferry touches the prior fire tiles and the shields close around the surviving company',()=>{
 const {gate,frame,action,s,streams,art,echoes}=fixture();
 const flame=gate.spawn.mire;
 s.fire[flame]=2;
 const tide=action('harbour');
 assert.deepEqual(tide.frame.fire,{});
 frame(tide,.61);
 const target=new Vector3(...gate.point(flame)),p=new Vector3();
 const light=streams()[1].geometry;
 let lights=0;
 for(let i=0;i<light.drawRange.count;i++)
  if(p.fromBufferAttribute(light.attributes.position,i).distanceTo(target)<.85)lights++;
 assert.ok(lights>4);
 const wall=action('bastion');
 frame(wall,.15);
 const spoke=art.solids.getObjectByName('Gatekeeper · seven spokes');
 const first=spoke.rotation.z;
 frame(wall,.426);
 assert.ok(first-spoke.rotation.z>.6);
 for(const u of wall.frame.units.filter(u=>u.side==='hero'&&u.hp>0))assert.ok(u.ward);
 echoes.dispose();
});
