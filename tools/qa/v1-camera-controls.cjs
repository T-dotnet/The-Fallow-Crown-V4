// Run on a local dist server with WebGL enabled. Chromium drives real
// keyboard, mouse, wheel and touchscreen input against the paused game.
// node tools/qa/v1-camera-controls.cjs [base URL] [bell,rope,thresh]
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const base=(process.argv[2]||'http://127.0.0.1:3000').replace(/\/$/,'');
const maps=(process.argv[3]||'bell,rope,thresh').split(',');
const cases=[
 ['bell',320,568,['archer','mage'],'move','F7'],
 ['rope',390,844,['smith','scout'],'move-scout','G10'],
 ['thresh',844,390,['archer','mage'],'move','H9']
];
const paint=p=>p.evaluate(()=>{window.glassfen.paint()});
const read=p=>p.evaluate(()=>{
 const {vm}=window.glassfen;
 return {cam:vm.cam,selected:vm.selected,review:!!vm.review,busy:vm.busy};
});
async function verify(p,[id,width,height,party,mode,target]){
 p.setDefaultTimeout(150000);
 await p.goto(base+'/glassfen-3d.html?battle='+id+'&new=1&capture');
 await p.waitForFunction(()=>window.glassfen||!document.querySelector('#rescue').hidden);
 await p.evaluate(async({party,mode})=>{
  const app=window.glassfen;
  if(!app)throw Error('WebGL scene did not load');
  const {vm,stage}=app;
  const B=await import('./shrine/board.mjs'),D=await import('./shrine/director.mjs');
  const rules=await import('./shrine/encounter.mjs');
  vm.profile={...vm.profile,party,roster:party};vm.s=rules.start(vm.profile);
  vm.heads=D.headings();vm.mode=mode;app.calculate();app.paint();
  window.targetPoints=()=>Object.keys(vm.choices).map(key=>{
   const tile=B.point(key),bars=vm.insets;
   tile[1]=Math.max(D.tide(vm.s),D.floorAt(vm.s,key))+.046;
   const [x,y]=stage.art.project(tile);
   const clear=Math.min(x-bars.left,innerWidth-bars.right-x,y-bars.top,innerHeight-bars.bottom-y);
   return {id:key,x,y,clear,hit:stage.pick(vm,Math.round(x),Math.round(y))?.id};
  });
 },{party,mode});
 const find=key=>p.evaluate(key=>window.targetPoints().find(t=>t.id===key),key);
 const targetAt=await find(target);
 assert.equal(targetAt.hit,target);
 await p.mouse.move(targetAt.x,targetAt.y);await p.mouse.wheel(0,-153);
 await p.waitForFunction(()=>window.glassfen.vm.cam.zoom>1.17);
 await paint(p);
 const zoomed=await find(target);
 assert.ok(Math.hypot(zoomed.x-targetAt.x,zoomed.y-targetAt.y)<2,'Wheel lost its anchor');
 await p.touchscreen.tap(Math.round(targetAt.x),Math.round(targetAt.y));
 assert.equal((await read(p)).selected,target);

 // Dispatch modified events without triggering browser navigation. Test
 // default cancellation as well as state, so Ctrl+0 cannot reset the board.
 const before=await read(p);
 const cancelled=await p.evaluate(()=>{
  const blocked=[];
  const combos=[['ctrlKey','+'],['ctrlKey','-'],['ctrlKey','0'],['metaKey','='],
   ['metaKey','ArrowLeft'],['altKey','ArrowRight'],['ctrlKey','Enter']];
  for(const [mod,key]of combos){
   const event=new KeyboardEvent('keydown',{key,[mod]:true,cancelable:true,bubbles:true});
   if(!window.dispatchEvent(event))blocked.push(mod+' '+key);
  }
  const wheel=new WheelEvent('wheel',{deltaY:-90,ctrlKey:true,cancelable:true,bubbles:true});
  if(!document.querySelector('#shrine').dispatchEvent(wheel))blocked.push('Ctrl+wheel');
  return blocked;
 });
 assert.deepEqual(cancelled,[]);assert.deepEqual(await read(p),before);
 await p.keyboard.press('Escape');await p.keyboard.press('m');
 await p.keyboard.press('0');const reset=await read(p);
 await p.keyboard.press('ArrowRight');const turned=await read(p);
 assert.ok(Math.abs(turned.cam.yaw-reset.cam.yaw-Math.PI/4)<1e-8);
 async function zoomAndPan(){
  for(let i=0;i<5;i++)await p.keyboard.press('=');
  await paint(p);
  await p.mouse.move(width/2,height/2);
  await p.keyboard.down('Shift');await p.mouse.down();
  await p.mouse.move(width*.59,height*.82,{steps:4});
  await p.mouse.up();await p.keyboard.up('Shift');await paint(p);
  const state=await read(p);
  assert.ok(state.cam.zoom>3&&state.cam.pan.some(Boolean));
  const hidden=await p.evaluate(()=>window.targetPoints().filter(t=>t.clear<0).map(t=>t.id));
  assert.ok(hidden.length,'Test must move a target out of sight');
  return hidden;
 }
 function revealed(state){
  assert.ok(state.review&&!state.busy);
  assert.equal(state.cam.zoom,1);assert.deepEqual(state.cam.pan,[0,0,0]);
  assert.equal(state.cam.yaw,turned.cam.yaw);assert.equal(state.cam.tilt,turned.cam.tilt);
 }
 const hidden=await zoomAndPan(),choice=hidden.at(-1);
 await p.keyboard.press('t');
 await p.locator('dialog[open] [data-order="tile"][data-id="'+choice+'"]').tap();
 const listed=await read(p);
 assert.equal(listed.selected,choice);revealed(listed);
 await paint(p);assert.ok((await find(choice)).clear>0);
 const offscreen=await zoomAndPan();
 const count=await p.evaluate(()=>window.targetPoints().length);
 let cycled;
 for(let i=0;i<count;i++){
  await p.locator('button[data-do="cycle"][data-value="next"]').tap();
  const state=await read(p);
  assert.equal(state.cam.yaw,turned.cam.yaw);
  if(offscreen.includes(state.selected)){cycled=state;break}
 }
 assert.ok(cycled,'Cycle never reached a hidden target');
 revealed(cycled);await paint(p);assert.ok((await find(cycled.selected)).clear>0);
 console.log(id,width+'×'+height,'wheel, touch, browser shortcuts, rotation, pan, list and target cycle passed');
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',
  headless:!process.env.DISPLAY,args:['--disable-dev-shm-usage','--ignore-gpu-blocklist',
   '--use-gl=angle',process.env.DISPLAY?'--use-angle=gl':'--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
  const errors=[];
  for(const id of maps){
   const row=cases.find(c=>c[0]===id);assert.ok(row,'Unknown camera test map '+id);
   const [,width,height]=row;
   const page=await browser.newPage({viewport:{width,height},hasTouch:true,deviceScaleFactor:1});
   page.on('pageerror',e=>errors.push(e.message));
   await verify(page,row);await page.close();
   assert.deepEqual(errors,[]);
  }
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
