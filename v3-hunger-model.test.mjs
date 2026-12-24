import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,Vector3,Box3,Raycaster,DoubleSide} from './dist/shrine/vendor/three.module.min.js';
import {makeHunger} from './dist/v3/heroic/hunger-model.mjs';
import {makeLord} from './dist/v3/heroic/hunger.mjs';
import {survey} from './dist/lantern/survey.mjs';
import {rules} from './dist/lantern/combat.mjs';

const b=survey('daybreak',true),combat=rules(b),s=combat.start();
const view={pitch:.455,yaw:-.092,span:23.1};
const near=(p,q,epsilon=.00001)=>assert.ok(new Vector3(...p).distanceTo(new Vector3(...q))<epsilon,String(p)+' vs '+q);
const lost=(...ids)=>({...s,units:s.units.map(u=>ids.includes(u.id)?{...u,hp:0}:u)});
const open={...lost('left','right'),phase:1};
const socket={boss:'bite',left:'scytheL',right:'scytheR'};
function studio(compact=false){
 return {actors:new Group(),hidden:new Group(),paint:{side:DoubleSide},u:{detailTier:{value:compact?.03:1}}};
}
function snapshot(root){
 root.updateMatrixWorld(true);
 const list=[];
 root.traverseVisible(node=>{
  const a=node.matrixWorld.toArray();
  assert.ok(a.every(Number.isFinite));
  list.push([node.name,...a]);
 });
 return list;
}
function streams(art){
 return art.hidden.children.map(mesh=>{
  const g=mesh.geometry,n=g.drawRange.count;
  assert.ok(n<g.attributes.position.count,mesh.name+' exceeds capacity');
  assert.equal(mesh.visible,n>0);
  return Object.values(g.attributes).map(a=>{
   const values=a.array.slice(0,n*a.itemSize);
   assert.ok(values.every(Number.isFinite));
   return values;
  });
 });
}

test('A complete painted wolf also fits a moving miniature parent and can be posed repeatedly',()=>{
 const art=studio(),parent=new Group(),wolf=makeHunger(art,parent);
 assert.equal(art.actors.children.length,0);
 assert.equal(wolf.root.parent,parent);
 const bounds=new Box3().setFromObject(wolf.root,true);
 assert.ok(bounds.max.y>7&&bounds.max.y<7.7&&bounds.max.x-bounds.min.x>8.3);
 const idle=snapshot(wolf.root);
 let count=0,triangles=0,disposed=0;
 wolf.root.traverse(node=>{
  if(!node.isMesh)return;
  count++;
  const {position,normal,pigment}=node.geometry.attributes;
  triangles+=position.count/3;
  assert.equal(normal.count,position.count);
  assert.equal(pigment.count,position.count);
  for(const a of [position,pigment])assert.ok(a.array.every(Number.isFinite));
  const n=normal.array;
  for(let i=0;i<n.length;i+=9){
   const d=n[i]**2+n[i+1]**2+n[i+2]**2;
   if(!(d>.978&&d<1.023))assert.fail(node.name+' collapsed triangle '+i/9);
  }
  node.geometry.addEventListener('dispose',()=>disposed++);
 });
 assert.ok(triangles<112000&&count<=38);
 wolf.pose(5.43,{actor:'boss',attack:.273,phase:2});
 assert.notDeepEqual(snapshot(wolf.root),idle);
 wolf.pose();
 assert.deepEqual(snapshot(wolf.root),idle);
 parent.position.set(-1.28,3.669,-.997);parent.rotation.y=1.894;
 wolf.root.position.set(.763,.346,1.53);wolf.root.rotation.y=-.738;
 wolf.root.scale.setScalar(.112);
 const target=[-3.63,-1.774,6.818];
 const contact=wolf.root.localToWorld(new Vector3(...target)).toArray();
 for(const actor in socket){
  wolf.pose(6.182,{actor,attack:.46,target});
  near(wolf.anchor(socket[actor]),contact);
 }
 near(wolf.root.position.toArray(),[.763,.346,1.53]);
 near(wolf.root.scale.toArray(),[.112,.112,.112]);
 assert.equal(wolf.root.rotation.y,-.738);
 wolf.dispose();wolf.dispose();
 assert.equal(disposed,count);
 assert.equal(parent.children.length,0);
});

