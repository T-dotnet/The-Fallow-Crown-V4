import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from './dist/shrine/vendor/three.module.min.js';
import {cell,cells,bridges,bells} from './dist/v2/board.mjs';
import {start,apply} from './dist/v2/rules.mjs';
import {build,level} from './dist/v2/terrain.mjs';
import {runningWater} from './dist/v2/terrain-water.mjs';
import {motion,settle,lowered} from './dist/v2/terrain-motion.mjs';
import {turned} from './dist/v2/effects-steps.mjs';

const art={
 solids:new T.Group(),actors:new T.Group(),hidden:new T.Group(),
 u:{sea:{value:0},clockTime:{value:0}},
 paint:new T.ShaderMaterial(),
 water:new T.Mesh(new T.PlaneGeometry(90,90),new T.ShaderMaterial())
};
const world=build(art);
const scene=new T.Scene();
scene.add(art.solids,art.actors,art.hidden);
const close=(a,b,tol=.00001)=>assert.ok(Math.abs(a-b)<tol,`${a} vs ${b}`);
const set=(state,clip,reduce=false,time=2.1)=>{
 world.tick(time,{},reduce,state,clip);scene.updateMatrixWorld(true);
};
const pose=group=>{
 const transforms=[];
 group.traverse(mesh=>{transforms.push(mesh.visible,...mesh.matrixWorld.elements)});
 return transforms;
};
set(start());

test('The Sunken Choir builds bounded mobile batches with finite vertex data',()=>{
 let faces=0,draws=0;
 scene.traverse(o=>{
  if(!o.geometry)return;
  draws++;
  const {attributes}=o.geometry;
  if(o.isMesh)faces+=attributes.position.count/3;
  for(const key in attributes){
   const v=attributes[key];
   assert.equal(v.count,v.isInstancedBufferAttribute?cells.length:attributes.position.count);
   assert.ok(v.array.every(Number.isFinite),o.name+' '+key);
  }
  o.geometry.computeBoundingSphere();
  assert.ok(Number.isFinite(o.geometry.boundingSphere.radius));
 });
 assert.ok(faces<190000);
 assert.ok(draws<86);
 assert.equal(world.mechanisms.length,bells.length+bridges.length);
 assert.ok(art.water.material.transparent&&art.water.material.depthWrite);
});

test('All 115 square centres coincide with the physical stone, wooden planks or sea',()=>{
 set(start());
 const samples=new Map();
 // Bin by triangle centroid bounds and evaluate only cell centres inside
 // the projected triangle. This avoids hundreds of whole-scene ray casts.
 const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3();
 const read=o=>{
  if(!o.geometry||!o.visible||!o.isMesh)return;
  const pos=o.geometry.attributes.position;
  for(let i=0;i<pos.count;i+=3){
   a.fromBufferAttribute(pos,i).applyMatrix4(o.matrixWorld);
   b.fromBufferAttribute(pos,i+1).applyMatrix4(o.matrixWorld);
   c.fromBufferAttribute(pos,i+2).applyMatrix4(o.matrixWorld);
   const left=Math.ceil(Math.min(a.x,b.x,c.x)),right=Math.floor(Math.max(a.x,b.x,c.x));
   const top=Math.ceil(Math.min(a.z,b.z,c.z)),bottom=Math.floor(Math.max(a.z,b.z,c.z));
   const det=(b.z-c.z)*(a.x-c.x)+(c.x-b.x)*(a.z-c.z);
   if(Math.abs(det)<.000001)continue;
   for(let x=left;x<=right;x++)for(let z=top;z<=bottom;z++){
    const u=((b.z-c.z)*(x-c.x)+(c.x-b.x)*(z-c.z))/det;
    const v=((c.z-a.z)*(x-c.x)+(a.x-c.x)*(z-c.z))/det;
    if(u<-.00001||v<-.00001||u+v>1.00001)continue;
    const y=u*a.y+v*b.y+(1-u-v)*c.y;
    const id=String.fromCharCode(x+71)+(z+6);
    samples.set(id,Math.max(samples.get(id)??.02,y));
   }
  }
 };
 read(world.court.getObjectByName('Terraces'));
 for(const bridge of world.mechanisms.slice(bells.length))bridge.root.traverse(read);
 assert.equal(cells.length,115);
 for(const tile of cells){
  const y=samples.get(tile.id)??art.u.sea.value;
  assert.ok(Math.abs(y-tile.y)<.012,`${tile.id} surface at ${y} should stand at ${tile.y}`);
 }
});

