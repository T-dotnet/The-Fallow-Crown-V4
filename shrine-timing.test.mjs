import {test} from 'node:test';
import assert from 'node:assert/strict';
import {cadence,sampleAction} from './dist/shrine/timing.mjs';
import {cameraFrame} from './dist/shrine/controls.mjs';

test('V1 idle clock tracks refresh rate without dropping a third of the frames on minor jitter',()=>{
 for(const hz of [30,60,90,120,144]){
  let count=0;
  const due=cadence();
  for(let i=0;i<hz*3;i++)if(due(i*1000/hz+(i%2)*.12))count++;
  assert.ok(Math.abs(count-3*Math.min(hz,60))<=1,hz+' Hz produced '+count);
  assert.ok(due(3001,true));assert.ok(due(3002,true));
 }
});
test('A hitch is absorbed and repaid without a pose reversal or a permanent slow motion effect',()=>{
 const clip={progress:0,seconds:1};
 for(const t of [0,16,32,48,64])assert.equal(sampleAction(clip,t),t/1000);
 assert.equal(sampleAction(clip,164),.114);
 for(let t=180;t<999;t+=16){
  const last=clip.progress;
  assert.ok(sampleAction(clip,t)>last);
  assert.ok(clip.progress-last<.019);
 }
 assert.equal(sampleAction(clip,1000),1);
 const slow={progress:0,seconds:1};
 for(let t=0;t<=1100;t+=100)sampleAction(slow,t);
 assert.equal(slow.progress,1);
});
test('A suspended order resumes in phase and a new event advances from the transition frame',()=>{
 const clip={progress:0,seconds:.5,start:500};
 assert.equal(sampleAction(clip,516),.032);
 clip.start+=9000;
 assert.equal(sampleAction(clip,9532),.064);
});
test('Camera leaves rest and settles with matching gentle motion',()=>{
 const a={zoom:1,yaw:0,tilt:.4,pan:[0,0,0]},b={...a,pan:[1,0,0]};
 assert.ok(cameraFrame(a,b,.05).pan[0]<.01);
 assert.ok(cameraFrame(a,b,.95).pan[0]>.99);
});
