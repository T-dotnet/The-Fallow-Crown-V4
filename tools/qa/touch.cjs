// Run against a local dist server with Playwright and Chromium:
// node tools/qa/touch.cjs [base URL] [all|gate|archive|live|mobile|desktop]
// CHROMIUM can name a system binary, QA_OUT overrides the screenshot folder.
// QA_ALLOW_TEST_CERT=1 is only for a test deployment with an untrusted cert.
// QA_WIDTHS=320,667 limits the capture matrix when retesting specific devices.
// Only real taps, buttons and multitouch input issue orders. In capture mode
// we can inspect the camera and pause/finish an animation for reproducibility.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {chromium}=require('playwright');
const [base='http://127.0.0.1:3000',test='all']=process.argv.slice(2);
assert.ok(['all','gate','archive','live','mobile','desktop'].includes(test));
const out=process.env.QA_OUT||os.tmpdir();
const wide={width:844,height:390},tall={width:390,height:844};
const desktop={width:1280,height:800};
const phones=[{width:667,height:375},{width:320,height:568},wide,tall];
const widths=process.env.QA_WIDTHS?.split(',').map(Number);
const active=viewport=>!widths||widths.includes(viewport.width);
if(widths)assert.ok(widths.every(width=>[...phones,desktop].some(v=>v.width===width)),'Unknown QA_WIDTHS entry');
const root=base.replace(/\/$/,'')+'/';
const options={hasTouch:true,isMobile:true,deviceScaleFactor:1,reducedMotion:'no-preference',
 ignoreHTTPSErrors:process.env.QA_ALLOW_TEST_CERT==='1'};
const log=(...args)=>console.log(Math.round(performance.now()/1000)+'s',...args);
const hud=(k,v)=>'button[data-do="'+k+'"]'+(v?'[data-value="'+v+'"]':'');
const dialog=(k,v)=>'dialog[open] button[data-order="'+k+'"]'+(v?'[data-id="'+v+'"]':'');
const ledger=(k,v)=>'button[data-act="'+k+'"]'+(v?'[data-val="'+v+'"]':'');
const shot=(p,name)=>p.screenshot({path:path.join(out,'touch-'+name+'.jpg'),quality:94,timeout:90000});
const tap=(p,a)=>p.touchscreen.tap(a.x,a.y);
async function press(p,selector){
 // In a paused battle, exercise the actual visible center of each control.
 // Menus and the live game can scroll/animate, so let Playwright await them.
 if(selector.startsWith('button[data-do=')&&new URL(p.url()).searchParams.has('capture')){
  const center=await p.evaluate(selector=>{
   const el=document.querySelector(selector);
   if(!el||el.disabled)return null;
   const box=el.getBoundingClientRect(),x=box.left+box.width/2,y=box.top+box.height/2;
   return el.contains(document.elementFromPoint(x,y))?{x,y}:null;
  },selector);
  assert.ok(center,'No tappable center for '+selector);
  return tap(p,center);
 }
 return p.locator(selector).tap();
}
// Drain the compositor before the next gesture, so work from a previous
// manual WebGL frame doesn't turn the next tap into a long press on CI.
const paint=p=>p.evaluate(async()=>{
 window.glassfen.paint();
 await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())));
});
const ready=async(p,page='battle')=>{
 await p.waitForFunction(page=>document.querySelector('#rescue')?.hidden===false||
  document.body?.dataset.ready==='true'&&(page==='battle'?document.querySelector('#veil')?.hidden:document.body.dataset.page===page),
  page,{timeout:150000,polling:100});
 assert.equal(await p.locator('#rescue:visible').count(),0,'WebGL failed');
};
const save=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('fallow-crown:ledger:v3:auto')));
const read=p=>p.evaluate(()=>{
 const {vm,play}=window.glassfen;
 return {s:vm.s,profile:vm.profile,cam:vm.cam,id:vm.selected,review:!!vm.review,
  busy:vm.busy,undo:vm.canUndo,mode:vm.mode,fast:vm.fast,seconds:play()?.seconds,kind:play()?.event.kind};
});
function watch(p,errors){
 p.setDefaultTimeout(60000);p.setDefaultNavigationTimeout(150000);
 p.on('pageerror',e=>errors.push(e.message));
 p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())});
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(-340))});
}
async function trace(p){
 await p.evaluate(()=>{
  // Only for failure diagnostics. Keep browser event time and handler time
  // separate to distinguish slow input from a backed-up event queue.
  const recent=window.touchHistory=[];
  for(const name of ['pointerdown','pointermove','pointercancel','pointerup']){
   document.addEventListener(name,e=>{
    if(e.target.id!=='shrine')return;
    recent.push([name,e.pointerId,Math.round(e.clientX),Math.round(e.clientY),Math.round(e.timeStamp),
     Math.round(performance.now()),document.querySelector('.touch-aim')?.hidden?'':'aim']);
    if(recent.length>10)recent.shift();
   },true);
  }
 });
}
async function controls(p,tag){
 const issues=await p.evaluate(()=>[...document.querySelectorAll('#hud button:enabled')].flatMap(b=>{
  const {left,top,width,height,right,bottom}=b.getBoundingClientRect();
  if(!width||!height)return [];
  const center=document.elementFromPoint(left+width/2,top+height/2);
  if(left>=-1&&top>=-1&&right<=innerWidth+1&&bottom<=innerHeight+1&&b.contains(center))return [];
  return [[b.dataset.do,b.dataset.value,Math.round(left),Math.round(top),Math.round(width),Math.round(height)]];
 }));
 assert.deepEqual(issues,[],tag+' clipped/obscured HUD controls '+JSON.stringify(issues));
}
async function resize(p,viewport){
 await p.setViewportSize(viewport);
 await p.waitForFunction(({width,height})=>innerWidth===width&&innerHeight===height,viewport);
 await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>resolve())));
 await paint(p);
}

