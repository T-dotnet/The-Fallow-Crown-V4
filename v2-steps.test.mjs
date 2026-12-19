import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from './dist/shrine/vendor/three.module.min.js';
import {soldier} from './dist/shrine/figures.mjs';
import {recruit} from './dist/shrine/companions.mjs';
import {seaLevels,point,stairs} from './dist/v2/glassfen/board.mjs';
import {start,apply} from './dist/v2/glassfen/rules.mjs';
import {enemy} from './dist/v2/glassfen/foes.mjs';

const previous=globalThis.document;
globalThis.document={documentElement:{dataset:{encounter:'glassfen'}}};
const {pose,moveSeconds,impact,release}=await import('./dist/v2/effects-motion.mjs');
const {walkPose,walkTravel}=await import('./dist/v2/effects-steps.mjs');
const {makeEffects}=await import('./dist/v2/effects.mjs');
const {motion}=await import('./dist/v2/terrain-motion.mjs');
if(previous===undefined)delete globalThis.document;
else globalThis.document=previous;

const uniform=value=>({value});
const art={actors:new T.Group(),hidden:new T.Group(),paint:new T.MeshBasicMaterial(),
 u:{spell:uniform(new T.Vector3()),energy:uniform(new T.Vector3()),hit:uniform(0),
  sea:uniform(seaLevels[0]),wake:uniform(new T.Vector2())}};
const f=makeEffects(art),view={pitch:.43,yaw:-.31};
const models={};
function actor(id){
 if(models[id])return models[id];
 const role={ivo:'archer',sela:'mage'}[id];
 const a=id==='mara'?soldier(id,art):role?recruit(role,art):enemy(art,id);
 if(!a.tick)a.root.scale.setScalar(({mara:1,ivo:.985,sela:.975})[id]||.93);
 a.cape=null;a.tails=[];
 return models[id]=a;
}
function* sequence(commands){
 let s=start();
 for(const cmd of commands.split(' ')){
  const q=apply(s,...cmd.split(':'));
  assert.ok(q.ok,cmd+' '+q.reason);
  for(const e of q.events){yield {s,e};s=motion(s,e)}
  s=q.state;
 }
}
function sample({s,e},t,ids=[e.actor],reduce=false){
 for(const id of ids)actor(id);
 art.u.sea.value=seaLevels[s.tide];
 const state={...s,units:s.units.filter(u=>ids.includes(u.id))};
 return pose(models,state,e,t,2.15,reduce,art.u);
}
const distance=(a,b)=>Math.hypot(...a.map((p,i)=>p-b[i]));
const shield=()=>actor('mara').guard.localToWorld(new T.Vector3(0,0,.136)).toArray();

