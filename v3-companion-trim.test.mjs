import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,ShaderMaterial} from './dist/shrine/vendor/three.module.min.js';
import {Forge} from './dist/shrine/forge.mjs';
import {Coiffure,clothPaint,textileUV} from './dist/shrine/companion-weave.mjs';
import {recruit} from './dist/varda/cast.mjs';
import {dressSela} from './dist/v2/sela.mjs';

const uniforms=['archer','guard','healer','mage','smith','scout','torch','marshal'];
function install(t,key,value){
 const previous=Object.getOwnPropertyDescriptor(globalThis,key);
 t.after(()=>previous?Object.defineProperty(globalThis,key,previous):delete globalThis[key]);
 Object.defineProperty(globalThis,key,{value,configurable:true});
}
function edition(t){
 const dataset={edition:'v3'};
 install(t,'document',{documentElement:{dataset}});
 return dataset;
}
function tailor(id){
 const actor=recruit(id,{actors:new Group(),paint:{}}),batches=[];
 actor.root.traverse(node=>{
  if(!node.isMesh)return;
  const attr=node.geometry.attributes;
  assert.ok(attr.position.count>0,id+' has an unfilled batch');
  batches.push(attr);
 });
 return {actor,batches};
}

test('All eight V3 costumes put the edging on existing torso folds, clear of the chased metal',t=>{
 edition(t);
 const [u0,v0]=textileUV('binding',0,0),[u1,v1]=textileUV('binding',1,1);
 assert.ok(textileUV('etch',1,1)[1]<v0);
 for(const id of uniforms){
  const {actor,batches}=tailor(id);
  assert.ok(batches.length<=20,id+' added a separate draw');
  const {uv}=actor.torso.children.find(n=>n.isMesh).geometry.attributes;
  const starts=[];
  for(let i=0;i<uv.count;i+=6){
   if(uv.getX(i)<u0-1e-6||uv.getY(i)<v0-1e-6)continue;
   starts.push(i);
   for(let j=i;j<i+6;j++){
    assert.ok(uv.getX(j)>=u0-1e-6&&uv.getX(j)<=u1+1e-6,id+' outside the binding');
    assert.ok(uv.getY(j)>=v0-1e-6&&uv.getY(j)<=v1+1e-6,id+' outside the binding');
   }
   assert.equal(uv.getX(i),uv.getX(i+3));
   assert.equal(uv.getY(i+2),uv.getY(i+4));
  }
  // Ivo and Zora have a second, tucked end. In Varda the civic tailor
  // recolours the ground without clearing the wrap coordinates.
  assert.equal(starts.length,({archer:160,scout:118,smith:22})[id]??64,id);
  assert.ok(Math.abs(uv.getX(starts[0])-(u0+u1)/2)<1e-6,id+' front seam');
  // A shield, cowl or beard hides the scarf in front. Follow the same
  // ribbon along the cap on its own joint, leaving portrait UVs untouched.
  const count=({guard:22,smith:26,scout:96+33})[id];
  if(count){
   const head=actor.neck.children.find(n=>n.isMesh).geometry.attributes.uv;
   let marked=0;
   for(let i=0;i<head.count;i++)if(head.getX(i)>=u0-1e-6&&head.getX(i)<=u1+1e-6
    &&head.getY(i)>=v0-1e-6&&head.getY(i)<=v1+1e-6)marked++;
   assert.equal(marked,count*6,id+' cap');
  }
 }
});

