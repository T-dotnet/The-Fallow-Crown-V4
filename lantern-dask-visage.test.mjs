import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,DoubleSide,MeshBasicMaterial,Raycaster,Vector3} from './dist/shrine/vendor/three.module.min.js';
import {ENEMY} from './dist/shrine/forge.mjs';
import {visage} from './dist/shrine/foreshore-granary-visage.mjs';

// Cast against the entire head. This also detects a moustache over the
// speaking lips, or a forelock clipping either eye in the Daybreak film.
test('Dask’s lips and eyes stay on the moving portrait, hair stays on its own brushwork',()=>{
 const root=new Group(),pose=visage({paint:new MeshBasicMaterial({side:DoubleSide})},root);
 const part=root.getObjectByName('Oran Dask · the man behind the seal');
 const {position,surface,uv}=part.geometry.attributes;
 root.updateMatrixWorld(true);
 const at=(x,y)=>{
  const ray=new Raycaster(new Vector3(.001*x,.001*y,.4),new Vector3(0,0,-1));
  const hit=ray.intersectObject(part)[0];
  assert.equal(surface.getX(hit.face.a),ENEMY,'covered at '+[x,y]);
  return hit;
 };
 pose(.68,0,0);
 const hair=at(-54,236).uv.clone();
 assert.ok(hair.y>.912&&hair.y<1);
 const eyes=[-41,41].map(x=>at(x,149));
 assert.ok(eyes.every(hit=>hit.point.z>.083&&hit.point.z<.11));
 assert.ok(at(0,100).point.z>eyes[0].point.z+.034);
 const beard=at(0,28);
 assert.ok(beard.uv.y>.912);
 const jaw=beard.face.a,rest=position.getY(jaw);
 for(const [time,order,lost,row] of [[.68,0,0,0],[4,0,0,1],[.68,.52,0,2],[.68,0,1,1],[.68,0,0,0]]){
  pose(time,order,lost);
  for(const x of [-41,41]){
   const {uv}=at(x,149);
   assert.ok(Math.abs(uv.x-(.5+x/288))<1e-5);
   assert.ok(Math.abs(uv.y*3-row-149/320)<1e-5);
  }
  const lip=at(0,54).uv;
  assert.equal(Math.floor(3*lip.y),row);
  assert.ok(Math.abs((3*lip.y-row)*320-54)<2.5);
  assert.deepEqual(at(-54,236).uv,hair);
  if(row===2)assert.ok(position.getY(jaw)<rest-.002);
  else assert.equal(position.getY(jaw),rest);
 }
 // Changing expression must not re-upload the static locks.
 assert.ok(uv.updateRanges.length>0&&uv.updateRanges.every(r=>r.start+r.count<uv.array.length));
});
