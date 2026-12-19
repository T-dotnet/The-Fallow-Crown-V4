import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,Vector3} from './dist/shrine/vendor/three.module.min.js';
import {paintBox} from './dist/v2/effects-paint.mjs';
import {spellBrush} from './dist/v3/command/spells.mjs';
import * as fen from './dist/v2/glassfen/board.mjs';
import * as choir from './dist/v2/board.mjs';
import {campaignBoard,campaignIds} from './dist/v2/acts/boards.mjs';
import {board,ids} from './dist/varda/maps.mjs';
import {board as north,ids as northIds,villageIds} from './dist/lantern/maps.mjs';
import {finalBoard,finalIds} from './dist/lantern/finale-maps.mjs';

const view={yaw:-.367,pitch:.455,span:16};
const company={units:[{id:'mara',side:'hero'},{id:'sela',side:'hero'},{id:'foe',side:'enemy'}],ice:{}};
function studio(width=1216){
 return {hidden:new Group(),gl:{domElement:{clientWidth:width}},
  u:{energy:{value:new Vector3()},spell:{value:new Vector3()},hit:{value:0},sea:{value:.032}}};
}
function sample(stream){
 const {geometry}=stream.mesh;
 assert.equal(geometry.drawRange.count,stream.vertices);
 return Object.fromEntries(Object.entries(geometry.attributes).map(([name,attr])=>{
  const data=attr.array.slice(0,attr.itemSize*stream.vertices);
  assert.ok(data.every(Number.isFinite),name);
  return [name,data];
 }));
}
function brush(b=fen,w=1280){
 const art=studio(w),f=paintBox(art),stroke=spellBrush(art,b.cell);
 return (e,t=.263,{caster,kind=e.kind,state=company,sea=.032,pitch=.455}={})=>{
  f.begin({...view,pitch});
  stroke(f,state,e,caster,kind,t,sea);
  f.finish();
  assert.equal(art.hidden.children.length,2);
  assert.equal(art.u.energy.value.length(),0,'the main performance owns the light source');
  assert.equal(f.ink.vertices,0);
  assert.ok(f.light.vertices<512);
  return sample(f.light);
 };
}

test('Spell marks stay over their own landing in all five acts, the two village contracts and the Choir',()=>{
 const fields=[fen,choir,...campaignIds.map(campaignBoard),...ids.map(id=>board(id)),
  ...[...northIds,...villageIds].map(north),...finalIds.map(finalBoard)];
 for(const b of fields){
  const at=b.cells.find(q=>q.kind==='water')??b.cells[0],to=b.cells.find(q=>q.id!==at.id);
  const event={actor:'mara',kind:'storm',from:at.id,to:to.id};
  const draw=brush(b),sea=at.y+.224;
  const state={...company,ice:{[at.id]:1}};
  const {position:p}=draw(event,.249,{state,sea});
  assert.ok(p.length,b.id);
  for(let i=0;i<p.length;i+=3){
   assert.ok(p[i+1]>sea+.05&&p[i+1]<sea+1.12);
   assert.ok(Math.hypot(p[i]-at.x,p[i+2]-at.z)<.87);
  }
 }
});

test('Windups have distinct elements, aim at the target, seek exactly and retain a smaller phone budget',()=>{
 const draw=brush(),phone=brush(fen,390);
 const event={actor:'mara',from:'C6',to:'D6',tiles:['D6']};
 const styles=new Set(),shapes=new Set();
 for(const kind of ['ember','storm','frost','rally','sanctuary','lantern']){
  const e={...event,kind};
  const first=draw(e);
  assert.ok(first.position.length>0);
  styles.add(first.pigment.slice(0,3).join());
  shapes.add(first.position.join());
  const small=phone(e,.263,{pitch:.69});
  assert.ok(small.position.length>0&&small.position.length<first.position.length);
  for(const t of [0,.438,.46,.78,1])assert.equal(draw(e,t).position.length,0);
  assert.deepEqual(draw(e),first);
 }
 assert.equal(styles.size,6);
 assert.equal(shapes.size,6);
 const root=new Group();
 root.position.set(.416,.35,-.223);
 const farthest=to=>{
  const {position:p}=draw({...event,kind:'ember',to},.327,{caster:{root}});
  let max=0,dx;
  for(let i=0;i<p.length;i+=3){
   const x=p[i]-root.position.x,r=Math.hypot(x,p[i+2]-root.position.z);
   if(r>max){max=r;dx=x}
  }
  return dx;
 };
 assert.ok(farthest('K6')>.53);
 assert.ok(farthest('B6')<-.53);
});

