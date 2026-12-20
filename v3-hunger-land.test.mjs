import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,MeshBasicMaterial,Vector3,Box3} from './dist/shrine/vendor/three.module.min.js';
import {survey} from './dist/lantern/survey.mjs';
import {rules} from './dist/lantern/combat.mjs';
import {buildLand,drive} from './dist/v3/heroic/hunger-land.mjs';
import {millOrigin,gearing,bigTeeth,smallTeeth} from './dist/v3/heroic/hunger-land-wheels.mjs';
import {heroicPlan,heroicView} from './dist/v3/heroic/film.mjs';

const board=survey('daybreak',true),combat=rules(board),start=combat.start({weatherVersion:1});
const [west,east]=board.wheels;
const art={solids:new Group(),hidden:new Group(),paint:new MeshBasicMaterial(),
 u:Object.fromEntries(['grain','horizon','sea','climate','deepTint','shoalTint','flame','beacon','veil','night']
  .map(k=>[k,{value:new Vector3()}]))};
art.u.sea.value=.032;
const land=await buildLand(art,board);
const home={look:[0,2.4,-1],span:16,pitch:.6,yaw:-.367};
const object=name=>land.root.getObjectByName(name)??art.hidden.getObjectByName(name);
test('The sky fills tall screens through the last retreat without moving the river or adding geometry',()=>{
 const sky=object('Beyond the spillway'),g=sky.geometry;
 g.computeBoundingBox();
 assert.equal(g.boundingBox.min.y+sky.position.y,0);
 assert.equal(g.index.count,96*6);
 const plan=heroicPlan('daybreak',true),shot=plan.shots.at(-1);
 for(const ratio of [320/780,390/844,535/900,1,16/9]){
  for(const p of [0,.5,.75,.9,1]){
   const v=heroicView(board,plan,shot,p,ratio);
   const [x,y,z]=v.look,dist=sky.material.uniforms.skyDistance.value+x*Math.sin(v.yaw)+z*Math.cos(v.yaw);
   const top=(sky.position.y+g.boundingBox.max.y-y)*Math.cos(v.pitch)+dist*Math.sin(v.pitch);
   assert.ok(top>v.span/(2*ratio),'visible horizon edge at '+ratio+' and '+p);
   if(p===1&&ratio<.5)assert.ok(v.span>17.5&&v.span<18.5);
  }
 }
});
const driveAt=(s=start,view=home,clip=null)=>drive(board,s,view,clip);
const clip=(event,progress)=>({event,progress});
const apply=(s,event,t=.5,reduce=false,time=2.47,view=home)=>land.update(time,s,view,reduce,event?clip(event,t):null);
const flow=id=>Array.from(object('Mill race · '+id).material.uniforms.flow.value);
const opened={...start,bells:[west,east,board.goal],phase:1};

test('The Crown Dam supports G3 and frames the Gilded Hunger on the real Heroic survey',()=>{
 apply(start);
 const top=board.point(board.spawn.boss);
 assert.equal(top[1],2.762);
 const floor=new Box3().setFromObject(object('The threshing floor'));
 assert.ok(floor.min.x<-3.6&&floor.max.x>3.6&&floor.min.z<-8.17);
 assert.ok(floor.max.z<top[2]-.5&&Math.abs(floor.max.y-top[1])<.045);
 for(let i=0;i<2;i++){
  const id=board.wheels[i],mill=object('Fallow mill · '+id);
  assert.deepEqual(mill.position.toArray(),millOrigin(i?1:-1));
  assert.ok(mill.visible);
  const point=board.point(id),control=object('Turn the mill · '+id);
  assert.ok(Math.hypot(point[0]-control.position.x,point[2]-control.position.z)<.47);
  assert.ok(control.position.y-point[1]<.3);
 }
 let faces=0,meshes=0;
 for(const root of [art.solids,art.hidden])root.traverse(o=>{
  if(!o.isMesh)return;
  meshes++;faces+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;
  for(const a of Object.values(o.geometry.attributes)){
   assert.equal(a.count,o.geometry.attributes.position.count,o.name);
   assert.ok(a.array.every(Number.isFinite),o.name);
  }
 });
 assert.ok(faces<100000&&meshes<64,JSON.stringify({faces,meshes}));
 assert.equal(object('Beyond the spillway').material.depthWrite,true);
 land.update(1,start,{...home,pitch:.23,entrance:0});
 const sun=object('Daybreak');
 assert.equal(sun.visible,true);
 assert.equal(sun.material.uniforms.curse.value,0);
 land.update(1,start,{...home,pitch:.23,entrance:1});
 assert.equal(sun.material.uniforms.curse.value,1);
 land.update(1,start,{...home,pitch:.69});
 assert.equal(sun.visible,false);
 // Orbiting behind the dam cuts away both overshot wheels and their foam.
 land.update(1,start,{...home,yaw:Math.PI});
 for(const id of board.wheels){
  assert.equal(object('Fallow mill · '+id).visible,false);
  assert.equal(object('Cataract · '+id).parent.visible,false);
 }
 apply(start);
 assert.equal(object('Fallow mill · '+west).visible,true);
});