test('The two Varda fittings skip discarded sculpts without changing the final geometry or pose',t=>{
 const data=edition(t),build=Forge.prototype.geometry;
 let count=0;
 t.after(()=>{Forge.prototype.geometry=build});
 Forge.prototype.geometry=function(){
  // Both editions now skip the original healer/guard portrait. Catch it
  // at construction even if the whole mesh is subsequently replaced.
  if(this instanceof Coiffure)assert.equal(this.tags.length,0,'built a discarded head');
  count+=this.tags.length;
  return build.call(this);
 };
 for(const id of ['torch','marshal']){
  data.edition='v2';count=0;
  const old=tailor(id),before=count;
  data.edition='v3';count=0;
  const fresh=tailor(id);
  // Measure the remaining saving separately. A V2 improvement must not
  // hide V3 growing a discarded mantle, boots, shield or weapon.
  const lamp=id==='torch';
  assert.ok(before/3<=(lamp?31600:36100),id+' V2 construction budget');
  assert.ok(count/3<=(lamp?29300:28300),id+' V3 construction budget');
  assert.ok((before-count)/3>=(lamp?2276:7830),id+' built a discarded uniform');
  assert.equal(fresh.batches.length,old.batches.length);
  assert.equal(fresh.actor.sword.userData.tipY,old.actor.sword.userData.tipY);
  for(const [i,attr] of fresh.batches.entries()){
   for(const key of ['position','normal','surface','pigment']){
    const bytes=a=>Buffer.from(a.buffer,a.byteOffset,a.byteLength);
    assert.ok(bytes(attr[key].array).equals(bytes(old.batches[i][key].array)),id+' '+key+' '+i);
   }
  }
  const poses=actor=>{
   actor.root.updateMatrixWorld(true);
   return [actor.neck,actor.sword,actor.cape,...actor.legs.map(l=>l.foot)].map(o=>o.matrixWorld.toArray());
  };
  assert.deepEqual(poses(fresh.actor),poses(old.actor));
 }
});

// Record vector strokes and local transforms, without a native drawing or
// WebGL dependency. A high-density resize can happen after character creation.
function fabric(t){
 edition(t);
 install(t,'matchMedia',()=>({matches:false}));
 install(t,'Path2D',class{constructor(path){this.path=path}});
 document.createElement=()=>{
  const marks=[],roses=[],stack=[];
  let scale=[1,1],centre;
  const ctx=new Proxy({
   createLinearGradient:()=>({addColorStop(){}}),
   save(){stack.push(scale)},
   restore(){scale=stack.pop()},
   setTransform(a,b,c,d){scale=[a,d]},
   scale(x,y){scale=[scale[0]*x,scale[1]*y]},
   translate(x,y){if(x===256&&y===250)centre=scale},
   fill(path){
    if(!path)return;
    marks.push(path.path);
    if(path.path.startsWith('M-24 126 Q-10 147'))roses.push(centre);
   }
  },{get:(obj,key)=>obj[key]??(()=>{})});
  return {getContext:()=>ctx,marks,roses};
 };
 return (id,level)=>clothPaint(({torch:'smith',marshal:'guard'})[id]||id,
  new ShaderMaterial({uniforms:{detailTier:{value:level}}}),id);
}

test('V3 uses eight distinct binding patterns on the original cloth sheets',t=>{
 const make=fabric(t),patterns=new Set();
 for(const id of uniforms){
  const material=make(id,1),sheet=material.uniforms.vesture.value;
  assert.deepEqual([sheet.image.width,sheet.image.height],[512,768]);
  patterns.add(sheet.image.marks.at(-1));
  sheet.dispose();material.dispose();
 }
 assert.equal(patterns.size,8);
});

test('Sela’s tide rose keeps its centre and scale on direct and deferred high-resolution capes',t=>{
 const make=fabric(t);
 for(const level of [1,2]){
  const material=make('mage',level),slot=material.uniforms.vesture;
  const neck=new Group(),sword=new Forge().bake(null,material);
  const head=new Forge().bake(neck,material);
  sword.userData.tipY=.93;
  const actor={id:'mage',cape:{material},neck,sword};
  dressSela(actor);
  assert.deepEqual(slot.value.image.roses,Array(8).fill([level,level]));
  material.uniforms.detailTier.value=2;
  material.onBeforeRender();
  material.onBeforeRender();
  assert.equal(slot.value.image.width,1024);
  assert.deepEqual(slot.value.image.roses,Array(8).fill([2,2]));
  sword.geometry.dispose();head.geometry.dispose();slot.value.dispose();material.dispose();
 }
});