test('Real enemy bridge destruction and repair are reversible from an arbitrary timeline position',()=>{
 const s=start(),end=apply(s,'end');
 assert.ok(end.ok);assert.ok(end.state.broken.length);
 const broken=end.events.find(e=>e.kind==='break');
 const idx=bridges.indexOf(broken.to);
 const planks=world.mechanisms[bells.length+idx].root;
 set(s);
 const initial=pose(planks);
 set(s,{event:broken,progress:.4});
 const middle=pose(planks);
 assert.notDeepEqual(initial,middle);
 assert.ok(art.water.material.uniforms.bridgeSplash.value.z>0);
 set(end.state);
 assert.ok(planks.children.slice(1).every(m=>!m.visible));
 set(end.state,{event:broken,progress:.4});
 assert.deepEqual(pose(planks),middle);
 set(end.state,{event:{kind:'repair',to:broken.to},progress:1});
 assert.deepEqual(pose(planks),initial);
 assert.deepEqual(s,start());
});

test('A ring turns one capstan and leaves the other idle, including reduced motion',()=>{
 const state=start(),[a,b]=world.mechanisms;
 set(state,null,true);
 const rest=pose(a.root),other=pose(b.root);
 const event={kind:'ring',to:bells[0]};
 set(state,{event,progress:1},true);
 assert.notDeepEqual(pose(a.root),rest);
 assert.deepEqual(pose(b.root),other);
 const rung=pose(a.root);
 set({...state,bells:[bells[0]]},null,true,501.3);
 assert.deepEqual(pose(a.root),rung);
 set(state,null,true);assert.deepEqual(pose(a.root),rest);
});

test('Glassfen tide inundates the sun court without losing a frozen tile',()=>{
 const s=start(),event={kind:'tide',tide:2};
 const curve=Array.from({length:101},(_,i)=>level(s,{event,progress:i/100}));
 for(let i=1;i<curve.length;i++)assert.ok(curve[i]>=curve[i-1]-.00001);
 close(curve[0],.02);close(curve.at(-1),.19);
 assert.ok(curve[0]<cell('G9').y&&curve.at(-1)>cell('G9').y);
 close(level(s,{event,progress:.1},true),.19);
 set({...s,tide:2,ice:{G9:2,D6:1,K7:1}});
 assert.equal(world.ice.bucket.length,3);
 assert.equal(world.ice.bucket.filter(p=>p.visible).length,3);
 close(world.ice.bucket[0].position.y,.19+.023);
 close(world.ice.bucket[1].position.y,cell('D6').y+.023);
 assert.ok(world.birds.every(b=>!b.root.visible));
 set(s);assert.ok(world.ice.bucket.every(p=>!p.visible));
 assert.ok(world.birds.every(b=>b.root.visible));
});

test('Courtyard replay remains deterministic across flood, frost and ambient animation',()=>{
 const s=start(),before=JSON.stringify(s);
 set(s,null,true);
 const calm=pose(scene);
 set(s,null,true,74);
 assert.deepEqual(pose(scene),calm);
 set(s,null,false,2);const active=pose(scene);
 set({...s,bells:[...bells],broken:[...bridges],tide:2},null,false,36);
 set(s,null,false,2);
 assert.deepEqual(pose(scene),active);
 assert.equal(JSON.stringify(s),before);
});

