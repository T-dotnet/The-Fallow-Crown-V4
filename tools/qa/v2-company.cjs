// An isolated browser profile exercises actual game modules and navigation.
// Replace the heavy 3D scenes for this save, input and UI integration pass.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=process.argv[2]||'http://127.0.0.1:3000';
const field=`
 import {screenPoint,homeAngle} from '/v2/framing.mjs';
 export const mainView={yaw:homeAngle};
 export function makeScene(canvas){
  let w,h,view;
  return {art:{u:{sea:{value:.032}},project:p=>screenPoint(p,view,w,h)},
   resize(a,b){w=a;h=b},draw(d){view=d.view;window.drawn=d.state;}};
 }`;
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN||'/usr/bin/chromium'});
 try{
 const p=await browser.newPage({ignoreHTTPSErrors:true,viewport:{width:390,height:844},hasTouch:true,reducedMotion:'reduce'});
 p.setDefaultTimeout(60000);
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.on('response',r=>{if(r.status()>=400)errors.push([r.status(),r.url()])});
 await p.route('**/v2/glassfen/scene.mjs',r=>r.fulfill({contentType:'application/javascript',body:field}));
 await p.route('**/v2/jobs/portrait.mjs',r=>r.fulfill({contentType:'application/javascript',body:'export const portrait=()=>()=>{}'}));
 // Exercise the supported painted fallback in both villages.
 await p.addInitScript(()=>{
  if(location.pathname.includes('/v2/town/')){
   const original=HTMLCanvasElement.prototype.getContext;
   HTMLCanvasElement.prototype.getContext=function(kind,...args){
    return kind==='webgl2'?null:original.call(this,kind,...args);
   };
  }
 });
 const click=q=>p.locator(q).first().tap();
 const read=k=>p.evaluate(k=>localStorage.getItem('fallow.v2.'+k),k);
 const data=async k=>JSON.parse(await read(k));
 const go=path=>p.goto(base+path);
 const menu=()=>go('/v2/menu/');
 const doOrder=key=>click('#dock [data-do="'+key+'"]');
 const issued=async n=>p.waitForFunction(n=>JSON.parse(localStorage.getItem('fallow.v2.orders.glassfen')||'[]').length===n&&!document.querySelector('#play.busy'),n);
 const use=async(id,n)=>{
  await doOrder(id);await doOrder('confirm');await issued(n);
 };
 const fieldReady=()=>p.waitForSelector('#play .initiative');
 await menu();
 assert.equal(await p.isVisible('#start'),false);
 assert.equal(await p.locator('nav #village,nav #jobs,nav a[href*="/v2/jobs/"],nav a[href*="/v2/town/"]').count(),0);
 await click('#chapters');await p.waitForSelector('.entries [data-id=glassfen]');
 await click('[data-change="1"]');await p.waitForSelector('.entries [data-id=scales]');
 assert.match(await p.locator('#village').innerText(),/Loafbridge/);
 await click('[data-change="-1"]');await p.waitForSelector('.entries [data-id=glassfen]');
 assert.match(await p.locator('#village').innerText(),/Reedmarket/);
 await click('#village');
 await click('[data-act=visit][data-val=tavern]');
 await click('[data-act=candidate][data-val=guard]');
 await click('[data-act=hire][data-val=guard]');
 await click('[data-act=swap]');await click('[data-out=archer]');
 assert.deepEqual((await data('profile')).party,['guard','mage']);
 await click('#back');
 await click('[data-act=visit][data-val=market]');
 await click('[data-x-item=tonic]');
 assert.equal((await data('profile')).silver,60);
 await click('[data-x=confirm]');
 assert.equal((await data('profile')).silver,50);
 await click('#back');await click('#jobs');
 await p.waitForSelector('#detail > *');
 await click('[data-tab=bag]');assert.match(await p.locator('#detail').innerText(),/tonic/i);
 await click('#back');await click('#battle');
 await p.waitForURL('**/v2/scene/?battle=glassfen&when=in');
 await click('[data-film=exit]');await fieldReady();
 assert.deepEqual(await p.locator('.initiative .party.friend').evaluateAll(a=>a.map(el=>el.dataset.key)),['mara','guard','sela']);
 assert.equal(await read('orders.glassfen'),null);
 await p.reload();await fieldReady();
 await doOrder('arts');await use('lantern',1);
 await doOrder('bag');await use('salt',2);
 const formation=await read('formation.glassfen');
 assert.equal(JSON.parse(formation).bag.tonic,2);
 const paid=await data('profile');
 assert.equal(paid.bag.salt,0);
 await menu();await click('#save');await p.locator('.slot').nth(1).tap();
 await p.waitForFunction(()=>!!localStorage.getItem('fallow.v2.slot.1'));
 const saved=await read('slot.1');
 await click('#close');await click('#start');await fieldReady();
 await use('guard',3);
 assert.equal(await p.locator('.initiative .picked').getAttribute('data-key'),'guard');
 await menu();await click('#load');await p.locator('.slot').nth(1).tap();
 await click('#question [value=yes]');await fieldReady();
 assert.equal(await read('formation.glassfen'),formation);
 assert.deepEqual(await data('profile'),paid);
 assert.equal(await p.locator('.initiative .picked').getAttribute('data-key'),'mara');
 await click('#top [data-do=menu]');await click('#paper [data-do=auto]');
 await p.waitForSelector('#play.automatic');
 await p.waitForFunction(()=>JSON.parse(localStorage.getItem('fallow.v2.orders.glassfen')).length>2);
 await click('#play [data-do=stop-auto]');
 await p.waitForSelector('#play.automatic',{state:'detached'});
 const stopped=await read('orders.glassfen');
 await p.waitForTimeout(700);
 assert.equal(await read('orders.glassfen'),stopped);
 await click('#tools [data-do=auto]');
 await p.waitForSelector('#paper[open] #modal-name');
 assert.match(await p.innerText('#modal-name'),/victory/i);
 assert.equal(await read('slot.1'),saved);
 assert.equal(await read('orders.glassfen'),null);
 assert.equal(await read('formation.glassfen'),null);
 assert.equal((await data('profile')).silver,86);
 assert.deepEqual((await data('profile')).bag,paid.bag);
 assert.ok((await data('profile')).jp.warden>0);
 await menu();
 const v1=await p.evaluate(async()=>{
  const {freshBook,createVault}=await import('/shrine/vault.mjs');
  const prior=freshBook();prior.profile.silver=67;
  createVault().put(prior,'2');return localStorage.getItem('fallow-crown:ledger:v3:2');
 });
 await click('#load');await click('#copy-v1');await click('.from-v1');
 await click('#question [value=no]');assert.equal((await data('profile')).silver,86);
 await click('.from-v1');await click('#question [value=yes]');await p.waitForURL('**/v2/acts/#glassfen');
 assert.equal(await p.evaluate(()=>localStorage.getItem('fallow-crown:ledger:v3:2')),v1);
 assert.equal(await read('slot.1'),saved);
 assert.equal((await data('profile')).silver,67);
 assert.deepEqual((await data('profile')).party,['archer','mage']);
 assert.deepEqual(errors,[]);
 console.log('Passed mobile party swap, market, inventory, manual reload, AP, Auto takeover, victory and V1 import.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
