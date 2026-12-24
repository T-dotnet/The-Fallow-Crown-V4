import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,Vector3,Box3,Raycaster,DoubleSide} from './dist/shrine/vendor/three.module.min.js';
import {makeKamen} from './dist/v3/heroic/kamen-model.mjs';
import {buildLand} from './dist/v3/heroic/kamen-land.mjs';
import {makeLord} from './dist/v3/heroic/kamen.mjs';
import {survey} from './dist/lantern/survey.mjs';
import {rules} from './dist/lantern/combat.mjs';

const b=survey('quarry',true),combat=rules(b),s=combat.start();
const view={look:[0,4.31,0],pitch:.455,yaw:-.092,span:23.1};
const near=(p,q,delta=.00001)=>assert.ok(new Vector3(...p).distanceTo(new Vector3(...q))<delta,String(p)+' vs '+q);
function studio(compact=false){
 const u={};
 for(const name of ['climate','sea','beacon','detailTier'])u[name]={value:0};
 for(const name of ['horizon','deepTint','shoalTint','flame'])u[name]={value:new Vector3()};
 u.sea.value=.032;
 u.detailTier.value=compact?.03:1;
 return {solids:new Group(),actors:new Group(),hidden:new Group(),paint:{side:DoubleSide},u};
}
function geometry(root){
 let batches=0,triangles=0;
 root.traverse(o=>{
  if(!o.isMesh)return;
  const {position,normal,pigment}=o.geometry.attributes;
  assert.equal(position.count,normal.count);
  assert.equal(position.count,pigment.count);
  const a=normal.array;
  for(let i=0;i<a.length;i+=9){
   const n=a[i]**2+a[i+1]**2+a[i+2]**2;
   if(!(n>.978&&n<1.023))assert.fail(o.name+' · collapsed facet '+(i/9));
  }
  assert.ok(position.array.every(Number.isFinite));
  assert.ok(pigment.array.every(Number.isFinite));
  triangles+=position.count/3;
  batches++;
 });
 return {batches,triangles};
}
function captures(art){
 return art.hidden.children.map(o=>{
  const g=o.geometry,n=g.drawRange.count;
  assert.ok(n<g.attributes.position.count,o.name+' over budget');
  assert.equal(o.visible,n>0);
  const values=Object.values(g.attributes).map(a=>a.array.slice(0,n*a.itemSize));
  for(const a of values)assert.ok(a.every(Number.isFinite));
  return values;
 });
}
function snapshot(root){
 root.updateMatrixWorld(true);
 const list=[];
 root.traverseVisible(o=>list.push([o.name,...o.matrixWorld.toArray()]));
 for(const [, ...v] of list)assert.ok(v.every(Number.isFinite));
 return list;
}
function wounds(state,...ids){
 return {...state,units:state.units.map(u=>ids.includes(u.id)?{...u,hp:0}:u)};
}

test('Kamen shares a free-standing, fully shaded rig with arbitrary-scale summons and cutscenes',()=>{
 const art=studio(),parent=new Group(),m=makeKamen(art,parent);
 assert.equal(art.actors.children.length,0);
 assert.equal(m.root.parent,parent);
 const shape=geometry(m.root),box=new Box3().setFromObject(m.root,true);
 assert.ok(shape.triangles<82000&&shape.batches<=24);
 assert.ok(box.max.y>7&&box.max.y<7.7&&box.max.x-box.min.x>8.3);
 const idle=snapshot(m.root);
 m.pose(2.84,{phase:2,actor:'right',attack:.259,hit:.649});
 assert.notDeepEqual(snapshot(m.root),idle);
 m.pose();
 assert.deepEqual(snapshot(m.root),idle);
 const local=[-3.63,-1.774,6.818];
 parent.position.set(-1.271,3.669,-.997);parent.rotation.y=1.894;
 m.root.position.set(.763,.346,1.53);m.root.rotation.y=-.738;
 m.root.scale.setScalar(.112);
 const goal=m.root.localToWorld(new Vector3(...local)).toArray();
 for(const actor of ['right','left']){
  m.pose(6.182,{actor,attack:.46,target:local});
  near(m.anchor(actor==='right'?'hammer':'fist'),goal);
 }
 near(m.root.position.toArray(),[.763,.346,1.53]);
 near(m.root.scale.toArray(),[.112,.112,.112]);
 assert.equal(m.root.rotation.y,-.738);
 m.dispose();
 assert.equal(parent.children.length,0);
});

