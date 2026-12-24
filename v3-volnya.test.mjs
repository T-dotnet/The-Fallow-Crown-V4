import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import {Box3,Group,Vector3,MeshBasicMaterial} from './dist/shrine/vendor/three.module.min.js';
import {GLOW,ENAMEL,HORN,METAL,SCALE} from './dist/shrine/forge.mjs';
import {survey} from './dist/lantern/survey.mjs';
import {rules} from './dist/lantern/combat.mjs';
import {makeLord,makeVolnya} from './dist/v3/heroic/volnya.mjs';
import {buildLand} from './dist/v3/heroic/volnya-land.mjs';

const board=survey('stormlift',true),combat=rules(board),state=combat.start();
const view={yaw:-.367,pitch:.455,look:[0,2.52,0],span:16};
const workshop=()=>({
 solids:new Group(),hidden:new Group(),paint:new MeshBasicMaterial(),
 u:Object.fromEntries(['grain','horizon','sea','climate','deepTint','shoalTint','flame','beacon'].map(k=>[k,{value:new Vector3()}]))
});
const art=workshop(),lord=makeLord(art,board);
const group=name=>lord.root.getObjectByName(name);
const body=group('Volnya · interlocking lamellae').geometry.attributes;
const air=art.hidden.getObjectByName('Volnya · Forks and corona');
const sample=(s=state,e=null,t=1,time=2.315,still=false)=>lord.update(s,e,t,time,still,view);
const get=(s,id)=>s.units.find(u=>u.id===id);
const near=(a,b,tol=1e-5)=>assert.ok(a.every((v,i)=>Math.abs(v-b[i])<tol),a+' ≠ '+b);
const read=m=>m.geometry.attributes.position.array.slice(0,m.geometry.drawRange.count*3);
const keyed=e=>e.events.filter(x=>['sweep','decree'].includes(x.kind));
function snapshot(){
 lord.root.updateMatrixWorld(true);
 const frames=[];
 lord.root.traverse(n=>frames.push([n.visible,...n.matrixWorld.elements]));
 return [frames,body.position.array.slice(),body.normal.array.slice(),read(air)];
}
after(()=>{lord.dispose();art.paint.dispose()});

test('Volnya has a charged, three-part silhouette with distinct instruments and a bounded mesh budget',()=>{
 sample();
 const box=new Box3().setFromObject(lord.root,true),size=box.getSize(new Vector3());
 assert.ok(size.x>11&&size.x<14&&size.y>4.5&&size.z>3.1);
 let meshes=0,faces=0;
 const surfaces=new Set();
 lord.root.traverse(n=>{
  if(!n.isMesh)return;
  meshes++;faces+=n.geometry.attributes.position.count/3;
  for(const a of Object.values(n.geometry.attributes))assert.ok(a.array.every(Number.isFinite),n.name);
  for(const type of n.geometry.attributes.surface.array)surfaces.add(type);
 });
 assert.ok(meshes<=38&&faces<85000,JSON.stringify({meshes,faces}));
 for(const m of [SCALE,ENAMEL,METAL,HORN,GLOW])assert.ok(surfaces.has(m));
 for(const id of ['left','right','boss']){
  const p=board.point(board.spawn[id]),q=lord.anchor(id);
  assert.ok(Math.hypot(p[0]-q[0],p[2]-q[2])<.47,id);
  assert.ok(q[1]-p[1]>(id==='boss'?2:.89),id);
 }
 assert.ok(lord.anchor('mouth')[2]>lord.anchor('boss')[2]+.64);
 assert.ok(lord.anchor('crown')[1]>lord.anchor('boss')[1]+.86);
});

test('An entrance, enemy action or film can seek backwards without losing a scale, blink or fork of lightning',()=>{
 sample();
 const start=snapshot(),enter={kind:'entrance'};
 sample(state,enter,0);
 const folded=Math.abs(lord.anchor('west')[0]-lord.anchor('east')[0]);
 sample(state,enter,.225);
 assert.ok(Math.abs(lord.anchor('west')[0]-lord.anchor('east')[0])>folded+1.79);
 assert.ok(group('Fanged jaw').rotation.x>.431);
 sample(state,enter,1);assert.deepEqual(snapshot(),start);
 const warning=state.intents.find(x=>x.actor==='boss');
 sample(state,warning,.461,1.98);const impact=snapshot();
 assert.notDeepEqual(impact[1],start[1]);
 assert.ok(impact.at(-1).length>start.at(-1).length*2);
 sample(state,{kind:'win'},.874);
 sample(state,warning,.461,1.98);assert.deepEqual(snapshot(),impact);
 sample();assert.deepEqual(snapshot(),start);
 sample(state,null,0,3.737);
 assert.equal(group('Amber iris').visible,false);
 sample();assert.equal(group('Amber iris').visible,true);
});

test('A half-hour encounter does not accelerate the wings during a phase change',()=>{
 for(const [phase,heroic] of [[0,'expose'],[1,'enrage']]){
  const s={...state,phase},e={kind:'breach',heroic};
  for(const t of [.261,.314,.349,.389,.419]){
   const wing=u=>{
    sample(s,e,u,1800+3.38*u);
    return new Vector3(...lord.anchor('east'));
   };
   assert.ok(wing(t).distanceTo(wing(t+.004))<.219,heroic+' at '+t);
  }
 }
});