test('Only deliberate casts get a new accent, including schools whose motion aliases differ',()=>{
 const draw=brush(),e={actor:'mara',from:'C6',to:'D6',tiles:['D6']};
 for(const order of ['pyre','whiteout','nightreel','poultice','masonward','polestar','reedshot','sunpike','ransom',
  'writ','mend','sunburst','tempest','lantern','sanctuary']){
  const kind=order==='polestar'?'tempest':'storm';
  assert.ok(draw({...e,kind,order}).position.length,order);
 }
 for(const order of ['oath','vesna','harvest','deluge','veyrahour','bastion','summon','harbour','river',
  'recovery','dressing','tonic','salt','balm','move','jump','guard','strike','hammer','lunge','pin','hook']){
  for(const kind of ['storm','rally','sanctuary'])assert.equal(draw({...e,kind,order}).position.length,0,order);
 }
 for(const extra of [{kind:'summon',order:'ember'},{kind:'storm',actor:'foe'},{kind:'rally',to:e.from},
  {kind:'frost',actor:''},{kind:'ember',from:'?'},{kind:'frost',to:'?'}])
  assert.equal(draw({...e,...extra}).position.length,0);
 const lamp={...e,kind:'lamp',order:'strike'};
 assert.deepEqual(draw({...lamp,element:'fire'}),draw({...e,kind:'ember'}));
 assert.notDeepEqual(draw({...lamp,element:'earth'}),draw(lamp));
 assert.deepEqual(draw({...e,kind:'pin',element:'storm'}),draw({...e,kind:'storm'}));
 const burst={...e,kind:'storm',order:'tempest',to:e.from};
 assert.equal(draw(burst,.032,{kind:'tempest'}).position.length,0,'existing ground medallion');
 assert.ok(draw(burst,.19,{kind:'tempest'}).position.length>0);
});

test('A crowded light stream keeps the original performance without a partial spell mark',()=>{
 const art=studio(),f=paintBox(art),stroke=spellBrush(art,fen.cell);
 const capacity=f.light.mesh.geometry.attributes.position.count;
 f.begin(view);
 f.ring([0,0,0],.4,.02,[1,.9,.4],1,capacity/6-21);
 const before=f.light.vertices;
 assert.equal(before,capacity-126);
 stroke(f,company,{actor:'mara',kind:'storm',from:'C6',to:'D6'},null,'storm',.243,.032);
 f.finish();
 assert.equal(f.light.vertices,before);
});

test('A real Glassfen cast adds light only in V3 and leaves the original impact and reduced motion intact',async()=>{
 const saved=globalThis.document;
 try{
  const dataset={encounter:'glassfen',edition:'v3'};
  globalThis.document={documentElement:{dataset}};
  const {makeEffects}=await import('./dist/v2/effects.mjs');
  const {rules,mapId}=await import('./dist/v2/edition.mjs');
  assert.equal(mapId,'glassfen');
  const s=rules.start({job:'cantor',party:['archer','mage']});
  const q=rules.apply(s,'frost',rules.targets(s,'frost')[0]);
  assert.ok(q.ok);
  const event=q.events[0],before=structuredClone([s,event]);
  const rig=new Group();
  rig.position.set(...fen.point(event.from));
  const units={mara:{root:rig}};
  function stage(edition){
   dataset.edition=edition;
   const art=studio(),f=makeEffects(art);
   return (progress,reduce=false)=>{
    f.update(s,units,view,{event,progress},reduce);
    assert.equal(art.hidden.children.length,2);
    return {light:sample(f.light),ink:sample(f.ink),energy:art.u.energy.value.toArray(),
     source:art.u.spell.value.toArray(),hit:art.u.hit.value};
   };
  }
  const v3=stage('v3'),v2=stage('v2'),legacy=stage('1');
  const {light,...rest}=v3(.233),{light:old,...prior}=v2(.233);
  assert.deepEqual(rest,prior);
  assert.ok(light.position.length>old.position.length);
  assert.deepEqual(light.position.slice(0,old.position.length),old.position);
  assert.deepEqual(legacy(.233),v2(.233));
  for(const t of [.46,.62,1])assert.deepEqual(v3(t),v2(t));
  assert.deepEqual(v3(.233,true),v2(.233,true));
  assert.equal(v3(.233,true).light.position.length,0);
  assert.deepEqual(v3(.233).light,light);
  assert.deepEqual([s,event],before);
 }finally{
  if(saved===undefined)delete globalThis.document;
  else globalThis.document=saved;
 }
});
