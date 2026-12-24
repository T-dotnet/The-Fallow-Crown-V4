import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,Vector3,Box3} from './dist/shrine/vendor/three.module.min.js';
import {paintBox} from './dist/v2/effects-paint.mjs';
import {spiritArt} from './dist/v3/command/spirit-art.mjs';
import {spiritModel} from './dist/v3/command/spirit-models.mjs';
import {campaignBoard,campaignIds} from './dist/v2/acts/boards.mjs';
import {board as city,ids} from './dist/varda/maps.mjs';
import {board as north,ids as northIds,villageIds} from './dist/lantern/maps.mjs';
import {finalBoard,finalIds} from './dist/lantern/finale-maps.mjs';
import * as choir from './dist/v2/board.mjs';

const prior=globalThis.document;
globalThis.document={documentElement:{dataset:{encounter:'glassfen',edition:'v3'}}};
const {rules,board}=await import('./dist/v2/edition.mjs');
const {freshCompany}=await import('./dist/v2/acts/profile.mjs');
const {motion}=await import('./dist/v2/terrain-motion.mjs');
const {makeEffects}=await import('./dist/v2/effects.mjs');
function reset(){
 if(prior===undefined)delete globalThis.document;
 else globalThis.document=prior;
}
reset();
const elements=['fire','ice','storm'];
const view={yaw:.451,pitch:.534};
const start=()=>rules.start({...freshCompany(),job:'cantor',weatherVersion:1});
const visitor=(element,at='F6',life=3)=>({id:'spirit-'+element,element,at,life});
function paint(width=980){
 return {hidden:new Group(),actors:new Group(),paint:{},gl:{domElement:{clientWidth:width}},
  u:{energy:{value:new Vector3()},spell:{value:new Vector3()},hit:{value:0},sea:{value:.032}}};
}
function sample(f,art){
 const bodies=[];
 for(const root of art.actors.children.filter(r=>r.visible)){
  root.updateMatrixWorld(true);
  for(const m of root.children){
   assert.ok(m.matrixWorld.elements.every(Number.isFinite));
   bodies.push([...m.matrixWorld.elements]);
  }
 }
 const streams=[f.ink,f.light].map(stream=>{
  const g=stream.mesh.geometry;
  assert.equal(stream.vertices,g.drawRange.count);
  assert.ok(stream.vertices<g.attributes.position.count);
  return Object.values(g.attributes).map(attr=>{
   const live=attr.array.slice(0,attr.itemSize*stream.vertices);
   assert.ok(live.every(Number.isFinite));
   return live;
  });
 });
 return {bodies,streams,light:art.u.energy.value.toArray()};
}
function stage(edition='v3',width){
 const art=paint(width);
 let f;
 try{
  globalThis.document={documentElement:{dataset:{edition}}};
  f=makeEffects(art);
 }finally{reset()}
 function draw(s,e,progress=.329,time=2.315,reduce=false){
  f.update(s,{},view,e?{event:e,progress}:null,reduce,null,time);
  assert.equal(art.hidden.children.length,2);
  return sample(f,art);
 }
 return {draw,art};
}

test('Real Glassfen casts create each sculpture, attack on the actual turn, and survive seeking',()=>{
 const {art,draw}=stage();
 const shots=new Set();
 for(const [sky,order,to,round,element] of [['heat','ember','C3',1,'fire'],['rain','frost','B5',2,'ice'],['storm','storm','D3',5,'storm']]){
  const s=start();
  s.sky=sky;s.round=round;
  s.units.find(u=>u.id==='mire').at='D6';
  if(order==='ember')s.fire[to]=1;
  const result=rules.apply(s,order,to);
  assert.ok(result.ok,result.reason);
  const event=result.events.find(e=>e.kind==='spiritSpawn');
  assert.equal(event?.element,element);
  assert.equal(draw(s,event,0).bodies.length,0);
  assert.ok(draw(s,event,.39).bodies.length>0);
  const visible=result.events.reduce(motion,s);
  assert.deepEqual(visible.spirits,result.state.spirits);
  const next=rules.preview(result.state,'round');
  const i=next.events.findIndex(e=>e.kind==='spiritStrike');
  assert.ok(i>=0);
  const pending=next.events.slice(0,i).reduce(motion,result.state),attack=next.events[i];
  const before=structuredClone([pending,attack]);
  const active=draw(pending,attack);
  assert.ok(active.light.some(v=>v>0));
  shots.add(active.light.join());
  const after=motion(pending,attack);
  assert.deepEqual(after.spirits,[visitor(element,to,2)]);
  assert.equal(after.units.find(u=>u.id===attack.target).hp,attack.hits[0].hp);
  assert.ok(draw(after).bodies.length>0);
  const expired={...attack,expired:true,spirit:visitor(element,to,1)};
  const last={...after,spirits:[expired.spirit]};
  assert.ok(draw(last,expired,.697).bodies.length>0);
  assert.equal(draw(last,expired,.972).bodies.length,0);
  const gone=motion(last,expired);
  assert.deepEqual(gone.spirits,[]);
  assert.equal(draw(gone).bodies.length,0);
  assert.deepEqual(draw(pending,attack),active);
  assert.deepEqual([pending,attack],before);
 }
 assert.equal(shots.size,3);
 assert.equal(art.actors.children.length,3);
});