test('A crest sweeps the court in both directions, with bell ripples local to each wheel',()=>{
 const s=start();
 const {floodFront,chime}=art.water.material.uniforms;
 const crest=(tide,progress,reduce=false)=>{
  set(s,{event:{kind:'tide',tide},progress},reduce);
  return floodFront.value;
 };
 assert.ok(crest(2,0)<cell('D7').z);
 assert.ok(crest(2,.35)<crest(2,.57));
 assert.ok(crest(2,1)>cell('G11').z);
 assert.ok(crest(0,0)>cell('G11').z);
 assert.ok(crest(0,.35)>crest(0,.57));
 assert.ok(crest(0,1)<cell('D7').z);
 close(art.u.sea.value,.02);
 assert.ok(crest(2,.2,true)>cell('G11').z);
 close(art.u.sea.value,.19);
 for(const to of bells){
  const clip={event:{kind:'ring',to},progress:.6};
  set(s,clip);
  close(chime.value.x,cell(to).x);close(chime.value.y,cell(to).z);
  assert.ok(chime.value.z>0&&chime.value.z<1);
  set(s,clip,true);
  close(chime.value.z,0);
 }
});

test('Dismissing a courtyard restores its host water without disposing shared assets',()=>{
 const water=new T.Mesh(new T.PlaneGeometry(12,8),new T.ShaderMaterial());
 water.renderOrder=27;
 const {geometry,material}=water;
 const hidden=new T.Group();
 let disposed=0;
 geometry.addEventListener('dispose',()=>disposed++);
 material.addEventListener('dispose',()=>disposed++);
 art.paint.addEventListener('dispose',()=>disposed++);
 const layer=runningWater({...art,water,hidden});
 assert.notEqual(water.material,material);assert.notEqual(water.geometry,geometry);
 assert.ok(hidden.getObjectByName('Rowan in the outer channel'));
 layer.dispose();layer.dispose();
 assert.equal(water.renderOrder,27);assert.equal(hidden.children.length,0);
 assert.equal(water.material,material);assert.equal(water.geometry,geometry);
 assert.equal(disposed,0);
});

function order(s,command){
 const result=apply(s,...command.split(' '));
 assert.ok(result.ok,command+' '+(result.reason??''));
 return result;
}
const follow=route=>route.split(',').reduce((s,cmd)=>order(s,cmd.trim()).state,start());
const pools=()=>{
 const {steam,embers}=world.hazards;
 return {
  steam:steam.visible?steam.geometry.instanceCount:0,
  fire:embers.visible?embers.geometry.instanceCount:0,
  ice:world.ice.bucket.filter(mesh=>mesh.visible).length
 };
};

test('Frost on a cantor survives the interrupt and keeps the original playback state intact',()=>{
 const s=follow('move F7, guard, move J7, pin J3, move D6');
 const original=structuredClone(s);
 const {state,events}=order(s,'frost D3');
 assert.deepEqual(events.map(e=>e.kind),['frost','interrupt']);
 set(s,{event:events[0],progress:.93});
 const frozen=pools();
 assert.equal(frozen.ice,Object.keys(state.ice).length);
 assert.ok(frozen.ice>0);
 const frame=motion(s,events[0]);
 set(frame,{event:events[1],progress:.55});
 assert.deepEqual(pools(),frozen);
 assert.deepEqual(frame.ice,state.ice);
 assert.deepEqual(s,original);
});

test('A wheel’s spill or prism does not turn the hero who set it off',()=>{
 const s=start(),mara=s.units.find(u=>u.id==='mara'),to=cells.find(c=>c.id!==mara.at).id;
 for(const order of ['spill','prism']){
  const next=motion(s,{kind:'ring',order,actor:'mara',from:mara.at,to,hits:[],signal:{}});
  assert.equal(next.units.find(u=>u.id==='mara').face,mara.face);
 }
});

test('A fire arrow melts protected planks into steam before the next volley',()=>{
 const s=follow('select sela, frost D6');
 const {events,state}=order(s,'end');
 let frame=s;
 for(const e of events){
  if(e.kind==='fire'){
   assert.equal(e.to,'D6');
   set(frame,{event:e,progress:.974});
   assert.deepEqual(pools(),{ice:0,steam:5,fire:0});
  }
  if(e.kind==='volley'){
   set(frame,{event:e,progress:.35});
   assert.deepEqual(pools(),{ice:0,steam:5,fire:0});
   assert.ok(!frame.broken.includes('D6'));
  }
  frame=motion(frame,e);
 }
 assert.deepEqual(frame.steam,state.steam);
 assert.equal(state.steam.D6,1);
});

