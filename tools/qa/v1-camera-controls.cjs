// Run on a local dist server with WebGL enabled. Chromium drives real
// keyboard, mouse, wheel and touchscreen input against the paused game.
// node tools/qa/v1-camera-controls.cjs [base URL] [glassfen,bell,rope,thresh,phone,desktop]
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const base=(process.argv[2]||'http://127.0.0.1:3000').replace(/\/$/,'');
const maps=(process.argv[3]||'glassfen,bell,rope,thresh,phone,desktop').split(',');
const cases=[
 ['glassfen',832,767],
 ['phone',390,844],
 ['desktop',1100,720],
 ['bell',320,568,['archer','mage'],'move','F7'],
 ['rope',390,844,['smith','scout'],'move-scout','G10'],
 ['thresh',844,390,['archer','mage'],'move','H9']
];
const paint=p=>p.evaluate(()=>{window.glassfen.paint()});
const read=p=>p.evaluate(()=>{
 const {vm}=window.glassfen;
 return {cam:vm.cam,selected:vm.selected,review:!!vm.review,busy:vm.busy};
});
async function characterControls(p,phone){
 const tag=phone?'phone':'desktop';
 const tap=async(x,y)=>phone?p.touchscreen.tap(Math.round(x),Math.round(y)):p.mouse.click(x,y);
 const press=async selector=>phone?p.locator(selector).tap():p.locator(selector).click();
 const snapshot=async(render=false)=>p.evaluate(render=>{
  const {stage,vm}=window.glassfen;
  if(render)window.glassfen.paint();
  return {cam:vm.cam,view:render?stage.view:stage.tacticalView(vm)};
 },render);
 const session=await p.context().newCDPSession(p);
 if(phone)await session.send('Emulation.setSafeAreaInsetsOverride',{insets:{top:47,bottom:34,left:0,right:0}});
 p.setDefaultTimeout(180000);
 await p.goto(base+'/glassfen-3d.html?new=1&capture');
 await p.waitForFunction(()=>window.glassfen||!document.querySelector('#rescue').hidden);
 await p.evaluate(async()=>{
  const app=window.glassfen,{vm,stage}=app,party=['archer','mage'];
  const {start}=await import('./shrine/encounter.mjs');
  const {place}=await import('./shrine/director.mjs');
  vm.profile={...vm.profile,party,roster:party};vm.s=start(vm.profile);
  await stage.prepareAllies(vm.s);app.calculate(true);app.paint();
  window.fighterXY=at=>{
   const [x,y,z]=place(vm.s,at);
   const [a,b]=stage.art.project([x,y+.75,z]);
   return [a,b];
  };
 });
 const same=async(before,label,render=false)=>{
  assert.deepEqual(await snapshot(render),before,tag+' moved the camera on '+label);
  assert.ok(!await p.evaluate(()=>window.glassfen.vm.busy),'Unconfirmed combat on '+label);
 };
 const double=async(before,xy,label)=>{
  for(let i=1;i<=2;i++){await tap(...xy);await same(before,label+' tap '+i)}
 };
 const center=async selector=>{
  const {x,y,width,height}=await p.locator(selector).boundingBox();
  return [x+width/2,y+height/2];
 };
 const glance=async(unit,before,action='')=>{
  // The transient strip has its own wall-clock timeout even when the game
  // is paused. Probe and use the real hit target without waiting for two
  // software-rendered WebGL frames on heavily loaded QA machines.
  const info=await p.evaluate(action=>{
   const bar=document.querySelector('#unit-glance'),{vm,stage}=window.glassfen;
   const button=bar.querySelector('[data-glance="'+action+'"]');
   let point;
   if(button){
    const r=button.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;
    if(button.contains(document.elementFromPoint(x,y)))point=[x,y];
   }
   return {id:bar.dataset.unit,blocking:!!(bar.hidden||document.querySelector('#hud').hidden||vm.details||vm.inspect||vm.busy),
    camera:{cam:vm.cam,view:stage.tacticalView(vm)},point};
  },action);
  assert.equal(info.id,unit);
  assert.ok(!info.blocking);
  assert.deepEqual(info.camera,before,'Moved the camera when reading '+unit);
  if(action){
   assert.ok(info.point,'Unreachable '+action+' on readout for '+unit);
   await tap(...info.point);
  }
 };
 const initial=await snapshot(true);
 const initialOrder=await read(p);
 await double(initial,await p.evaluate(()=>window.fighterXY('B6')),'Mara on the board');
 await glance('mara',initial,'details');
 assert.equal(await p.evaluate(()=>window.glassfen.vm.details),'mara');
 await same(initial,'details card',true);
 await press('[data-inspect="next"]');await same(initial,'next details');
 await press('[data-inspect="return"]');
 for(const unit of ['mara','archer',await p.evaluate(()=>window.glassfen.vm.s.foes[0].id)]){
  await double(initial,await center('#pins .pin[data-unit="'+unit+'"]'),unit+' health badge');
  await glance(unit,initial,'close');await same(initial,'health badge return');
  assert.ok(!await p.locator('#unit-glance').isVisible());
 }
 assert.deepEqual(await read(p),initialOrder,'The readout changed the pending order');
 const watch=p.locator('.bh-watch').first();
 if(await watch.isVisible()){
  await press('.bh-watch:first-of-type');
  await glance(await watch.getAttribute('data-value'),initial);
  await p.keyboard.press('Escape');
  assert.ok(!await p.locator('#unit-glance').isVisible());
 }
 await p.keyboard.press('ArrowRight');await p.keyboard.press('=');await p.keyboard.press('=');
 const zoomed=await snapshot(true);
 assert.ok(zoomed.cam.zoom>1.5);
 for(const sel of ['.bh-mara','.bh-details']){
  await double(zoomed,await center(sel),sel);
  await glance('mara',zoomed,sel==='.bh-details'?'':'details');
  if(sel==='.bh-details')await p.keyboard.press('i');
  assert.equal(await p.evaluate(()=>window.glassfen.vm.details),'mara');
  await same(zoomed,'portrait details',true);
  await press('[data-inspect="return"]');await same(zoomed,'return');
 }
 await double(zoomed,await center('[data-person="archer"]'),'party badge');
 await same(zoomed,'party badge after redraw',true);
 await p.keyboard.press('2');await same(zoomed,'keyboard ally');
 assert.equal(await p.evaluate(()=>window.glassfen.vm.mode),'move-archer');
 if(!phone){
  await p.mouse.move(552,318);await p.mouse.wheel(4,.5);
  await p.waitForFunction(yaw=>window.glassfen.vm.cam.yaw!==yaw,zoomed.cam.yaw);
  const turned=await snapshot(true);
  assert.ok(Math.abs(turned.cam.zoom-zoomed.cam.zoom)<1e-8);
  assert.ok(Math.abs(turned.cam.yaw-zoomed.cam.yaw)<.032,'A high-zoom orbit should be precise');
  const shift=Math.hypot(...turned.view.look.map((n,i)=>n-zoomed.view.look[i]));
  assert.ok(shift<.2,'A four-pixel trackpad scroll snapped to another fighter');
 }
 await press('[data-do="camera"][data-value="focus"]');
 const focused=await snapshot(true);
 assert.ok(focused.cam.zoom>=2.4);
 assert.equal(focused.view.tracking.at,await p.evaluate(()=>window.glassfen.vm.s.allies[0].at));
 await press('.bh-details');await glance('archer',focused,'details');
 await same(focused,'ally details',true);
 await press('[data-inspect="near"]');
 assert.equal(await p.evaluate(()=>window.glassfen.vm.inspect),'archer');
 const close=await snapshot(true);
 assert.ok(close.view.span<focused.view.span,'Explicit close-up did not open');
 await press('[data-inspect="return"]');await same(focused,'back from explicit close-up',true);
 await p.keyboard.press('1');await p.keyboard.press('0');await paint(p);
 await p.keyboard.press('ArrowUp');
 const preview=await read(p);
 assert.ok(preview.review&&preview.selected&&!preview.busy);
 await p.keyboard.press('ArrowRight');
 assert.equal((await read(p)).cam.yaw,preview.cam.yaw);
 await p.keyboard.press(']');
 const destination=await read(p);
 assert.ok(destination.review&&destination.selected&&!destination.busy);
 if(!phone){
  await p.mouse.click(552,318,{button:'right'});
  const canceled=await read(p);
  assert.ok(!canceled.review&&!canceled.busy);
  await p.keyboard.press('ArrowUp');
 }
 const next=(await read(p)).selected;
 await p.keyboard.press('Enter');
 assert.ok((await read(p)).busy);
 assert.equal(await p.evaluate(()=>{window.glassfen.skip();return window.glassfen.vm.s.at}),next);
 await p.keyboard.press('u');
 assert.equal(await p.evaluate(()=>window.glassfen.vm.s.at),'B6');
 await p.keyboard.press('q');assert.notEqual((await read(p)).cam.yaw,preview.cam.yaw);
 await p.keyboard.press('e');assert.ok(Math.abs((await read(p)).cam.yaw-preview.cam.yaw)<1e-10);
 await p.keyboard.press('Home');assert.ok((await read(p)).cam.zoom>=2.4);
 if(!phone){
  await p.mouse.move(552,318);await p.mouse.down({button:'middle'});
  await p.mouse.move(611,346);await p.mouse.up({button:'middle'});
  const dragged=await read(p);
  assert.ok(dragged.cam.pan.some(Boolean)&&!dragged.review&&!dragged.busy);
  assert.ok(Math.abs(dragged.cam.yaw-preview.cam.yaw)<1e-10);
 }
 await session.detach();
 console.log(tag,'character, HP, portrait, party taps, explicit focus, keyboard orders and undo passed');
}
async function tablet(p){
 p.setDefaultTimeout(180000);
 await p.goto(base+'/glassfen-3d.html?new=1&capture');
 await p.waitForFunction(()=>window.glassfen||!document.querySelector('#rescue').hidden);
 assert.equal(await p.evaluate(()=>devicePixelRatio),2);
 const measure=async(render=false)=>p.evaluate(async render=>{
  const app=window.glassfen,{vm,stage}=app;
  const {axes,place}=await import('./shrine/director.mjs');
  const {dot,sub,shift}=await import('./shrine/forge.mjs');
  const v=stage.tacticalView(vm),{right,up}=axes(v.yaw,v.pitch);
  if(render)app.paint();
  function project(height){
   const point=shift(place(vm.s,vm.s.at),0,height);
   if(render)return stage.art.project(point).slice(0,2);
   const d=sub(point,v.look),scale=innerWidth/v.span;
   return [innerWidth*.5+dot(right,d)*scale,innerHeight*.5-dot(up,d)*scale];
  }
  const {left,top,right:edge,bottom}=vm.insets,[x,y]=project(.68);
  return {x,y,at:vm.s.at,zoom:vm.cam.zoom,clear:Math.min(x-left,innerWidth-edge-x,
   project(1.46)[1]-top,innerHeight-bottom-project(0)[1])};
 },render);
 const check=async(render=false)=>{
  const frame=await measure(render);
  assert.equal(frame.at,'B6');assert.equal(frame.zoom,3.55);
  assert.ok(frame.clear>0,'Zoom cropped Mara: '+JSON.stringify(frame));
  return frame;
 };
 async function wheel(x,y,delta=-520){
  await p.mouse.move(x,y);
  for(let i=0;i<3;i++){
   const old=(await read(p)).cam.zoom;
   await p.mouse.wheel(0,delta);
   await p.waitForFunction(old=>window.glassfen.vm.cam.zoom!==old,old);
  }
 }
 // On a 1664 × 1534 Retina display this placed Mara's head behind the header.
 const opening=await measure();
 await wheel(109,625);
 const framed=await check(true);
 assert.ok(Math.abs(framed.x-(109+(opening.x-109)*3.55))<2,'Horizontal pointer anchor drifted');
 await p.keyboard.press('0');await wheel(416,383);await check();
 for(let i=0;i<8;i++){await p.keyboard.press('ArrowRight');await check()}
 await wheel(416,383,520);assert.deepEqual((await read(p)).cam.pan,[0,0,0]);
 await p.keyboard.press('0');
 const session=await p.context().newCDPSession(p);
 async function gesture(steps){
  for(const [i,[x,d]]of steps.entries()){
   const touchPoints=[{id:0,x:x-d,y:365},{id:1,x:x+d,y:365}];
   await session.send('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',touchPoints});
  }
  await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 }
 await gesture([45,60,90,120,165].map(d=>[416,d]));
 const pinched=await check();
 await gesture([416,431,482,540,625].map(x=>[x,45]));
 const dragged=await check();
 assert.ok(Math.abs(dragged.x-pinched.x-209)<2,'Two-finger pan lost its anchor');
 // Release one finger first. A remaining finger can drift as it lifts.
 // Use the browser's real pointer IDs for the staggered release.
 await p.evaluate(()=>{
  const canvas=document.getElementById('shrine');
  window.touchIds=[];
  canvas.addEventListener('pointerdown',event=>window.touchIds.push(event.pointerId));
 });
 const fingers=[{id:0,x:311,y:365},{id:1,x:462,y:365}];
 await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:fingers});
 const resting=await read(p);
 await p.evaluate(()=>{
  const [first,last]=window.touchIds;
  if(!(first&&last))throw Error('Missing touch pointer IDs');
  const send=(type,pointerId,clientX)=>document.getElementById('shrine').dispatchEvent(
   new PointerEvent(type,{pointerId,clientX,clientY:365,pointerType:'touch',bubbles:true}));
  send('pointerup',first,311);send('pointermove',last,506);send('pointerup',last,506);
 });
 await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 assert.deepEqual(await read(p),resting,'The last finger spun the board or issued an order');
 await session.detach();
 console.log('glassfen 832×767 DPR 2 · Retina wheel, max zoom, rotation and two-finger pan passed');
}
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
   const page=await browser.newPage({viewport:{width,height},hasTouch:id!=='desktop',isMobile:id==='phone',deviceScaleFactor:id==='glassfen'?2:1});
   page.on('pageerror',e=>errors.push(e.message));
   if(id==='phone'||id==='desktop')await characterControls(page,id==='phone');
   else if(id==='glassfen')await tablet(page);
   else await verify(page,row);
   await page.close();
   assert.deepEqual(errors,[]);
  }
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
