// Exercise the two real campaign routes in an isolated browser profile.
// Replace only the expensive 3D renderer to test controls and saves.
// Run the render checks separately with the WebGL battle page.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=process.argv[2]||'http://127.0.0.1:3000';
const field=`
 import {screenPoint,homeAngle} from '/v2/framing.mjs';
 export const mainView={yaw:homeAngle};
 export function makeScene(canvas){
  let w=canvas.clientWidth,h=canvas.clientHeight,view;
  return {art:{u:{sea:{value:.032}},project:p=>screenPoint(p,view,w,h)},resize(a,b){w=a;h=b},
   draw(d){view=d.view;window.drawn=d.state;}};
 }`;
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/chromium',args:['--disable-gpu']});
 const p=await browser.newPage({ignoreHTTPSErrors:true,viewport:{width:390,height:844},hasTouch:true,reducedMotion:'reduce'});
 p.setDefaultTimeout(60000);
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.on('response',r=>{if(r.status()>=400)errors.push([r.status(),r.url()])});
 await p.route('**/varda/scene.mjs',r=>r.fulfill({contentType:'application/javascript',body:field}));
 const tap=q=>p.locator(q).first().tap();
 const act=id=>tap('[data-do="'+id+'"]:visible');
 const page=async name=>{
  if(['save','load'].includes(name))await tap('button[data-act="menu"]');
  await tap('[data-page-link="'+name+'"]');
 };
 const view=name=>p.waitForSelector('body[data-ready=true][data-page='+name+']');
 const data=key=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
 const read=()=>p.evaluate(()=>window.drawn);
 const battle=()=>p.waitForFunction(()=>document.body.dataset.ready==='true'&&window.drawn?.active);
 const idle=()=>p.waitForSelector('#play:not(.performing)');
 try{
  for(const v of ['1','2']){
   const key='fallow.varda.'+v,other='fallow.varda.'+(v==='1'?'2':'1');
   const title=v==='1'?'/crown.html?screen=title':'/v2/menu/';
   await p.goto(base+title);
   const before=await data(other);
   if(v==='1'){
    await tap('[data-act="go"][data-val="chapters"]');
    await tap('[data-act="varda"]');
   }else{
    assert.equal(await p.locator('nav a[href^="/v2/town/"],nav a[href^="/v2/jobs/"]').count(),0);
    await tap('#map');await p.waitForURL('**/v2/map/');
    await p.waitForSelector('body[data-ready=true] .world-foot h3');
    await p.goto(base+title);await tap('#chapters');await tap('a.varda');
   }
   await view('map');
   assert.equal(new URL(p.url()).searchParams.get('v'),v);
   assert.equal(await p.locator('.site[data-choose]').count(),1);
   await page('battle');await view('opening');await tap('dialog.cinema [data-film=exit]');await battle();
   const start=await read();
   assert.equal(!!start.timeline,v==='2');
   await act('list');await tap('.squares button');await act('confirm');
   await p.waitForFunction(()=>window.drawn.units[0].moved);
   await idle();
   const move=(await read()).units[0];
   assert.equal(move.echo,start.units[0].at);
   if(v==='2')assert.equal(move.ap,2);
   await act('arts');await tap('.choice.hour');
   await tap('.winding button[data-do=list]');await tap('.squares.echoes button');
   await tap('#marks .echo:not([hidden])');
   assert.ok(!(await read()).hourUsed);
   await act('confirm');
   await p.waitForFunction(()=>window.drawn.hourUsed);
   await idle();
   const turned=await read();
   assert.equal(turned.units[0].at,start.units[0].at);
   assert.equal(turned.units[0].ap,move.ap);
   assert.equal(turned.units[0].moved,true);
   assert.deepEqual((await data(key)).battles.feast.orders.map(o=>o[0]),['move','hour']);
   await p.reload();await battle();assert.ok((await read()).hourUsed);
   await p.goto(base+title);
   await tap(v==='1'?'[data-act="go"][data-val="save"]':'#save');
   await view('save');await tap('[data-slot="1"]');
   assert.equal((await data(key+'.1')).battles.feast.orders.length,2);
   await tap('[data-slot="1"]');await tap('dialog [value=cancel]');
   await tap('.atlas-back');await view('map');
   await page('load');await view('load');
   await tap('[data-slot="1"]');await tap('dialog .yes');
   await battle();assert.ok((await read()).hourUsed);
   await p.goto(base+title);
   await tap(v==='1'?'[data-act=resume]':'#start');await battle();
   assert.ok((await read()).hourUsed);
   await act('auto');await p.waitForSelector('#play.automatic');
   await p.waitForFunction(k=>JSON.parse(localStorage.getItem(k)).profile.varda.includes('feast'),key,{timeout:120000});
   await p.waitForSelector('#play.finished');
   assert.deepEqual(await data(other),before);
   assert.equal((await data(key)).battles.feast,undefined);
   await p.goto(base+title);
   await tap(v==='1'?'[data-act=resume]':'#start');await view('map');
   assert.deepEqual(await p.locator('.site[data-choose]').evaluateAll(a=>a.map(b=>b.dataset.choose)),['feast','witness']);
   assert.equal(await p.locator('.site[aria-current=location]').getAttribute('data-choose'),'witness');
   console.log('V'+v+' menu, activation, AP, rewind, manual slot, continue, victory and district reveal passed');
  }
  assert.deepEqual(errors,[]);
 }catch(error){
  console.error(p.url(),errors,await p.evaluate(()=>document.body.innerText.slice(-480)).catch(()=>''));throw error;
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