test('Playback matches the outcome for dry, flooded and frozen terrain under Ember',()=>{
 for(const route of [
  'select ivo,ember H7,end',
  'select ivo,ember H9,end,end',
  'select sela,frost H9,select ivo,ember H9,end',
  'select sela,frost H9,select ivo,ember H9,end,select ivo,ember H9',
  'select ivo,ember H9,select sela,frost H9,end',
  'end,move F7,guard,move J7,guard,move D7,repair D6,end'
 ]){
  let s=start();
  for(const cmd of route.split(',')){
   const {events,state}=order(s,cmd);
   const from=structuredClone(s);
   const frame=events.reduce((q,e)=>{
    set(q,{event:e,progress:.61});
    const next=motion(q,e);
    set(next,null);
    assert.deepEqual(pools(),{
     steam:Object.keys(next.steam).length,
     fire:Object.keys(next.fire).length,
     ice:Object.keys(next.ice).length
    });
    return next;
   },s);
   for(const key of ['fire','steam','ice','broken','tide']){
    assert.deepEqual(frame[key],state[key],route+' '+cmd+' '+key);
   }
   assert.deepEqual(s,from);
   s=state;
  }
 }
});

test('Herons clear the shallows before the plume forms and return as steam expires',()=>{
 const s=follow('select ivo, move I9');
 const {events,state}=order(s,'ember L7');
 assert.equal(state.steam.L7,2);
 set(s,{event:events[0],progress:.31});
 assert.ok(world.birds.every(b=>b.root.position.y>.1));
 set(state);assert.ok(world.birds.every(b=>!b.root.visible));
 set({...state,steam:{L7:1}},{event:{kind:'tide',tide:1},progress:.96});
 assert.ok(world.birds.every(b=>b.root.visible));
});

test('A figure the rules turn after the last clip comes round during it',()=>{
 let s=start(),turns=0;
 for(let i=0;i<24&&!s.result;i++){
  const q=apply(s,'end');
  assert.ok(q.ok,q.reason);
  const events=settle(s,q.events,q.state),played=events.reduce(motion,s),last=events.at(-1);
  for(const u of q.state.units)if(u.hp){
   const face=last?.turn?.[u.id]??played.units.find(v=>v.id===u.id).face;
   close(Math.cos(face-u.face),1,.001);
  }
  turns+=Object.keys(last?.turn||{}).length;
  s=q.state;
 }
 assert.ok(turns);
 const e={turn:{extra:2}},yaw=t=>turned(.5,e,'extra','A1',t,false);
 close(yaw(0),.5);close(yaw(.6),.5);close(yaw(1),2);
 assert.ok(yaw(.8)>.5&&yaw(.8)<2);
 close(turned(.5,e,'mire','A1',1,false),.5);
});

test('A figure the new round releases is roused by the last clip',()=>{
 const s=start();
 s.intents=s.intents.map(i=>i.actor==='east'?{...i,interrupted:true}:i);
 const rested={...s,intents:s.intents.map(i=>({...i,interrupted:false}))},events=[{kind:'tide',hits:[],tiles:[],tide:1}];
 assert.deepEqual(settle(s,events,rested).at(-1).rouse,['east']);
 assert.equal(settle(s,events,s),events);
 assert.deepEqual(settle(rested,events,s).at(-1).slump,['east']);
});

test('A battle decided after the tide rests with the guards the tide took down',()=>{
 const s={result:'win',units:[{id:'mara',guard:true}]};
 assert.equal(lowered(s,[{kind:'guard'},{kind:'tide'},{kind:'win'}]).units[0].guard,false);
 assert.equal(s.units[0].guard,true);
 assert.equal(lowered(s,[{kind:'win'}]),s);
 const going={...s,result:''};
 assert.equal(lowered(going,[{kind:'tide'}]),going);
});