// Sample known positions from the actual board geometry. No calls to the
// picker under test. The additional points are 80% of the way to an edge.
async function grid(p,extra=[]){
 return p.evaluate(async extra=>{
  const {vm,stage}=window.glassfen;
  const {cell}=await import('./shrine/board.mjs');
  const {floorAt,tide}=await import('./shrine/director.mjs');
  const nodes=extra.length?extra:Object.keys(vm.choices);
  return nodes.map(id=>{
   const a=cell(id),floor=Math.max(floorAt(vm.s,id),tide(vm.s))+.046;
   const project=(dx,dz)=>{
    const [x,y]=stage.art.project([a.x+dx,floor,a.z+dz]);
    const front=document.elementFromPoint(x,y);
    return {x,y,id,front:front?.id||front?.closest('button')?.outerHTML.slice(0,100)||front?.tagName};
   };
   return {...project(0,0),edges:[[.4,0],[0,.4],[-.4,0],[0,-.4]].map(([x,z])=>project(x,z))};
  });
 },extra);
}
function sameBoard(a,b,label){
 assert.deepEqual(a.map(t=>t.id),b.map(t=>t.id),label+' changed the target list');
 for(const [i,t] of a.entries()){
  const distance=Math.hypot(t.x-b[i].x,t.y-b[i].y);
  assert.ok(distance<1,label+' moved '+t.id+' by '+distance.toFixed(2)+' px');
 }
}
function gesture(client){
 const dispatch=(type,points)=>client.send('Input.dispatchTouchEvent',{
  type,touchPoints:points.map(({x,y},i)=>({x,y,id:i+1,radiusX:2,radiusY:2,force:.65}))
 });
 return {
  down:(...points)=>dispatch('touchStart',points),
  move:(...points)=>dispatch('touchMove',points),
  up:()=>dispatch('touchEnd',[]),
  cancel:()=>dispatch('touchCancel',[])
 };
}
function preview(state,id,home){
 assert.equal(state.id,id,'Wrong tile at '+id);
 assert.ok(state.review&&!state.busy,'Expected a preview, not a committed order');
 assert.deepEqual(state.s,home.s);assert.deepEqual(state.profile,home.profile);
}
async function inspectBoard(p,hand,id,viewport,reuse){
 const tag=id+'-'+viewport.width;
 if(reuse)await resize(p,viewport);
 else{
  await p.setViewportSize(viewport);
  await p.goto(root+'glassfen-3d.html?battle='+id+'&capture=1&new=1');
  await ready(p);await trace(p);
 }
 if((await read(p)).fast)await setSpeed(p,false);
 const home=await read(p);
 assert.equal(home.s.road,id);assert.equal(home.s.turn,1);assert.equal(home.mode,'move');
 assert.deepEqual(home.s.allies.map(a=>a.id),['archer','mage']);
 const tiles=await grid(p);
 log(tag,'legal squares',tiles.map(t=>t.id+' '+Math.round(t.x)+','+Math.round(t.y)).join(' / '));
 await shot(p,tag);
 await controls(p,tag);
 const group=await grid(p,[home.s.at,...home.s.allies.map(a=>a.at)]);
 const bar=await p.locator('.bh-hint').boundingBox();
 assert.ok(bar,'Target bar not visible');
 for(const {x,y,id} of group)assert.ok(x<bar.x||x>bar.x+bar.width||y<bar.y-2||y>bar.y+bar.height,
  tag+' target bar overlaps the unit at '+id);
 assert.ok(tiles.length>=3);
 const left=tiles.reduce((a,b)=>a.x<b.x?a:b),right=tiles.reduce((a,b)=>a.x>b.x?a:b);
 // Tap each square and all four inside edges of both outermost squares.
 const samples=[...tiles,...left.edges,...right.edges];
 for(const pt of samples){
  assert.equal(pt.front,'shrine',tag+' '+pt.id+' covered by '+pt.front);
  await tap(p,pt);preview(await read(p),pt.id,home);
  await press(p,hud('cancel'));
 }
 log(tag,samples.length,'direct taps accurate');
 await press(p,hud('submenu','magic'));await paint(p);
 await controls(p,tag+' magic');
 sameBoard(tiles,await grid(p),'Magic menu');
 await press(p,hud('back'));
 await tap(p,right);preview(await read(p),right.id,home);
 await paint(p);sameBoard(tiles,await grid(p),'Move preview');
 await shot(p,tag+'-preview');
 await controls(p,tag+' review');
 await press(p,hud('cycle','next'));
 const next=await read(p);assert.ok(next.id!==right.id&&tiles.some(t=>t.id===next.id));preview(next,next.id,home);
 await press(p,hud('cycle','prev'));preview(await read(p),right.id,home);
 const seen=new Set([right.id]);
 for(let i=0;i<tiles.length;i++){
  await press(p,hud('cycle','next'));
  const item=await read(p);
  preview(item,item.id,home);
  assert.ok(tiles.some(t=>t.id===item.id));seen.add(item.id);
  if(i===tiles.length-1)assert.equal(item.id,right.id,'Cycle did not wrap');
 }
 assert.equal(seen.size,tiles.length,'Cycle missed a target');
 await tap(p,right);
 const first=await read(p);assert.equal(first.kind,'move');assert.ok(first.busy);
 await p.evaluate(()=>window.glassfen.skip());
 const moved=await read(p);assert.equal(moved.s.at,right.id);assert.ok(moved.undo&&moved.s.moved);
 await press(p,hud('undo'));const undone=await read(p);
 assert.deepEqual(undone.s,home.s);assert.deepEqual(undone.profile,home.profile);
 assert.deepEqual((await save(p)).battles[id].s,home.s);

 // One finger rotates, two fingers change zoom. Neither may confirm even if
 // one finger starts on the square currently being reviewed.
 const origin={x:viewport.width*.55,y:viewport.height*.4};
 const hit=await p.evaluate(({x,y})=>document.elementFromPoint(x,y)?.id,origin);
 assert.equal(hit,'shrine','Swipe point not on the battlefield');
 // Rest on empty scenery long enough to trigger a hold. Rotation must remain
 // available because this isn't a legal destination.
 await hand.down(origin);
 await new Promise(resolve=>setTimeout(resolve,420));
 assert.equal(await p.locator('.touch-aim:visible').count(),0,'Empty-ground hold stole the camera gesture');
 await hand.move({...origin,x:origin.x+13});
 for(const x of [24,36,49,61,74]){
  await new Promise(resolve=>setTimeout(resolve,80));
  await hand.move({...origin,x:origin.x+x});
 }
 await hand.up();
 const rotated=await read(p);
 assert.ok(Math.abs(rotated.cam.yaw-home.cam.yaw)>.25,'Swipe did not rotate from '+home.cam.yaw+' to '+rotated.cam.yaw);
 assert.ok(Math.abs(rotated.cam.yaw-home.cam.yaw+74*.008)<.025,'Unexpected drag distance');
 assert.equal(rotated.cam.tilt,home.cam.tilt);
 assert.ok(!rotated.review&&!rotated.busy&&!rotated.s.moved);
 await paint(p);await press(p,hud('camera','reset'));await paint(p);
 assert.deepEqual((await read(p)).cam,home.cam);
 await tap(p,left);preview(await read(p),left.id,home);
 const dir=left.x<viewport.width/2?1:-1;
 await hand.down(left,{x:left.x+dir*56,y:left.y});
 for(const step of [11,23,34])await hand.move(left,{x:left.x+dir*(56+step),y:left.y-step*.5});
 await hand.up();
 const zoomed=await read(p);
 assert.ok(zoomed.cam.zoom>home.cam.zoom*1.25,'Pinch did not zoom');
 assert.ok(!zoomed.busy);assert.deepEqual(zoomed.s,home.s);assert.deepEqual(zoomed.profile,home.profile);
 await paint(p);
 const [anchor]=await grid(p,[left.id]);
 // The original midpoint was 28 px from left. Pinching moved it 17 px
 // horizontally and 8.5 px up. The same world point must follow both fingers.
 const error=Math.hypot(anchor.x+dir*28*zoomed.cam.zoom-left.x-dir*45,anchor.y-left.y+8.5);
 assert.ok(error<2.5,'Pinch drift '+error.toFixed(2)+' px');log(tag,'Pinch drift',error.toFixed(2)+' px');
 await shot(p,tag+'-pinch');
 await press(p,hud('camera','reset'));
 if((await read(p)).review)await press(p,hud('cancel'));
 await paint(p);assert.deepEqual((await read(p)).cam,home.cam);
 sameBoard(tiles,await grid(p),'Recenter');

 // Hold long enough for the native touch guide, then slide to another tile.
 await hand.down(left);
 await p.locator('.touch-aim:visible').waitFor({timeout:10000});
 await hand.move(right);
 await p.waitForFunction(id=>document.querySelector('.touch-aim b')?.textContent===id,right.id,{timeout:10000});
 await paint(p);
 await shot(p,tag+'-aim');
 await hand.up();
 preview(await read(p),right.id,home);
 assert.equal(await p.locator('.touch-aim:visible').count(),0);
 await hand.down(right);await p.locator('.touch-aim:visible').waitFor({timeout:10000});await hand.up();
 preview(await read(p),right.id,home);await press(p,hud('cancel'));
 // Cancel via native pointercancel, then by sliding off any permitted tile.
 await hand.down(left);await p.locator('.touch-aim:visible').waitFor({timeout:7000});
 await hand.cancel();
 // CDP acknowledges touchCancel before Chromium dispatches pointercancel.
 await p.waitForFunction(()=>window.touchHistory.at(-1)?.[0]==='pointercancel',null,{timeout:7000});
 await p.locator('.touch-aim').waitFor({state:'hidden',timeout:4000});
 const canceled=await read(p);assert.ok(!canceled.review&&!canceled.busy);
 await hand.down(left);await p.locator('.touch-aim:visible').waitFor({timeout:7000});
 await hand.move(origin);
 await p.waitForFunction(()=>document.querySelector('.touch-aim b')?.textContent==='◇');
 await hand.up();
 const off=await read(p);assert.ok(!off.review&&!off.busy);
 assert.deepEqual(off.s,home.s);assert.deepEqual(off.cam,home.cam);
 if(viewport===desktop)await desktopInput(p,origin,home,tiles);
 // A resize cancels targeting even when the finger remains on the screen.
 // The resized board receives a fresh frame and remains safe to tap.
 await hand.down(left);await p.locator('.touch-aim:visible').waitFor({timeout:7000});
 await resize(p,{...viewport,height:viewport.height-16});await hand.up();
 assert.equal(await p.locator('.touch-aim:visible').count(),0);
 const resized=await read(p);assert.ok(!resized.review&&!resized.busy);assert.deepEqual(resized.s,home.s);
 await resize(p,viewport);
 sameBoard(tiles,await grid(p),'Resize round trip');
 await setSpeed(p,true);
 await tap(p,right);preview(await read(p),right.id,home);
 await press(p,hud('confirm'));
 const quick=await read(p);
 assert.equal(quick.kind,'move');
 assert.ok(Math.abs(2*quick.seconds-first.seconds)<.001,tag+' expected double speed');
 await p.evaluate(()=>window.glassfen.skip());assert.equal((await read(p)).s.at,right.id);
 await press(p,hud('undo'));assert.deepEqual((await read(p)).s,home.s);
 // Simulate the URL bar resizing the viewport while a preview is open.
 await tap(p,right);preview(await read(p),right.id,home);
 await resize(p,{...viewport,height:viewport.height-12});await resize(p,viewport);
 preview(await read(p),right.id,home);
 const after=await grid(p);
 await press(p,hud('cancel'));
 sameBoard(tiles,after,'Review resize round trip');
 log(tag,'slow swipe, pinch, hold, cancel, resize, cycle, recenter, confirmations, 2x and undo passed');
 return {seconds:first.seconds,tile:right};
}

