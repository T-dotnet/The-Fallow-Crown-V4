import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,Vector3,Box3} from './dist/shrine/vendor/three.module.min.js';
import {GLAZE} from './dist/shrine/forge.mjs';
import {markFacings} from './dist/shrine/icon-work.mjs';
import {packPaintedMeshes} from './dist/shrine/mesh-storage.mjs';
import {buildLand as buildRimeway} from './dist/lantern/land.mjs';
import {makeLord,makeHart} from './dist/v3/heroic/iney.mjs';
import {buildLand} from './dist/v3/heroic/iney-land.mjs';
import {approachView} from './dist/lantern/approach.mjs';
import {survey} from './dist/lantern/survey.mjs';
import {rules} from './dist/lantern/combat.mjs';
import {filmArt} from './tools/qa/lantern-openings.mjs';

const b=survey('rimeway',true),combat=rules(b),s=combat.start();
const view={look:[0,4.31,0],pitch:.455,yaw:-.367,span:23.1};
const near=(p,q,epsilon=.00001)=>assert.ok(new Vector3(...p).distanceTo(new Vector3(...q))<epsilon,p+' vs '+q);
const frozen=state=>JSON.stringify(state);
function geometry(root){
 let batches=0,triangles=0;
 root.traverse(o=>{
  if(!o.isMesh)return;
  const {position,normal,pigment}=o.geometry.attributes;
  for(const a of [normal,pigment,position]){
   assert.equal(position.count,a.count);
   assert.ok(a.array.every(Number.isFinite),o.name);
  }
  for(let i=0;i<normal.count;i+=3){
   const n=Math.hypot(normal.getX(i),normal.getY(i),normal.getZ(i));
   if(!(n>.96&&n<1.04))assert.fail(o.name+' · collapsed facet '+(i/3));
  }
  triangles+=position.count/3;batches++;
 });
 return {triangles,batches};
}
function snapshot(root){
 const sample=[];
 root.traverse(o=>sample.push([o.name,o.visible,...o.matrixWorld.elements]));
 return sample;
}
function strokes(art){
 return art.hidden.getObjectByName('Iney · hush of snow').children.map(({geometry:g})=>{
  const n=g.drawRange.count;
  assert.ok(n<g.attributes.position.count,'a stream filled up');
  for(const a of Object.values(g.attributes))assert.ok(a.array.subarray(0,n*a.itemSize).every(Number.isFinite));
  return n;
 });
}

test('Iney keeps his poses, pick points and rig when mounted as a miniature or a full figure',()=>{
 const art=filmArt(),mount=new Group(),hart=makeHart(mount,art.paint);
 const {root}=hart,counts=geometry(root),box=new Box3().setFromObject(root,true);
 assert.ok(counts.triangles<110000&&counts.batches<50);
 assert.ok(box.max.y>8&&box.max.y<9&&box.max.x-box.min.x>8);
 assert.ok(Math.abs(box.min.y)<.045);
 const pose={step:.34,turn:-.5,cry:.3,glow:.4};
 hart.pose(2.42,pose);
 const face=hart.anchor('boss'),right=hart.tip('right'),star=hart.stars('left')[2];
 const rested=snapshot(root);
 hart.pose(2.42,{fall:1,left:1,right:1});
 assert.notDeepEqual(snapshot(root),rested);
 hart.pose(2.42,pose);
 assert.deepEqual(snapshot(root),rested);
 mount.rotation.y=-.83;mount.position.set(-2.11,4.31,2.1);
 root.rotation.y=.725;root.position.set(1.11,2.43,-3.18);root.scale.setScalar(.129);
 hart.pose(2.42,pose);
 const transform=p=>new Vector3(...p).applyMatrix4(root.matrixWorld).toArray();
 near(hart.anchor('boss'),transform(face));near(hart.tip('right'),transform(right));
 near(hart.stars('left')[2],transform(star));
 assert.equal(root.scale.x,.129);assert.equal(root.rotation.y,.725);
 hart.dispose();hart.dispose();assert.equal(mount.children.length,0);
});

