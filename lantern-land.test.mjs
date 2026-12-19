import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,Vector3,MeshBasicMaterial,Triangle,Box3} from './dist/shrine/vendor/three.module.min.js';
import {board,ids} from './dist/lantern/maps.mjs';
import {buildLand,vista} from './dist/lantern/land.mjs';
import {rules} from './dist/lantern/combat.mjs';

const opening={look:[0,1.8,0],yaw:-.367,pitch:.502,span:18};
const surfaces={
 quarry:['Carved mason · -1','Carved mason · 1','Quarry · the lifting shear'],
 rimeway:['Sluice of the glacier','The split glacier · -1','The split glacier · 1'],
 stormlift:['Stormlift · the long saddle','Turbine · -1','Turbine · 1'],
 firebird:['Lantern Gate · rollers','Crimson lantern walk · -1','Crimson lantern walk · 1','Bell of the ward','Last copper hook']
};
async function inspect(id){
 const b=board(id),u={};
 for(const name of ['horizon','flame','deepTint','shoalTint'])u[name]={value:new Vector3()};
 for(const name of ['climate','beacon','sea','night','grain'])u[name]={value:0};
 const art={solids:new Group(),hidden:new Group(),paint:new MeshBasicMaterial(),u};
 const land=await buildLand(art,b);
 function render(s={},clip=null,still=false,time=2.3,view=opening){
  u.sea.value=b.seaLevels[s.tide??0];
  land.update(time,s,view,still,clip);
  land.root.updateMatrixWorld(true);
 }
 const initial=()=>render();
 const get=n=>land.root.getObjectByName(n);
 initial();
 return {b,u,land,art,render,get,initial};
}

// Look for real geometry in the space occupied by a fighter. The wall
// above a step can be close to a boot, but must clear the centre of the tile.
function clearance(root,b){
 const check=new Triangle(),box=new Box3();
 const cells=b.cells.map(c=>[c.id,new Box3(new Vector3(c.x-.211,c.y+.25,c.z-.211),
  new Vector3(c.x+.211,c.y+2.12,c.z+.211))]);
 root.traverseVisible(o=>{
  if(!o.isMesh)return;
  const geom=o.geometry,p=geom.attributes.position;
  geom.computeBoundingBox();
  box.copy(geom.boundingBox).applyMatrix4(o.matrixWorld);
  const targets=cells.filter(([,body])=>body.intersectsBox(box));
  if(!targets.length)return;
  for(let i=0;i<p.count;i+=3){
   check.a.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);
   check.b.fromBufferAttribute(p,i+1).applyMatrix4(o.matrixWorld);
   check.c.fromBufferAttribute(p,i+2).applyMatrix4(o.matrixWorld);
   box.makeEmpty().expandByPoint(check.a).expandByPoint(check.b).expandByPoint(check.c);
   for(const [id,body] of targets)if(box.intersectsBox(body)&&body.intersectsTriangle(check))
    assert.fail(o.name+' intersects '+id);
  }
 });
}

function snapshot(root){
 const a=[];
 root.traverse(o=>a.push([o.name,o.visible,...o.matrixWorld.elements]));
 return a;
}
const event=(kind,to,progress=.5)=>({event:{kind,to},progress});
// Resolve a first interaction through the actual battle API. The frame
// embedded in the event already contains the post-interaction state.
function interaction(b){
 const line={
  quarry:'move:D9 ember:C6 move:G9 pin:C6 move:H9 frost:G7 move:I9 ember:G7 move:J8 use:J8',
  rimeway:'move:C5 use:C4',
  stormlift:'move:H8 use:G8',
  firebird:'move:H8 strike:H7'
 }[b.id];
 const battle=rules(b);
 let s=battle.start();
 for(const order of line.split(' ')){
  const out=battle.apply(s,...order.split(':'));
  assert.ok(out.ok,order+' · '+out.reason);
  const event=out.events.find(e=>e.order==='use'||e.kind==='shatter');
  if(event)return {event,progress:.5};
  s=out.state;
 }
 assert.fail('No interaction occurred at '+b.id);
}