test('Both hands meet their committed targets and the quake follows its actual guard-round tiles',()=>{
 const art=studio(),m=makeLord(art,b);
 near(m.root.position.toArray(),b.point(b.spawn.boss));
 let state=s;
 const moves=[];
 for(let i=0;i<3;i++){
  const result=combat.apply(state,'guard');
  assert.equal(result.ok,true);
  for(const e of result.events){
   if(['sweep','decree'].includes(e.kind))moves.push([state,e]);
   state=e.frame;
  }
  state=result.state;
 }
 assert.deepEqual(moves.map(([,e])=>e.heroic),['hammer','hammer','quake']);
 for(const [prior,e] of moves){
  const before=JSON.stringify([prior,e]);
  m.update(prior,e,.27,2.1,false,view);
  assert.ok(m.anchor(e.actor==='boss'?'head':e.actor)[1]>4.13);
  m.update(prior,e,.46,2.29,false,view);
  if(e.actor!=='boss')near(m.anchor(e.actor==='right'?'hammer':'fist'),b.point(e.to));
  m.update(prior,e,.607,2.437,false,view);
  const rehearsal=captures(art);
  assert.ok(rehearsal[0][0].length>180&&rehearsal[1][0].length>540);
  const rig=snapshot(m.root);
  m.update(prior,e,.871,2.801,false,view);
  m.update(prior,e,.607,2.437,false,view);
  assert.deepEqual(snapshot(m.root),rig);
  assert.deepEqual(captures(art),rehearsal);
  assert.equal(JSON.stringify([prior,e]),before);
 }
 // Trigger the real west, east and crown wedges. The final fracture
 // strikes two independent arms and interrupts the already marked quake.
 for(const [id,q,used,parts] of [['C7','C8',[],['left']],['K7','K8',[],['right']],
  ['G5','G6',['C7','K7'],['left','right']]]){
  const at={...s,bells:used,units:s.units.map(u=>u.id===s.active?{...u,at:q}:u)};
  const [event]=combat.apply(at,'use',id).events;
  assert.equal(event.kind,'fracture');
  assert.deepEqual(event.hits.map(h=>h.id),parts);
  m.update(at,event,.411,3.988,false,view);
  const two=captures(art);
  m.update(at,{...event,hits:[]},.411,3.988,false,view);
  assert.ok(two[1][0].length>captures(art)[1][0].length);
  assert.ok(two[0][0].length>0);
 }
 const expanded={...moves.at(-1)[1],tiles:b.cells.map(q=>q.id)};
 m.update(s,expanded,.589,2.32,false,view);
 captures(art);
 const materials=art.hidden.children.map(o=>o.material);
 const disposed=[];
 for(const a of materials)a.addEventListener('dispose',()=>disposed.push(a));
 const geometry=[];
 m.root.traverse(o=>{if(o.isMesh)o.geometry.addEventListener('dispose',()=>geometry.push(o))});
 m.dispose();m.dispose();
 assert.equal(disposed.length,2);
 assert.equal(geometry.length,new Set(geometry).size);
 assert.ok(geometry.length>12);
 assert.equal(art.actors.children.length+art.hidden.children.length,0);
});

