import test from 'node:test';
import assert from 'node:assert/strict';
import {Worker,isMainThread,workerData} from 'node:worker_threads';

// Board choice is fixed when the game page loads. Give each regression
// the same fresh module graph, with insets measured by tools/qa/v1-camera.cjs.
if(isMainThread){
 for(const [id,w,h,top,bottom,left,right] of [
  ['glassfen',390,844,108,217,0,0],['ford',844,390,48,113,80,56],
  ['bell',320,568,184,217,0,0],['kiln',1280,800,70,144,116,66],
  ['rope',320,568,105,224,0,0],['thresh',844,390,78,113,84,56],
 ]){
  test(id+' · camera framing and motion at '+w+'×'+h,()=>new Promise((resolve,reject)=>{
   const worker=new Worker(new URL(import.meta.url),{workerData:{id,w,h,top,bottom,left,right}});
   worker.once('error',reject);
   worker.once('exit',code=>code?reject(new Error('Camera test failed on '+id)):resolve());
  }));
 }
}else{
 const {id,w,h,top,bottom,left,right}=workerData;
 globalThis.location={search:'?battle='+id};
 const D=await import('./dist/shrine/director.mjs');
 const B=await import('./dist/shrine/board.mjs');
 const {start,issue,targets}=await import('./dist/shrine/encounter.mjs');
 const {dot,sub,shift,group}=await import('./dist/shrine/forge.mjs');
 const boss=B.thresher?await import('./dist/shrine/thresher-director.mjs'):
  B.bell?await import('./dist/shrine/bell-director.mjs'):null;
 const view=boss?.bellView||D.tactical;
 const camera=D.resetView(w,h),bars={top,bottom,left,right};
 assert.equal(B.mapId,id);
 for(let i=0;i<8;i++){
  const yaw=camera.yaw+i*Math.PI/4;
  for(const zoom of [1,1.32,1.32**2,3.55]){
   for(const tile of B.field){
    const v=view({...camera,yaw,zoom},w,h,bars,tile.id);
    const axes=D.axes(v.yaw,v.pitch);
    for(const dy of [.046,1.33]){
     const p=sub(shift(B.point(tile.id),0,dy),v.look);
     const x=w/2+w*dot(p,axes.right)/v.span,y=h/2-w*dot(p,axes.up)/v.span;
     assert.ok(Math.min(x-left,w-right-x,y-top,h-bottom-y)>2,
      id+' '+tile.id+' under HUD on turn '+i+' at '+zoom+'x');
    }
   }
  }
 }
 const initial=start(),choices=targets(initial,'move'),destination=Object.keys(choices).at(-1);
 const {createGrid}=await import('./dist/shrine/grid.mjs');
 const {lockZoom}=await import('./dist/shrine/touch.mjs');
 let lens,axes,giant;
 if(boss){
  const T=await import('./dist/shrine/vendor/three.module.min.js');
  const {colossus}=B.thresher?await import('./dist/shrine/thresher-rig.mjs'):await import('./dist/shrine/colossus.mjs');
  const U=value=>({value}),vec=()=>U(new T.Vector3());
  giant=colossus({actors:group(),hidden:group(),paint:new T.MeshBasicMaterial(),
   u:{sea:U(0),beacon:U(0),hit:U(0),flame:vec(),spell:vec(),energy:vec()}});
  giant.update({time:2.4,parts:Object.fromEntries(initial.foes.map(u=>[u.id,u]))});
  giant.root.updateMatrixWorld(true);
 }
 const project=p=>{
  const delta=sub(p,lens.look);
  return [w/2+w*dot(delta,axes.right)/lens.span,h/2-w*dot(delta,axes.up)/lens.span,-dot(delta,axes.toward)];
 };
 const grid=createGrid({hidden:group(),gl:{domElement:{clientWidth:w}},project});
 const gridPoint=key=>{
  const p=B.point(key);
  p[1]=Math.max(D.floorAt(initial,key),D.tide(initial))+.046;
  return p;
 };
 // Cells on different terraces can share pixels. Rotation and a wheel or
 // pinch gesture must keep the same legal centre under the pointer.
 for(let i=0;i<8;i++){
  const cam={...camera,yaw:camera.yaw+i*Math.PI/4};
  lens=view(cam,w,h,bars,initial.at);axes=D.axes(lens.yaw,lens.pitch);
  for(const key of Object.keys(choices)){
   const [x,y]=project(gridPoint(key));
   const hit=grid.pick({s:initial,choices},Math.round(x),Math.round(y),lens,false,giant);
   assert.equal(hit?.id,key,'Wrong terrace under '+key);
  }
  const [x,y]=project(gridPoint(destination));
  cam.zoom=1.32;
  cam.pan=lockZoom(cam.pan,lens,view(cam,w,h,bars,initial.at),{x,y},{x,y},w,h);
  lens=view(cam,w,h,bars,initial.at);
  assert.equal(grid.pick({s:initial,choices},x,y,lens,true,giant)?.id,destination);
  // A spell may target a figure or the ground behind it. The central body
  // tap and the neighbouring lit square must both remain reachable.
  const all=Object.fromEntries(B.field.map(t=>[t.id,[]]));
  for(const unit of D.people(initial)){
   const part=giant&&initial.foes.some(u=>u.id===unit.id);
   const anchors=part?[giant.anchor(unit.id)]:[shift(D.place(initial,unit.at),0,unit.id==='thorn'?.55:.75)];
   if(unit.id==='halo')anchors.push(giant.anchor('face'));
   for(const p of anchors){
    const [u,v]=project(p);
    for(const strict of [false,true]){
     const hit=grid.pick({s:initial,choices:all},u,v,lens,strict,giant);
     assert.equal(hit?.id,unit.at,'Missed '+unit.id+' while zoomed');
     if(part)assert.equal(hit?.part,unit.id);
    }
   }
  }
  for(const tile of B.field){
   const [u,v]=project(gridPoint(tile.id));
   assert.equal(grid.pick({s:initial,choices:all},u,v,lens,false,giant)?.id,tile.id);
  }
 }
 // The last frame of the animation must already match the new turn.
 const step=issue(initial,'move',destination).events[0];
 for(const zoom of [1.32,3.55]){
  const cam={...camera,zoom,pan:[.16,0,-.11]};
  const wide=view(cam,w,h,bars,initial.at);
  const expected=view(cam,w,h,bars,step.frame.at);
  for(const power of [0,1]){
   const args=[wide,initial,step,D.samplePose(initial,step,1),1,w/h,power,false];
   const final=boss?boss.bellScene(giant,...args):D.cinematic(...args);
   assert.ok(Math.hypot(...sub(final.look,expected.look))<1e-8,'Camera jumped after movement');
  }
 }
 if(id==='kiln'){
  const {routes}=await import('./tools/qa/v1-camera-routes.mjs');
  let s=start(),heads=D.headings(),seen=0;
  for(const cmd of routes.kiln.solo.split(' ')){
   const result=issue(s,...cmd.split('.'));
   for(const e of result.events){
    if(e.kind==='beacon'){
     const wide=view(camera,w,h,bars,s.at);
     let last=wide;
     for(let frame=0;frame<=144;frame++){
      const t=frame/144,poses=D.samplePose(s,e,t,heads);
      const shot=D.cinematic(wide,s,e,poses,t,w/h);
      assert.ok(Math.abs(D.angle(last.yaw,shot.yaw,1)-last.yaw)<.2,'Camera reversed at '+e.from);
      last=shot;
     }
     seen++;
    }
    heads=D.direction(e,heads);s=e.frame;
   }
   s=result.state;
  }
  assert.equal(seen,2);
 }
 if(boss){
  const s=start(),poses=D.samplePose(s),wide=view(camera,w,h,bars,s.at);
  const e={kind:'arrow',hits:['heart'],actor:'mara',from:s.at,to:B.goal,defeated:[]};
  const aim=x=>boss.bellScene({anchor:()=>[x,2,-1]},wide,s,e,poses,.468,w/h,1,false);
  assert.ok(Math.abs(aim(-.001).yaw-aim(.001).yaw)<.01,'Joint sway flipped the shoulder on impact');
  const hit={...e,kind:'strike'};
  const lens=y=>boss.bellScene({anchor:()=>[0,y,-1]},wide,s,hit,poses,.46,w/h,1,false);
  assert.equal(lens(1.9).span,lens(2.6).span,'A joint recoil changed magnification on contact');
  assert.notEqual(lens(1.9).look[1],lens(2.6).look[1],'The impact lost its live target');
 }
 const pose={pos:[0,0,0],yaw:1};
 const lenses=['mara','thorn','fallen'].map(unit=>zoom=>D.inspection({...pose,dead:unit==='fallen'},unit,w/h,0,zoom,0));
 if(boss)lenses.push(zoom=>boss.reliquary({anchor:id=>id==='face'?[0,5,0]:[0,6,0]},'halo',w/h,0,zoom,0));
 for(const lens of lenses){
  let last=lens(.67);
  for(let i=68;i<=270;i++){
   const v=lens(i/100);
   assert.ok(v.span<last.span&&v.span>.94*last.span,'Pinch jumped or reversed while zooming in');
   assert.ok(Math.hypot(...sub(v.look,last.look))<.025,'Pinch jumped between subjects');
   last=v;
  }
 }
}
