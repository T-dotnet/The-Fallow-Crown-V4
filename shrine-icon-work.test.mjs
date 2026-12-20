import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Group,MeshBasicMaterial,Vector3} from './dist/shrine/vendor/three.module.min.js';
import {Forge,rng,STONE,METAL,GLAZE,MOSAIC} from './dist/shrine/forge.mjs';
import {markFacings,iconWork} from './dist/shrine/icon-work.mjs';
import {surfaceDetail,rasterSize} from './dist/shrine/resolution.mjs';
import {buildRoad} from './dist/shrine/road-islands.mjs';
import {roadBoard} from './dist/shrine/road-board.mjs';
import {ford} from './dist/shrine/road-ford.mjs';
import {granaryDome} from './dist/shrine/winter-weighhouse.mjs';
import {fitPanels} from './dist/varda/land-finish.mjs';
import {dome} from './dist/lantern/finale-craft.mjs';

test('Ford stamps only blank architectural faces, preserving the icon, flags and moving wheel',()=>{
 const art={solids:new Group(),actors:new Group(),paint:new MeshBasicMaterial(),
  u:{flame:{value:new Vector3()},beacon:{value:0},sea:{value:.032}}};
 buildRoad(art,roadBoard('ford'),ford);
 const meshes=[...art.solids.children,...art.actors.children];
 const before=meshes.map(m=>m.geometry.attributes.uv.array.slice());
 markFacings(art.solids,art.paint);
 const tags=new Map();
 let icons=0;
 for(const [index,mesh] of meshes.entries()){
  const {uv,surface}=mesh.geometry.attributes,original=before[index];
  if(mesh.parent===art.actors){assert.deepEqual(uv.array,original);continue}
  for(let i=0;i<uv.count;i++){
   const tag=surface.getX(i),u=uv.getX(i),v=uv.getY(i);
   if(tag===MOSAIC)icons++;
   if(original[i*2]===u&&original[i*2+1]===v)continue;
   assert.ok([STONE,METAL,GLAZE].includes(tag));
   assert.ok(u>4&&v>4&&original[i*2]===0&&original[i*2+1]===0);
   tags.set(tag,(tags.get(tag)||0)+1);
  }
 }
 assert.ok(icons>0&&tags.get(STONE)>1000&&tags.get(METAL)>100&&tags.get(GLAZE)>100);
 const versions=meshes.map(m=>m.geometry.attributes.uv.version);
 markFacings(art.solids,art.paint);
 assert.deepEqual(meshes.map(m=>m.geometry.attributes.uv.version),versions);
});

test('Scales and Crown Dam roof stamps wrap each tapered cap, retaining the earlier court panels',()=>{
 for(const metal of [false,true]){
  const m=new Forge(),root=new Group(),paint=new MeshBasicMaterial();
  if(metal)dome(m,rng(15),[0,0,0],1.3,1.8);
  else granaryDome(m,rng(15));
  const mesh=m.bake(root,paint),other=m.bake(root,new MeshBasicMaterial());
  if(metal)fitPanels(root,paint);
  const {uv,surface}=mesh.geometry.attributes,original=uv.array.slice();
  markFacings(root,paint);
  assert.ok(other.geometry.attributes.uv.array.every(n=>n===0));
  let faces=0;
  for(let i=0;i<uv.count;i++){
   if(original[i*2]<0){
    assert.equal(uv.getX(i),original[i*2]);
    assert.equal(uv.getY(i),original[i*2+1]);
   }
   if(uv.getX(i)<=4)continue;
   assert.ok(surface.getX(i)===METAL||!metal&&surface.getX(i)===GLAZE);
   for(const axis of ['getX','getY']){
    const a=uv[axis](i),size=Math.floor(a);
    assert.ok(size>4);
    assert.ok([.0625,.9375].includes(a-size));
    assert.equal(size,Math.floor(uv[axis](i-i%3)));
   }
   faces++;
  }
  assert.ok(faces>96*6);
 }
});

test('Lintel stamps keep the same proportions on upright and turned court and road stone',()=>{
 const corners=[[0,0,0],[1.125,0,0],[1.125,.21875,0],[0,.21875,0]];
 for(const court of [false,true])for(const turn of [false,true]){
  const m=new Forge(),root=new Group(),paint=new MeshBasicMaterial();
  const face=turn?[...corners.slice(1),corners[0]]:corners;
  m.quad(...face,'685245',STONE);
  m.quad(...face,'685245',STONE,null,[[1.5,1.5],[2.5,1.5],[2.5,2.5],[1.5,2.5]]);
  const mesh=m.bake(root,paint),uv=mesh.geometry.attributes.uv,prior=uv.array.slice(12);
  if(court)fitPanels(root,paint);
  markFacings(root,paint);
  assert.deepEqual(uv.array.slice(12),prior);
  const points=[];
  for(let i=0;i<6;i++){
   let u=uv.getX(i),v=uv.getY(i);
   assert.ok(court?u<-2&&v<-2:u>4&&v>4);
   if(turn)[u,v]=[v,u];
   const encoded=[Math.abs(u),Math.abs(v)];
   assert.deepEqual(encoded.map(x=>(Math.floor(x)-(court?0:4))/64),[1.125,.21875]);
   points.push(encoded.map(x=>((x%1)-.5)/.875));
  }
  assert.deepEqual(points,[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,-.5],[.5,.5],[-.5,.5]]
   .map(pair=>turn?pair.reverse():pair));
 }
});

test('Resolved leaf work uses the existing samples and skips mobile, compact and mirror passes',()=>{
 const source=readFileSync(new URL('./dist/shrine/lacquer.mjs',import.meta.url),'utf8');
 assert.doesNotMatch(iconWork,/\b(texture\w*|sampler\w*|gl_FragCoord)\b/);
 assert.match(source,/if\(!marked&&u\.detailTier\.value>\.58&&solids\.children\.length\)\{\s*markFacings\(solids,paint\)/);
 for(const fn of ['millStream','chasedPanel','mineralLeaf','lintel'])
  assert.match(source,new RegExp('detailTier>\\.58&&reflection<\\.5[^;]{0,160}c='+fn+'\\('));
 for(const mode of ['auto','high','low','balanced'])for(const ratio of [1,2,3]){
  const device=rasterSize(414,896,{ratio,mode,coarse:true});
  assert.ok(surfaceDetail(device,true)<.58);
 }
 assert.ok(surfaceDetail(rasterSize(1280,800,{mode:'high'}))>.58);
});