test('The three opening attacks land on their exact marks and only a successful Devour takes life',()=>{
 const art=studio(),m=makeLord(art,b);
 near(m.root.position.toArray(),b.point(b.spawn.boss));
 let state=s;
 const moves=[];
 for(let i=0;i<3;i++){
  const result=combat.apply(state,'guard');
  assert.ok(result.ok);
  for(const e of result.events){
   if(['sweep','decree'].includes(e.kind))moves.push([state,e]);
   state=e.frame;
  }
  state=result.state;
 }
 assert.deepEqual(moves.map(([,e])=>e.heroic),['scythe','scythe','devour']);
 for(const [prior,e] of moves){
  const before=JSON.stringify([prior,e]);
  m.update(prior,e,.244,2.1,false,view);
  assert.ok(m.anchor(e.actor==='boss'?'head':e.actor)[1]>4.13);
  m.update(prior,e,.46,2.29,false,view);
  near(m.anchor(socket[e.actor]),b.point(e.to));
  m.update(prior,e,.582,2.437,false,view);
  const trail=streams(art),rig=snapshot(m.root);
  assert.ok(trail[0][0].length>180&&trail[1][0].length>540);
  m.update(prior,e,.871,2.801,false,view);
  m.update(prior,e,.582,2.437,false,view);
  assert.deepEqual(snapshot(m.root),rig);
  assert.deepEqual(streams(art),trail);
  m.update(prior,{...e,tiles:[e.to]},.582,2.437,false,view);
  assert.ok(streams(art)[1][0].length<trail[1][0].length);
  assert.equal(JSON.stringify([prior,e]),before);
 }
 const bite=moves.at(-1)[1];
 assert.ok(bite.hits.length>0);
 const streaks=hits=>{
  m.update(open,{...bite,drain:8,hits},.711,3.153,false,view);
  return streams(art)[1][0].length;
 };
 assert.ok(streaks(bite.hits)>streaks([]));
 assert.equal(streaks(bite.hits.map(h=>({...h,damage:0}))),streaks([]));
 for(const order of ['feed','starve']){
  m.update(open,{kind:order==='feed'?'mend':'interrupt',order,actor:'boss',hits:[]},.443,3.149,false,view);
  assert.ok(streams(art)[1][0].length>180);
 }
 const disposed=[];
 for(const a of art.hidden.children)a.material.addEventListener('dispose',()=>disposed.push(a));
 m.dispose();m.dispose();
 assert.equal(disposed.length,2);
 assert.equal(art.actors.children.length+art.hidden.children.length,0);
});

test('The reapers shatter independently and the grain seal opens on exposure',()=>{
 const art=studio(true),m=makeLord(art,b);
 const blade=id=>m.root.getObjectByName(id+' · the reaper');
 const splinters=id=>m.root.getObjectByName(id+' · shattered edge');
 for(const id of ['left','right']){
  const hit={id,damage:100,dead:true,hp:0,at:b.spawn[id]},frame=lost(id);
  const e={kind:'strike',actor:'mara',hits:[hit],frame,to:b.spawn[id]};
  m.update(s,e,.312,1,false,view);
  assert.ok(blade(id).visible&&!splinters(id).visible);
  m.update(s,e,.687,1.22,false,view);
  assert.ok(streams(art)[0][0].length>66);
  m.update(s,e,1,1.48,false,view);
  assert.ok(!blade(id).visible&&splinters(id).visible);
  assert.ok(blade(id==='left'?'right':'left').visible);
  const broken=snapshot(m.root);
  m.update(frame,null,1,1.48,false,view);
  assert.deepEqual(snapshot(m.root),broken);
 }
 const unopened=lost('left','right'),seal=m.root.getObjectByName('Harvest seal · 1');
 m.update(unopened,{kind:'breach',heroic:'expose'},0,1.54,false,view);
 assert.ok(Math.abs(seal.position.x)<.001);
 m.update(unopened,{kind:'breach',heroic:'expose'},1,2.32,false,view);
 assert.ok(seal.position.x>.4);
 const unsealed=snapshot(m.root);
 m.update(open,null,1,2.32,false,view);
 assert.deepEqual(snapshot(m.root),unsealed);
 m.update(open,{kind:'breach',heroic:'enrage'},1,2.32,false,view);
 assert.notDeepEqual(snapshot(m.root),unsealed);
 m.dispose();
});

