const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=process.argv[2]||'http://127.0.0.1:3000';
const stub=`
 import {screenPoint,homeAngle} from '/v2/framing.mjs';
 export const mainView={yaw:homeAngle};
 export function makeScene(canvas){
  let w=canvas.clientWidth,h=canvas.clientHeight,view;
  return {art:{u:{sea:{value:.032}},project:p=>screenPoint(p,view,w,h)},resize(a,b){w=a;h=b},
   draw(data){view=data.view;this.art.u.sea.value=[.032,.137,.276][data.state.tide]}};
 }`;
// Test pointer hit boxes as well as the links. The standard projects beyond
// its rectangular layout box on desktop and overlaps the heading on phones.
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/chromium',args:['--disable-gpu']});
 try{
  const p=await b.newPage({ignoreHTTPSErrors:true,reducedMotion:'reduce',hasTouch:true});
  const errors=[];
  p.setDefaultTimeout(60000);
  p.on('pageerror',e=>errors.push(String(e)));
  await p.route(/\/v2\/(?:(?:acts|glassfen)\/)?scene\.mjs/,r=>r.fulfill({contentType:'application/javascript',body:stub}));
  for(const [width,height,id] of [[1055,979,'glassfen'],[390,844,'glassfen'],[812,375,'ford'],[1536,860,'scales']]){
   await p.setViewportSize({width,height});
   await p.goto(base+(id==='glassfen'?'/v2/glassfen/?journey=1':'/v2/acts/battle.html?battle='+id));
   await p.waitForSelector('body[data-ready=true]');
   const flag=p.locator('#top .heading a.seal');
   const map='/v2/map/?battle='+id+'&back=battle';
   assert.equal(await flag.getAttribute('href'),map);
   assert.equal(await p.locator('.field-map').getAttribute('href'),map);
   await p.locator('#top [data-do=menu]').tap();
   await p.locator('#paper [data-do=guide]').tap();
   assert.ok(await p.isVisible('#paper[open]'));
   await p.locator('#paper [data-do=close]').tap();
   if(width===1055)await p.touchscreen.tap(50,87);else await flag.tap();
   await p.waitForURL(base+map);
   await p.waitForSelector('body[data-ready=true] .world-foot h3');
   console.log(id,width,height,'banner and map OK');
  }
  assert.deepEqual(errors,[]);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