test('Three neighbours can occupy a fighter’s tile while the board stays selectable',()=>{
 const s=start(),phone=stage('v3',390),desktop=stage();
 const available=rules.targets(s,'move');
 s.spirits=elements.map((e,i)=>visitor(e,'B6',3-i));
 const before=structuredClone(s),idle=phone.draw(s);
 assert.deepEqual(s,before);
 assert.deepEqual(rules.targets(s,'move'),available);
 assert.ok(idle.streams[1][0].length<desktop.draw(s).streams[1][0].length);
 const roots=phone.art.actors.children;
 assert.equal(roots.length,3);
 const anchor=board.cell('B6');
 let triangles=0;
 for(const [i,root] of roots.entries()){
  const b=new Box3().setFromObject(root);
  assert.ok(b.min.y>anchor.y&&b.max.y<anchor.y+1.4);
  for(const other of roots.slice(i+1))assert.ok(other.position.distanceTo(root.position)>.41);
  for(const mesh of root.children){
   assert.equal(mesh.material,phone.art.paint);
   triangles+=mesh.geometry.attributes.position.count/3;
   for(const a of Object.values(mesh.geometry.attributes))assert.ok(a.array.every(Number.isFinite));
  }
 }
 assert.ok(triangles<70000,triangles);
 assert.ok(idle.bodies.length<=10);
 assert.deepEqual(phone.draw(s,null,0,1,true),phone.draw(s,null,0,13,true));
 assert.notDeepEqual(phone.draw(s,null,0,5),idle);
 assert.equal(phone.draw({...s,result:'win'}).bodies.length,0);
 assert.equal(phone.draw({...s,weatherVersion:0}).bodies.length,0);
 for(const id of ['v2','1'])assert.equal(stage(id).draw(s).bodies.length,0);
});

test('All campaigns and the Choir can perch over water without growing the rig pool',()=>{
 const surveys=[board,choir,...campaignIds.map(campaignBoard),...ids.map(id=>city(id)),
  ...[...northIds,...villageIds].map(north),...finalIds.map(finalBoard)];
 for(const b of surveys){
  const q=b.cells.find(v=>v.kind==='water')||b.cells[0];
  const art=paint(385),f=paintBox(art),show=spiritArt(art,b);
  art.u.sea.value=q.y+.219;
  const s={weatherVersion:1,units:[],spirits:elements.map(e=>visitor(e,q.id))};
  for(const yaw of [-.375,1.971,3.126]){
   f.begin({yaw,pitch:.674});
   show(f,s,{},null,false,2.78);
   f.finish();
   assert.ok(sample(f,art).bodies.length);
   for(const root of art.actors.children)assert.ok(root.position.y>art.u.sea.value);
   assert.equal(art.actors.children.length,3);
  }
 }
});

test('A foreground ally makes a lone spirit choose the open shoulder',()=>{
 const s=start(),{art,draw}=stage();
 s.spirits=[visitor('storm','B6')];
 s.units=[{id:'mara',at:'B6',hp:17,side:'hero'}];
 const side=()=>{
  draw(s);
  const p=art.actors.children[0].position,q=board.cell('B6');
  return (p.x-q.x)*Math.cos(view.yaw)-(p.z-q.z)*Math.sin(view.yaw);
 };
 assert.ok(side()<-.3);
 s.units.push({id:'sela',at:'B7',hp:9,side:'hero'});
 assert.ok(side()>.3);
});

test('The V4 finish paints each elemental with the company’s broad planes, and only there',()=>{
 for(const element of elements){
  const tags=paintWith=>{
   const art={...paint(),paint:paintWith};
   return spiritModel(art,element).root.children.flatMap(m=>[...m.geometry.attributes.surface.array]);
  };
  assert.ok(tags({uniforms:{pigments:{}}}).every(v=>v>=128),element);
  assert.ok(tags({}).every(v=>v<128),element);
 }
});

test('Each elemental is a smooth, whole sculpture, with a lighter build for phones',()=>{
 for(const element of elements){
  const count=light=>{
   const {root}=spiritModel(paint(),element,{light});
   root.visible=true;root.updateMatrixWorld(true);
   let triangles=0;
   for(const mesh of root.children){
    const {position,normal,pigment}=mesh.geometry.attributes;
    triangles+=position.count/3;
    assert.ok([position,normal,pigment].every(a=>a.array.every(Number.isFinite)),mesh.name);
   }
   const {min,max}=new Box3().setFromObject(root);
   assert.ok(Math.max(-min.x,max.x)<.62&&min.y>-.42&&max.y<.52&&min.z>-.65&&max.z<.42,element);
   return triangles;
  };
  const full=count(false),phone=count(true);
  assert.ok(full>30000&&full<75000,element+' '+full);
  assert.ok(phone>8000&&phone<full*.5,element+' '+phone);
 }
});