test('The entrance raises Iney from his bow and keeps all three targets in the shot',()=>{
 const art=filmArt(),lord=makeLord(art,b);
 const face=[],p=new Vector3();
 const horns=['left','right'].map(id=>lord.root.getObjectByName('Iney · '+id+' cathedral of ice'));
 for(const aspect of [.52,1,1.14,1.64,2.2]){
  for(const t of [0,.16,.29,.4,.47,.54,.73]){
   const home={...view,span:Math.max(14.9,aspect*18.91)};
   const camera=approachView(b,s,home,aspect,t);
   lord.update(s,null,1,t*3.2,false,camera);
   const {look,yaw,pitch,span}=camera;
   for(const id of ['left','boss','right']){
    const [x,y,z]=lord.anchor(id).map((v,i)=>v-look[i]);
    const px=x*Math.cos(yaw)-z*Math.sin(yaw);
    const py=y*Math.cos(pitch)-(x*Math.sin(yaw)+z*Math.cos(yaw))*Math.sin(pitch);
    assert.ok(Math.abs(px)<span*.5&&Math.abs(py)*aspect<span*.5,id+' at '+aspect+' · '+t);
   }
   // A visible face alone is insufficient. Check the actual outer
   // silhouette at the peak of the rear and during the pullback.
   const c=Math.cos(yaw),d=Math.sin(yaw),h=Math.cos(pitch),v=Math.sin(pitch);
   let extent=0;
   for(const horn of horns){
    const points=horn.geometry.attributes.position;
    for(let i=0;i<points.count;i++){
     p.fromBufferAttribute(points,i).applyMatrix4(horn.matrixWorld);
     const x=p.x-look[0],y=p.y-look[1],z=p.z-look[2];
     extent=Math.max(extent,Math.abs(c*x-d*z),aspect*Math.abs(h*y-v*(x*d+z*c)));
    }
   }
   assert.ok(2*extent/span<1,'antler clipped at '+aspect+' · '+t);
   if(aspect===.52)face.push(lord.anchor('boss')[1]);
  }
 }
 assert.ok(face[3]-face[0]>1.21);
 lord.dispose();
});

test('Both Rime lances, Whiteout and ice loss paint the survey tiles and scrub backwards',()=>{
 const art=filmArt(),lord=makeLord(art,b),at=[];
 let state=s;
 for(let turn=0;turn<3;turn++){
  const out=combat.apply(state,'guard');
  assert.equal(out.ok,true);
  for(const e of out.events){
   const before=frozen(state);
   if(['sweep','decree','thaw'].includes(e.kind)){
    at.push(e.actor);
    const update=t=>lord.update(state,e,t,2.39+t*2,false,view);
    update(.485);
    const pose=snapshot(lord.root),results=strokes(art);
    assert.ok(results.every(n=>n>80),e.kind);
    update(.225);assert.notDeepEqual(snapshot(lord.root),pose);
    update(.877);update(.485);
    assert.deepEqual(snapshot(lord.root),pose);
    assert.deepEqual(strokes(art),results);
    if(e.kind==='decree'){
     update(.59);
     const ink=art.hidden.getObjectByName('Iney · hush of snow').children[0].geometry;
     const points=ink.attributes.position;
     for(const id of e.tiles){
      const {x,z}=b.cell(id);
      let found=false;
      for(let j=0;j<ink.drawRange.count;j++){
       if(Math.hypot(points.getX(j)-x,points.getZ(j)-z)<.225){found=true;break}
      }
      assert.ok(found,'ice missing at '+id);
     }
    }
   }
   assert.equal(frozen(state),before);
   state=e.frame;
  }
  state=out.state;
 }
 assert.deepEqual(at,['left','right','boss','field']);
 lord.dispose();
});

test('The two antlers fail separately. His final bow persists and the effects are released',()=>{
 const art=filmArt(),lord=makeLord(art,b);
 const west=lord.root.getObjectByName('Iney · left crown'),east=lord.root.getObjectByName('Iney · right crown');
 for(const [id,lost,kept] of [['left',west,east],['right',east,west]]){
  const kill={kind:'strike',actor:'mara',from:'G4',to:b.spawn[id],hits:[{id,damage:19,hp:0,dead:true}]};
  const paint=t=>lord.update(s,kill,t,.972+t,false,view);
  paint(.12);assert.ok(lost.visible&&kept.visible);
  paint(.726);assert.ok(lost.scale.x<.9&&kept.scale.x===1);
  assert.ok(strokes(art)[0]>50);
  paint(.931);assert.ok(!lost.visible&&kept.visible);
  paint(.12);assert.ok(lost.visible&&kept.visible);
 }
 const fallen={...s,units:s.units.map(u=>u.side==='hero'?u:{...u,hp:0}),phase:2,result:'win'};
 const event={kind:'win',actor:'boss',to:b.spawn.boss};
 lord.update(fallen,event,.143,1,false,view);
 const face=lord.anchor('boss');
 lord.update(fallen,event,.61,2,false,view);
 assert.ok(strokes(art)[0]>60);
 lord.update(fallen,event,1,3,false,view);
 const dead=lord.anchor('boss');
 assert.ok(dead[1]<face[1]-1.95);
 lord.update(fallen,null,1,4,false,view);
 near(lord.anchor('boss'),dead);
 assert.deepEqual(strokes(art),[0,0]);
 lord.dispose();lord.dispose();
 assert.equal(art.hidden.children.length,0);
 assert.equal(art.solids.children.length,0);
});