async function desktopInput(p,origin,home,tiles){
 const mouse=p.mouse;
 const a=tiles[0];
 await mouse.click(a.x,a.y);
 preview(await read(p),a.id,home);await p.keyboard.press('Escape');
 await mouse.move(origin.x,origin.y);await mouse.down();
 await mouse.move(origin.x+64,origin.y,{steps:5});await mouse.up();
 assert.ok(Math.abs((await read(p)).cam.yaw-home.cam.yaw)>.3);
 await p.keyboard.press('0');await paint(p);
 await mouse.move(a.x,a.y);await mouse.wheel(0,-150);
 await p.waitForFunction(()=>window.glassfen.vm.cam.zoom>1.1);await paint(p);
 const [after]=await grid(p,[a.id]);
 assert.ok(Math.hypot(a.x-after.x,a.y-after.y)<2,'Mouse wheel anchor drifted');
 await p.keyboard.press('0');await paint(p);
 sameBoard(tiles,await grid(p),'Mouse and keyboard reset');
}

async function setSpeed(p,enabled){
 const control=dialog('fast');
 await press(p,hud('options'));
 assert.equal(await p.locator(control).getAttribute('aria-checked'),String(!enabled));
 await press(p,control);
 assert.equal(await p.locator(control).getAttribute('aria-checked'),String(enabled));
 await press(p,dialog('close')+'.ch-close');
}

