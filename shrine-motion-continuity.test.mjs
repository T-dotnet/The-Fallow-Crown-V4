import {test} from 'node:test';
import assert from 'node:assert/strict';
import {soldier} from './dist/shrine/figures.mjs';
import {recruit} from './dist/shrine/companions.mjs';
import {animate} from './dist/shrine/motion.mjs';
import {Quaternion,Vector3} from './dist/shrine/vendor/three.module.min.js';

function sample(a,event,t,part){
 animate(a,1.5+t,event,t);
 a.root.updateMatrixWorld(true);
 return {q:part.getWorldQuaternion(new Quaternion()),p:part.getWorldPosition(new Vector3())};
}

test('Bows and hammers settle without changing rotation arcs as the torso falls',()=>{
 for(const id of ['extra','archer','smith']){
  const a=id==='extra'?soldier(id,{}):recruit(id,{});
  const event={actor:'mara',kind:'strike',hits:[id],defeated:[id]};
  let last=sample(a,event,.74,a.sword);
  // Closely spaced samples straddle the old shortest-arc reversal.
  for(let i=1;i<=32;i++){
   const pose=sample(a,event,.74+i*.005,a.sword);
   assert.ok(pose.q.angleTo(last.q)<.22,id+' wrist flipped on landing');
   assert.ok(pose.p.distanceTo(last.p)<.045,id+' weapon jumped on landing');
   last=pose;
  }
  const held=sample(a,event,1,a.sword);
  sample(a,event,.72,a.sword);
  assert.deepEqual(sample(a,event,1,a.sword),held);
 }
});

test('Strike, block, fire and hurt poses join their neighbours and replay at the same position',()=>{
 const a=soldier('mara',{});
 for(const [kind,t,part] of [['strike',.46,a.sword],['parry',.455,a.guard],['ember',.452,a.sword],['spear',.46,a.neck]]){
  const event=kind==='spear'?{actor:'mire',kind,hits:['mara']}:{actor:'mara',kind};
  const before=sample(a,event,t-.0001,part),at=sample(a,event,t,part),after=sample(a,event,t+.0001,part);
  assert.ok(before.p.distanceTo(after.p)<.003,kind+' position');
  assert.ok(before.q.angleTo(after.q)<.006,kind+' rotation');
  // A sudden change in velocity at the start of recoil reads as a twitch.
  assert.ok(before.p.lerp(after.p,.5).distanceTo(at.p)<.00001,kind+' impulse');
  sample(a,event,.88,part);
  assert.deepEqual(sample(a,event,t,part),at);
 }
});