for(const id of ids)test('Uncounted Ward · '+id+' geometry, control playback and cutaways',async()=>{
 const {b,u,art,land,render,get,initial}=await inspect(id);
 const {root}=land,start=snapshot(root),peak=vista(b);
 let count=0,triangles=0,highest=-Infinity;
 root.traverse(o=>{
  if(!o.geometry)return;
  count++;
  const p=o.geometry.attributes.position;
  triangles+=p.count/3;
  assert.ok(Number.isFinite(o.geometry.boundingSphere.radius),o.name);
  for(const a of Object.values(o.geometry.attributes))assert.ok(a.array.every(Number.isFinite),o.name);
  const v=new Vector3();
  for(let i=0;i<p.count;i++)highest=Math.max(highest,v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld).y);
 });
 assert.ok(count<=24&&triangles<68_000,id+' draws '+count+' triangles '+triangles);
 assert.ok(art.hidden.children.length<=2);
 assert.ok(Math.abs(peak[1]-highest)<.22,id+' crown height '+highest);
 clearance(root,b);
 for(const pitch of [.423,.455,.502,.69]){
  render({},null,false,2.3,{...opening,pitch});
  for(const n of surfaces[id])assert.ok(get(n).visible,n+' at pitch '+pitch);
 }
 render({},null,false,3,{...opening,yaw:Math.PI});
 assert.ok(!get(surfaces[id][0]).visible,id+' reverse');
 if(id==='rimeway')assert.ok(!get('Icefall · C4').visible,'do not leave a suspended stream');
 initial();
 assert.deepEqual(snapshot(root),start,'restore the whole landmark after orbit');
 const stillState={bells:b.controls,charged:b.conductors,frozen:b.bridges,tide:2};
 render(stillState,null,true,2);
 const frozen=snapshot(root);
 assert.ok(!art.hidden.getObjectByName('Wind · '+id).visible);
 render(stillState,event('beacon',b.controls[0]),true,70);
 assert.deepEqual(snapshot(root),frozen,'reduced motion ignores wall clock and intermediate footage');
 initial();
 const clip=interaction(b),state=clip.event.frame;
 if(id==='quarry'){
  const anchor=get('Fault · J8'),load=get('Quarry · crystal cradle'),y=load.position.y;
  render({},event('fracture','J8'));
  assert.ok(anchor.scale.y<1&&anchor.scale.y>.13);
  assert.equal(get('Fault · C5').scale.y,1);
  render({broken:['J8']});
  assert.ok(anchor.scale.y<.14);
  render({},event('beacon','C5'));
  assert.ok(load.position.y>y&&load.position.y<y+.36);
  render({bells:b.anchors});
  assert.ok(load.position.y>y+1&&get('Quarry · running lines').scale.y>0);
  render(state,clip);
  assert.ok(anchor.scale.y<1&&anchor.scale.y>.13);
  render(state);
  assert.ok(anchor.scale.y<.14);
  assert.deepEqual(get('Sunstone · open fault').position.toArray(),b.point('C5'));
 }else if(id==='rimeway'){
  const north=get('Rime span · C4'),south=get('Rime span · K7'),jet=get('Icefall · C4');
  assert.ok(!north.visible&&!south.visible);
  const door=get('Comb · C4'),y=door.position.y;
  render({},event('beacon','C4'));
  assert.ok(door.position.y<y&&north.visible&&!south.visible);
  render({bells:['C4','B2'],frozen:b.crossings[0],tide:2});
  assert.ok(!get('Frozen cutter · B2').visible&&get('Frozen cutter · L3').visible);
  assert.equal(north.position.y,b.cell('F4').y);
  assert.ok(jet.scale.x<.2&&get('Icefall · K7').scale.x===1);
  assert.ok(Math.abs(jet.position.y*(1-jet.scale.y)-u.sea.value)<1e-6);
  render({bells:['C4'],broken:b.crossings[0],frozen:b.crossings[1]});
  assert.ok(!north.visible&&south.visible);
  render(state,clip);
  assert.ok(north.visible&&south.visible&&north.position.y<b.cell('F4').y);
  render(state);
  assert.equal(north.position.y,b.cell('F4').y);
 }else if(id==='stormlift'){
  const cage=get('Hanging lift'),y=cage.position.y,chain=get('Hoist · chains');
  const previous=chain.scale.y;
  render({bells:b.relays,charged:['G5']});
  assert.ok(get('Current · G5').visible&&!get('Current · C3').visible);
  assert.ok(cage.position.y>y+.74&&chain.scale.y<previous&&chain.scale.y>0);
  assert.ok(Math.abs(cage.position.y+1.746+chain.scale.y-5.87)<1e-6);
  render(state,clip);
  assert.ok(cage.position.y>y&&cage.position.y<y+.266);
  assert.ok(b.conductors.every(q=>get('Current · '+q).visible));
 }else{
  const wheel=get('Lantern Gate · hollow bronze wheel'),p=wheel.geometry.attributes.position;
  for(let i=0;i<p.count;i++)assert.ok(Math.hypot(p.getX(i),p.getY(i))>2.78,'open wheel');
  const axle=new Vector3();wheel.getWorldPosition(axle);
  // Back-project the centre of the perched bird's head onto the wheel.
  for(const pitch of [.423,.502,.69]){
   const d=(-2.27-axle.z)/Math.cos(opening.yaw);
   const x=-d*Math.sin(opening.yaw),y=5.607-d*Math.tan(pitch);
   assert.ok(Math.hypot(x-axle.x,y-axle.y)<1.75,'clear halo');
  }
  const angle=wheel.rotation.z;
  render({},event('shatter','C5'));
  assert.ok(wheel.rotation.z<angle);
  render({bells:b.nests},null,false,1);
  const stopped=wheel.rotation.z;
  render({bells:b.nests},null,false,4);
  assert.equal(wheel.rotation.z,stopped);
  render(state,clip);
  const midway=wheel.rotation.z;
  render(state);
  assert.ok(wheel.rotation.z<midway&&midway<angle);
  const released=wheel.rotation.z,egg=state.units.find(u=>u.at===clip.event.to&&u.egg);
  render(state,{event:{kind:'rebirth',from:egg.at,to:b.spawn.boss},progress:.5});
  assert.equal(wheel.rotation.z,midway);
  Object.assign(egg,{egg:false,cracked:false,hp:4});
  render(state);
  assert.equal(wheel.rotation.z,released,'a hatched chick still releases its tooth');
 }
 initial();
 assert.deepEqual(snapshot(root),start,'undo restores machinery and water');
});