const world=node=>node.getWorldPosition(new T.Vector3());
function sole(leg){
 const shoe=leg.foot.children[0];
 shoe.updateWorldMatrix(true,false);
 const m=shoe.matrixWorld.elements,p=shoe.geometry.attributes.position.array;
 let y=Infinity;
 for(let i=0;i<p.length;i+=3)y=Math.min(y,m[1]*p[i]+m[5]*p[i+1]+m[9]*p[i+2]+m[13]);
 return y;
}
// A rolling sole rotates about the heel or the toe. The ankle itself
// translates through that roll, so check the edge bearing the weight.
function plantError(a,foot,m){
 const scale=a.root.scale.x;
 const ankle=world(foot);
 const pitch=Math.asin((ankle.y-foot.localToWorld(new T.Vector3(0,0,1)).y)/scale);
 const pivot=pitch>m.pitch?.149:-.068;
 const edge=foot.localToWorld(new T.Vector3(0,-.074,pivot));
 const reach=scale*(pivot*Math.cos(m.pitch)-.074*Math.sin(m.pitch));
 return Math.hypot(edge.x-m.x-Math.sin(m.yaw)*reach,edge.z-m.z-Math.cos(m.yaw)*reach);
}
function march(c){
 const {s,e}=c;
 const a=actor(e.actor),facing=s.units.find(u=>u.id===e.actor).face;
 const n=(e.path.length-1)*40;
 let count=0,xz=0,y=0,gap=99,pelvis=99;
 const times=new Set();
 for(let i=0;i<=n;i++){
  const t=i/n;
  sample(c,t);
  const local=leg=>a.root.worldToLocal(world(leg.foot));
  gap=Math.min(gap,local(a.legs[1]).x-local(a.legs[0]).x);
  pelvis=Math.min(pelvis,a.rig.position.y);
  const now=walkPose(s,e,t,seaLevels[s.tide],facing).footing?.now;
  for(const m of a.walk?.marks||[]){
   if(!m.on)continue;
   const leg=a.legs[m.sign<0?0:1];
   if(m.time!==undefined){
    if(now<m.time||now>m.until)continue;
    xz=Math.max(xz,plantError(a,leg.foot,m));
    if(!m.pitch)y=Math.max(y,Math.abs(sole(leg)-m.y));
   }else{
    if(a.walk.travel<m.on||a.walk.travel>m.off)continue;
    const p=world(leg.foot);
    xz=Math.max(xz,Math.hypot(p.x-m.x,p.z-m.z));
    y=Math.max(y,Math.abs(sole(leg)-m.y));
   }
   times.add(m.on);
   count++;
  }
 }
 return {steps:times.size,count,xz,y,gap,pelvis};
}

const guard=[...sequence('move:F6 guard end')];
const low=[...sequence('move:F6 guard move:C7 pin:D3 move:E6 frost:H6 end move:H6 bash:I6 select:sela move:G6 frost:H6 move:F6 strike:I6 end select:ivo ember:I6 select:sela strike:I6 select:mara move:K6 beacon:K6')];
const ridge=[...sequence('select:sela move:B3 frost:D3 move:D4 strike:D3 move:C7 strike:D3 end select:sela frost:E2 select:mara move:F3 channel:F3 end move:J4 guard ember:E6 select:sela move:C6 storm:F6 end move:K6 beacon:K6')];
const find=(clips,kind,actor)=>clips.find(({e})=>e.kind===kind&&(!actor||e.actor===actor));
function draw(c,t,reduce=false){
 const sampleAt=sample(c,t,[c.e.actor],reduce);
 f.update(c.s,models,view,{event:c.e,progress:t},reduce,sampleAt);
 return sampleAt;
}
function close(a,b,msg){assert.ok(distance(a,b)<1e-6,msg+' '+a+' vs '+b)}

test('Both Glassfen approaches use the same path clock for the feet, turn and visible facing',()=>{
 for(const c of [...low,...ridge].filter(({e})=>e.path)){
  const {s,e}=c,a=s.units.find(u=>u.id===e.actor);
  const at=t=>walkPose(s,e,t,seaLevels[s.tide],a.face);
  const n=e.path.length-1;
  assert.ok(moveSeconds(e)>.25*n);
  assert.equal(walkTravel(e,0),0);
  assert.equal(walkTravel(e,1),n);
  let u=0,prev=at(0);
  for(let i=1;i<=n*72;i++){
   const t=i/(n*72),p=at(t);
   // The runner holds the last few frames to settle both heels.
   assert.ok(p.travel>=u&&p.travel-u<.041,'a step skipped at '+e.path);
   assert.equal(p.travel,walkTravel(e,t),'wake diverged from runner');
   const yaw=p.yaw-prev.yaw;
   assert.ok(Math.abs(Math.atan2(Math.sin(yaw),Math.cos(yaw)))<.49,'turn snapped at '+e.path);
   u=p.travel;prev=p;
  }
  const face=motion(s,e).units.find(q=>q.id===e.actor).face;
  const facing=e.to==='K6'?Math.PI/2:face;
  assert.ok(Math.cos(facing-prev.yaw)>.999999);
  if(e.forced)continue;
  const ice={...s,ice:{[e.from]:2}};
  const last=walkPose(ice,e,1,1.9,a.face);
  assert.equal(last.footing.points[0][1],Math.max(point(e.from)[1],1.95));
  assert.equal(last.p[1],point(e.to)[1]);
 }
 const flat={actor:'mara',path:['B6','B5']};
 assert.ok(moveSeconds({...flat,path:['B5','B4']})>moveSeconds(flat));
 assert.ok(moveSeconds({...flat,forced:true})<moveSeconds(flat));
 const {e,s}=find(guard,'move','mara');
 for(const t of [.43,.57]){
  const stationary=walkPose(s,e,t,seaLevels[0],0,true);
  assert.equal(stationary.footing,undefined);
  assert.deepEqual(stationary.p,point(t<.5?e.from:e.to));
 }
});

