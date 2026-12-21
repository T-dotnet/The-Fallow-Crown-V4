import test from 'node:test';
import assert from 'node:assert/strict';
import {Forge,SKIN,ENEMY} from './dist/shrine/forge.mjs';
import {features} from './dist/varda/cast-portrait.mjs';

for(const [id,width] of [['torch',.94],['marshal',1.078]]){
 test(id+' · carved lips, eyelid folds and a continuous jaw under the portrait',()=>{
  const head=new Forge();
  features(head,id);
  const planes=new Map(),edges=new Map();
  for(let i=0;i<head.tags.length;i++){
   const k=i*3,position=head.pos.slice(k,k+3);
   const [x,y,z]=position.map(v=>v*1000),tag=head.tags[i];
   // Adjacent triangles split at the UV boundary but their unpainted
   // pigments must match wherever the texture feathers to bare skin.
   const key=position.join(',');
   if(!edges.has(key))edges.set(key,new Map());
   edges.get(key).set(tag,head.tone.slice(k,k+3));
   if(tag!==ENEMY)continue;
   const h=Math.round(y),u=x/width;
   if(!planes.has(h))planes.set(h,[]);
   planes.get(h).push({u,z});
  }
  let seams=0;
  for(const a of edges.values())if(a.has(SKIN)&&a.has(ENEMY)){
   assert.deepEqual(a.get(SKIN),a.get(ENEMY));
   seams++;
  }
  assert.ok(seams>80);
  // The head narrows at the eye socket. Interpolate between meridians to
  // take the section through the same coordinate on every ring.
  const depth=(row,x=0)=>{
   const points=planes.get(row);
   const left=points.filter(p=>p.u<=x).reduce((a,b)=>a.u>b.u?a:b);
   const right=points.filter(p=>p.u>=x).reduce((a,b)=>a.u<b.u?a:b);
   if(left.u===right.u)return left.z;
   return left.z+(x-left.u)*(right.z-left.z)/(right.u-left.u);
  };
  assert.ok(depth(56)>depth(51)+4&&depth(48)>depth(51)+3,'lips need a recessed closure');
  assert.ok(depth(81)>depth(67)+23,'the tip breaks forward of the philtrum');
  for(const x of [-35,35]){
   assert.ok(depth(125,x)>depth(107,x)+9,'orbital socket');
   assert.ok(depth(101,x)>depth(98,x)+.5&&depth(101,x)>depth(107,x)+2,'lower lid');
   assert.ok(Math.max(depth(109,x),depth(111,x))>depth(113,x)+1,'upper lid fold');
  }
 });
}
