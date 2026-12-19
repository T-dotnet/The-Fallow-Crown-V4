import test from 'node:test';
import assert from 'node:assert/strict';
import {brushAffine,paintTiles} from './dist/glassfen-paint.mjs';

test('brush texture follows rotated and stretched mesh triangles',()=>{
 const uv=[1,2,5,4,0,9],xy=[10,20,71,35,-6,57];
 const [a,b,c,d,e,f]=brushAffine(uv,xy);
 for(let i=0;i<6;i+=2){
  assert.ok(Math.abs(a*uv[i]+c*uv[i+1]+e-xy[i])<1e-8);
  assert.ok(Math.abs(b*uv[i]+d*uv[i+1]+f-xy[i+1])<1e-8);
 }
 assert.equal(brushAffine([1,1,2,2,3,3],xy),null);
});

test('landscape atlas changes only environment surfaces and keeps high-resolution crops isolated',()=>{
 const document={createElement(){
  const stamps=[];
  return {stamps,getContext:()=>({fillRect(){},save(){},restore(){},translate(){},rotate(){},scale(){},beginPath(){},ellipse(){},fill(){},drawImage(...p){stamps.push(p);}})};
 }};
 const prior={naturalWidth:1536,naturalHeight:1024};
 const landscape={naturalWidth:1536,naturalHeight:1024};
 const tiles=paintTiles(document,null,null,prior,landscape);
 for(const [index,name] of ['earth','stone','wood','water','foliage'].entries()){
  const tile=tiles[name];
  assert.equal(tile.width,512);
  assert.equal(tile.stamps.length,4);
  const [image,x,y,w,h]=tile.stamps[0];
  assert.equal(image,landscape);
  assert.equal(x,index%3*512+9); assert.equal(y,Math.floor(index/3)*512+9);
  assert.equal(w,494); assert.equal(h,494);
 }
 assert.equal(tiles.steel.width,256);
 assert.equal(tiles.steel.stamps[0][0],prior);
 assert.equal(paintTiles(document,null,null,prior,null).wood.stamps[0][0],prior);
 const story=paintTiles(document,null,null,prior,landscape,true);
 assert.equal(story.steel.width,512);
 assert.equal(story.steel.stamps[0][0],landscape);
 assert.equal(story.steel.stamps[0][1],1033);
});