test('All three live attacks illuminate the exact squares called by combat and respect reduced motion',()=>{
 let s=state;
 const attacks=[];
 for(let i=0;i<3;i++){
  const out=combat.apply(s,'guard');
  assert.ok(out.ok);
  for(const e of keyed(out))attacks.push(e);
  s=out.state;
 }
 assert.deepEqual(attacks.map(e=>e.heroic).sort(),['coil','coil','tempest']);
 for(const e of attacks){
  const before=structuredClone(e);
  sample(state,e,.485);
  const light=read(air);
  assert.ok(light.every(Number.isFinite));
  for(const id of e.tiles){
   const [x,y,z]=board.point(id);
   let count=0;
   for(let j=0;j<light.length;j+=3){
    if(Math.abs(light[j+1]-y-.112)>.001)continue;
    const d=Math.hypot(light[j]-x,light[j+2]-z);
    if(d>.34&&d<.414)count++;
   }
   assert.ok(count>=36,e.name+' misses '+id);
  }
  sample(state,e,.485,18,true);const quiet=snapshot();
  sample(state,e,.485,22,true);assert.deepEqual(snapshot(),quiet);
  assert.ok(quiet.at(-1).length<light.length);
  assert.deepEqual(e,before);
 }
});

test('Grounding weakens one thunderstone, breaking withdraws it, and the exposed wyrm descends',()=>{
 const s=structuredClone(state),left=group('West coil'),right=group('East coil');
 sample();const charged=left.children[0].scale.x,perch=lord.anchor('boss');
 s.bells.push(board.relays[1]);
 sample(s);
 assert.ok(left.visible&&left.children[0].scale.x<charged*.65);
 assert.equal(right.children[0].scale.x,charged);
 const strike={kind:'strike',hits:[{id:'left',damage:15,dead:true,hp:0}]};
 sample(s,strike,.19);assert.ok(left.visible);
 sample(s,strike,.982);assert.ok(!left.visible&&right.visible);
 get(s,'left').hp=0;
 sample(s);assert.ok(!left.visible&&right.visible);
 sample(s,{kind:'breach',heroic:'expose'},1);
 assert.ok(lord.anchor('boss')[1]<perch[1]-.49);
 s.phase=1;
 const landed=lord.anchor('boss');
 sample(s);near(lord.anchor('boss'),landed);
 get(s,'right').hp=0;
 sample(s);assert.ok(!right.visible);
 sample(s,{kind:'win'},1);
 assert.ok(!lord.root.children[0].visible);
 assert.equal(air.visible,false);
 sample();assert.ok(left.visible&&right.visible&&lord.root.children[0].visible);
});

test('The wings, jaw and coils leave the three melee steps and both side towers open for fighters',()=>{
 const s=structuredClone(state),point=new Vector3();
 for(const side of [['C4','F4','K4'],['C3','G4','K3'],['C4','H4','K4']]){
  const stands=side.map((id,i)=>{
   s.units.filter(u=>u.side==='hero')[i].at=id;
   return board.point(id);
  });
  for(const phase of [0,1]){
   s.phase=phase;
   sample(s);
   lord.root.updateMatrixWorld(true);
   lord.root.traverseVisible(n=>{
    if(!n.isMesh)return;
    const p=n.geometry.attributes.position;
    for(let i=0;i<p.count;i+=3){
     point.fromBufferAttribute(p,i).applyMatrix4(n.matrixWorld);
     if(point.y>4.19)continue;
     for(const [x,y,z] of stands){
      if(point.y>=y&&point.y<y+1.394&&(point.x-x)**2+(point.z-z)**2<.297**2)
       assert.fail(n.name+' crosses the fighter at '+[x,y,z]);
     }
    }
   });
  }
 }
});

test('A summoner can position, turn, scale, reuse, and dispose the same articulated model independently',()=>{
 const a=workshop(),parent=new Group(),v=makeVolnya(a,{parent});
 const p=v.anchor('mouth'),root=v.root;
 assert.equal(root.parent,parent);
 parent.rotation.y=.537;parent.position.set(1,2,-3);
 root.rotation.y=-.879;root.position.set(3,1,.6);root.scale.setScalar(.187);
 v.pose({});
 near(v.anchor('mouth'),root.localToWorld(new Vector3(...p)).toArray());
 const q=v.anchor('mouth');
 v.pose({time:3,charge:.959,cry:.912,lunge:.824,fall:.621,yaw:.351});
 v.pose();near(v.anchor('mouth'),q);
 let owned=0,freed=0;
 root.traverse(n=>{
  if(n.geometry){owned++;n.geometry.addEventListener('dispose',()=>freed++)}
 });
 a.paint.addEventListener('dispose',()=>assert.fail('The shared painter belongs to the stage'));
 v.dispose();v.dispose();
 assert.equal(owned,freed);assert.equal(root.parent,null);
 assert.equal(a.hidden.children.length,0);
});

test('The Stormlift wheel, relay, grounding hoist and their motionless poses read the same saved state',async()=>{
 const a=workshop(),land=await buildLand(a,board),s=structuredClone(state);
 const cage=land.root.getObjectByName('The descending barque');
 const wheel=land.root.getObjectByName('The wheel of winds');
 const seal=land.root.getObjectByName('Grounded · '+board.hoist);
 land.update(1,s,view);const raised=cage.position.y,angle=wheel.rotation.z;
 assert.ok(!seal.visible);
 s.bells.push(board.hoist);
 land.update(1,s,view);assert.ok(seal.visible);
 assert.ok(raised-cage.position.y>1.61&&Math.abs(wheel.rotation.z-angle)>1);
 land.update(0,s,view,true);const pose=[cage.position.y,wheel.rotation.z];
 land.update(7,s,view,true);assert.deepEqual([cage.position.y,wheel.rotation.z],pose);
 land.update(1,state,view);assert.equal(cage.position.y,raised);assert.equal(wheel.rotation.z,angle);
 land.root.traverse(n=>{if(n.isMesh)assert.ok(n.geometry.attributes.position.array.every(Number.isFinite),n.name)});
});
