import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,MeshBasicMaterial} from './dist/shrine/vendor/three.module.min.js';
import {Forge} from './dist/shrine/forge.mjs';
import {nosePad} from './dist/shrine/beast-carving.mjs';
import {thornback} from './dist/shrine/thorn.mjs';
import {winterBeast} from './dist/shrine/winter-beasts.mjs';
import {winterCompanies} from './dist/shrine/winter-foes.mjs';
import {enemy} from './dist/v2/glassfen/foes.mjs';
import {levy} from './dist/varda/cast-patrol.mjs';
import {makePhoenix} from './dist/lantern/phoenix.mjs';
import {plume} from './dist/lantern/phoenix-plume.mjs';

function build(edition,make){
 const prior=globalThis.document;
 try{
  globalThis.document={documentElement:{dataset:{edition}}};
  return make({actors:new Group(),solids:new Group(),paint:new MeshBasicMaterial()});
 }finally{
  if(prior===undefined)delete globalThis.document;
  else globalThis.document=prior;
 }
}
const bytes=a=>Buffer.from(a.buffer,a.byteOffset,a.byteLength);
function meshes(root){
 root.updateMatrixWorld(true);
 const list=[];
 root.traverse(o=>{if(o.isMesh)list.push(o)});
 return list;
}

// Exercise the actual articulated models. Vertex equality is stronger
// than comparing bounding boxes, especially for the movable eye and jaw.
function compare(first,next){
 const a=meshes(first.root),b=meshes(next.root),painted=new Set();
 assert.equal(a.length,b.length);
 assert.equal(new Set(a.map(m=>m.geometry)).size,new Set(b.map(m=>m.geometry)).size);
 for(const [i,m] of a.entries()){
  const q=b[i];
  assert.equal(q.name,m.name);
  assert.deepEqual(q.matrixWorld.elements,m.matrixWorld.elements,m.name);
  assert.equal(q.visible,m.visible);
  const left=m.geometry.attributes,right=q.geometry.attributes;
  for(const key of ['position','normal','surface','uv']){
   assert.ok(bytes(left[key].array).equals(bytes(right[key].array)),m.name+' '+key);
  }
  const pigment=right.pigment.array;
  assert.equal(pigment.length,left.pigment.array.length);
  assert.ok(pigment.every(n=>Number.isFinite(n)&&n>=0),m.name);
  if(!bytes(left.pigment.array).equals(bytes(pigment)))painted.add(q);
 }
 return painted;
}

test('V3 paints a lighter folded spine on broad plumes, keeping the smaller down and original editions intact',()=>{
 function make(edition,width){
  return build(edition,()=>{
   const m=new Forge();
   plume(m,[0,0,0],[0,1,.15],width,[0,0,1],{detail:2,eye:true,shaft:true,twist:.32});
   return m;
  });
 }
 const first=make('v1',.19),second=make('v2',.19),third=make('v3',.19);
 assert.deepEqual(first.tone,second.tone);
 assert.deepEqual(first.tone.slice(0,3),first.tone.slice(3,6));
 assert.ok(third.tone[3]>third.tone[0]*1.24);
 assert.deepEqual(make('v2',.052).tone,make('v3',.052).tone);
 assert.deepEqual(third.tone,make('v3',.19).tone);
});

test('Flight, a broken pinion and a cry keep the same joints, silhouettes and draw budget',()=>{
 const first=build('v2',makePhoenix),next=build('v3',makePhoenix);
 for(const bird of [first,next])bird.pose(1.33,{spread:1,flight:.7,cry:.66,brokenLeft:true});
 const changed=compare(first,next);
 const has=name=>changed.has(next.root.getObjectByName(name));
 for(const name of ['Heart of the gate','Fire ruff','Left Ulna','Right Primaries'])assert.ok(has(name),name);
 for(const name of ['Sun eyes','Lower beak','Sun wheel','Silken streamers'])assert.ok(!has(name),name);
});

test('The leather nose catches light at the upper edge and shades down towards the jaw',()=>{
 const ring=Array.from({length:16},(_,i)=>[Math.cos(i*Math.PI/8),Math.sin(i*Math.PI/8),0]);
 function nose(edition){
  return build(edition,()=>{
   const m=new Forge();
   nosePad(m,ring,'593037',[0,0,.05]);
   return m;
  });
 }
 const old=nose('v2'),next=nose('v3');
 assert.deepEqual(old.pos,next.pos);
 const edge=i=>next.tone[9*i+3];
 assert.ok(edge(4)>edge(0)&&edge(0)>edge(12));
 assert.ok(Math.abs(edge(2)-edge(6))<1e-8);
});

test('Glassfen, winter and Varda beasts retain their exact charge pose and eye geometry',()=>{
 for(const make of [
  art=>enemy(art,'thorn'),
  art=>{const a=thornback(art);winterBeast(a,'weir',winterCompanies.weir);return a},
  ...['feast','glass','cistern'].map(id=>art=>levy(art,{id},{id:'thorn',name:id}))
 ]){
  const first=build('v2',make),next=build('v3',make);
  for(const a of [first,next]){
   if(a.tick)a.tick(1.27,false,{action:'attack',kind:'charge',progress:.46,distance:1});
   else a.animate(1.27,{actor:'thorn',kind:'charge'},.46);
  }
  const changed=compare(first,next);
  assert.ok(changed.has(next.neck.children.find(o=>o.isMesh)),next.root.name+' muzzle');
  assert.ok(changed.has(next.jaw.children.find(o=>o.isMesh)),next.root.name+' chin');
  assert.ok(!changed.has(next.eyes));
  if(next.root.name==='Thornback')for(const l of next.legs)assert.ok(changed.has(l.foot.children.find(o=>o.isMesh)));
 }
});
