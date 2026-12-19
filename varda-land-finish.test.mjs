import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Group,MeshBasicMaterial} from './dist/shrine/vendor/three.module.min.js';
import {Forge,STONE,WOOD,METAL,GLAZE,MOSAIC,CLOTH,rng} from './dist/shrine/forge.mjs';
import {rasterSize,surfaceDetail} from './dist/shrine/resolution.mjs';
import {board,ids} from './dist/varda/maps.mjs';
import {fitPanels,courtFinish} from './dist/varda/land-finish.mjs';
import {pave} from './dist/varda/land-paving.mjs';

test('Varda · local panel coordinates preserve geometry, mapped art and moving parts',()=>{
 const root=new Group(),paint=new MeshBasicMaterial(),m=new Forge();
 for(const mat of [STONE,GLAZE,WOOD,METAL,CLOTH])m.box([0,mat,0],[.75,.3125,1.25],'866237',mat,.27);
 const square=[[0,0,0],[1,0,0],[1,1,0],[0,1,0]];
 for(const mode of [STONE,MOSAIC])m.quad(...square,'ffffff',mode,null,[[0,0],[1,0],[1,1],[0,1]]);
 const mesh=m.bake(root,paint),other=m.bake(root,new MeshBasicMaterial());
 const {uv,position,normal,pigment,surface}=mesh.geometry.attributes,before=uv.array.slice();
 fitPanels(root,paint);
 for(let i=0;i<36*4;i+=6){
  const widths=[uv.getX(i),uv.getY(i)].map(q=>Math.floor(-q)/64);
  const length=j=>Math.hypot(...[0,1,2].map(d=>position.array[(i+j)*3+d]-position.array[i*3+d]));
  assert.ok(Math.abs(widths[0]-length(1))<1e-6);
  assert.ok(Math.abs(widths[1]-length(5))<1e-6);
  for(let j=i;j<i+6;j++){
   assert.equal(Math.floor(uv.getX(j)),Math.floor(uv.getX(i)));
   assert.equal(Math.floor(uv.getY(j)),Math.floor(uv.getY(i)));
  }
 }
 assert.deepEqual(uv.array.slice(36*4*2),before.slice(36*4*2));
 assert.deepEqual(other.geometry.attributes.uv.array,before);
 for(const [key,attr] of Object.entries({position,normal,pigment,surface}))
  assert.deepEqual(attr.array,other.geometry.attributes[key].array);
 const mapped=uv.array.slice();
 mesh.rotation.y=1.1;
 fitPanels(root,paint);
 assert.deepEqual(uv.array,mapped);
});

// Exercise the real builder on two courses of each terrace. The materials
// use the art batch's own coordinates, independent of the camera and HUD.
test('Varda · each flagstone, shutter and plank has its own continuous face',()=>{
 const k={wall:['493324'],stone:['ecd9a9','9a6132','b08273'],leaf:'fffe87',lacquer:'914212'};
 for(const id of ids){
  const map=board(id);
  if(map.boss)continue;
  const tiles=[0,1].map(odd=>map.cells.find(t=>t.kind==='stone'&&t.row%2===odd));
  const bridge=map.cell(map.bridges[0]),base=new Forge(),root=new Group(),paint=new MeshBasicMaterial();
  function make(name,p,fn){
   const b=new Forge();fn(b);
   return b.bake(root,paint,p);
  }
  pave({board:{...map,cells:[...tiles,bridge]},base,k,r:rng(94),make,updates:[]});
  const floor=base.bake(root,paint);
  fitPanels(root,paint);
  const deck=root.children[0].geometry.attributes;
  const tops=deck.surface.array.filter((tag,i)=>tag===WOOD&&deck.normal.getY(i)>.999&&
   deck.position.getY(i)>0&&deck.uv.getX(i)<-2);
  assert.equal(tops.length,36,id+' six planks');
  const {position:p,surface:tag,uv,normal}=floor.geometry.attributes;
  for(const t of tiles){
   const boards=id==='salvage'||id==='courier',brick=id==='dye'||id==='toll';
   const blocks=new Set();
   for(let i=0;i<uv.count;i+=3){
    if(normal.getY(i)<.999||Math.abs(p.getY(i)-t.y)>.001||
       Math.abs(p.getX(i)-t.x)>.5||Math.abs(p.getZ(i)-t.z)>.5)continue;
    if(boards){
     assert.equal(tag.getX(i),id==='salvage'?WOOD:GLAZE);
     assert.ok(uv.getX(i)<-2&&uv.getY(i)<-2);
     blocks.add(p.getX(i));
    }else{
     assert.equal(tag.getX(i),STONE);
     const dz=brick?Math.round(3*(p.getZ(i)-t.z)):0;
     const count=brick&&(dz+1+t.row)%2===0?2:1;
     const x=t.x+(count===2?Math.sign(p.getX(i)-t.x)*.25:0),z=t.z+dz/3;
     blocks.add([x,z].join(','));
     for(let j=i;j<i+3;j++){
      assert.ok(Math.max(Math.abs(uv.getX(j)-2),Math.abs(uv.getY(j)-2))<=.5);
      assert.ok(Math.abs(uv.getX(j)-2-count*(p.getX(j)-x))<1e-5);
      assert.ok(Math.abs(uv.getY(j)-2-(brick?3:1)*(p.getZ(j)-z))<1e-5);
     }
    }
   }
   assert.equal(blocks.size,boards?5:brick?5-t.row%2:1,id+' · '+t.id);
  }
 }
});

test('Varda · phone relief reuses the paper grain, only HD reads the extra cut',()=>{
 const grade=(coarse,mode,w,h,ratio)=>surfaceDetail(rasterSize(w,h,{mode,coarse,ratio}),coarse);
 for(const [w,h] of [[390,844],[844,390]]){
  assert.equal(grade(true,'low',w,h,3),0);
  for(const mode of ['auto','high']){
   const n=grade(true,mode,w,h,3);
   assert.ok(n>0&&n<.58);
  }
 }
 assert.ok(grade(false,'high',1280,720,1)>.58);
 assert.equal(grade(false,'high',3840,2160,1),2);
 assert.match(courtFinish,/detailTier>0\..*reflection<.5.*climate>15.5/);
 assert.match(courtFinish,/engraving>.5&&detailTier>.58\)\{[^}]*textureGrad\(cuts/);
 assert.equal(courtFinish.match(/texture\w*\(/g).length,1);
 const scene=readFileSync(new URL('./dist/shrine/cinema-stage.mjs',import.meta.url),'utf8');
 assert.match(scene,/reel.act===3\?[^;]+courtFinish:''/);
});
