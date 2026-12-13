import assert from 'node:assert/strict';
import {wide,frame,position} from './dist/action-camera.mjs';
const p=[{x:205,y:340},{x:380,y:312}];
const target=frame(p);
assert.ok(target[2]<wide[2]);assert.ok(p.every(x=>x.x>=target[0]&&x.x<=target[0]+target[2]));
const spec={from:wide,target,duration:370,path:[]};
assert.deepEqual(position(spec,0),wide);
assert.ok(position(spec,180)[2]<wide[2]);
assert.deepEqual(position(spec,450),wide);
for(const t of [0,80,170,260,340,420]){
 const r=position({...spec,path:p},t);
 assert.ok(r[2]<=1000&&r[0]>=0&&r[1]>=0&&r[0]+r[2]<=1000&&r[1]+r[3]<=563);
}
console.log('Wide planning, action reframing, path tracking, safe framing and wide return verified.');
