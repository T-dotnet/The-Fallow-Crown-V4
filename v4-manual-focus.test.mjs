import test from 'node:test';
import assert from 'node:assert/strict';

test('Archive Focus follows the manual move, Undo, the enemy response and the next hero until Home',async t=>{
 const size=[1280,800],bounds={left:12,right:64,top:80,bottom:148},sea=.032;
 const dataset={illumination:'v4',edition:'v3',campaign:'true',encounter:'campaign'};
 const location=new URL('https://crown.invalid/v4/acts/battle.html?battle=archive&capture');
 const window={addEventListener(){}},load={dataset:{},hidden:true};
 const canvas={clientWidth:size[0],clientHeight:size[1],addEventListener(){},closest(){return this}};
 const nodes={'#court':canvas,'#load':load,'#play':{setAttribute(){}},'#load h1':{}};
 const document={documentElement:{dataset},body:{dataset:{}},defaultView:window,
  addEventListener(){},querySelector:q=>nodes[q]};
 canvas.ownerDocument=document;
 const localStorage={getItem(){return null}};
 for(const [key,value] of Object.entries({window,document,location,localStorage,addEventListener(){},requestAnimationFrame(){}})){
  const prior=Object.getOwnPropertyDescriptor(globalThis,key);
  Object.defineProperty(globalThis,key,{value,configurable:true});
  t.after(()=>prior?Object.defineProperty(globalThis,key,prior):delete globalThis[key]);
 }

 const {play}=await import('./dist/v2/play.mjs');
 const {homeAngle,screenPoint}=await import('./dist/v2/framing.mjs');
 const {point,rules}=await import('./dist/v2/edition.mjs');
 const {walkPose}=await import('./dist/v2/effects-steps.mjs');
 let drawn;
 await play({mainView:{yaw:homeAngle},
  makeScene:async()=>({art:{u:{sea:{value:sea}}},resize(){},draw(frame){drawn=frame}}),
  createHud:()=>({paper:{},bounds:()=>bounds,render(){},place(){},busy(){},phoneCommand(){}})
 });
 const game=window.choir,{send,seek,render,vm}=game;
 const project=p=>screenPoint(p,drawn.view,...size);
 const overview=game.view();
 send('focus');render();
 const origin=project(point('F8')),span=drawn.view.span;
 assert.ok(span<overview.span);
 function focused(p,tolerance){
  assert.equal(drawn.view.span,span);
  const [x,y]=project(p);
  const offset=Math.hypot(x-origin[0],y-origin[1])*span/size[0];
  assert.ok(offset<tolerance,'Projected distance from the original framing was '+offset+' tiles');
 }
 function midMove(id){
  seek(.5);
  const {state,clip:{event,progress}}=drawn;
  assert.equal(event.actor,id);
  assert.equal(event.kind,'move');
  const unit=state.units.find(u=>u.id===id);
  focused(walkPose(state,event,progress,sea,unit.face).p,.8);
 }
 send('move');send('tile','C6');
 assert.ok(vm.pending);
 send('confirm');midMove('mara');
 send('skip');render();
 focused(point('C6'),.01);
 send('undo');render();
 focused(point('F8'),.01);

 send('end');send('confirm');midMove('mire');
 send('skip');render();
 assert.equal(vm.state.active,'ivo');
 focused(point('E8'),.01);

 // A ranged enemy has no walk to trigger the handoff. This must also
 // work without cinematic cuts, when the tactical camera is the only view.
 vm.cinema=false;
 send('end');send('confirm');seek(.5);
 assert.equal(drawn.clip.event.actor,'extra');
 assert.equal(drawn.clip.event.kind,'volley');
 focused(point('E2'),.01);
 send('skip');render();
 assert.equal(vm.state.active,'sela');
 focused(point(vm.state.units.find(u=>u.id==='sela').at),.01);

 send('reset');send('move');send('tile',rules.targets(vm.state,'move')[0]);send('confirm');
 assert.equal(game.play.event.actor,'sela');
 seek(.5);
 assert.deepEqual(game.view(),overview);
 send('skip');render();
 assert.deepEqual(game.view(),overview);
});