test('Reduced motion settles once, without a moving stepped pose or an attack flash',()=>{
 const art=filmArt(),lord=makeLord(art,b);
 const attack=combat.apply(s,'guard').events.find(e=>e.kind==='sweep');
 lord.update(s,attack,.131,3.8,true,view);
 const rig=snapshot(lord.root),counts=strokes(art);
 lord.update(s,attack,.621,30.52,true,view);
 assert.deepEqual(snapshot(lord.root),rig);
 assert.deepEqual(strokes(art),counts);
 assert.equal(counts[0],0);
 lord.dispose();
});

for(const heroic of [false,true])test((heroic?'Iney':'Rimeway')+' · each ice tile keeps one unbroken panel through mesh packing',async()=>{
 const art=filmArt(),map=survey('rimeway',heroic);
 const land=await (heroic?buildLand:buildRimeway)(art,map);
 const check=()=>{
  let tiles=0;
  for(const [index,id] of map.sluices.entries()){
   const span=land.root.getObjectByName((heroic?'Crystal crossing · ':'Rime span · ')+id);
   const {position:p,normal,surface,uv}=span.geometry.attributes;
   for(const key of map.crossings[index]){
    const {x,z}=map.cell(key);
    let vertices=0;
    for(let i=0;i<p.count;i++){
     const dx=p.getX(i)-x,dz=p.getZ(i)-z;
     if(p.getY(i)!==0||normal.getY(i)<.999||Math.max(Math.abs(dx),Math.abs(dz))>.5)continue;
     assert.equal(surface.getX(i),GLAZE,key);
     // Decode the negative panel coordinates as courtFinish does. All
     // eight sectors must share a single centre, scale and orientation.
     for(const [q,offset] of [[-uv.getX(i),dx],[-uv.getY(i),dz]]){
      assert.equal(Math.floor(q),64,key);
      assert.ok(Math.abs((q-64.5)/.875-offset)<1e-5,key+' · discontinuous glaze');
     }
     vertices++;
    }
    assert.equal(vertices,24,key);
    tiles++;
   }
  }
  assert.equal(tiles,8);
 };
 check();
 markFacings(land.root,art.paint);
 packPaintedMeshes(land.root,art.paint,true);
 check();
});

test('Both ice mills overlook the landing. The two gates, springs and tide are reversible',async()=>{
 const art=filmArt(),land=await buildLand(art,b);
 const get=name=>land.root.getObjectByName(name);
 const update=(state,clip)=>land.update(2.315,state,view,false,clip);
 const visible=(id,wet)=>assert.equal(get('Crystal crossing · '+id).visible,wet,id);
 const mounts=geometry(land.root);
 assert.ok(mounts.triangles<62000&&mounts.batches<40);
 update(s);
 const sky=art.hidden.getObjectByName('Beyond the spillway');
 assert.match(sky.material.fragmentShader,/float drape/);
 for(const id of b.sluices)assert.ok(get('Ice mill · '+id).visible);
 for(const id of b.workers)assert.ok(get('Cliff bell · '+id).visible);
 const [left,right]=b.sluices;
 for(const id of [left,right])visible(id,s.bells.includes(id)||s.frozen.includes(b.crossings[b.sluices.indexOf(id)][0]));
 const locked={...s,bells:[left,right,...b.workers],frozen:b.crossings.flat(),broken:[]};
 const gate=get('Tines of the gate · '+left),shut=gate.position.y;
 const open={event:{kind:'use',to:left,frame:locked},progress:.54};
 update(s,open);
 const mid=gate.position.y;
 update(locked);
 assert.ok(gate.position.y<mid&&mid<shut);
 visible(left,true);visible(right,true);
 for(const id of b.workers)assert.ok(get('Warm water · '+id).visible);
 update(s);
 for(const id of b.workers)assert.ok(!get('Warm water · '+id).visible);
 assert.equal(gate.position.y,shut);
 land.root.updateMatrixWorld(true);
 const before=snapshot(land.root);
 update(locked);
 land.root.updateMatrixWorld(true);
 update(s);
 land.root.updateMatrixWorld(true);
 assert.deepEqual(snapshot(land.root),before);
});