test('The large and small gears stay meshed through the transformation, turn, enrage and release',()=>{
 const turning=clip({kind:'use',to:west},.529);
 const entry=driveAt(start,{...home,entrance:0}),fight=driveAt();
 const rage=driveAt({...opened,phase:2}),release=driveAt({...opened,phase:2},{...home,release:1});
 assert.deepEqual([entry.curse,fight.curse,rage.rage,release.curse,release.freedom],[0,1,1,0,1]);
 assert.equal(driveAt(start,home,clip({kind:'entrance'},0)).curse,0);
 for(const side of [-1,1]){
  const index=side<0?0:1;
  let pitch;
  for(const d of [entry,fight,driveAt(start,home,turning),driveAt(opened),rage,release]){
   for(const time of [0,.9,114.03,1800]){
    const {mill,counter}=gearing(side,time,d.sides[index],d);
    pitch??=bigTeeth*mill+smallTeeth*counter;
    assert.ok(Math.abs(bigTeeth*mill+smallTeeth*counter-pitch)<1e-8);
   }
  }
 }
 const early=driveAt(start,home,clip(turning.event,.15));
 const late=driveAt(start,home,clip(turning.event,.85));
 assert.ok(early.sides[0].engaged<.07&&late.sides[0].engaged===1);
 assert.equal(late.sides[1].engaged,0);
});

test('A real turn douses its own six squares. Frost interrupts the wet film and melting restores it',()=>{
 for(const [i,id] of board.wheels.entries()){
  const s=combat.start({weatherVersion:1});
  s.units.find(u=>u.id==='mara').at=id;
  const result=combat.apply(s,'use',id),event=result.events[0];
  assert.ok(result.ok);
  const snapshot=JSON.stringify(result.state);
  apply(s,event,.499);
  assert.ok(object('Spillway · spray').visible);
  assert.ok(flow(id).some(x=>x>0)&&flow(id).some(x=>x<1));
  apply(result.state);
  assert.equal(object('Wheat seal · '+id).visible,false);
  assert.equal(object('Blue bearing · '+id).visible,true);
  assert.equal(object('Mill race · '+board.wheels[1-i]).visible,false);
  assert.equal(object('Spillway · spray').visible,false);
  assert.deepEqual(flow(id),board.races[i].map(q=>+combat.wet(result.state,q)));
  const target=board.races[i][3],cold={...result.state,ice:{[target]:2}};
  apply(result.state,{kind:'frost',tiles:[target]},.9);
  assert.deepEqual(flow(id),board.races[i].map(q=>+combat.wet(cold,q)));
  apply(cold);
  assert.equal(flow(id)[3],0);
  apply(cold,{kind:'ember',mist:[target]},.93);
  assert.equal(flow(id)[3],1);
  assert.equal(JSON.stringify(result.state),snapshot);
 }
});

test('A saved release, an active surge and a backwards seek give the correct bank and spray',()=>{
 const dry={...start,bells:[west,east]};
 apply(dry);
 assert.equal(object('Water of the crown').visible,false);
 const use={kind:'use',to:board.goal};
 apply(dry,use,.557);
 assert.ok(object('Water of the crown').visible);
 const sequence=()=>[object('Spillway · spray').geometry.drawRange.count,
  object('Countershaft · '+west).rotation.z,object('Crown gate · F7').position.y,
  object('Water of the crown').material.uniforms.pressure.value];
 const expected=sequence();
 assert.ok(expected[0]>0&&expected[3]>0&&expected[3]<1);
 apply(opened);
 assert.equal(object('Spillway seal · '+board.goal).visible,false);
 assert.equal(object('Water of the crown').material.uniforms.pressure.value,1);
 for(const [i,id] of board.wheels.entries()){
  const e={kind:'surge',tiles:[...board.races[i],i?'K4':'C4']};
  apply(opened,e,.487);
  assert.equal(object('Mill race · '+id).material.uniforms.crest.value,1);
  assert.equal(object('Mill race · '+board.wheels[1-i]).material.uniforms.crest.value,0);
  assert.ok(object('Spillway · spray').geometry.drawRange.count>0);
 }
 apply(dry,use,.557);
 assert.deepEqual(sequence(),expected);
 apply(start);
 assert.ok(board.wheels.every(id=>!object('Mill race · '+id).visible));
});

test('Reduced motion preserves the gates and water levels without running emitters',()=>{
 const surge={kind:'surge',tiles:board.races[1]};
 apply(opened,surge,.49,true,2);
 const sample=()=>[object('Waterwheel · '+east).rotation.z,
  object('Water of the crown').material.uniforms.clock.value,
  object('The miller’s tithe · East').rotation.x,art.u.beacon.value];
 const first=sample();
 apply(opened,surge,.93,true,1800);
 assert.deepEqual(sample(),first);
 assert.equal(object('Spillway · spray').visible,false);
 assert.equal(object('Counterfoam · '+west).visible,false);
 assert.equal(object('Crown spray').visible,false);
 assert.equal(object('Water of the crown').visible,true);
 assert.equal(object('Mill race · '+west).visible,true);
});
