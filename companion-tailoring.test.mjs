import {test} from 'node:test';
import assert from 'node:assert/strict';
import {recruit} from './dist/shrine/companions.mjs';
import {animate} from './dist/shrine/motion.mjs';
import {GLAZE,ENEMY} from './dist/shrine/forge.mjs';
import {textileUV} from './dist/shrine/companion-weave.mjs';

const limits={archer:20,guard:18,healer:17,mage:17,smith:17,scout:17};
const close=(a,b)=>Math.abs(a-b)<.00001;
test('all six uniforms keep the existing batches, face plate and brushed hair',()=>{
 for(const [id,maxMeshes] of Object.entries(limits)){
  const actor=recruit(id,{});
  let meshes=0,cloth=0,face=0,locks=0,count=0;
  actor.root.traverse(part=>{
   if(!part.isMesh)return;
   meshes++;
   const {position,uv,surface}=part.geometry.attributes;
   assert.equal(position.count,uv.count);
   assert.equal(position.count,surface.count);
   count+=position.count;
   for(let i=0;i<uv.count;i++){
    const u=uv.getX(i),v=uv.getY(i),paint=surface.getX(i);
    if(!(Number.isFinite(u)&&v>=0&&v<=1))assert.fail(id+' invalid textile coordinate');
    if(u>=4&&u<=5&&paint===GLAZE)locks++;
    else if(u>=2&&u<=3&&paint!==ENEMY)cloth++;
    else if(u<0||u>1)assert.fail(id+' wrong material at '+u+','+v);
    else if(paint===ENEMY)face++;
   }
  });
  assert.equal(meshes,maxMeshes,id+' draw batches');
  assert.ok(count<3*51000,id+' detail budget');
  assert.ok(cloth>4000&&face>2500&&locks>5000,id+' missing detail');
  if(id==='archer'){
   // The rig hides the last five-sided rod and replaces it with a nocked string.
   const bow=actor.sword.geometry;
   assert.equal(bow.drawRange.count,bow.attributes.position.count-30);
   assert.equal(actor.strings.length,2);
  }
 }
});
test('a stitched cape stays continuous on both axes through a stride and fall',()=>{
 for(const id of Object.keys(limits)){
  const actor=recruit(id,{});
  const geo=actor.cape.geometry,{uv,position}=geo.attributes;
  const [cols,rows]=['smith','scout'].includes(id)?[28,20]:[24,12];
  const before=uv.array.slice(),rest=position.array.slice();
  for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
   let k=(i*rows+j)*6;
   for(const [dx,dy] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
    const [u,v]=textileUV('cloak',(i+dx)/cols,(j+dy)/rows);
    if(!close(u,uv.getX(k))||!close(v,uv.getY(k)))assert.fail(id+' cloak seam at '+[i,j]);
    k++;
   }
  }
  animate(actor,1.31,{kind:'move',actor:id,path:['C3','D3']},.56,{distance:1});
  assert.notDeepEqual(position.array,rest);
  animate(actor,2.4,{kind:'toll',hits:[id],defeated:[id]},.86,{dead:true});
  assert.deepEqual(uv.array,before,id+' stitches slid in motion');
  assert.ok(position.array.every(Number.isFinite));
 }
});