test('Mara, Ivo and Sela run between contacts with footfalls and water wakes on the same clock',()=>{
 const path=['D6','E6','F6','G6','H6'];
 for(const id of ['mara','ivo','sela']){
  const s=start(),a=actor(id);
  const e={kind:'move',actor:id,path,from:path[0],to:path.at(-1),tiles:path.slice(1),hits:[]};
  const unit=s.units.find(u=>u.id===id);
  unit.at=e.from;unit.face=Math.PI/2;
  assert.ok(Math.abs(moveSeconds(e)-1.62)<1e-8);
  const {plan}=walkPose(s,e,.5,seaLevels[0],unit.face).footing;
  let flight=0;
  for(const [i,m] of plan.marks.entries()){
   assert.ok(Math.abs(walkTravel(e,m.time/plan.seconds)-m.on)<1e-8);
   if(!m.run)continue;
   const next=plan.marks[i+1];
   assert.ok(m.until<next.time);
   sample({s,e},(m.until+next.time)/2/plan.seconds);
   flight=Math.max(flight,Math.min(...a.legs.map(sole))-point(e.from)[1]);
  }
  assert.ok(flight>.002,id+' never left the ground');
  const ice=Object.fromEntries(path.map(tile=>[tile,1]));
  const frozen=walkPose({...s,ice},e,.5,seaLevels[2],unit.face);
  assert.equal(frozen.p[1],seaLevels[2]+.05);
  assert.equal(frozen.travel,walkTravel(e,.5));
  const contact=plan.marks[0].time/plan.seconds;
  const flooded={...s,tide:2};
  draw({s:flooded,e},contact-.01);
  assert.equal(f.ink.vertices+f.light.vertices,0);
  draw({s:flooded,e},contact+.01);
  assert.ok(f.ink.vertices+f.light.vertices>0);
  draw({s:{...flooded,ice},e},contact+.01);
  assert.equal(f.ink.vertices+f.light.vertices,0);
  assert.equal(walkPose(s,{...e,forced:true},.5,seaLevels[0],unit.face).footing,undefined);
 }
 for(const c of [find(ridge,'move','mire'),low.find(({e})=>e.kind==='move'&&e.to==='K6')]){
  assert.equal(walkPose(c.s,c.e,.5,seaLevels[0],0).footing.plan,undefined);
 }
});

test('World-space heels remain planted on straight, uphill, turning and downhill treads for the party and Warden',()=>{
 const steps=ridge.filter(({e})=>e.path&&!e.forced&&e.actor!=='thorn');
 for(const id of ['mara','ivo','mire','sela']){
  const c=find(steps,'move',id);
  for(const sample of id==='mara'?[c,steps.at(-1)]:[c]){
   const m=march(sample);
   assert.ok(m.steps>=2*(sample.e.path.length-1));
   assert.ok(m.xz<1e-6&&m.y<.002,id+' slipped a planted boot '+JSON.stringify(m));
   assert.ok(m.gap>.09&&m.pelvis>.43,id+' lost leg clearance');
  }
 }
});

