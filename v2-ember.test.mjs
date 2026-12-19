import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from './dist/shrine/vendor/three.module.min.js';
import {start,apply} from './dist/v2/rules.mjs';
import {makeEffects} from './dist/v2/effects.mjs';
import {emberHit} from './dist/v2/effects-ember.mjs';
import {paintBox} from './dist/v2/effects-paint.mjs';

const view={yaw:.56,pitch:.42};
function scene(){
 const u={energy:{value:new T.Vector3()},spell:{value:new T.Vector3()},hit:{value:0},sea:{value:.02}};
 return {u,hidden:new T.Group()};
}
function snapshot(f){
 return [f.ink,f.light].map(layer=>{
  const g=layer.mesh.geometry;
  assert.ok(layer.vertices<g.attributes.position.count);
  return Object.values(g.attributes).map(attr=>{
   const values=attr.array.slice(0,attr.itemSize*layer.vertices);
   assert.ok(values.every(Number.isFinite));
   return values;
  });
 });
}

test('Ember stays on the bow trajectory while charging, in flight and after a seek',()=>{
 const art=scene(),f=makeEffects(art),s=apply(start(),'select','ivo').state;
 const event=apply(s,'ember','H6').events[0],before=structuredClone(s);
 const draw=(progress,reduce=false)=>{
  f.update(s,{},view,{event,progress},reduce);
  return snapshot(f);
 };
 draw(.31);assert.ok(f.ink.vertices>72);
 const flying=draw(.407);assert.ok(f.ink.vertices>650);
 for(const t of [.345,.36,.44,.46,.47]){draw(t);assert.ok(art.u.energy.value.x>.46)}
 draw(.63);assert.ok(f.ink.vertices>900);
 assert.ok(art.u.energy.value.x>art.u.energy.value.z);
 assert.deepEqual(draw(.407),flying);
 for(const t of [.24,.408,.667]){
  draw(t,true);
  assert.equal(f.ink.vertices+f.light.vertices,0);
  assert.equal(art.u.energy.value.length(),0);
 }
 draw(1);assert.equal(f.ink.vertices+f.light.vertices,0);
 assert.deepEqual(s,before);
 assert.equal(art.hidden.children.length,2);
});

test('Ember shows steam on thawed tiles and splinters on a collapsing bridge',()=>{
 const art=scene(),f=paintBox(art);
 const draw=source=>{
  f.begin(view);
  emberHit(f,{to:'H9'},source,.65,.02);
  f.finish();snapshot(f);
  return f.ink.vertices;
 };
 const single=draw({mist:['H9']});
 assert.ok(single>0&&art.u.energy.value.z>art.u.energy.value.x);
 assert.ok(draw({mist:['H9','G9','I9','H8']})>single);
 const stone=draw({fire:'H9'});
 assert.ok(art.u.energy.value.x>art.u.energy.value.z);
 assert.ok(draw({planks:'H9'})>stone);
});
