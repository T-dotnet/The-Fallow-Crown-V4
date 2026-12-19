import {test} from 'node:test';
import assert from 'node:assert/strict';
import {battleFocus,followAction} from './dist/v2/action-camera.mjs';
import {makeActionFocus} from './dist/shrine/action-focus.mjs';
import {screenPoint} from './dist/v2/framing.mjs';

const view={look:[1.2,.9,.13],yaw:-.47,pitch:.51,span:16.5};
const squares={A:[-1.6,.5,-2.3],B:[-.6,.5,-2.3],C:[.4,.74,-2.3],D:[1.4,.74,-2.3]};
const hit={kind:'strike',from:'A',to:'B',actor:'mara',hits:[{id:'mire',at:'B',dead:false}]};
const fire={kind:'art',order:'ember',actor:'mara',from:'A',to:'D',hits:[{id:'mire',at:'D'}]};
const move={kind:'move',actor:'mara',from:'A',to:'C',path:['A','B','C']};
const sample={point:id=>squares[id],time:1,auto:true,cinema:true};

test('Desktop Auto uses action shots in the initiative campaign and standalone editions only',()=>{
 for(const edition of [undefined,2,'2','3']){
  const on={...sample,edition};
  assert.ok(followAction(on));
  for(const override of [{cinema:false},{reduce:true},{auto:false},{edition:1},{edition:'1'}]){
   assert.equal(followAction({...on,...override}),false);
  }
  assert.equal(followAction({...on,phone:true,auto:false}),true);
 }
});

for(const [width,height] of [[1055,979],[1440,900],[2560,1440],[3840,2160],[3440,1440]]){
 test(width+'px desktop Auto closes on a regular hit and holds between orders',()=>{
  for(const event of [hit,move,fire]){
   const f=battleFocus(),frame=(progress,ev=event)=>f.follow(view,{...sample,width,height,progress,event:ev});
   assert.equal(frame(0),view);
   const early=frame(.115),close=frame(.5);
   assert.ok(close.span<early.span&&early.span<view.span);
   assert.ok(view.span/close.span>1.65);
   for(const at of event.path||[event.from,event.to]){
    for(const dy of [0,1.66]){
     const [x,y,z]=squares[at],p=screenPoint([x,y+dy,z],close,width,height);
     assert.ok(p[0]>35&&p[0]<width-35&&p[1]>40&&p[1]<height-80);
    }
   }
   assert.equal(frame(1),close);
   assert.equal(f.follow(view,{...sample,width,height,time:2}),close);
   assert.equal(frame(.6,{kind:'recovery'}),close);
   assert.equal(f.follow(view,{...sample,width,height,auto:false,time:3}),view);
   assert.equal(f.live,false);
  }
 });
}
test('Mobile cuts are unchanged and manual camera input interrupts desktop Auto',()=>{
 const f=battleFocus(),mobile=makeActionFocus();
 for(const event of [move,hit,undefined,fire]){
  for(const progress of [0,.16,.51,.98]){
   const options={...sample,width:390,height:844,phone:true,event,progress};
   assert.deepEqual(f.follow(view,options),mobile.follow(view,options));
  }
 }
 f.reset();
 const desktop=time=>f.follow(view,{...sample,width:1728,height:1117,time,event:hit,progress:.51});
 assert.notEqual(desktop(1),view);
 f.interrupt(1.3);
 assert.equal(desktop(2),view);
 assert.notEqual(desktop(4),view);
});