async function speed(p,normal){
 await p.reload();await ready(p);
 await press(p,hud('options'));
 assert.equal(await p.locator(dialog('fast')).getAttribute('aria-checked'),'true');
 await shot(p,'settings-'+p.viewportSize().width);
 await press(p,dialog('close')+'.ch-close');
 const tile=(await grid(p)).find(t=>t.id===normal.tile.id);
 await tap(p,tile);await tap(p,tile);
 const fast=await read(p);
 assert.equal(fast.kind,'move');
 assert.ok(Math.abs(2*fast.seconds-normal.seconds)<.001,'Expected double speed for '+normal.seconds+'s, saw '+fast.seconds+'s');
 await p.evaluate(()=>window.glassfen.skip());await press(p,hud('undo'));
 log('Fast speed persisted after refresh',normal.seconds,'→',fast.seconds);
}

async function capture(browser,errors,sizes){
 if(!sizes.length)return;
 const isMobile=sizes[0]!==desktop;
 const ctx=await browser.newContext({...options,isMobile,viewport:isMobile?tall:desktop});
 const p=await ctx.newPage();watch(p,errors);
 const client=await ctx.newCDPSession(p),hand=gesture(client);
 try{
  // Exercise the crowded version of the left rail and the rear starting row.
  await p.goto(root+'crown.html?screen=tavern&capture=1');await ready(p,'tavern');
  for(const [key,value] of [['hire','archer'],['candidate','mage'],['hire','mage']]){
   await press(p,ledger(key,value));await ready(p,'tavern');
  }
  let normal;
  for(const id of ['gate','archive'].includes(test)?[test]:['gate','archive']){
   normal=null;
   for(const size of sizes){
    try{normal=await inspectBoard(p,hand,id,size,!!normal)}
    catch(e){
     errors.push(id+' '+size.width+' '+e.message);console.error(errors.at(-1));
     console.error(e.stack?.split('\n').filter(line=>line.includes('touch.cjs:')).slice(0,2),
      await p.evaluate(()=>window.touchHistory).catch(()=>[]));
     await hand.cancel().catch(()=>{});
     await shot(p,id+'-'+size.width+'-error').catch(()=>{});
     normal=null;
    }
   }
  }
  if(normal)await speed(p,normal);
 }finally{await ctx.close()}
}

