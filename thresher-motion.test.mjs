import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from './dist/shrine/vendor/three.module.min.js';
import {dot,sub} from './dist/shrine/forge.mjs';
import {start,issue} from './dist/shrine/thresher-rules.mjs';
import {field,home,seats} from './dist/shrine/thresher-board.mjs';
import {colossus} from './dist/shrine/thresher-rig.mjs';
import {buildBasilica} from './dist/shrine/thresher-island.mjs';

// The campaign director chooses a board once, when the page loads.
const location=globalThis.location;
globalThis.location={search:'?battle=thresh'};
const D=await import('./dist/shrine/director.mjs');
const {bellScene,bellView,reliquary}=await import('./dist/shrine/thresher-director.mjs');
const {bellFX}=await import('./dist/shrine/thresher-fx.mjs');
if(location===undefined)delete globalThis.location;
else globalThis.location=location;

test('the tactical camera includes the field and the flywheel after rotating, in portrait or landscape',()=>{
 for(const [w,h,left,right,top,bottom] of [[1360,768,116,66,94,144],[390,844,0,0,184,187],
   [844,390,80,56,78,113],[320,568,0,0,184,202]]){
  const cam=D.resetView(w,h);
  for(const yaw of [cam.yaw,Math.PI,0,1.57,-1,2.11]){
   const v=bellView({...cam,yaw},w,h,{left,right,top,bottom},home);
   const axes=D.axes(v.yaw,v.pitch);
   for(const {id,x,y,z} of [...field,{id:'wheel',x:0,y:7.018,z:-5.072}]){
    const p=sub([x,y,z],v.look);
    const u=w/2+w*dot(p,axes.right)/v.span;
    const j=h/2-w*dot(p,axes.up)/v.span;
    assert.ok(u>=left&&u<=w-right&&j>=top-8&&j<=h-bottom+8,id+' is outside '+w+'×'+h+' at '+yaw);
    if(w===320)assert.ok(j<h-bottom-4,id+' falls under the command hint');
   }
  }
 }
});

test('the granary cuts away on the reverse view without hiding the playing surface',()=>{
 const art={solids:new T.Group(),paint:new T.MeshBasicMaterial(),
  u:{climate:{value:0},horizon:{value:new T.Vector3()}}};
 const court=buildBasilica(art,field);
 const view={pitch:.482,look:[0,2,0],span:21};
 court.tick(1,{...view,yaw:0});
 const gate=court.wings[0].mesh;
 assert.ok(gate.visible);
 court.tick(2,{...view,yaw:Math.PI});
 assert.ok(!gate.visible&&court.floor.visible);
 for(const mesh of art.solids.children){
  const p=mesh.geometry.getAttribute('position');
  assert.ok(p.count>0&&p.array.every(Number.isFinite),mesh.name);
 }
});

test('the pinned arms, collapse, camera and strike effects can be sampled out of order',()=>{
 const art={actors:new T.Group(),hidden:new T.Group(),paint:new T.MeshBasicMaterial(),
  u:{sea:{value:0},beacon:{value:0},hit:{value:0},flame:{value:new T.Vector3()},
   spell:{value:new T.Vector3()},energy:{value:new T.Vector3()}}};
 const g=colossus(art),fx=bellFX(art,{},g),keys=Object.keys(seats);
 const wide=bellView(D.resetView(1360,768),1360,768,{left:116,top:82,right:66,bottom:148},home);
 const finite=v=>assert.ok([...v.look,v.span,v.pitch,v.yaw].every(Number.isFinite)&&v.span>0);
 for(const id of keys)finite(reliquary(g,id,16/9,0,1,0));
 function sample(s,e,t,time=2.4,reduce=false){
  const active=t>=.458?e.frame:s,poses=D.samplePose(s,e,t);
  const parts=Object.fromEntries(active.foes.map(u=>[u.id,u]));
  g.update({time,parts,event:{...e,broken:e.defeated,target:D.place(s,e.origin?e.from:e.to)},t,reduce});
  g.root.updateMatrixWorld(true);
  g.root.traverse(node=>assert.ok(node.matrixWorld.elements.every(Number.isFinite),e.kind+' '+node.name));
  const view=bellScene(g,wide,s,e,poses,t,16/9,1,reduce);finite(view);
  fx(active,e,t,time,reduce,poses,view);
  for(const mesh of art.hidden.children){
   if(!mesh.visible)continue;
   const n=mesh.geometry.drawRange.count;
   const a=mesh.geometry.getAttribute('position');
   assert.ok(n>=0&&n<=a.count&&n%3===0,[mesh.name,e.kind,t,n,a.count].join(' · '));
   if(t===.461&&!reduce)assert.ok(n>0,e.kind+' makes a visible impact');
   assert.ok(a.data.array.subarray(0,n*a.data.stride).every(Number.isFinite),e.kind+' effects');
  }
  return keys.map(g.anchor);
 }
 for(const part of keys){
  const s=start();
  if(part==='heart'){
   for(const f of s.foes)f.hp=f.id==='heart'?1:0;
   s.at='I3';
  }
  s.intent={part,at:s.at,rays:part==='heart'};
  const e=issue(s,'end').events[0];
  const hit=sample(s,e,.461);
  for(const t of [.791,.11,.322,1])sample(s,e,t);
  assert.deepEqual(sample(s,e,.461),hit);
  assert.deepEqual(sample(s,e,.461,1,true),sample(s,e,.461,12,true));
  if(part==='heart'){
   const [broken,ruin]=issue(s,'strike','H3').events;
   assert.equal(ruin.kind,'ruin');
   for(const t of [.191,.462,.706,.979,1]){
    sample(s,broken,t);sample(broken.frame,ruin,t);
   }
  }
 }
});
