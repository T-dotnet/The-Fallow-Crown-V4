import test from 'node:test';
import assert from 'node:assert/strict';
import {answer} from './dist/shrine/foreshore-quarry-answer.mjs';
import {petarHead} from './dist/shrine/petar.mjs';
import {ENEMY,GLAZE,LEATHER,STEEL} from './dist/shrine/forge.mjs';
import {Group,MeshBasicMaterial,ShaderMaterial} from './dist/shrine/vendor/three.module.min.js';
import {preludePlan,preludeView} from './dist/lantern/prelude.mjs';
import {survey} from './dist/lantern/survey.mjs';

test('Mara and Tovin leave the mason’s face visible through every quarry close-up',()=>{
 const plan=preludePlan('quarry'),b=survey(plan.id);
 const point=name=>b.point(plan.marks[name][0]);
 const [x,,z]=point('Petar');
 for(const [index,start] of [[1,.42],[4,0],[6,.36],[8,0]])for(const aspect of [390/844,16/9]){
  for(let i=0;i<=10;i++){
   const p=start+(1-start)*i/10;
   const {yaw}=preludeView(b,plan,plan.shots[index],p,aspect);
   for(const name of ['Mara','Tovin']){
    const [u,,v]=point(name);
    // At head height reserve the two silhouettes and room for his nod.
    const gap=Math.abs((u-x)*Math.cos(yaw)-(v-z)*Math.sin(yaw));
    assert.ok(gap>.3,name+' obscures Petar on shot '+index+' at '+p);
   }
  }
 }
});

test('Petar keeps his registered face, dressed curls and forged tool on the nine animated parts',()=>{
 const art={actors:new Group(),paint:new MeshBasicMaterial()};
 const {petar,mallet}=answer(art,art.actors,[0,0,0],art.paint);
 const get=name=>petar.getObjectByName(name);
 let triangles=0,meshes=0;
 petar.traverse(o=>{
  if(!o.isMesh)return;
  meshes++;
  const {normal:n}=o.geometry.attributes;
  triangles+=n.count/3;
  for(let i=0;i<n.count;i++)assert.ok(Math.abs(Math.hypot(n.getX(i),n.getY(i),n.getZ(i))-1)<.001);
 });
 assert.equal(meshes,9);
 assert.ok(triangles<36000);
 assert.ok(get('Mason · apron').geometry.attributes.surface.array.includes(LEATHER));
 assert.ok(mallet.geometry.attributes.surface.array.includes(STEEL));
 const {position:p,surface,uv}=get('Petar · stonecutter').geometry.attributes;
 const eyes=new Set();
 let lips=false,nose=false,curls=0;
 for(let i=0;i<p.count;i++){
  const u=uv.getX(i),v=uv.getY(i),x=p.getX(i),y=p.getY(i),z=p.getZ(i);
  if(surface.getX(i)===GLAZE&&u>=4)curls++;
  if(surface.getX(i)!==ENEMY)continue;
  assert.ok(Math.abs(u-.5-x/.256)<1e-6&&Math.abs(v-y/.256)<1e-6);
  if(Math.abs(y-.114)<1e-6&&Math.abs(Math.abs(x)-.038)<.003&&z<.087)eyes.add(Math.sign(x));
  if(Math.abs(y-.075)<1e-6&&z>.12)nose=true;
  if(Math.abs(y-.046)<1e-6&&z>.088)lips=true;
 }
 assert.equal(eyes.size,2);
 assert.ok(nose&&lips&&curls>1500);
});

test('The local portrait keeps its thread atlas shared and only disposes its own paint',t=>{
 const ctx=new Proxy({createRadialGradient:()=>({addColorStop(){}})},{get:(target,key)=>target[key]??(()=>{})});
 for(const [key,value] of Object.entries({document:{createElement:()=>({getContext:()=>ctx})},Path2D:class{}})){
  const prior=Object.getOwnPropertyDescriptor(globalThis,key);
  t.after(()=>{if(prior)Object.defineProperty(globalThis,key,prior);else delete globalThis[key]});
  globalThis[key]=value;
 }
 const source=new ShaderMaterial({uniforms:{enemyMap:{value:null},vesture:{value:null},faceMap:{value:{anisotropy:8}}}});
 const nav=Object.getOwnPropertyDescriptor(globalThis,'navigator');
 t.after(()=>{if(nav)Object.defineProperty(globalThis,'navigator',nav);else delete globalThis.navigator});
 for(const mobile of [false,true]){
  Object.defineProperty(globalThis,'navigator',{value:{userAgent:mobile?'iPhone':'Mac'},configurable:true});
  const {material}=petarHead(new Group(),source);
  const texture=material.uniforms.enemyMap.value;
  assert.equal(source.uniforms.enemyMap.value,null);
  assert.equal(material.uniforms.vesture,source.uniforms.vesture);
  assert.equal(texture.image.width,mobile?768:1024);
  assert.equal(texture.image.height,texture.image.width);
  assert.equal(texture.flipY,false);
  assert.equal(texture.anisotropy,8);
  let disposed=false;texture.addEventListener('dispose',()=>{disposed=true});
  material.dispose();assert.ok(disposed);
 }
});