test('A destroyed gauntlet stays gone after the clip, the two seals open and the King falls',()=>{
 const art=studio(true),m=makeLord(art,b);
 const gauntlet=id=>m.root.getObjectByName(id+' · vambrace');
 const approach={kind:'entrance',hits:[],tiles:[]};
 m.update(s,approach,.05,1,false,{...view,entrance:0});
 assert.ok(m.anchor('head')[1]<0);
 m.update(s,approach,.03,2,false,{...view,entrance:1});
 assert.ok(m.anchor('head')[1]>6);
 for(const id of ['left','right']){
  const hit={id,damage:100,dead:true,hp:0,at:b.spawn[id]},frame=wounds(s,id);
  const e={kind:'strike',actor:'mara',hits:[hit],frame,to:b.spawn[id]};
  m.update(s,e,.312,1,false,view);
  assert.ok(gauntlet(id).visible);
  m.update(s,e,.657,1.22,false,view);
  assert.ok(captures(art)[0][0].length>66);
  m.update(s,e,1,1.48,false,view);
  assert.equal(gauntlet(id).visible,false);
  assert.ok(gauntlet(id==='left'?'right':'left').visible);
  const fallen=snapshot(m.root);
  m.update(frame,null,1,1.48,false,view);
  assert.deepEqual(snapshot(m.root),fallen);
 }
 const empty=wounds(s,'left','right'),open={...empty,phase:1};
 const seal=m.root.getObjectByName('The two seals · 1');
 m.update(empty,{kind:'breach',heroic:'expose'},0,1.54,false,view);
 assert.ok(Math.abs(seal.position.x)<.001);
 m.update(empty,{kind:'breach',heroic:'expose'},1,2.32,false,view);
 assert.ok(seal.position.x>.56);
 const unsealed=snapshot(m.root);
 m.update(open,null,1,2.32,false,view);
 assert.deepEqual(snapshot(m.root),unsealed);
 m.update(open,null,1,3.37,false,{...view,yaw:Math.PI});
 const [x,y,z]=m.anchor('boss');
 assert.ok(Math.abs(x)<.01&&Math.abs(z+3)<.01&&y>2.91&&y<3.66);
 const frame=wounds(open,'boss'),e={kind:'win',actor:'boss',tiles:[],hits:[]};
 m.update(frame,e,.38,3.82,false,view);
 assert.ok(captures(art)[0][0].length>300);
 m.update(frame,e,1,4.2,false,view);
 assert.equal(snapshot(m.root).length,1);
 assert.ok(art.hidden.children.every(o=>!o.visible));
 m.update({...frame,result:'win'},null,1,4.8,false,view);
 assert.equal(snapshot(m.root).length,1);
 m.dispose();
});

test('Turning the table folds the hammer behind its plinth and preserves the approach squares',()=>{
 const art=studio(true),m=makeLord(art,b);
 const tiles=['B4','C4','F4','G4','H4','K4','L4','C5','D5','I5','J5','K5'];
 for(let i=0;i<16;i++){
  const yaw=i*Math.PI/8,turn=Math.abs(Math.sin(yaw+.092)),rear=Math.max(0,-Math.cos(yaw));
  const pitch=.462+.144*turn+.228*rear;
  m.update(s,null,1,1.477,false,{...view,yaw,pitch});
  const direction=new Vector3(Math.sin(yaw),Math.tan(pitch),Math.cos(yaw)).normalize();
  const objects=[];
  m.root.updateMatrixWorld(true);
  m.root.traverseVisible(node=>{if(node.geometry)objects.push(node)});
  for(const id of tiles)for(const lift of [.081,.719]){
   const p=new Vector3(...b.point(id));
   p.y+=lift;
   const hit=new Raycaster(p,direction,.018,16).intersectObjects(objects,false)[0];
   assert.ok(!hit,id+' concealed at '+i+' by '+hit?.object?.name);
  }
 }
 m.dispose();
});

test('Reduced motion keeps the composed bust and status light fixed across time',()=>{
 const art=studio(true),m=makeLord(art,b);
 const e=s.intents.find(e=>e.actor==='right');
 m.update(s,e,.21,1,true,view);
 const still=snapshot(m.root),lamps=captures(art);
 m.update(s,e,.46,25.486,true,view);
 assert.deepEqual(snapshot(m.root),still);
 assert.deepEqual(captures(art),lamps);
 assert.ok(!art.hidden.children[0].visible);
 m.dispose();
});

test('The aqueduct, waterwheel, hoist and all three depressible wedges share the combat survey',async()=>{
 const art=studio(),land=await buildLand(art,b);
 const shape=geometry(land.root);
 assert.ok(shape.triangles<78000&&shape.batches<=60);
 const wheel=land.root.getObjectByName('The water wheel');
 const basket=land.root.getObjectByName('A measure of jade');
 land.update(1,s,view);
 const y=basket.position.y,r=wheel.rotation.z;
 land.update(2,s,view);
 assert.notEqual(basket.position.y,y);
 assert.notEqual(wheel.rotation.z,r);
 for(const id of b.anchors){
  const key=land.root.getObjectByName('The gilded wedge · '+id);
  const active=land.root.getObjectByName('Quarry seam · '+id);
  land.update(1,s,view);
  assert.ok(key.scale.y>.8&&!active.visible);
  land.update(1,s,view,false,{event:{kind:'fracture',order:'use',to:id},progress:.96});
  assert.ok(key.scale.y<.3&&active.visible);
  land.update(1,{...s,bells:[id]},view);
  assert.ok(key.scale.y<.3&&active.visible);
 }
 land.update(1,s,view,true);
 const fixed=snapshot(land.root);
 land.update(5.247,s,view,true);
 assert.deepEqual(snapshot(land.root),fixed);
});
