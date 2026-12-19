import test from 'node:test';
import assert from 'node:assert/strict';
import {arrowTarget,bindOrderPresses,cameraFrame,captionPick,turnRate,wheelStep} from './dist/shrine/controls.mjs';
import {start,targets} from './dist/shrine/rules.mjs';
import {createProfile} from './dist/shrine/jobs.mjs';
import {place,unitPlace,tactical,resetView,axes,people} from './dist/shrine/director.mjs';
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

test('Taps through the end of a nameplate can preview a lit tile but cannot confirm it',()=>{
 const labels=[{x:100,y:100,w:60,h:17,node:{dataset:{unit:'archer'}}}];
 const tap=(x,choices={B5:[]})=>captionPick(labels,x,100,{id:'B5',at:true,gap:4},choices);
 assert.deepEqual(tap(100),{id:'archer',covered:true});
 assert.deepEqual(tap(119),{id:'',covered:true});
 assert.deepEqual(tap(119,{}),{id:'archer',covered:true});
 assert.deepEqual(tap(131),{id:'',covered:false});
});

function presses(){
 const events=()=>{
  const handlers={};
  return {
   addEventListener(name,fn){handlers[name]=fn},
   send(type,target,pointerId=1,x=75,detail=1){
    const e={type,target,pointerId,clientX:x,clientY:100,pointerType:'touch',detail,
     preventDefault(){this.prevented=true},stopImmediatePropagation(){this.blocked=true}};
    handlers[type](e);return e;
   }
  };
 };
 const view=events(),doc={...events(),defaultView:view},root={...events(),ownerDocument:doc};
 const canvas={},button={dataset:{do:'confirm'},closest(){return this}};
 const vm={s:{},mode:'move',review:{},busy:false,auto:false};
 let count=0;
 const guard=bindOrderPresses(root,canvas,vm,()=>count++);
 return {vm,guard,canvas,button,view,root,cancelled:()=>count};
}

test('Camera pinches remain available, but a contact on both Confirm and the board cancels both',()=>{
 for(const buttonFirst of [false,true]){
  const {canvas,button,root,view,guard,cancelled}=presses();
  root.send('pointerdown',canvas,1);root.send('pointerdown',canvas,2);
  assert.ok(guard.active&&!guard.blocked(2));
  view.send('pointerup',canvas,2);view.send('pointerup',canvas,1);
  assert.equal(cancelled(),0);
  const [a,b]=buttonFirst?[button,canvas]:[canvas,button];
  root.send('pointerdown',a,1);root.send('pointerdown',b,2);
  assert.ok(cancelled()>0&&guard.blocked(1)&&guard.blocked(2));
  view.send('pointerup',a,1);view.send('pointerup',b,2);
  assert.ok(!guard.active);
  assert.ok(root.send('click',button).blocked);
  assert.ok(!root.send('click',button,1,75,0).blocked);
  root.send('pointerdown',button);view.send('pointerup',button);
  assert.ok(!root.send('click',button).blocked);
 }
});

test('A swiped, cancelled or outdated HUD contact cannot execute a command',()=>{
 const {canvas,button,root,view,vm,cancelled}=presses();
 for(const interrupt of [
  ()=>view.send('pointermove',button,1,100),()=>view.send('pointercancel',button),
  ()=>view.send('lostpointercapture',button),()=>view.send('resize',view),
  ()=>{vm.review={}},()=>{vm.s={}},()=>{vm.mode='ember'}
 ]){
  root.send('pointerdown',button);
  interrupt();view.send('pointerup',button);
  assert.ok(root.send('click',button).blocked);
 }
 const before=cancelled();
 root.send('pointerdown',canvas);vm.s={};view.send('pointerup',canvas);
 assert.equal(cancelled(),before+1);
 button.dataset.do='auto';vm.auto=true;
 root.send('pointerdown',button);vm.s={};view.send('pointerup',button);
 assert.ok(!root.send('click',button).blocked,'Auto can still be stopped across activations');
});

test('Sideways trackpad swipes turn the camera without coupling vertical jitter to zoom',()=>{
 const swipe=(deltaX,deltaY,deltaMode=0)=>wheelStep({deltaX,deltaY,deltaMode},740);
 assert.deepEqual(swipe(53,5),{orbit:53,ratio:1});
 assert.deepEqual(swipe(-3,.5),{orbit:-3,ratio:1});
 assert.deepEqual(swipe(2,64),swipe(0,4,1));
 assert.deepEqual(swipe(0,1,2),swipe(0,260));
 assert.equal(swipe(0,-153).orbit,0);
 assert.ok(swipe(0,-153).ratio>1.3);
 assert.equal(turnRate(1),.008);
 assert.ok(.004<turnRate(3.55)&&turnRate(3.55)<turnRate(1));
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

test('Tapping a face or torso on the move grid selects the fighter instead of the terrace behind it',()=>{
 const s=start({...createProfile(),party:['archer','mage']});
 assert.equal(s.allies.length,2);
 const choices=targets(s,'move');
 for(const [w,h,bars,turn=0,zoom=1] of [
  [390,844,{top:155,bottom:241,left:0,right:0}],
  [1100,720,{top:54,bottom:144,left:90,right:61}],
  [832,767,{top:53,bottom:125,left:91,right:58},1,2.4],
  [832,767,{top:53,bottom:125,left:91,right:58},7,1.32]
 ]){
  const cam=resetView(w,h);cam.yaw+=turn*Math.PI/4;cam.zoom=zoom;
  const lens=tactical(cam,w,h,bars,s.at);
  const a=axes(lens.yaw,lens.pitch);
  const project=p=>{
   const d=sub(p,lens.look);
   return [w/2+w*dot(a.right,d)/lens.span,h/2-w*dot(a.up,d)/lens.span,-dot(d,a.toward)];
  };
  const grid=createGrid({hidden:group(),gl:{domElement:{clientWidth:w}},project});
  for(const u of people(s))for(const dy of [0,.37,.49]){
   const [x,y]=project(shift(place(s,u.at),0,dy+(u.id==='thorn'?.55:.75)));
   if(x<bars.left||x>w-bars.right||y<bars.top||y>h-bars.bottom)continue;
   const hit=grid.pick({s,choices},Math.round(x),Math.round(y),lens);
   assert.equal(hit?.id,u.at,w+' × '+h+' '+u.id);
  }
 }
});


test('A tap on Mara as she stands clear of the B5 stairs never sends her to a neighbouring tile',()=>{
 const s={...start(),at:'B5'},standing=unitPlace(s,s.at,'mara');
 assert.notDeepEqual(standing,place(s,s.at));
 const w=931,h=656,cam=resetView(w,h),choices=targets(s,'move');
 cam.zoom=2.3;
 for(let turn=0;turn<8;turn++){
  const lens=tactical({...cam,yaw:cam.yaw+turn*Math.PI/4},w,h,{top:70,bottom:136,left:0,right:56},s.at);
  const a=axes(lens.yaw,lens.pitch);
  const project=p=>{
   const d=sub(p,lens.look);
   return [w/2+w*dot(a.right,d)/lens.span,h/2-w*dot(a.up,d)/lens.span,-dot(d,a.toward)];
  };
  const grid=createGrid({hidden:group(),gl:{domElement:{clientWidth:w}},project});
  for(const height of [.75,1.12,1.23]){
   const [x,y]=project(shift(standing,0,height));
   const hit=grid.pick({s,choices},Math.round(x),Math.round(y),lens);
   assert.equal(hit?.id,'B5',turn+' · '+height);
  }
 }
});