test('An intercepted thrust touches the actual shield, even on a stair or before the end of the lane',()=>{
 const base=find(guard,'cleave');
 const cases=[['G6','F6'],['I6','H6'],...stairs,...stairs.map(([a,b])=>[b,a])];
 for(const [a,b] of cases){
  const c=structuredClone(base),{s,e}=c;
  s.units.find(u=>u.id==='mara').at=b;
  s.units.find(u=>u.id==='mire').at=a;
  e.from=a;e.hits[0].at=b;
  if(a!=='I6'){e.tiles=[b];e.to=b}
  const actors=['mire','mara'];
  const trace=sample(c,impact,actors);
  close(models.mire.contact('tip'),shield(),a+' → '+b);
  f.update(s,models,view,{event:e,progress:impact},false,trace);
  close(art.u.spell.value.toArray(),shield(),'the contact light');
  const again=sample(c,.21+.035*7,actors);
  assert.equal(again,trace);
  close(trace.points[7].edge,models.mire.contact('tip'),'the polearm edge');
 }
});

test('The Thornback stamps from its horn into the lane even after reaching its final square',()=>{
 const c=find(guard,'slam','thorn');
 assert.equal(c.e.from,c.e.to);
 assert.equal(draw(c,.307),undefined);
 close(art.u.spell.value.toArray(),models.thorn.contact('tip'),'the horn light');
 for(const t of [.46,.62,.54]){
  draw(c,t);
  assert.ok(f.ink.vertices>80&&f.light.vertices>300);
  for(const layer of [f.light,f.ink]){
   const pos=layer.mesh.geometry.attributes.position;
   assert.ok(layer.vertices<pos.count);
   assert.ok(pos.array.subarray(0,layer.vertices*3).every(Number.isFinite));
  }
 }
 draw(c,.46,true);
 assert.equal(f.light.vertices+f.ink.vertices,0);
 assert.equal(art.u.energy.value.length(),0);
});

test('The cast light starts at the real palm, shield boss or staff jewel after traversing the map',()=>{
 const rally=[...sequence('rally:B6')];
 const list=[find(low,'frost'),find(ridge,'storm'),find(rally,'rally'),find(ridge,'ring'),find(low,'ring')];
 for(const c of list){
  draw(c,.17);
  const a=models[c.e.actor];
  const anchor=c.e.kind==='rally'?shield():c.e.kind==='ring'?
   a.arms[1].hand.localToWorld(new T.Vector3(.014,.048,.077)).toArray():
   a.sword.localToWorld(new T.Vector3(0,a.sword.userData.tipY,0)).toArray();
  close(art.u.spell.value.toArray(),anchor,c.e.kind);
  assert.ok(art.u.energy.value.length()>.02);
  if(a.id==='mara'){
   close(world(a.guard.getObjectByName('Shield grip')).toArray(),world(a.arms[0].hand).toArray(),'shield grip');
   close(world(a.sword).toArray(),world(a.arms[1].hand).toArray(),'hilt');
  }
 }
});

test('Sentry and Ivo hand off the held arrow to flight at the exact nock and head',()=>{
 for(const c of [find(guard,'fire'),find(low,'pin'),find(low,'ember')]){
  const t=release(c.e);
  draw(c,t-.000001);
  const a=models[c.e.actor];
  assert.ok(a.nocked.visible);
  const head=a.nocked.localToWorld(new T.Vector3(0,0,.636)).toArray();
  const tail=world(a.nocked).toArray();
  close(art.u.spell.value.toArray(),head,'held light');
  const launch=draw(c,t);
  assert.ok(!a.nocked.visible);
  close(launch.tail,tail,'tail');
  close(launch.tip,head,'arrow head');
  close(art.u.spell.value.toArray(),head,'released light');
 }
});
