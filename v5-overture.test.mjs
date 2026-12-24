import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from './dist/shrine/vendor/three.module.min.js';
import {lettering,length,still,overture} from './dist/v5/film/overture.mjs';
import {overtureSet,crown,capital,home} from './dist/v5/film/overture-set.mjs';
import {cues} from './dist/prologue/cues.mjs';

const [first,paint]=cues;

test('the title is laid before it lifts, and the set is gone before Mara paints',()=>{
 assert.equal(lettering(0).gild,0);
 assert.equal(lettering(first.start).gild,1);
 assert.equal(lettering(first.start).words,1);
 assert.equal(lettering(length).words,0);
 assert.equal(lettering(length).done,true);
 assert.ok(length<paint.start);
 for(let t=0;t<=length;t+=.05)assert.ok(Object.values(lettering(t)).every(v=>typeof v==='boolean'||Number.isFinite(v)));
});

test('the sound choice and reduced motion show a finished title',()=>{
 assert.deepEqual(lettering(0,{prompt:true}),{gild:1,words:1,dip:0,done:false});
 assert.equal(lettering(0,{reduced:true}).gild,1);
 // The change of picture happens in the dark.
 assert.equal(lettering(still.cut,{reduced:true}).dip,1);
 assert.equal(lettering(3,{reduced:true}).done,true);
});

test('the house stands in the bare ring, between the capital and the crown',()=>{
 const away=Math.hypot(home[0]-capital[0],home[2]-capital[2]);
 assert.ok(away>.91&&away<crown);
});

function set(){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(34,1,.033,110);
 const sky=new T.HemisphereLight(),sun=new T.DirectionalLight(),rim=new T.DirectionalLight();
 const lens={value:new T.Vector2(8,2)},glow=new T.Texture();
 const tick=overtureSet(scene,{glow,camera,lens,sky,sun,rim,noon:new T.Color(0xffedcc),moon:new T.Color(0x8fafe8)});
 const root=scene.getObjectByName('The house in the ring');
 const pose=(t,reduced=false,aspect=16/9)=>{
  camera.position.set(0,9,9);sun.intensity=2;rim.intensity=1;
  tick(t,aspect,reduced,new T.Vector3());
  const state=[...camera.position.toArray(),camera.fov,...lens.value.toArray(),sun.intensity];
  root.traverse(o=>state.push(+o.visible,...o.position.toArray(),...o.scale.toArray(),o.material?.opacity??0,o.geometry?.drawRange.count??0));
  return state;
 };
 return {root,camera,sky,pose};
}

test('every pose follows the film clock: a seek matches playback',()=>{
 const played=set(),sought=set();
 for(let t=0;t<=3;t+=.1)played.pose(t);
 assert.deepEqual(played.pose(3),sought.pose(3));
 played.pose(length+1);
 assert.deepEqual(played.pose(1.2),sought.pose(1.2));
 for(let t=0;t<=length;t+=.25)for(const aspect of [.46,1,16/9,2.4])
  assert.ok(sought.pose(t,false,aspect).every(v=>Number.isFinite(v)||v===Infinity),t+' '+aspect);
});

test('the camera hands over to the lesson and the desk returns to daylight',()=>{
 const {root,camera,sky,pose}=set();
 pose(0);
 assert.equal(root.visible,true);
 assert.ok(camera.position.length()<4);
 assert.ok(sky.intensity<.5);
 pose(length-.001);
 assert.ok(camera.position.distanceTo(new T.Vector3(0,9,9))<.01);
 pose(length);
 assert.equal(root.visible,false);
 assert.equal(sky.intensity,1.151);
});

test('reduced motion holds one picture, then leaves the lesson camera alone',()=>{
 const {root,camera,pose}=set();
 const held=pose(0,true);
 assert.deepEqual(pose(1.7,true),held);
 pose(still.cut,true);
 assert.equal(root.visible,false);
 assert.deepEqual(camera.position.toArray(),[0,9,9]);
});

test('only the packaged Version 5 asks for the opening',()=>{
 assert.equal(overture({},{insertAdjacentHTML(){throw Error('not Version 5')}}),null);
 const source=path=>readFileSync(new URL(path,import.meta.url),'utf8');
 assert.match(source('./tools/stage-diorama.mjs'),/\/v5\/film\/overture\.css/);
 assert.match(source('./dist/prologue/lesson.mjs'),/isV5\(\)\?overtureSet\(/);
 for(const page of ['prologue','v3/prologue','v4/prologue'])
  assert.doesNotMatch(source('./dist/'+page+'/index.html'),/overture/);
});
