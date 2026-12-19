import test from 'node:test';
import assert from 'node:assert/strict';
import {arrowTarget,cameraFrame} from './dist/shrine/controls.mjs';
import {start,targets} from './dist/shrine/rules.mjs';
import {createProfile} from './dist/shrine/jobs.mjs';
import {place,tactical,resetView,axes,people} from './dist/shrine/director.mjs';
import {group,sub,shift,dot} from './dist/shrine/forge.mjs';
import {createGrid} from './dist/shrine/grid.mjs';

test('Arrow keys track screen directions after rotation and skip the current square',()=>{
 const projected={A:[20,18],B:[40,18],C:[20,1],D:[21,42],E:[4,17]};
 const origin='A';
 const keys=['ArrowRight','ArrowUp','ArrowDown','ArrowLeft'];
 const map=id=>projected[id];
 const turned=id=>{const [x,y]=map(id);return [-y,x]};
 const actions=project=>keys.map(key=>arrowTarget(projected,origin,key,project,true));
 assert.deepEqual(actions(map),['B','C','D','E']);
 assert.deepEqual(actions(turned),['C','E','B','D']);
});

test('A sparse legal set opens a preview once, then stops at the edge',()=>{
 const project=id=>({A:[9,7],B:[9,2],C:[9,1]})[id];
 const choices={B:true,C:true};
 assert.equal(arrowTarget(choices,'A','ArrowDown',project),'B');
 assert.equal(arrowTarget(choices,'B','ArrowUp',project,true),'C');
 assert.equal(arrowTarget(choices,'C','ArrowUp',project,true),'');
 assert.equal(arrowTarget({B:true},'B','ArrowDown',project,true),'');
 assert.equal(arrowTarget({},'A','ArrowDown',project),'');
});

test('Discrete camera moves settle exactly, crossing the yaw seam by the short arc',()=>{
 const from={yaw:3.12,tilt:.5,zoom:1,pan:[-1,2,3]};
 const to={yaw:-3.12,tilt:.8,zoom:2.4,pan:[1,0,0]};
 assert.equal(cameraFrame(from,to,0),from);
 assert.equal(cameraFrame(from,to,1),to);
 let prev=from;
 for(let i=1;i<30;i++){
  const frame=cameraFrame(from,to,i/30);
  assert.ok(frame.yaw>prev.yaw&&frame.yaw<3.17);
  assert.ok(frame.zoom>prev.zoom&&frame.zoom<to.zoom);
  assert.ok(frame.tilt>prev.tilt&&frame.tilt<to.tilt);
  assert.ok(frame.pan[0]>prev.pan[0]&&frame.pan[1]<prev.pan[1]);
  prev=frame;
 }
});

test('Tapping a torso on the opening move grid selects the fighter instead of the terrace behind it',()=>{
 const s=start({...createProfile(),party:['archer','mage']});
 assert.equal(s.allies.length,2);
 const choices=targets(s,'move');
 for(const [w,h,bars] of [
  [390,844,{top:155,bottom:241,left:0,right:0}],
  [1100,720,{top:54,bottom:144,left:90,right:61}]
 ]){
  const lens=tactical(resetView(w,h),w,h,bars,s.at);
  const a=axes(lens.yaw,lens.pitch);
  const project=p=>{
   const d=sub(p,lens.look);
   return [w/2+w*dot(a.right,d)/lens.span,h/2-w*dot(a.up,d)/lens.span,-dot(d,a.toward)];
  };
  const grid=createGrid({hidden:group(),gl:{domElement:{clientWidth:w}},project});
  for(const u of people(s)){
   const [x,y]=project(shift(place(s,u.at),0,u.id==='thorn'?.55:.75));
   const hit=grid.pick({s,choices},Math.round(x),Math.round(y),lens);
   assert.equal(hit?.id,u.at,w+' × '+h+' '+u.id);
  }
 }
});
