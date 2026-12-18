import test from 'node:test';
import assert from 'node:assert/strict';
import {brushAffine} from './dist/glassfen-paint.mjs';

test('brush texture follows rotated and stretched mesh triangles',()=>{
 const uv=[1,2,5,4,0,9],xy=[10,20,71,35,-6,57];
 const [a,b,c,d,e,f]=brushAffine(uv,xy);
 for(let i=0;i<6;i+=2){
  assert.ok(Math.abs(a*uv[i]+c*uv[i+1]+e-xy[i])<1e-8);
  assert.ok(Math.abs(b*uv[i]+d*uv[i+1]+f-xy[i+1])<1e-8);
 }
 assert.equal(brushAffine([1,1,2,2,3,3],xy),null);
});