test('Dask grows the wolf at his shoulders, falls to the paving, and releases it without leftover sparks',()=>{
 const art=studio(true),m=makeLord(art,b);
 const scene=(state,film,progress,extra)=>m.update(state,null,1,4.2,false,{...view,film,filmProgress:progress,...extra});
 scene(s,'swallow',.8,{entrance:0});
 assert.equal(snapshot(m.root).length,1);
 assert.ok(art.hidden.children.every(o=>!o.visible));
 scene(s,'transform',.119,{entrance:.119});
 near(m.anchor('head'),[0,3.62,-3.15],.316);
 assert.ok(!snapshot(m.root).some(([label])=>label.includes('the gold claws')));
 scene(s,'transform',1,{entrance:1});
 assert.ok(m.anchor('head')[1]>6);
 const jaw=m.anchor('jaw');
 scene(s,'claim',.47);
 assert.notDeepEqual(m.anchor('jaw'),jaw);
 const end={...open,phase:2};
 scene(end,'fall',1);
 const down=snapshot(m.root);
 assert.ok(m.anchor('muzzle')[1]<3.8);
 scene(end,'release',0,{release:0});
 assert.deepEqual(snapshot(m.root),down);
 scene(end,'release',1,{release:1});
 assert.equal(snapshot(m.root).length,1);
 assert.ok(art.hidden.children.every(o=>!o.visible));
 const dead={...lost('left','right','boss'),phase:2};
 m.update(dead,{kind:'win'},1,4.2,false,view);
 assert.deepEqual(snapshot(m.root),down);
 m.dispose();
});

test('Rear cutaway preserves the three targets and leaves free squares clear in portrait and landscape',()=>{
 const art=studio(true),m=makeLord(art,b);
 const ids=['B4','C4','F4','G4','H4','K4','L4','C5','D5','I5','J5','G5'];
 for(let i=0;i<16;i++){
  const yaw=i*Math.PI/8,turn=Math.abs(Math.sin(yaw+.092)),rear=Math.max(0,-Math.cos(yaw));
  for(const base of [.455,.69]){
   const pitch=base+.14*turn+.21*rear;
   m.update(s,null,1,1.477,false,{...view,yaw,pitch});
   const direction=new Vector3(Math.sin(yaw),Math.tan(pitch),Math.cos(yaw)).normalize();
   const objects=[];
   m.root.updateMatrixWorld(true);
   m.root.traverseVisible(node=>{if(node.geometry)objects.push(node)});
   if(i===8){
    assert.ok(streams(art)[0][0].length>180);
    for(const id in socket){
     const mark=b.point(b.spawn[id]).slice();
     mark[1]+=id==='boss'?.557:.941;
     near(m.anchor(id),mark);
    }
   }
   for(const id of ids)for(const lift of [.081,.719]){
    const p=new Vector3(...b.point(id));
    p.y+=lift;
    const hit=new Raycaster(p,direction,.018,16).intersectObjects(objects,false)[0];
    assert.ok(!hit,id+' concealed at '+i+' by '+hit?.object?.name);
   }
  }
 }
 m.dispose();
});

test('Reduced motion holds the wolf and lights still through a scythe stroke',()=>{
 const art=studio(true),m=makeLord(art,b);
 const e=s.intents.find(e=>e.actor==='right');
 m.update(s,e,.21,1,true,view);
 const still=snapshot(m.root),lamps=streams(art);
 m.update(s,e,.46,25.486,true,view);
 assert.deepEqual(snapshot(m.root),still);
 assert.deepEqual(streams(art),lamps);
 m.dispose();
});