// Read coordinates from a disposable, identically sized board. The actual
// live test starts in a separate clean browser context with New Game.
async function calibration(browser,errors){
 const ctx=await browser.newContext({...options,viewport:tall});
 try{
  const p=await ctx.newPage();watch(p,errors);
  await p.goto(root+'glassfen-3d.html?capture=1&new=1');await ready(p);
  return await grid(p,['E6','I6']);
 }finally{await ctx.close()}
}
async function live(browser,errors){
 const [step,enemy]=await calibration(browser,errors);
 const ctx=await browser.newContext({...options,viewport:tall});
 const p=await ctx.newPage();watch(p,errors);
 try{
  await p.goto(root+'crown.html');await ready(p,'title');
  await press(p,ledger('new'));await ready(p,'intro');
  for(let n=0;n<3;n++)await press(p,ledger('next'));
  await ready(p);
  assert.ok(!new URL(p.url()).searchParams.has('capture'));
  assert.equal(await p.evaluate(()=>!!window.glassfen),false);
  // Observe the live HUD. Never advance the clock, trigger a skip or dispatch
  // a synthetic DOM event. Time includes real WebGL rendering on this machine.
  await p.evaluate(()=>{
   const video=document.querySelector('#cinematic'),beat=document.querySelector('#beat');
   const log=window.observedScenes=[];
   let current;
   const update=()=>{
    if(!video.hidden&&!current){
     current={start:performance.now(),title:beat.innerText,frames:0};log.push(current);
    }else if(video.hidden&&current){
     current.ms=performance.now()-current.start;current=null;
    }
   };
   new MutationObserver(update).observe(video,{attributes:true,attributeFilter:['hidden']});
   const frame=()=>{if(current)current.frames++;requestAnimationFrame(frame)};requestAnimationFrame(frame);
  });
  async function finished(n){
   await p.waitForFunction(n=>window.observedScenes[n-1]?.ms>0,n,{timeout:150000,polling:120});
   const scene=await p.evaluate(n=>window.observedScenes[n-1],n);
   assert.ok(scene.frames>=1);log('Live',scene);
   return (await save(p)).battles.glassfen.s;
  }
  await tap(p,step);await p.locator(hud('confirm')).waitFor();
  await shot(p,'live-preview');await tap(p,step);
  const moved=await finished(1);assert.equal(moved.at,'E6');assert.equal(moved.turn,1);
  await press(p,hud('submenu','magic'));await press(p,hud('choose','lightning'));
  await tap(p,enemy);await press(p,hud('confirm'));
  await p.locator('#cinematic').waitFor({state:'visible'});
  await shot(p,'live-lightning');
  const struck=await finished(2);
  assert.equal(struck.charge.lightning,2);assert.equal(struck.foes.find(f=>f.id==='mire').hp,7);
  const spell=await p.evaluate(()=>window.observedScenes[1]);
  assert.match(spell.title,/lightning/i);assert.ok(spell.ms>=1950,'Normal-speed cinematic cut short');
  await press(p,hud('end'));const next=await finished(3);
  assert.equal(next.turn,2);assert.ok(next.hp>0&&!next.acted&&!next.moved);
  await shot(p,'live-turn-2');
  log('Live turn 2',next.at,next.hp+' HP');
 }catch(e){await shot(p,'live-error').catch(()=>{});throw e}
 finally{await ctx.close()}
}

(async()=>{
 fs.mkdirSync(out,{recursive:true});
 const headless=!process.env.DISPLAY||process.env.HEADLESS==='1';
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,headless,
  args:['--disable-dev-shm-usage','--enable-unsafe-swiftshader',
    ...(headless?['--use-angle=swiftshader']:['--ignore-gpu-blocklist','--use-gl=angle','--use-angle=gl'])]});
 const errors=[];
 try{
  if(test!=='live'&&test!=='desktop')await capture(browser,errors,phones.filter(active));
  if(test!=='live'&&test!=='mobile')await capture(browser,errors,[desktop].filter(active));
  if(test==='all'||test==='live')await live(browser,errors);
  assert.deepEqual(errors,[]);log('PASS',test);
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
