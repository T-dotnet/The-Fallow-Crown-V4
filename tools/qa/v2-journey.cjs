// Browser integration test for a fresh V2 profile. Only the Three.js scene
// is replaced, so the camera transforms, HUD, dialogue and saves run normally.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=process.argv[2]||'http://127.0.0.1:3000';
const stub=`
 import {screenPoint,homeAngle} from '/v2/framing.mjs';
 export const mainView={yaw:homeAngle};
 export function makeScene(canvas){
  let w,h,view;
  return {art:{u:{sea:{value:.032}},project:p=>screenPoint(p,view,w,h)},
   resize(a,b){w=a;h=b},
   draw(data){view=data.view;window.lastView=view;}};
 }`;
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/chromium',headless:true});
 try{
  const p=await browser.newPage({viewport:{width:1280,height:800},ignoreHTTPSErrors:true}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
  await p.route(/\/v2\/glassfen\/scene\.mjs/,r=>r.fulfill({contentType:'application/javascript',body:stub}));
  const click=q=>p.locator(q).first().click();
  const view=()=>p.evaluate(()=>window.lastView);
  await p.goto(base+'/v2/menu/');
  await click('#new');
  await p.waitForURL('**/v2/scene/?battle=glassfen&when=in');
  await click('[data-film=exit]');
  await p.waitForSelector('body[data-ready]');
  assert.deepEqual(await p.evaluate(()=>JSON.parse(localStorage.getItem('fallow.v2.seen'))),['glassfen']);
  const first=await view();
  async function drag(button){
   await p.mouse.move(601,335);
   await p.mouse.down({button});await p.mouse.move(663,353,{steps:4});await p.mouse.up({button});
   await p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
   return view();
  }
  const pan=await drag('left');
  assert.equal(pan.yaw,first.yaw);assert.notDeepEqual(pan.look,first.look);
  const orbit=await drag('right');
  assert.notEqual(orbit.yaw,pan.yaw);
  await p.mouse.wheel(0,-200);
  await p.waitForFunction(span=>window.lastView.span<span,orbit.span);
  await p.waitForTimeout(150);
  const zoom=await view();
  assert.ok(zoom.span>=orbit.span/1.19);
  await click('.cap');
  await click('.portraits .enemy');
  assert.match(await p.locator('.identity').innerText(),/fen warden/i);
  await click('.folio footer [data-do=close]');
  assert.deepEqual(await view(),zoom);
  assert.equal(await p.evaluate(()=>localStorage.getItem('fallow.v2.orders.glassfen')),null);
  await click('[data-do=menu]');
  await click('a[href="/v2/diary/"]');
  await click('[data-key=cutscenes]');await click('.di-row[data-key=glassfen-in]');
  await click('[data-d=replay]');await click('[data-film=exit]');
  await p.waitForURL('**/v2/diary/#glassfen-in');
  await p.waitForSelector('[data-d=replay]');
  assert.equal(await p.evaluate(()=>localStorage.getItem('fallow-crown:diary:v1')),null);
  assert.deepEqual(errors,[]);
  console.log('New game → opening → battle → pan, turn and zoom → enemy details → diary → replay and return passed');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
